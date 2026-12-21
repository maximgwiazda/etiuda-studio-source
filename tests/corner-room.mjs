/* THE CORNER'S DISCS NEVER STAND OVER A ROW'S BUTTON THAT CANNOT BE SCROLLED OUT FROM UNDER THEM: node tests/corner-room.mjs
 *
 * gate-kind: node
 *
 * Headless Chrome on ui/index.html with tests/status-text.mjs's stub window.STUDIO (one two-language catalog), the Archive given
 * forty revisions and the catalog its languages' counts. Each catalog page whose rows carry buttons is opened at 900x640 and
 * 1440x640, its last row copied forty times, and every scroller on the page scrolled to its end; then a press at the centre of each
 * row's last button that stands inside the page and inside every box that scrolls it reaches that button, never a disc, and is drawn
 * whole, its right edge inside every box that clips it. Rows that
 * have scrolled out at the top, or under the column names and the category's row that stand while the list passes, are not pressed:
 * they stand wherever the scroll puts them. Review's stack has nothing decided in the
 * stub, so its Decided list is given rows in stkDoneHtml's markup first; Variables is given three rules by its own Add a rule.
 *   cr1 the Archive's revisions, Replies, Variables' rules, Catalog details' languages and Review's Decided, at 900x640: each page
 *       has a row, no press lands off its button or on a cut one, and in the Archive and Replies the last row's button is one pressed
 *   cr2 the same at 1440x640
 *   cr3 every page had at least one button pressed and drawn whole, at one width or the other (at 900 Variables' rules and the
 *       languages have scrolled out at the top by the end of the scroll), so a page that shows no button cannot pass
 * The plant cr-archive-rows empties the Archive's rows in a scratch copy and turns cr1 red (tests/plant-copy.mjs).
 *     CORNER_ROOM_ONLY=<id> reports one check (the plants use it)
 * Paths, Audit and Statistics are not here: their rows carry no button (ui/app.js paintPaths, paintAudit, paintStats).
 *
 * Node only, headless Chrome via puppeteer-core, no Electron window. Plants stay off.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";
import { copyPlants } from "./plant-copy.mjs";

const SELF = fileURLToPath(import.meta.url);
const ROOT = path.resolve(path.dirname(SELF), "..");
const ONLY = process.env.CORNER_ROOM_ONLY || "";
const URL_ = "file:///" + path.join(ROOT, "ui", "index.html").split(path.sep).join("/");
const executablePath = [process.env.ETIUDA_CHROME, "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe", "/usr/bin/google-chrome", "/usr/bin/chromium",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].filter(Boolean).find((p) => fs.existsSync(p));
if (!executablePath) { process.stderr.write("No Chrome browser found to drive\n"); process.exit(1); }

let checks = 0, fails = 0, skipped = 0;
const want = (line) => !ONLY || line.startsWith(ONLY + " ");
function skip(line) { skipped++; process.stdout.write("  SKIP " + line + "\n"); }
function check(ok, line, detail) {
  if (!want(line) && /^cr\d /.test(line)) return;
  checks++;
  if (ok) process.stdout.write("  ok   " + line + "\n");
  else { fails++; process.stdout.write("  FAIL " + line + (detail !== undefined ? ": " + JSON.stringify(detail) : "") + "\n"); }
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* The stub is status-text's own, read from its file, so the two legs stand on one catalog. */
const STX = fs.readFileSync(path.join(ROOT, "tests", "status-text.mjs"), "utf8");
const from = STX.indexOf("const bridge = (o) => `"), to = STX.indexOf("})();`;", from);
if (from < 0 || to < 0) { process.stderr.write("tests/status-text.mjs holds no bridge to read\n"); process.exit(2); }
const bridge = new Function("return " + STX.slice(from + "const bridge = ".length, to + "})();`".length))();
/* Forty revisions in the Archive, so its table runs past the window's foot, and the counts Catalog details' language rows read. */
const MORE = () => {
  const base = window.STUDIO;
  const editions = Array.from({ length: 40 }, (_, i) => ({ rev: i + 1, edition: "2026-10-" + String((i % 28) + 1).padStart(2, "0"),
    counts: { cards: 10 + i }, notes: "Notes " + (i + 1) }));
  const lang = (code, name, primary) => ({ code, name, active: true, primary, readable: true, held: true, cards: 2, intents: 2, cats: 1, pins: 0 });
  const open = async (...a) => Object.assign(await base.open(...a), { langs: { rows: [lang("en", "English", true), lang("pl", "Polski", false)],
    primary: "en", reads: "EN, PL", of: { cards: 2, intents: 2, cats: 1 } } });
  window.STUDIO = new Proxy({}, { get: (_t, k) => (k === "archive" ? async () => ({ editions }) : k === "open" ? open : base[k]) });
};
/* A row of Decided as stkDoneHtml writes it, for the stub's empty stack. */
const DECIDED = '<div class="stk-d stk-import" data-key="k"><span class="stk-st" aria-hidden="true"></span><span class="stk-dt">A decided reply</span>'
  + '<button type="button" class="stk-back" data-act="stk-back" data-key="k">Take back</button><span class="stk-dw">accepted</span></div>';
/* Each page by its rail row, and what a row is there. */
const PAGES = [["archive", "Archive", "#main tr.pick"], ["cards", "Replies", "#main tbody tr.pick"], ["variables", "Variables", "#main .vr-rule:not(.vr-other)"],
  ["settings", "Catalog details", '#main [data-ctx="lang"]'], ["proposals", "Review", "#stkDone .stk-d"]];

async function boot(browser, w, h) {
  const page = await browser.newPage();
  page.__errs = [];
  page.on("pageerror", (e) => page.__errs.push(e.message));
  await page.setViewport({ width: w, height: h });
  await page.emulateMediaFeatures([{ name: "prefers-color-scheme", value: "light" }, { name: "prefers-reduced-motion", value: "reduce" }]);
  await page.evaluateOnNewDocument(bridge({ w, h, theme: "light", lang: "en", dir: "C:/synth/sample-cat", update: false }));
  await page.evaluateOnNewDocument(MORE);
  await page.goto(URL_, { waitUntil: "load" });
  await page.waitForSelector('a[data-act="home"][data-v="library"]', { timeout: 20000 });
  await page.waitForFunction(() => !document.querySelector(".e-launch-veil"), { timeout: 10000 });
  await page.click('a[data-act="home"][data-v="library"]');
  await page.waitForSelector('[data-act="open"][data-dir], [data-act="to-project"][data-dir]', { timeout: 10000 });
  await page.click('[data-act="open"][data-dir], [data-act="to-project"][data-dir]');
  await page.waitForSelector('a[data-act="section"][data-v="paths"]', { timeout: 10000 });
  await sleep(300);
  return page;
}

/* One page: its last row copied forty times, every scroller at its end, and each row's last button that can be seen pressed at its centre. */
const pressRows = (page, sel, seed) => page.evaluate((sel, seed) => {
  const main = document.querySelector("#main");
  const done = seed && main.querySelector("#stkDone");
  if (done && !done.children.length) done.innerHTML = seed;
  const shown = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== "hidden"; };
  const found = Array.from(document.querySelectorAll(sel)).filter(shown);
  if (!found.length) return { found: 0, rows: 0, pressed: 0, whole: 0, foot: false, misses: [] };
  const last = found[found.length - 1];
  for (let i = 0; i < 40; i++) last.parentNode.insertBefore(last.cloneNode(true), last.nextSibling);
  const scrolls = (e) => /auto|scroll/.test(getComputedStyle(e).overflowY) && e.scrollHeight > e.clientHeight + 1;
  [main, ...main.querySelectorAll("*")].forEach((e) => { if (scrolls(e)) e.scrollTop = e.scrollHeight; });
  const rows = Array.from(document.querySelectorAll(sel)).filter(shown);
  const misses = [];
  let pressed = 0, whole = 0, foot = false;
  for (const row of rows) {
    const bs = Array.from(row.querySelectorAll("button")).filter(shown);
    const b = bs[bs.length - 1];
    if (!b) continue;
    const r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    let seen = x >= 0 && y >= 0 && x <= innerWidth && y <= innerHeight;
    for (let a = b.parentElement; seen && a; a = a.parentElement) {
      if (a !== main && !scrolls(a)) continue;
      const q = a.getBoundingClientRect();
      if (x < q.left || x > q.right || y < q.top || y > q.bottom) seen = false;
      if (a === main) break;
    }
    if (!seen) continue;
    /* under a heading that stands while the list passes: the row has scrolled out, as one above the box has */
    const over = document.elementFromPoint(x, y), stuck = over && over.closest("th, tr.cat > td");
    if (stuck && !row.contains(stuck) && getComputedStyle(stuck).position === "sticky") continue;
    pressed++;
    if (row === rows[rows.length - 1]) foot = true;
    const was = misses.length;
    /* and drawn whole: no box that clips it, a pane or the page, cuts its right edge */
    for (let a = b.parentElement; a && a !== document.body; a = a.parentElement) {
      if (getComputedStyle(a).overflowX === "visible") continue;
      const q = a.getBoundingClientRect(), cut = Math.round(r.right - q.right);
      if (cut > 1) { misses.push({ button: b.textContent.trim().slice(0, 30), cut, by: a.tagName + "." + String(a.className).slice(0, 30) }); break; }
    }
    const at = document.elementFromPoint(x, y);
    if (!at || !(at === b || b.contains(at))) misses.push({ button: b.textContent.trim().slice(0, 30), x: Math.round(x), y: Math.round(y),
      at: at ? (at.closest(".disc") ? "disc " + at.closest(".disc").id : at.tagName + "." + String(at.className).slice(0, 30)) : null });
    if (misses.length === was) whole++;
  }
  return { found: found.length, rows: rows.length, pressed, whole, foot, misses };
}, sel, seed || "");

async function main() {
  const browser = await puppeteer.launch({ executablePath, headless: true, args: ["--hide-scrollbars", "--no-sandbox", "--allow-file-access-from-files"] });
  try {
    const whole = {};
    for (const [id, w, h] of [["cr1", 900, 640], ["cr2", 1440, 640]]) {
      const page = await boot(browser, w, h);
      const seen = {};
      for (const [v, name, sel] of PAGES) {
        await page.click('a[data-act="section"][data-v="' + v + '"]');
        await sleep(v === "variables" ? 1500 : 700);
        if (v === "variables") for (let i = 0; i < 3; i++) { await page.evaluate(() => { const a = document.querySelector('#main [data-act="vr-rule-add"]'); if (a) a.click(); }); await sleep(300); }
        seen[name] = await pressRows(page, sel, v === "proposals" ? DECIDED : "");
      }
      /* every page showed a row of its own before any was copied, and no press missed */
      const bad = Object.entries(seen).filter(([k, s]) => s.found < 1 || s.misses.length || (!s.foot && (k === "Archive" || k === "Replies")));
      Object.entries(seen).forEach(([k, s]) => { whole[k] = (whole[k] || 0) + s.whole; });
      check(!bad.length && !page.__errs.length,
        id + " at " + w + "x" + h + ", each page has a row, and scrolled to its end a press at the centre of every row's last button reaches that button, never a disc, and the button is drawn whole"
        + " (the Archive's revisions, Replies, Variables' rules, Catalog details' languages, Review's Decided)",
        { bad: Object.fromEntries(bad), pressed: Object.fromEntries(Object.entries(seen).map(([k, s]) => [k, s.pressed])), errors: page.__errs.slice(0, 3) });
      await page.close();
    }
    const none = PAGES.map(([, name]) => name).filter((name) => !whole[name]);
    check(!none.length, "cr3 every page had at least one button pressed and drawn whole, at 900 or at 1440", { none, whole });
  } finally {
    await browser.close();
  }
}

/* The plant: the Archive drawing no revision, so the page has no row to walk. */
function plantPhase() {
  if (ONLY) return;
  copyPlants({
    root: ROOT, self: SELF, label: "corner-room", onlyVar: "CORNER_ROOM_ONLY", check, skip, timeout: 240000,
    plants: [{ mark: "cr-archive-rows", leg: "cr1", rel: "ui/app.js", line: "    const eds = [];" }],
  });
}

main().then(() => {
  plantPhase();
  process.stdout.write("#counts checks=" + checks + " failures=" + fails + " skipped=" + skipped + "\n");
  process.exit(fails || !checks ? 1 : 0);
}).catch((err) => {
  process.stderr.write(String(err && err.stack || err) + "\n");
  process.exit(2);
});
