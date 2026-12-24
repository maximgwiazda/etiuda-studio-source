/* THE PUBLISH WINDOW'S KEYS AND ITS LIST OF CHANGES, IN A REAL LAYOUT: focus, keys and scrolling, which the stand-in cannot hold.
 *
 *     node tests/publish-keys.mjs
 *
 * Headless Chrome on ui/index.html and ui/app.js, a stub window.STUDIO whose catalog verbs are the real ones (src/studio.mjs)
 * on an invented catalog in scratch, published once and then changed. Publish itself is recorded and refused, so nothing goes out.
 *   kb1  opened by its round button the window has the keyboard; Enter in its first second publishes nothing, and after it publishes once
 *   kb2  an Undo reached by the keyboard takes Enter for itself: its change goes, nothing is published and the keyboard stays in the window
 *   kb3  in the note Enter is a new line, and Ctrl+Enter publishes with the note
 *   kb4  after an Undo the note being written is kept and the changes are counted again
 *   kb5  Escape closes the window, and opened again it still holds the note
 *   kb6  what does not fit scrolls inside the window, whose foot stays in sight
 *   kb7  a change of 5,000 replies opens with six and the press that shows all; that press paints every row within a bound, and the
 *        list scrolls inside the window
 *
 * PUBLISH_KEYS_HTML=<a copy of ui/index.html beside its scripts> runs the legs on another page.
 *
 * Node only, headless Chrome via puppeteer-core, no Electron window. Exit 0 when every check holds, 1 when any fails; with no
 * Chrome to drive, every check is counted skipped and the leg exits 0.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";
import * as Engine from "../src/engine.mjs";
import * as S from "../src/studio.mjs";
import { clearScratch, dropScratch } from "./scratch.mjs";
import { setFolder } from "./plain-publish.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const HTML_FILE = process.env.PUBLISH_KEYS_HTML ? path.resolve(process.env.PUBLISH_KEYS_HTML) : path.join(ROOT, "ui", "index.html");
const SCRATCH = path.join(ROOT, "scratch", "publish-keys");
const EXPECTED = 7;

const CHROME_PATHS = [
  process.env.ETIUDA_CHROME,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
].filter(Boolean);
const executablePath = CHROME_PATHS.find((p) => fs.existsSync(p));
if (!executablePath) {
  process.stdout.write("  SKIP every leg: no Chrome browser found to drive\n#counts checks=0 skipped=" + EXPECTED + " failed=0 expected=" + EXPECTED + "\n");
  process.exit(0);
}

let asserted = 0, failed = 0;
function check(cond, line, detail) {
  asserted++;
  if (cond) process.stdout.write("  ok   " + line + "\n");
  else { failed++; process.stdout.write("  FAIL " + line + (detail === undefined ? "" : ": " + JSON.stringify(detail)) + "\n"); }
}
const wire = (p) => Promise.resolve(p)
  .then((v) => JSON.parse(JSON.stringify(Object.assign({ error: null }, v))))
  .catch((e) => ({ error: e && e.message ? e.message : String(e), said: (e && e.said) || null }));
const WAIT_MS = 8000;
async function until(page, fn, what, arg) {
  try { await page.waitForFunction(fn, { timeout: WAIT_MS, polling: "raf" }, arg); }
  catch (e) { throw new Error("waited " + WAIT_MS + " ms for " + what); }
}
/** Every host call answered and two frames drawn since. */
async function idle(page) {
  await until(page, () => !window.__inflight, "the host calls to answer");
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
}

/* ---- the catalog: invented words, two languages, published once and then changed ---- */
const two = (s) => { const [en, pl] = s.split("|"); return { en, pl }; };
async function catalog(root) {
  const dir = (await S.newProject(root, "Harbour lamps", [{ code: "en", name: "English" }, { code: "pl", name: "Polski" }])).dir;
  const shelf = (await S.addTag(dir, "shelf", two("Delivery|Dostawa"))).tag.id;
  const id = {};
  for (const [t, b] of [["Courier costs|Koszt kuriera", "Courier delivery costs 18 PLN.|Dostawa kurierem kosztuje 18 PLN."],
    ["Parcel lockers|Paczkomaty", "A locker keeps the parcel for two days.|Paczkomat trzyma paczkę przez dwa dni."]]) {
    const T2 = two(t), B2 = two(b);
    id[T2.en] = (await S.addCard(dir, shelf, T2.en, B2.en, "plain", { title: T2, body: B2 })).card.id;
  }
  const share = path.join(root, "share");
  fs.mkdirSync(share, { recursive: true });
  await setFolder(dir, share);
  await S.publishProject(dir, { now: "2026-12-09T10:20:00.000Z" });
  await S.saveCard(dir, id["Courier costs"], { body: two("Courier delivery costs 22 PLN.|Dostawa kurierem kosztuje 22 PLN.") });
  await S.saveCard(dir, id["Parcel lockers"], { body: two("A locker keeps the parcel for three days.|Paczkomat trzyma paczkę przez trzy dni.") });
  await S.renameTag(dir, shelf, two("Delivery and pickup|Dostawa i odbiór"));
  return dir;
}

/* 5,000 replies in one language, published, then retired in one change: the list's largest case. Written as one draft, since a
   reply at a time would take minutes. */
const BIG = 5000, BIG_MS = 1500;
async function bigCatalog(root) {
  const dir = (await S.newProject(root, "Harbour lamps", [{ code: "en", name: "English" }])).dir;
  const shelf = (await S.addTag(dir, "shelf", { en: "Questions" })).tag.id;
  const first = (await S.addCard(dir, shelf, "Lamp question 1", "Answer 1 about a lamp, its bulb and its brass.")).card;
  const F = await Engine.format();
  const at = path.join(dir, "draft.json"), d = JSON.parse(fs.readFileSync(at, "utf8"));
  const shape = d.cards.find((c) => c.id === first.id);
  for (let i = 2; i <= BIG; i++) {
    const c = JSON.parse(JSON.stringify(shape));
    c.id = "c-" + String(i).padStart(32, "0");
    c.title = { en: "Lamp question " + i };
    c.body = { en: "Answer " + i + " about a lamp, its bulb and its brass." };
    d.cards.push(c);
  }
  delete d.hash; delete d.sig; d.hash = F.contentHash(d);
  fs.writeFileSync(at, JSON.stringify(d, null, 1) + "\n", "utf8");
  const share = path.join(root, "share");
  fs.mkdirSync(share, { recursive: true });
  await setFolder(dir, share);
  await S.publishProject(dir, { now: "2026-12-09T10:20:00.000Z" });
  await S.retireCards(dir, d.cards.map((c) => c.id));
  return dir;
}

async function boot(browser, root, dir) {
  const page = await browser.newPage();
  await page.setViewport({ width: 1366, height: 900 });
  await page.exposeFunction("__real", async (name, args) => {
    if (name === "open") return wire(S.openProject(args[0]).then((o) => { o.project.teams = [{ team: "t-0123456789abcdef" }]; return o; }));
    if (name === "projects") return wire(S.listProjects(root));
    if (name === "publishPlan") return wire(S.publishPlan(args[0]).then((p) => Object.assign(p, { licence: null, teams: [{ team: "t-0123456789abcdef", relay: true }] })));
    return wire(S[name](...args));
  });
  await page.evaluateOnNewDocument((dir) => {
    window.__inflight = 0;
    window.__published = [];
    const real = (name) => async (...args) => { window.__inflight++; try { return await window.__real(name, args); } finally { window.__inflight--; } };
    const base = {
      host: async () => ({ version: "0.1.0", uiLang: "en", tour: { offered: true, taken: true, at: 0 }, lang: "" }),
      projects: real("projects"),
      open: real("open"),
      publishPlan: real("publishPlan"),
      changesSince: real("changesSince"),
      undoChange: real("undoChange"),
      teams: async () => ({ teams: [{ id: "t-0123456789abcdef", name: "North quay", projects: [{ id: "harbour", dir, name: "Harbour lamps" }], teammates: [] }] }),
      desks: async () => ({ error: null, desks: [] }),
      publish: async (d, o) => { window.__published.push(o || {}); return { error: "Held by the leg: nothing is published." }; },
      onMaximized: () => {}, onTrayGo: () => {}, onOpenDir: () => {}, onTask: () => {},
      onTeamMoved: () => {}, onRelayLapse: () => {}, onRelaySyncNote: () => {},
    };
    window.STUDIO = new Proxy(base, {
      get(t, k) {
        if (k in t) return t[k];
        if (typeof k !== "string" || k === "then") return undefined;
        return /^on[A-Z]/.test(k) ? () => {} : async () => ({ error: null });
      },
    });
  }, dir);
  page.on("pageerror", (e) => { if (process.env.PUBLISH_KEYS_DEBUG) process.stderr.write("pageerror " + e.message + "\n"); });
  await page.goto("file:///" + HTML_FILE.replace(/\\/g, "/"), { waitUntil: "load" });
  await page.waitForSelector("#rail a", { timeout: WAIT_MS });
  await until(page, () => !document.querySelector(".e-launch-veil"), "the launch veil to lift");
  await page.evaluate(() => document.querySelector('#rail [data-act="home"][data-v="library"]').click());
  await page.waitForSelector('#main [data-act="open"]', { timeout: WAIT_MS });
  await page.evaluate(() => document.querySelector('#main [data-act="open"]').click());
  await until(page, () => !!document.querySelector('#rail a[data-v="proposals"]'), "the catalog to open");
  await idle(page);
  return page;
}
const PW = '.edw[data-kind="publish"]';
/** The publish window, opened by its round button; `soon` leaves the button's first second to the leg. */
async function openPublish(page, soon) {
  await page.evaluate(() => document.querySelector("#discPublish").click());
  await until(page, (q) => { const e = document.querySelector(q + ' [data-act="do-publish"]'); return !!e && e.getClientRects().length > 0; }, "the publish window", PW);
  await idle(page);
  if (!soon) await new Promise((r) => setTimeout(r, 1100));
}
async function section(page, name) {
  await page.click(PW + ' .edp-s[data-sec="' + name + '"]');
  await idle(page);
}
const look = (page) => page.evaluate((q) => {
  const a = document.activeElement, w = document.querySelector(q), up = !!w && w.getClientRects().length > 0;
  return {
    up, inside: up && w.contains(a), changes: up ? w.querySelectorAll(".pb-c").length : -1,
    says: up ? (w.querySelector('.edp-s[data-sec="changes"]') || w).textContent.replace(/\s+/g, " ").trim() : "",
    published: window.__published.length,
  };
}, PW);

async function main() {
  clearScratch(SCRATCH);
  const root = path.join(SCRATCH, "projects");
  fs.mkdirSync(root, { recursive: true });
  const t0 = Date.now();
  let ranAll = false;
  const browser = await puppeteer.launch({ executablePath, headless: true, args: ["--hide-scrollbars", "--no-sandbox", "--allow-file-access-from-files"] });
  try {
    const dir = await catalog(root);
    let page = await boot(browser, root, dir);

    /* ---- kb1 ---- */
    await openPublish(page, true);
    const k0 = await look(page);
    await page.keyboard.press("Enter");
    await idle(page);
    const early = await look(page);
    await new Promise((r) => setTimeout(r, 1100));
    await page.keyboard.press("Enter");
    await until(page, () => window.__published.length > 0, "the press");
    await idle(page);
    const k1 = await look(page);
    check(k0.inside && early.published === 0 && k1.published === 1 && k1.up,
      "kb1 the window opened by its round button has the keyboard; Enter in its first second publishes nothing, and after it publishes once", { k0, early, k1 });
    await page.close();

    /* ---- kb2 ---- */
    page = await boot(browser, root, dir);
    await openPublish(page);
    const u0 = await look(page);
    await page.focus(PW + ' [data-act="pr-undo"]');
    await page.keyboard.press("Enter");
    await until(page, (n) => document.querySelectorAll('.edw[data-kind="publish"] .pb-c').length < n, "the change to go", u0.changes);
    await idle(page);
    const u1 = await look(page);
    check(u0.changes > 1 && u1.changes === u0.changes - 1 && u1.published === 0 && u1.inside,
      "kb2 an Undo reached by the keyboard takes Enter for itself: its change goes, nothing is published, and the keyboard stays in the window", { u0, u1 });

    /* ---- kb3, kb4 and kb5 ---- */
    const note = "The courier price rose.", BOX = PW + ' textarea[data-pb-note="en"]';
    await section(page, "note");
    await page.focus(BOX);
    await page.keyboard.type(note);
    await section(page, "changes");
    const n0 = await look(page);
    await page.click(PW + ' [data-act="pr-undo"]');
    await until(page, (n) => document.querySelectorAll('.edw[data-kind="publish"] .pb-c').length < n, "the second change to go", n0.changes);
    await idle(page);
    const n1 = await look(page), valueOf = () => page.evaluate((q) => (document.querySelector(q) || {}).value || "", BOX);
    check(await valueOf() === note && n0.says !== n1.says && n1.published === 0,
      "kb4 after an Undo the note being written is kept and the changes are counted again", { value: await valueOf(), before: n0.says, after: n1.says });
    await page.keyboard.press("Escape");
    await idle(page);
    const shut = await look(page);
    await openPublish(page);
    check(!shut.up && await valueOf() === note, "kb5 Escape closes the window, and opened again it still holds the note", { shut, value: await valueOf() });
    await section(page, "note");
    await page.focus(BOX);
    await page.keyboard.down("Control"); await page.keyboard.press("End"); await page.keyboard.up("Control");
    await page.keyboard.press("Enter");
    await page.keyboard.type("Twice.");
    const typed = await look(page);
    await page.keyboard.down("Control"); await page.keyboard.press("Enter"); await page.keyboard.up("Control");
    await until(page, () => window.__published.length > 0, "the press from the note");
    await idle(page);
    const sent = await page.evaluate(() => window.__published[0]);
    check(typed.published === 0 && !!sent.leadNotes && sent.leadNotes.en === note + "\nTwice.",
      "kb3 in the note Enter is a new line, and Ctrl+Enter publishes with the note", { typed: typed.published, sent });
    await page.close();

    /* ---- kb7 ---- */
    const bigRoot = path.join(SCRATCH, "big");
    fs.mkdirSync(bigRoot, { recursive: true });
    const bigDir = await bigCatalog(bigRoot);
    page = await boot(browser, bigRoot, bigDir);
    await openPublish(page);
    const few = await look(page);
    const big = await page.evaluate(async (q) => {
      const b = document.querySelector(q + ' [data-act="pb-all"]');
      if (!b) return null;
      const t0 = performance.now();
      b.click();
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      const ms = performance.now() - t0;
      let l = document.querySelector(q + " .pb-cs"), rows = l ? l.querySelectorAll(".pb-c").length : 0;
      while (l && !l.matches(q) && !(l.scrollHeight > l.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(l).overflowY))) l = l.parentElement;
      const w = document.querySelector(q), foot = w.querySelector(".foot").getBoundingClientRect();
      return { ms: Math.round(ms), rows, scrolls: !!l && !l.matches(q), box: l ? Math.round(l.clientHeight) : 0, foot: Math.round(foot.bottom), view: innerHeight };
    }, PW);
    check(!!big && big.scrolls && big.box < big.view && big.foot <= big.view, "kb6 what does not fit scrolls inside the window, whose foot stays in sight", big);
    check(!!big && few.changes === 6 && big.rows === BIG && big.ms <= BIG_MS,
      "kb7 a change of " + BIG + " replies opens with six; the press that shows all paints every row within " + BIG_MS + " ms", { few: few.changes, big });
    await page.close();
    ranAll = true;
  } catch (e) {
    asserted++; failed++;
    process.stdout.write("  FAIL threw: " + (e && e.stack ? e.stack : e) + "\n");
  } finally {
    await browser.close();
    dropScratch(SCRATCH, "tests/publish-keys.mjs");
  }
  const ran = asserted - (failed && !ranAll ? 1 : 0);
  check(ranAll, "kb0 every leg ran: " + ran + " of " + EXPECTED);
  process.stdout.write("\n" + (asserted - failed) + " of " + asserted + " hold, " + failed + " fail (" + (Date.now() - t0) + " ms)\n");
  process.exit(failed ? 1 : 0);
}
main();
