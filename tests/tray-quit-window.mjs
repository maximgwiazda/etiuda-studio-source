/* THE TRAY'S QUIT AND THE X OVER AN UNSAVED EDITOR, WITH STAY-IN-TRAY ON, IN A REAL WINDOW.
 *
 *     node tests/tray-quit-window.mjs [--keep]
 *
 * gate-kind: window
 *
 * tests/tray-studio.mjs ts1k and ts1l hold the shell's half of this from its text, and tests/editors-save.mjs es11, es16 and es17 the
 * page's half in a browser. This leg is the two together through shell/main.js as it runs: A HIDE TO THE TRAY IS NOT A CLOSE, so the X
 * asks nothing and the editors stay as they were; a quit asks, showing the hidden window so the question is seen, and Confirm must quit
 * whatever the held quit reset.
 *
 * THE TRAY'S QUIT IS PRESSED THROUGH STUDIO_TEST_TRAY_QUIT, the shell's one test hook for it (read by testOnly, so never in a packaged
 * Studio): each new write to the file it names is one press of the tray menu's Quit (trayQuit). The X is the page's own #winClose.
 *
 *   tqw0 stay-in-tray is on: the shell answers the close policy with quitOnClose false (a desk that shows no tray cannot hold it)
 *   tqw1 X with a reply's window holding typing: the window hides, nothing is asked, the typing is still in the reply's window, unwritten
 *   tqw2 the tray's Quit with the window hidden: the window is shown with the close question and Studio is still running
 *   tqw3 Cancel on it: Studio stays, the typing still in the window, nothing written
 *   tqw4 the next X hides again, asking nothing, the typing still held
 *   tqw5 the tray's Quit again, then Confirm: the Studio process exits, and the typing given up was never written
 *
 * Every word typed is invented. Exit 0 when every check holds, 1 when any fails, 2 when the leg could not run.
 */
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { openStudio } from "./shell-door.mjs";
import { windowWall } from "./window-wall.mjs";
import { importCsv } from "../src/import.mjs";
import { json, PROJECT_FILE, DRAFT_FILE } from "../src/publish.mjs";
import { clearScratch, dropScratch } from "./scratch.mjs";
import { pressWhen, settleOn } from "./press.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const SCRATCH = path.join(ROOT, "scratch", "tray-quit-window");
const WHO = "tests/tray-quit-window.mjs";
const TYPED = "Ondrave plasule, held";
const TITLE = '#edw-card input.field[data-f="title"][data-l="en"]';

let asserted = 0, failed = 0;
function check(cond, line) {
  asserted++;
  if (cond) process.stdout.write("  ok   " + line + "\n");
  else { failed++; process.stdout.write("  FAIL " + line + "\n"); }
}
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function plant(root) {
  const out = path.join(SCRATCH, "pile");
  const r = spawnSync(process.execPath, ["tools/fixtures/generate.mjs", "--seed", "53", "--rows", "8", "--out", out],
    { cwd: ROOT, encoding: "utf8" });
  if (r.status !== 0) throw new Error("the generator refused: " + (r.stderr || r.stdout));
  const dir = path.join(root, "tray");
  fs.mkdirSync(dir, { recursive: true });
  const made = await importCsv({ file: path.join(out, "macros.csv"), id: "tray-quit", name: "Tray quit" });
  fs.writeFileSync(path.join(dir, DRAFT_FILE), json(made.catalog), "utf8");
  fs.writeFileSync(path.join(dir, PROJECT_FILE),
    json({ id: made.catalog.id, name: "Tray quit", rev: 0, edition: "", draft: DRAFT_FILE, folder: null }), "utf8");
  return dir;
}

async function main(argv) {
  windowWall(WHO); /* the wall first: before any scratch, plant or licence */
  const keep = argv.indexOf("--keep") >= 0;
  clearScratch(SCRATCH);
  fs.mkdirSync(SCRATCH, { recursive: true });
  const projects = path.join(SCRATCH, "projects");
  const dir = await plant(projects);
  const draftAt = path.join(dir, DRAFT_FILE);
  const quitFile = path.join(SCRATCH, "tray-quit");
  fs.writeFileSync(quitFile, "");
  let presses = 0;
  const trayQuit = () => fs.writeFileSync(quitFile, String(++presses));

  const studio = await openStudio(WHO, {
    projects, userDataDir: path.join(SCRATCH, "ud"), env: { STUDIO_TEST_TRAY_QUIT: quitFile },
  });
  const exited = new Promise(r => {
    if (studio.child.exitCode !== null) r(true);
    else studio.child.once("exit", () => r(true));
  });
  const running = () => studio.child.exitCode === null && studio.child.signalCode === null;
  try {
    const page = studio.page;
    const press = async (sel) => { await pressWhen(page, sel, { who: WHO }); await sleep(400); };
    const asking = () => page.evaluate(() => { const b = document.querySelector("#scStay"); return !!b && b.getClientRects().length > 0; });
    const askUp = async () => { try { await settleOn(page, '(() => { const b = document.querySelector("#scStay"); return !!b && b.getClientRects().length > 0; })()', { bound: 8000 }); } catch (e) { /* read below */ } return asking(); };
    const hidden = () => settleOn(page, 'document.visibilityState === "hidden"', { bound: 8000 });
    const shown = () => settleOn(page, 'document.visibilityState === "visible"', { bound: 8000 });
    const state = () => page.evaluate((sel) => {
      const f = document.querySelector(sel), w = document.querySelector("#edw-card");
      return { field: f ? f.value : null, shown: !!w && w.getClientRects().length > 0, seen: document.visibilityState };
    }, TITLE);
    const diskTitle = () => {
      const c = JSON.parse(fs.readFileSync(draftAt, "utf8")).cards || [];
      return c.map((x) => (x.title || {}).en).filter((t) => t === TYPED).length;
    };

    /* tqw0: stay-in-tray, set as a person sets it in Settings, and read back from the shell */
    const policy = await page.evaluate(async () => JSON.stringify(await window.STUDIO.setClosePolicy(false)));
    check(JSON.parse(policy).quitOnClose === false, "tqw0 stay-in-tray is on, as the shell reads it: " + policy);

    await press('#rail [data-act="home"][data-v="library"]');
    await press('[data-act="open"]');
    await press('#main tr.pick[data-id] [data-act="card-edit"]'); /* a row press only chooses it now; its edit glyph opens the reply's window */
    await settleOn(page, '!!document.querySelector(' + JSON.stringify(TITLE) + ')', { bound: 30000 });
    await page.evaluate((sel, v) => { const e = document.querySelector(sel); e.value = v; e.dispatchEvent(new Event("input", { bubbles: true })); }, TITLE, TYPED);
    await sleep(800);

    /* tqw1: the X hides, and a hide asks nothing. The question is given its time to come up before it is said not to have. */
    await press("#winClose");
    await hidden();
    await sleep(1500);
    const x1 = { asking: await asking(), running: running(), ...(await state()), written: diskTitle() };
    check(!x1.asking && x1.running && x1.seen === "hidden" && x1.field === TYPED && x1.written === 0,
      "tqw1 X with a reply's window holding typing: the window hides, nothing asked, the typing still held: " + JSON.stringify(x1));

    /* tqw2, tqw3: the tray's Quit over the hidden window, and Cancel */
    trayQuit();
    const q1 = { asking: await askUp() };
    await shown();
    Object.assign(q1, { running: running(), ...(await state()) });
    check(q1.asking && q1.running && q1.seen === "visible" && q1.shown && q1.field === TYPED,
      "tqw2 the tray's Quit with the window hidden: the window is shown with the close question and Studio still runs: " + JSON.stringify(q1));
    await press("#scStay");
    await sleep(800);
    const q2 = { running: running(), asking: await asking(), ...(await state()), written: diskTitle() };
    check(q2.running && !q2.asking && q2.seen === "visible" && q2.shown && q2.field === TYPED && q2.written === 0,
      "tqw3 Cancel: Studio stays, the typing still in the window, nothing written: " + JSON.stringify(q2));

    /* tqw4: the next X */
    await press("#winClose");
    await hidden();
    await sleep(1500);
    const x2 = { asking: await asking(), running: running(), ...(await state()), written: diskTitle() };
    check(!x2.asking && x2.running && x2.seen === "hidden" && x2.field === TYPED && x2.written === 0,
      "tqw4 the next X hides again, asking nothing, the typing still held: " + JSON.stringify(x2));

    /* tqw5: the tray's Quit, then Confirm */
    trayQuit();
    const q3 = await askUp();
    await page.evaluate(() => { const b = document.querySelector('[data-act="studio-close-go"]'); if (b) b.click(); }).catch(() => {});
    const gone = await Promise.race([exited, sleep(15000).then(() => false)]);
    check(q3 && gone && diskTitle() === 0,
      "tqw5 the tray's Quit again, then Confirm: the Studio process exits, and the typing given up was never written: "
      + JSON.stringify({ asked: q3, exited: gone, written: diskTitle() }));
  } finally {
    await studio.shut();
  }

  if (!keep) dropScratch(SCRATCH, "tray-quit-window");
  process.stdout.write("tray-quit-window  " + asserted + " assertion(s), " + failed + " failure(s)\n");
  process.exit(failed || asserted !== 6 ? 1 : 0);
}

main(process.argv.slice(2)).catch(e => {
  process.stderr.write("tray-quit-window  " + (e && e.stack ? e.stack : String(e)) + "\n");
  process.exit(2);
});
