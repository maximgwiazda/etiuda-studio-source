/* THE OVERVIEW AS THE CANVAS, held where the eye reads it (the product designer's handoff of 2026-11-29; the test architect's launch
 * gate of the same morning, points 2 and 3).
 *
 *     node tests/overview-canvas.mjs            OVERVIEW_CANVAS_ONLY=<id> runs one check (the plants use it)
 *
 * gate-kind: node
 *
 * Headless Chrome on ui/index.html with window.STUDIO stubbed, no Electron window and no input from outside the page: every press
 * is the element's own click(), every number is read from the page's layout. Catalogs and teams are invented; the catalogs a
 * press opens are real drafts made in a scratch folder by src/studio.mjs, so a chip lands where the program really lands.
 *
 *   oc1 the head's catalogs total equals the catalog cards drawn (data-catalog), with two catalogs both open and wired to a team
 *       whose card is drawn too; a team card carries no data-catalog, and STUDIO_READY.catalogs reads the same number
 *   oc2 the same with one catalog open and one closed on no team, which stands on the shelf: both read 2
 *   oc3 no sideways scroll at 900x560, 1280x880 and 1440x900: scrollWidth is no more than clientWidth on the document, on #main
 *       and on the canvas, with five catalogs and two teams
 *   oc4 each kind of chip leads to its place (handoff, section 4): cards to Cards, the rev to Archive, the Review's chip (here "check
 *       errors and warnings", the Review not yet read) to Review, edits not published to Changes, each in that catalog; "on no team
 *       yet" to Team offering that catalog; a team's card to Team
 *   oc5 the row of needs out of view shows exactly while a catalog that needs the lead has its first amber chip not wholly inside
 *       #main's box less the row's 46 px (twenty catalogs, the top of the page: shown, its pills and its "more" counting exactly
 *       those catalogs), and the control with every chip in view (five catalogs at 1440x900) does not show it
 *
 * Each plant below turns its check red in a scratch copy of the tree (tests/plant-copy.mjs). ETIUDA_PLANTS=off (a merge's area
 * run) skips them and counts each as skipped.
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
const SCRATCH = path.join(ROOT, "scratch", "overview-canvas");
const ONLY = process.env.OVERVIEW_CANVAS_ONLY || "";
const executablePath = [process.env.ETIUDA_CHROME, "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe", "/usr/bin/google-chrome", "/usr/bin/chromium",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].filter(Boolean).find((p) => fs.existsSync(p));
if (!executablePath) { process.stderr.write("No Chrome browser found to drive\n"); process.exit(1); }

let checks = 0, fails = 0, skipped = 0;
function skip(line) { skipped++; process.stdout.write("  SKIP  " + line + "\n"); }
function check(ok, line, detail) {
  checks++;
  if (ok) process.stdout.write("  ok   " + line + "\n");
  else { fails++; process.stdout.write("  FAIL " + line + (detail !== undefined ? ": " + JSON.stringify(detail).slice(0, 1600) : "") + "\n"); }
}
const on = (id) => !ONLY || ONLY === id;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const wire = (p) => Promise.resolve(p).then((v) => JSON.parse(JSON.stringify(Object.assign({ error: null }, v))));
const NAMES = ["Harbour lamps", "Quay ropes", "Pier signs", "Bollards", "Lighthouse tours", "Ferry timetables", "Chandlery returns", "Mooring fees",
  "Boat hire", "Sail repairs", "Winter storage", "Harbour cafe", "Fuel dock", "Regatta entries", "Lost property", "Pilotage", "Slipway bookings",
  "Visitor berths", "Crane lifts", "Marina shop"];
const cat = (i, o) => Object.assign({ id: "c" + i, name: NAMES[i], dir: "C:/studio/c" + i, rev: (i % 5) + 1, editions: (i % 5) + 1, counts: { cards: 10 + i }, langs: ["en"],
  opened: "2026-11-2" + (i % 9) + "T10:00:00.000Z", edited: "2026-11-2" + (i % 9) + "T10:00:00.000Z", edition: "2026-11-2" + (i % 9) }, o || {});
const mate = (name, rev, current) => ({ id: "k-" + name, name, admitted: true, catalog: { rev, current: !!current, behind: !current } });
const team = (id, cats, mates) => ({ id, led: true, sealed: true, connection: "relay", relay: true, projects: cats.map((c) => ({ id: c.id, dir: c.dir, name: c.name })),
  catalogs: cats.map((c) => c.id), teammates: mates || [mate("Ewa", 2, 1), mate("Jan", 1, 0)] });

/** A page on the Overview: `catalogs` listed, `tabs` of them open as tabs, `teams` led, `facts` by folder for rowFacts, `opens` by folder for open. */
async function boot(browser, w, h, o) {
  const page = await browser.newPage();
  await page.setViewport({ width: w, height: h });
  await page.emulateMediaFeatures([{ name: "prefers-color-scheme", value: "light" }]);
  await page.evaluateOnNewDocument((o) => {
    const base = {
      host: async () => ({ version: "0.1.0", tour: { offered: true, taken: true, at: 0 }, tabs: { open: o.tabs.map((d) => { const c = o.catalogs.find((x) => x.dir === d); return { dir: d, name: c.name, rev: c.rev }; }), on: "" } }),
      projects: async () => ({ root: "C:/studio", projects: o.catalogs, sample: "" }),
      teams: async () => ({ teams: o.teams }),
      rowFacts: async (dir) => (o.facts[dir] ? Object.assign({ error: null }, o.facts[dir]) : { error: null, changes: 0, checks: 0, findings: 0 }),
      open: async (dir) => o.opens[dir] || { error: "no such catalog" },
      archive: async () => ({ error: null, editions: [] }),
      changesSince: async () => ({ error: null, rev: 0, list: [] }),
      desks: async (dir) => { (window.__desks = window.__desks || []).push(String(dir)); return { error: null }; },
      licence: async () => ({ error: null, licence: { status: "active" }, signIn: [] }),
    };
    window.STUDIO = new Proxy(base, { get(t, k) {
      if (k in t) return t[k];
      if (typeof k !== "string" || k === "then") return undefined;
      return /^on[A-Z]/.test(k) ? () => {} : async () => ({ error: null });
    } });
  }, Object.assign({ facts: {}, opens: {}, teams: [], tabs: [] }, o));
  page.on("pageerror", (e) => process.stderr.write("pageerror " + e.message + "\n"));
  await page.goto(URL_, { waitUntil: "load" });
  await page.waitForSelector("#rail a", { timeout: 10000 });
  await page.waitForFunction(() => !document.querySelector(".e-launch-veil"), { timeout: 12000 }).catch(() => {});
  await page.addStyleTag({ content: "*,*::before,*::after{transition:none !important;animation:none !important}" });
  await page.waitForSelector("#main .pad.ov", { timeout: 8000 }).catch(() => {});
  await sleep(700); /* the row facts fill in after the first paint, and the page paints once more */
  return page;
}
const press = (page, sel) => page.evaluate((s) => { const e = document.querySelector(s); if (e) e.click(); return !!e; }, sel);

/* ---- oc1, oc2: the launch gate's count ---- */
async function countCase(browser, name, o) {
  const page = await boot(browser, 1440, 900, o);
  const r = await page.evaluate(() => ({
    total: (document.querySelector('#main .projects [data-total="catalogs"]') || {}).textContent,
    cards: document.querySelectorAll("#main [data-catalog]").length,
    teams: document.querySelectorAll('#main [data-cv="team"]').length,
    teamMarked: document.querySelectorAll('#main [data-cv="team"][data-catalog], #main [data-cv="team"] [data-catalog]').length,
    shelf: document.querySelectorAll("#main .cshelf [data-catalog]").length,
    ready: window.STUDIO_READY && window.STUDIO_READY.catalogs,
  }));
  await page.close();
  return r;
}

/* ---- oc3: no sideways scroll ---- */
async function sideways(browser, w, h, o) {
  const page = await boot(browser, w, h, o);
  const r = await page.evaluate(() => {
    const d = document.documentElement, m = document.querySelector("#main"), c = document.querySelector("#main .canvas");
    return { doc: d.scrollWidth - d.clientWidth, main: m.scrollWidth - m.clientWidth, canvas: c ? c.scrollWidth - c.clientWidth : null };
  });
  await page.close();
  return r;
}

/* ---- oc5: the row, against the page's own rectangles ---- */
async function rowCase(browser, o) {
  const page = await boot(browser, 1440, 900, o);
  await page.evaluate(() => { const m = document.querySelector("#main"); m.scrollTop = 0; m.dispatchEvent(new Event("scroll")); });
  await sleep(300);
  const r = await page.evaluate(() => {
    const m = document.querySelector("#main").getBoundingClientRect(), top = m.top, bottom = m.bottom - 46;
    const out = [];
    document.querySelectorAll('#main [data-cv="cat"]').forEach((card) => {
      const chip = card.querySelector(".cc.look");
      if (!chip) return;
      const q = chip.getBoundingClientRect();
      if (!(q.top >= top && q.bottom <= bottom)) out.push(card.getAttribute("data-dir"));
    });
    const row = document.querySelector("#main [data-ov-row]");
    const shown = row ? Array.from(row.querySelectorAll(".np[data-for]")).filter((p) => !p.hidden).map((p) => p.getAttribute("data-for")) : [];
    const more = row && row.querySelector(".np.more");
    const moreN = more && !more.hidden ? parseInt(String(more.textContent).replace(/\D+/g, ""), 10) : 0;
    const vis = row ? getComputedStyle(row).visibility : "none";
    return { out, shown, moreN, visible: !!row && vis === "visible" && row.getBoundingClientRect().height > 0 };
  });
  await page.close();
  return r;
}

async function main() {
  clearScratch(SCRATCH);
  const root = path.join(SCRATCH, "projects");
  fs.mkdirSync(root, { recursive: true });
  const browser = await puppeteer.launch({ executablePath, headless: true, args: ["--hide-scrollbars", "--no-sandbox", "--allow-file-access-from-files"] });
  try {
    const two = [cat(0), cat(1)];
    if (on("oc1")) {
      const r = await countCase(browser, "oc1", { catalogs: two, tabs: two.map((c) => c.dir), teams: [team("t1", two)] });
      check(r.total === "2" && r.cards === 2 && r.teams === 1 && r.teamMarked === 0 && r.ready === 2,
        "oc1 two catalogs both open on one team: the head's total, the catalog cards drawn and STUDIO_READY.catalogs all read 2, and the team card carries no data-catalog", r);
    }
    if (on("oc2")) {
      const r = await countCase(browser, "oc2", { catalogs: two, tabs: [two[0].dir], teams: [] });
      check(r.total === "2" && r.cards === 2 && r.shelf === 1 && r.ready === 2,
        "oc2 one catalog open and one closed on no team, on the shelf: the head's total and the catalog cards drawn both read 2", r);
    }
    const five = [0, 1, 2, 3, 4].map((i) => cat(i));
    const fiveO = { catalogs: five, tabs: [five[0].dir, five[1].dir, five[2].dir], teams: [team("t1", five.slice(0, 2)), team("t2", five.slice(4, 5))],
      facts: { [five[0].dir]: { changes: 0, findings: 2 }, [five[1].dir]: { changes: 3, findings: 0 }, [five[2].dir]: { changes: 7, findings: 2 }, [five[4].dir]: { changes: 0, findings: 1 } } };
    if (on("oc3")) {
      const got = {};
      for (const [w, h] of [[900, 560], [1280, 880], [1440, 900]]) got[w + "x" + h] = await sideways(browser, w, h, fiveO);
      const okAll = Object.values(got).every((r) => r.doc <= 0 && r.main <= 0 && r.canvas != null && r.canvas <= 0);
      check(okAll, "oc3 no sideways scroll at 900x560, 1280x880 and 1440x900 on the document, #main and the canvas (scrollWidth less clientWidth, each 0 or less)", got);
    }
    if (on("oc4")) {
      /* two real drafts, so that a press opens a catalog the program reads */
      const A = await Studio.newProject(root, "Harbour lamps", [{ code: "en", name: "English" }]);
      const B = await Studio.newProject(root, "Quay ropes", [{ code: "en", name: "English" }]);
      const opens = { [A.dir]: await wire(Studio.openProject(A.dir)), [B.dir]: await wire(Studio.openProject(B.dir)) };
      const cA = cat(0, { id: opens[A.dir].project && opens[A.dir].project.id || "a", dir: A.dir }), cB = cat(1, { id: opens[B.dir].project && opens[B.dir].project.id || "b", dir: B.dir });
      const o = { catalogs: [cA, cB], tabs: [cA.dir, cB.dir], teams: [team("t1", [cA])], opens, facts: { [cA.dir]: { changes: 2, findings: 1 }, [cB.dir]: { changes: 0, findings: 0 } } };
      const page = await boot(browser, 1440, 900, o);
      const where = () => page.evaluate(() => ({
        screen: window.STUDIO_READY && window.STUDIO_READY.screen,
        tab: (document.querySelector("#tabs .tab.on[data-dir]") || { getAttribute: () => "" }).getAttribute("data-dir"),
        team: !!document.querySelector('#rail a[data-act="home"][data-v="team"].on'),
        desks: (window.__desks || []).slice(window.__desksFrom || 0),
      }));
      /* the home tab keeps the place it was left on (Team, after a press that went there), so the rail's Overview row is pressed too */
      const back = async () => { await press(page, '#tabs .tab[data-act="to-projects"]'); await sleep(700); await press(page, '#rail [data-act="home"][data-v="overview"]'); await sleep(700); await page.waitForSelector("#main .pad.ov .canvas", { timeout: 5000 }).catch(() => {}); await sleep(400); };
      const sel = (dir, v) => '#main [data-cv="cat"][data-dir="' + dir.replace(/\\/g, "\\\\") + '"] [data-act="ov-sec"][data-v="' + v + '"]';
      const seen = {};
      for (const [v, want] of [["cards", "cards"], ["archive", "archive"], ["proposals", "proposals"], ["changes", "changes"]]) {
        await back();
        const pressed = await press(page, sel(cA.dir, v));
        await sleep(1200);
        const w = await where();
        seen[v] = { pressed, screen: w.screen, tab: w.tab };
        seen[v].ok = pressed && w.screen === want && w.tab === cA.dir;
      }
      await back();
      await page.evaluate(() => { window.__desksFrom = (window.__desks || []).length; });
      const noTeam = await press(page, '#main [data-cv="cat"][data-dir="' + cB.dir.replace(/\\/g, "\\\\") + '"] [data-act="ov-team-pick"]');
      await sleep(2500);
      const wt = await where();
      /* Team at that catalog: the home tab's Team, reading the roster of that catalog's folder (where it is offered to each led team).
         The reads since the press are looked at, since the open tab's own watch reads its roster too. */
      seen["on no team yet"] = { pressed: noTeam, screen: wt.screen, team: wt.team, read: wt.desks.length, ok: noTeam && wt.screen === "projects" && wt.team && wt.desks.indexOf(cB.dir) >= 0 };
      await back();
      await page.evaluate(() => { window.__desksFrom = (window.__desks || []).length; });
      const teamHead = await press(page, '#main [data-cv="team"] [data-act="ov-team"]');
      await sleep(1200);
      const wh = await where();
      seen["a team's card"] = { pressed: teamHead, screen: wh.screen, team: wh.team, read: wh.desks.length, ok: teamHead && wh.screen === "projects" && wh.team && wh.desks.indexOf(cA.dir) >= 0 };
      await page.close();
      check(Object.values(seen).every((x) => x.ok), "oc4 each kind of chip leads to its place: cards, rev, the Review's chip and edits not published open that catalog at Cards, Archive, Review and Changes; on no team yet opens Team at that catalog; a team's card opens Team at that team (its catalog's roster)", seen);
    }
    if (on("oc5")) {
      const twenty = NAMES.map((n, i) => cat(i));
      const facts = {};
      [0, 2, 4, 13, 15, 17].forEach((i) => { facts[twenty[i].dir] = { changes: i % 2 ? 2 : 0, findings: 1 }; });
      const t20 = { catalogs: twenty, tabs: twenty.slice(0, 4).map((c) => c.dir), teams: [team("t1", twenty.slice(0, 2)), team("t2", twenty.slice(4, 5)), team("t3", twenty.slice(5, 7))], facts };
      const many = await rowCase(browser, t20);
      const control = await rowCase(browser, fiveO);
      const exact = many.visible && many.out.length > 0 && many.shown.every((d) => many.out.indexOf(d) >= 0) && many.shown.length + many.moreN === many.out.length;
      check(exact && !control.visible && control.out.length === 0,
        "oc5 the row shows exactly while a need's first amber chip is out of view, its pills and its count those catalogs, and a page with every chip in view does not show it", { many, control });
    }
  } finally {
    await browser.close();
    dropScratch(SCRATCH, "tests/overview-canvas.mjs");
  }
}

const PLANTS_OFF = process.env.ETIUDA_PLANTS === "off";
function plantPhase() {
  if (ONLY) return;
  /* copyPlants itself skips and counts each plant under PLANTS_OFF; named here so the reader sees it. */
  if (PLANTS_OFF) process.stdout.write("overview-canvas: plants off (ETIUDA_PLANTS=off)" + String.fromCharCode(10));
  copyPlants({
    root: ROOT, self: SELF, label: "overview-canvas", onlyVar: "OVERVIEW_CANVAS_ONLY", check, skip, timeout: 240000,
    plants: [
      /* the head's total off by one */
      { mark: "ov-total", leg: "oc1", rel: "ui/app.js",
        line: "      const totals = '<span class=\"tot\">' + ovNumHtml(T(\"catalogs: {N}\", { N: \"\\u0001\" }), \"catalogs\", all.length + 1) /* plant:ov-total */" },
      /* a team card marked as a catalog card */
      { mark: "ov-team-mark", leg: "oc1", rel: "ui/app.js",
        line: "    return '<div class=\"cv team\" data-catalog data-cv=\"team\" data-i=\"' + i + '\" data-team-id=\"' + esc(t.id) + '\" tabindex=\"0\" role=\"group\" aria-label=\"' + esc(say) + '\">' + head + body + \"</div>\"; /* plant:ov-team-mark */" },
      /* the catalogs' column, under 1100, given a width of its own that the narrowest window cannot hold */
      { mark: "ov-wide", leg: "oc3", rel: "ui/index.html",
        line: "  .ov .canvas,.ov .canvas.few{grid-template-columns:minmax(420px,1fr) 56px 264px} /* plant:ov-wide */" },
      /* every chip opening Cards, whatever it names */
      { mark: "ov-chip-target", leg: "oc4", rel: "ui/app.js",
        line: "    \"ov-sec\": (el) => openToSection(el.getAttribute(\"data-dir\"), \"cards\"), /* plant:ov-chip-target */" },
      /* the row shown whether or not a chip is out of view */
      { mark: "ov-row-in-view", leg: "oc5", rel: "ui/app.js",
        line: "      const inView = false; /* plant:ov-row-in-view */" },
    ],
  });
}
main().then(() => {
  plantPhase();
  process.stdout.write("#counts checks=" + checks + " skipped=" + skipped + " failed=" + fails + "\n");
  process.stdout.write(fails ? "overview-canvas: " + fails + " of " + checks + " FAILED\n" : "overview-canvas: all " + checks + " checks hold\n");
  process.exit(fails ? 1 : 0);
}).catch((e) => { process.stderr.write(String(e && e.stack || e) + "\n"); process.exit(2); });
