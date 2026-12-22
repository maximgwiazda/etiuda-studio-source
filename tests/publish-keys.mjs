/* THE PUBLISH WINDOW'S KEYS WITH ITS LIST OF CHANGES, IN A REAL LAYOUT: focus and keys, which the stand-in cannot hold.
 *
 *     node tests/publish-keys.mjs
 *
 * Headless Chrome on ui/index.html and ui/app.js, a stub window.STUDIO whose catalog verbs are the real ones (src/studio.mjs)
 * on an invented catalog in scratch, published once and then changed. Publish itself is recorded and refused, so nothing goes out.
 *   kb1  a mouse press on a count, and on an Undo in its list, leaves the focus where it was, and Enter then publishes
 *   kb2  a count reached by the keyboard takes Enter for itself: its list shuts, and nothing is published
 *   kb3  Escape shuts the open list first, then the window
 *   kb4  after an Undo the note being written is kept and the counts are read again
 *   kb5  a catalog on no team: its counts stand in a grid of two columns, two rows of counts, and "as in rev" alone under them,
 *        in English and in Polish
 *   kb6  the list of changes scrolls inside its own box, with no cap on its rows
 *   kb7  a change of 5,000 replies: its count pressed paints every row within a bound, and the list scrolls inside its box
 *
 * PUBLISH_KEYS_HTML=<a copy of ui/index.html beside its scripts> runs the legs on another page.
 *
 * Node only, headless Chrome via puppeteer-core, no Electron window. Exit 0 when every check holds, 1 when any fails; with no
 * Chrome to drive, every check is counted skipped and the leg exits 0.
 */
import "./licensed-env.mjs";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";
import * as Engine from "../src/engine.mjs";
import * as S from "../src/studio.mjs";
import { clearScratch, dropScratch } from "./scratch.mjs";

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
  await S.setPublishFolder(dir, share);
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
  await S.setPublishFolder(dir, share);
  await S.publishProject(dir, { now: "2026-12-09T10:20:00.000Z" });
  await S.retireCards(dir, d.cards.map((c) => c.id));
  return dir;
}

async function boot(browser, root, dir, how) {
  const team = !how || how.team !== false, lang = (how && how.lang) || "en";
  const page = await browser.newPage();
  await page.setViewport({ width: 1366, height: 900 });
  await page.exposeFunction("__real", async (name, args) => {
    if (name === "open") return wire(S.openProject(args[0]).then((o) => { if (team) o.project.teams = [{ team: "t-0123456789abcdef" }]; return o; }));
    if (name === "projects") return wire(S.listProjects(root));
    return wire(S[name](...args));
  });
  await page.evaluateOnNewDocument((dir, team, lang) => {
    window.__inflight = 0;
    window.__published = [];
    const real = (name) => async (...args) => { window.__inflight++; try { return await window.__real(name, args); } finally { window.__inflight--; } };
    const base = {
      host: async () => ({ version: "0.1.0", uiLang: lang, tour: { offered: true, taken: true, at: 0 }, lang: lang === "en" ? "" : lang }),
      projects: real("projects"),
      open: real("open"),
      publishPlan: real("publishPlan"),
      changesSince: real("changesSince"),
      undoChange: real("undoChange"),
      teams: async () => ({ teams: [{ id: "t-0123456789abcdef", name: "North quay", projects: team ? [{ id: "harbour", dir, name: "Harbour lamps" }] : [], teammates: [] }] }),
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
  }, dir, team, lang);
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
/** The publish window, opened by its disc. */
async function openPublish(page) {
  await page.evaluate(() => document.querySelector("#discPublish").click());
  await until(page, () => !!document.querySelector('#dlg [data-act="do-publish"]'), "the publish window");
  await idle(page);
  await new Promise((r) => setTimeout(r, 1100)); /* Confirm takes no press for the window's first second */
}
const look = (page) => page.evaluate(() => {
  const a = document.activeElement;
  return {
    active: a ? (a.id || a.getAttribute("data-act") || a.tagName) : "",
    cover: !!document.querySelector("#dlg [data-act=\"do-publish\"]"),
    list: !!document.querySelector("#pwcList"),
    open: Array.from(document.querySelectorAll("#dlg .pwc-cnt")).filter((b) => b.getAttribute("aria-expanded") === "true").map((b) => b.getAttribute("data-k")),
    counts: Array.from(document.querySelectorAll("#dlg .pwc-cnt")).map((b) => b.getAttribute("data-k") + ":" + b.textContent.replace(/\s+/g, " ").trim()),
    published: window.__published.length,
  };
});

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
    await openPublish(page);
    const before = await look(page);
    await page.click('#dlg .pwc-cnt[data-k="c"]');
    await idle(page);
    const opened = await look(page);
    await page.hover('#dlg .pwc-list [data-act="pr-undo"]');
    await page.mouse.down();
    const held = await look(page);
    await page.mouse.up();
    await page.mouse.move(2, 2);
    await page.keyboard.press("Enter");
    await idle(page);
    const after = await look(page);
    check(opened.list && opened.open.join() === "c" && opened.active === before.active && held.active === before.active && after.published === 1,
      "kb1 a mouse press on a count, and on an Undo in its list, leaves the focus where it was, and Enter then publishes",
      { before: before.active, opened, held: held.active, published: after.published });
    await page.close();

    /* ---- kb2 and kb3 ---- */
    page = await boot(browser, root, dir);
    await openPublish(page);
    await page.focus('#dlg .pwc-cnt[data-k="c"]');
    await page.keyboard.press("Enter");
    await idle(page);
    const k1 = await look(page);
    await page.focus('#dlg .pwc-cnt[data-k="c"]');
    await page.keyboard.press("Enter");
    await idle(page);
    const k2 = await look(page);
    check(k1.open.join() === "c" && k1.list && k2.open.length === 0 && !k2.list && k2.published === 0 && k2.cover,
      "kb2 a count reached by the keyboard takes Enter for itself: its list opens and shuts, and nothing is published", { k1, k2 });
    await page.click('#dlg .pwc-cnt[data-k="c"]');
    await idle(page);
    await page.keyboard.press("Escape");
    await idle(page);
    const e1 = await look(page);
    await page.keyboard.press("Escape");
    await idle(page);
    const e2 = await look(page);
    check(e1.cover && !e1.list && e1.open.length === 0 && !e2.cover,
      "kb3 Escape shuts the open list first, then the window", { e1, e2 });
    await page.close();

    /* ---- kb4 ---- */
    page = await boot(browser, root, dir);
    await openPublish(page);
    const note = "The courier price rose.";
    await page.focus("#dlg textarea[data-lead]");
    await page.keyboard.type(note);
    await page.click('#dlg .pwc-cnt[data-k="c"]');
    await idle(page);
    const u0 = await look(page);
    await page.click('#dlg .pwc-list [data-act="pr-undo"]');
    await idle(page);
    const u1 = await look(page);
    const kept = await page.evaluate(() => (document.querySelector("#dlg textarea[data-lead]") || {}).value || "");
    check(kept === note && u0.counts.join() !== u1.counts.join() && u1.cover && u1.published === 0,
      "kb4 after an Undo the note being written is kept and the counts are read again", { kept, u0: u0.counts, u1: u1.counts });
    /* ---- kb6 ---- */
    await page.click('#dlg .pwc-cnt[data-k="o"]');
    await idle(page);
    const box = await page.evaluate(() => {
      const l = document.querySelector("#pwcList"), s = l && getComputedStyle(l);
      return l ? { overflowY: s.overflowY, maxHeight: s.maxHeight } : null;
    });
    check(!!box && (box.overflowY === "auto" || box.overflowY === "scroll") && box.maxHeight !== "none",
      "kb6 the list of changes scrolls inside its own box, with no cap on its rows", box);
    await page.close();

    /* ---- kb5 ---- */
    const grids = {};
    for (const lang of ["en", "pl"]) {
      page = await boot(browser, root, dir, { team: false, lang });
      await page.evaluate(() => document.querySelector("#discPublish").click());
      await until(page, () => !!document.querySelector("#dlg [data-pr-draft] .pwc-legend"), "the no-team window's counts");
      await idle(page);
      grids[lang] = await page.evaluate(() => Array.from(document.querySelectorAll("#dlg [data-pr-draft] .pwc-legend > *"))
        .map((e) => ({ e, r: e.getBoundingClientRect() })).filter((x) => x.r.width > 0)
        /* where the words start, not the box: a count that is a button sits out by its own padding */
        .map(({ e, r }) => { const g = document.createRange(); g.selectNodeContents(e); return { e, r, x: g.getBoundingClientRect().left }; })
        .map(({ e, r, x }) => ({ as: e.classList.contains("pwc-as"), text: e.textContent.trim(), l: Math.round(x), y: Math.round((r.top + r.bottom) / 2),
          t: Math.round(r.top), b: Math.round(r.bottom) })));
      await page.close();
    }
    const near = (x, y, d) => Math.abs(x - y) <= d;
    const gridOk = (g) => {
      const c = g.filter((x) => !x.as), as = g.filter((x) => x.as);
      return c.length === 4 && as.length === 1 && g[g.length - 1].as
        && near(c[0].y, c[1].y, 4) && near(c[2].y, c[3].y, 4) && c[2].y > c[0].y + 8
        && near(c[0].l, c[2].l, 2) && near(c[1].l, c[3].l, 2) && c[1].l > c[0].l + 20
        && as[0].t >= Math.max(...c.map((x) => x.b)) - 4 && near(as[0].l, c[0].l, 10);
    };
    check(gridOk(grids.en) && gridOk(grids.pl),
      "kb5 a catalog on no team: its counts stand in a grid of two columns, two rows of counts, and \"as in rev\" alone under them,"
      + " in English and in Polish", grids);

    /* ---- kb7 ---- */
    const bigRoot = path.join(SCRATCH, "big");
    fs.mkdirSync(bigRoot, { recursive: true });
    const bigDir = await bigCatalog(bigRoot);
    page = await boot(browser, bigRoot, bigDir);
    await openPublish(page);
    const big = await page.evaluate(async () => {
      const b = document.querySelector('#dlg .pwc-cnt[data-k="r"]');
      if (!b) return null;
      const t0 = performance.now();
      b.click();
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      const ms = performance.now() - t0;
      const l = document.querySelector("#pwcList");
      return { ms: Math.round(ms), rows: l ? l.querySelectorAll(".pwc-chg").length : 0, scrolls: !!l && l.scrollHeight > l.clientHeight,
        box: l ? Math.round(l.clientHeight) : 0, view: innerHeight };
    });
    check(!!big && big.rows === BIG && big.ms <= BIG_MS && big.scrolls && big.box < big.view,
      "kb7 a change of " + BIG + " replies: its count pressed paints every row within " + BIG_MS + " ms, and the list scrolls inside its box", big);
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
