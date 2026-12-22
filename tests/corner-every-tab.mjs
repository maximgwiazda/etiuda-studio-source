/* THE CORNER'S DISCS ON EVERY TAB WHERE THEY ARE OF USE, AND NO ACT OF A PAGE UNDER THEM.
 *
 *     node tests/corner-every-tab.mjs            CORNER_EVERY_TAB_ONLY=<id> runs one check (the plants use it)
 *
 * gate-kind: node
 *
 * The owner's rule: an action button relevant or conceivably useful from within a tab is there, and closing an editor never moves
 * the person to another tab. New card, Import and Publish act on the catalog on screen and stand on a catalog's tab alone; the
 * editors' button stands on every tab while any catalog holds a minimised editor; Home's Review counts what waits across the
 * catalogs. Headless Chrome on ui/index.html with window.STUDIO stubbed, no Electron window: every press is an element's own click(),
 * every rectangle is read from the page's layout. The catalogs a press opens are real drafts made in a scratch folder by
 * src/studio.mjs; the Review counts are studio:review-count, stubbed by folder.
 *
 *   ce1 with a card's window minimised on catalog A, the editors' button stands, counting 1, on Home's Overview, Library and Team,
 *       on Settings, Maintenance and New catalog, and on catalog B's tab; New card, Import and Publish stand on B's tab and on no
 *       other of those
 *   ce2 the button pressed on Settings, and on catalog B's tab, brings the person to A's tab with that window back in hand, not
 *       minimised (a minimised window cannot stand over another tab: its fields and acts are its catalog's)
 *   ce3 that window closed afterwards leaves the person on A's tab, at the section they were on
 *   ce4 Home's Review stands on the Overview, Library and Team with the count summed across the catalogs (3: two findings on B, one
 *       teammate's row on C, none on A) and not on Settings, Maintenance or New catalog, where nothing else stands either
 *   ce5 Home's Review pressed opens the first catalog waiting, in the band's order (B, after A with none), at its Review
 *   ce6 on each tab with a disc up (Home's three, Settings, Maintenance, New catalog), at 1280x800 and 900x560, the top of the page
 *       and every scroller of it at its foot: the box of the discs shown intersects no button, input, select, textarea or link of
 *       the page
 *   ce7 the Overview and Catalogs keep their full width while a disc stands: the same right padding as with none, and the room for the
 *       disc is at the page's foot
 *
 * Each plant below turns its check red in a scratch copy of the tree (tests/plant-copy.mjs). ETIUDA_PLANTS=off skips them and
 * counts each as skipped. Every word in the fixtures is invented. Exit 0 when every check holds, 1 when any fails.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";
import * as Studio from "../src/studio.mjs";
import { copyPlants } from "./plant-copy.mjs";
import { clearScratch, dropScratch } from "./scratch.mjs";

const SELF = fileURLToPath(import.meta.url);
const HERE = path.dirname(SELF);
const ROOT = path.resolve(HERE, "..");
const URL_ = "file:///" + path.join(ROOT, "ui", "index.html").replace(/\\/g, "/");
const SCRATCH = path.join(ROOT, "scratch", "corner-every-tab");
const ONLY = process.env.CORNER_EVERY_TAB_ONLY || "";
const executablePath = [process.env.ETIUDA_CHROME, "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe", "/usr/bin/google-chrome", "/usr/bin/chromium",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].filter(Boolean).find((p) => fs.existsSync(p));
if (!executablePath) { process.stderr.write("No Chrome browser found to drive\n"); process.exit(1); }

let checks = 0, fails = 0, skipped = 0;
function skip(line) { skipped++; process.stdout.write("  SKIP  " + line + "\n"); }
function check(ok, line, detail) {
  checks++;
  if (ok) process.stdout.write("  ok   " + line + "\n");
  else { fails++; process.stdout.write("  FAIL " + line + (detail !== undefined ? ": " + JSON.stringify(detail).slice(0, 2000) : "") + "\n"); }
}
const on = (id) => !ONLY || ONLY === id;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const wire = (p) => Promise.resolve(p).then((v) => JSON.parse(JSON.stringify(Object.assign({ error: null }, v))));

/** A page on Home's Overview with `cats` listed, `tabs` of them open, `reviews` by folder and `opens` by folder. */
async function boot(browser, w, h, o) {
  const page = await browser.newPage();
  await page.setViewport({ width: w, height: h });
  await page.emulateMediaFeatures([{ name: "prefers-color-scheme", value: "light" }]);
  await page.evaluateOnNewDocument((o) => {
    const base = {
      host: async () => ({ version: "0.1.0", tour: { offered: true, taken: true, at: 0 }, tabs: { open: o.tabs.map((d) => { const c = o.catalogs.find((x) => x.dir === d); return { dir: d, name: c.name, rev: c.rev }; }), on: "" } }),
      projects: async () => ({ root: "C:/studio", projects: o.catalogs, sample: "" }),
      teams: async () => ({ teams: [] }),
      reviewCount: async (dir) => Object.assign({ error: null, files: 0, flags: 0, findings: 0, drafts: 0 }, o.reviews[dir] || {}),
      aiSettings: async () => ({ error: null, provider: "", endpoint: "", model: "" }),
      rowFacts: async () => ({ error: null, changes: 0, checks: 0, findings: 0 }),
      open: async (dir) => o.opens[dir] || { error: "no such catalog" },
      archive: async () => ({ error: null, editions: [] }),
      changesSince: async () => ({ error: null, rev: 0, list: [] }),
      licence: async () => ({ error: null, licence: { status: "active" }, signIn: [] }),
      maintenance: async () => ({ error: null, health: {} }),
    };
    window.STUDIO = new Proxy(base, { get(t, k) {
      if (k in t) return t[k];
      if (typeof k !== "string" || k === "then") return undefined;
      return /^on[A-Z]/.test(k) ? () => {} : async () => ({ error: null });
    } });
  }, o);
  page.on("pageerror", (e) => process.stderr.write("pageerror " + e.message + "\n"));
  await page.goto(URL_, { waitUntil: "load" });
  await page.waitForSelector("#rail a", { timeout: 10000 });
  await page.waitForFunction(() => !document.querySelector(".e-launch-veil"), { timeout: 12000 }).catch(() => {});
  await page.addStyleTag({ content: "*,*::before,*::after{transition:none !important;animation:none !important}" });
  await page.waitForSelector("#main .pad.ov", { timeout: 8000 }).catch(() => {});
  await sleep(900);
  return page;
}
/** An act run as the page runs one: a press on an element carrying it, here one made for the press and taken away after. */
async function act(page, name, attrs) {
  await page.evaluate((name, attrs) => {
    const b = document.createElement("button");
    b.setAttribute("data-act", name);
    Object.keys(attrs || {}).forEach((k) => b.setAttribute(k, attrs[k]));
    b.style.cssText = "position:fixed;left:-99px;top:-99px";
    document.body.appendChild(b); b.click(); b.remove();
  }, name, attrs || {});
  await sleep(700);
}
const press = async (page, sel) => { const ok = await page.evaluate((s) => { const e = document.querySelector(s); if (e) e.click(); return !!e; }, sel); await sleep(900); return ok; };
/** Where the person is, and what the corner shows. */
const where = (page) => page.evaluate(() => {
  const shown = (s) => { const e = document.querySelector(s); if (!e || e.closest("#discs").hidden) return false;
    const cs = getComputedStyle(e); return cs.display !== "none" && cs.visibility === "visible" && e.getBoundingClientRect().width > 0; };
  const r = window.STUDIO_READY || {};
  return {
    screen: r.screen, tab: (document.querySelector("#tabs .tab.on[data-dir]") || { getAttribute: () => "" }).getAttribute("data-dir"),
    /* the windows as the page shows them: one standing over the page, or every one on the button, or none */
    eds: Array.from(document.querySelectorAll("#eds .edw")).some((e) => !e.closest("[hidden]") && getComputedStyle(e).display !== "none" && e.getBoundingClientRect().width > 0) ? "up"
      : shown("#discEds") ? "min" : "",
    disc: { eds: shown("#discEds"), count: (document.querySelector("#discEds .eb") || {}).textContent || "", review: shown("#discReview"),
      reviewSays: String((document.querySelector("#discReview") || {}).title || "").replace(/\u00a0/g, " "), newCard: shown("#discNew"), imp: shown("#discImport"), pub: shown("#discPublish") },
  };
});
const TABS = {
  overview: (page) => act(page, "home", { "data-v": "overview" }),
  library: (page) => act(page, "home", { "data-v": "library" }),
  team: (page) => act(page, "home", { "data-v": "team" }),
  settings: (page) => act(page, "to-screen", { "data-v": "settings" }),
  maintenance: (page) => act(page, "to-screen", { "data-v": "maintenance" }),
  newCatalog: (page) => act(page, "new"),
};

/** The box of the discs shown against every control of the page, at the top and with each of its scrollers at its foot. */
const COVERED = () => {
  const discs = Array.from(document.querySelectorAll("#discs .disc")).filter((e) => {
    const cs = getComputedStyle(e), r = e.getBoundingClientRect();
    return !document.querySelector("#discs").hidden && cs.display !== "none" && cs.visibility === "visible" && r.width > 0;
  }).map((e) => e.getBoundingClientRect());
  if (!discs.length) return { discs: 0, hit: [] };
  const box = { l: Math.min(...discs.map((r) => r.left)), t: Math.min(...discs.map((r) => r.top)), r: Math.max(...discs.map((r) => r.right)), b: Math.max(...discs.map((r) => r.bottom)) };
  const hit = [];
  const look = () => document.querySelectorAll("#main button, #main input, #main select, #main textarea, #main a").forEach((e) => {
    const cs = getComputedStyle(e);
    if (cs.visibility !== "visible" || cs.display === "none" || e.closest("[hidden]")) return;
    let r = e.getBoundingClientRect();
    if (!r.width || !r.height) return;
    /* what a scroller clips off is not on the page */
    let l = r.left, t = r.top, rr = r.right, bb = r.bottom;
    for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) {
      const ps = getComputedStyle(p);
      if (/(auto|scroll|hidden|clip)/.test(ps.overflow + ps.overflowX + ps.overflowY)) {
        const q = p.getBoundingClientRect();
        l = Math.max(l, q.left); t = Math.max(t, q.top); rr = Math.min(rr, q.right); bb = Math.min(bb, q.bottom);
      }
    }
    l = Math.max(l, 0); t = Math.max(t, 0); rr = Math.min(rr, innerWidth); bb = Math.min(bb, innerHeight);
    if (rr <= l || bb <= t) return;
    if (l < box.r && rr > box.l && t < box.b && bb > box.t) {
      const k = (e.getAttribute("data-act") || e.tagName) + " " + String(e.textContent || e.value || "").replace(/\s+/g, " ").trim().slice(0, 24);
      if (hit.indexOf(k) < 0) hit.push(k);
    }
  });
  const scrollers = [document.querySelector("#main")].concat(Array.from(document.querySelectorAll("#main *")))
    .filter((e) => e && e.scrollHeight > e.clientHeight + 1 && /(auto|scroll)/.test(getComputedStyle(e).overflowY));
  look();
  scrollers.forEach((s) => { s.scrollTop = s.scrollHeight; });
  look();
  scrollers.forEach((s) => { s.scrollTop = 0; });
  return { discs: discs.length, box, hit };
};

async function main() {
  clearScratch(SCRATCH);
  const root = path.join(SCRATCH, "projects");
  fs.mkdirSync(root, { recursive: true });
  const EN = [{ code: "en", name: "English" }];
  const made = [];
  for (const name of ["Harbour lamps", "Quay ropes", "Pier signs"]) made.push(await Studio.newProject(root, name, EN));
  const opens = {};
  for (const m of made) opens[m.dir] = await wire(Studio.openProject(m.dir));
  const cats = made.map((m, i) => ({ id: (opens[m.dir].project && opens[m.dir].project.id) || "c" + i, name: ["Harbour lamps", "Quay ropes", "Pier signs"][i],
    dir: m.dir, rev: 0, editions: 0, counts: { cards: 0 }, langs: ["en"], opened: "2026-11-20T10:00:00.000Z", edited: "2026-11-20T10:00:00.000Z" }));
  const [A, B, C] = cats;
  const O = { catalogs: cats, tabs: [A.dir, B.dir], opens, reviews: { [B.dir]: { findings: 2 }, [C.dir]: { files: 1 } } };
  const browser = await puppeteer.launch({ executablePath, headless: true, args: ["--hide-scrollbars", "--no-sandbox", "--allow-file-access-from-files"] });
  /** A page with a new card's window opened on A and minimised there. */
  const withMinimised = async (w, h, o) => {
    const page = await boot(browser, w || 1280, h || 800, o || O);
    await act(page, "to-project", { "data-dir": A.dir });
    await press(page, "#discNew");
    await press(page, '#eds [data-act="ed-min"]');
    return page;
  };
  try {
    if (on("ce1")) {
      const page = await withMinimised();
      const start = await where(page);
      const seen = {};
      for (const k of Object.keys(TABS)) { await TABS[k](page); seen[k] = await where(page); }
      await act(page, "to-project", { "data-dir": B.dir });
      seen.catalogB = await where(page);
      await page.close();
      const off = Object.keys(TABS).every((k) => seen[k].disc.eds && seen[k].disc.count === "1" && !seen[k].disc.newCard && !seen[k].disc.imp && !seen[k].disc.pub);
      const b = seen.catalogB.disc;
      check(start.eds === "min" && off && b.eds && b.count === "1" && b.newCard && b.imp && b.pub,
        "ce1 a card's window minimised on A: the editors' button stands, counting 1, on Overview, Library, Team, Settings, Maintenance, New catalog and B's tab; New card, Import and Publish on B's tab alone", { start, seen });
    }
    if (on("ce2")) {
      const page = await withMinimised();
      await TABS.settings(page);
      const before = await where(page);
      await press(page, "#discEds");
      const fromSettings = await where(page);
      await press(page, '#eds [data-act="ed-min"]');
      await act(page, "to-project", { "data-dir": B.dir });
      await press(page, "#discEds");
      const fromB = await where(page);
      await page.close();
      const back = (x) => x.tab === A.dir && x.screen === "cards" && x.eds === "up";
      check(before.screen === "settings-tab" && back(fromSettings) && back(fromB),
        "ce2 the editors' button pressed on Settings, and on B's tab, brings the person to A's tab with the window back in hand", { before, fromSettings, fromB });
    }
    if (on("ce3")) {
      const page = await withMinimised();
      await TABS.maintenance(page);
      await press(page, "#discEds");
      const up = await where(page);
      await press(page, '#eds [data-act="ed-x"]');
      await sleep(600);
      const after = await where(page);
      await page.close();
      check(up.tab === A.dir && up.eds === "up" && after.tab === A.dir && after.screen === up.screen && after.eds === "" && !after.disc.eds,
        "ce3 the window brought back and closed leaves the person on A's tab at the section they were on", { up, after });
    }
    if (on("ce4")) {
      const page = await boot(browser, 1280, 800, O);
      const seen = {};
      for (const k of Object.keys(TABS)) { await TABS[k](page); seen[k] = await where(page); }
      await page.close();
      const home = ["overview", "library", "team"].every((k) => seen[k].disc.review && seen[k].disc.reviewSays === "Review: 3" && !seen[k].disc.newCard && !seen[k].disc.eds);
      const away = ["settings", "maintenance", "newCatalog"].every((k) => !seen[k].disc.review && !seen[k].disc.eds && !seen[k].disc.newCard);
      check(home && away, "ce4 Home's Review stands on Overview, Library and Team saying Review: 3, the count across the catalogs, and nothing stands on Settings, Maintenance or New catalog", seen);
    }
    if (on("ce5")) {
      const page = await boot(browser, 1280, 800, O);
      await TABS.library(page);
      const before = await where(page);
      await press(page, "#discReview");
      await sleep(600);
      const after = await where(page);
      await page.close();
      check(before.disc.review && after.tab === B.dir && after.screen === "proposals",
        "ce5 Home's Review pressed opens the first catalog waiting in the band's order, B, at its Review", { before, after });
    }
    if (on("ce7")) {
      const page = await boot(browser, 1280, 800, O);
      const got = {};
      for (const k of ["overview", "library"]) {
        await TABS[k](page);
        got[k] = await page.evaluate(() => {
          const pad = document.querySelector("#main > .pad.projects"), cs = getComputedStyle(pad);
          const disc = document.querySelector("#discReview").getBoundingClientRect();
          return { discs: document.body.getAttribute("data-discs"), right: cs.paddingRight, left: cs.paddingLeft,
            foot: parseFloat(cs.paddingBottom), need: Math.ceil(innerHeight - disc.top) };
        });
      }
      await page.close();
      const ok = Object.values(got).every((r) => r.discs && r.right === r.left && r.foot >= r.need);
      check(ok, "ce7 the Overview and Catalogs keep their full width while the Review disc stands, with room for it at the foot", got);
    }
    if (on("ce6")) {
      const got = {};
      for (const [w, h] of [[1280, 800], [900, 560]]) {
        const page = await withMinimised(w, h);
        for (const k of Object.keys(TABS)) {
          await TABS[k](page);
          got[k + " " + w] = await page.evaluate(COVERED);
        }
        await page.close();
      }
      const ok = Object.values(got).every((r) => r.discs > 0 && r.hit.length === 0);
      check(ok, "ce6 on Home's three pages, Settings, Maintenance and New catalog, at 1280x800 and 900x560, the discs shown cover no button, input, select, textarea or link, at the top or with any scroller at its foot",
        Object.fromEntries(Object.entries(got).filter(([, r]) => !(r.discs > 0 && r.hit.length === 0))));
    }
  } finally {
    await browser.close();
    dropScratch(SCRATCH, "tests/corner-every-tab.mjs");
  }
}

const PLANTS_OFF = process.env.ETIUDA_PLANTS === "off";
function plantPhase() {
  if (ONLY) return;
  if (PLANTS_OFF) process.stdout.write("corner-every-tab: plants off (ETIUDA_PLANTS=off)" + String.fromCharCode(10));
  copyPlants({
    root: ROOT, self: SELF, label: "corner-every-tab", onlyVar: "CORNER_EVERY_TAB_ONLY", check, skip, timeout: 240000,
    plants: [
      /* the corner on a catalog's tab alone, as it was */
      { mark: "ce-every-tab", leg: "ce1", rel: "ui/app.js", line: "    box.hidden = !cat;" },
      /* the button pressed away from the editors' catalog going nowhere */
      { mark: "ce-away-open", leg: "ce2", rel: "ui/app.js", line: "    if (false) await openDir(t.dir);" },
      /* closing a window taking the person to Home */
      { mark: "ce-close-stays", leg: "ce3", rel: "ui/app.js", line: "    edBind(); ACTS[\"to-projects\"]();" },
      /* Home counting nothing that waits */
      { mark: "ce-home-count", leg: "ce4", rel: "ui/app.js", line: "    return [];" },
      /* Home's Review opening the catalog's cards */
      { mark: "ce-home-review", leg: "ce5", rel: "ui/app.js",
        line: "      if (S.screen !== \"project\") { const w = homeWaiting()[0]; if (w) await openToSection(w.dir, \"cards\"); return; }" },
      /* no gutter off a catalog's tab */
      { mark: "ce-gutter", leg: "ce6", rel: "ui/index.html", line: "#main > .pad.projects{}" },
    ],
  });
}
main().then(() => {
  plantPhase();
  process.stdout.write("#counts checks=" + checks + " skipped=" + skipped + " failed=" + fails + "\n");
  process.stdout.write(fails ? "corner-every-tab: " + fails + " of " + checks + " FAILED\n" : "corner-every-tab: all " + checks + " checks hold\n");
  process.exit(fails ? 1 : 0);
}).catch((e) => { process.stderr.write(String(e && e.stack || e) + "\n"); process.exit(2); });
