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
 * THE SECOND ZONE (handoff, section 6), a team this Studio follows (studio:follow-state's view, stubbed):
 *   oc6 following a team whose original has moved on past the copy's last bring-up: the zone stands beside the canvas at 1440 with
 *       no port, wire or arrow of its own (the wires are the led team's only), its cards in the handoff's order (the copy whose
 *       original moved on, then the catalog not copied), the copy's card carries the outlined chip and "original now at rev 10",
 *       and the head counts it as a need; the control, a Studio following no team, has no zone and no heading
 *   oc7 the follow's six states, told by the shell one after another: the state line (dot, words, and "you are a member" only on
 *       joining, following and the first cause of not reached), the cards (none while joining, removed or refused; kept while not
 *       reached and moved) and the standing line (not on removed, refused or moved)
 *   oc8 the zone's links and the copy's chips lead where they say: whose team and the copy's outlined chip to Settings at Teams and
 *       keys with the followed team's row in view; "original now at rev N" to that catalog's own Settings, where it is brought up
 *   oc9 a follow that changes while the Overview shows repaints it at once: the zone appears with no visit elsewhere and back
 *   oc10 a header too narrow for its name and the words beside it (900x560, Polish, long names): the name takes at most two lines,
 *       the port's words and a team's desk count drop to a second line at the right, the port's dot stays on the card's edge and
 *       its wire starts there, and the page does not scroll sideways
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
    /* the followed team, and the shell's signal that it changed (oc9 sets a new one and calls the signal) */
    window.__follow = o.follow || null;
    base.followState = async () => ({ error: null, follow: window.__follow });
    base.onFollowChanged = (fn) => { window.__followChanged = fn; };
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

/* ---- oc6 to oc10: the second zone ---- */
const SENT = [{ catalog: "qa-handbook", title: "QA handbook", rev: 10, date: "2026-11-28" }, { catalog: "escalation", title: "Escalation wording", rev: 3, date: "2026-11-26" }];
const following = (state, sent, more) => Object.assign({ team: "t-halina", channel: "relay", leadName: "Halina", state, catalogs: sent, pending: [] }, more || {});
/** One catalog, a linked copy of the followed team's first catalog made at rev 9, open on a team of its own. */
function zoneCase(follow, extra) {
  const c = cat(0, { linked: { from: "qa-handbook", team: "t-halina", brought: 9, madeAt: 9, broughtUp: false } });
  return Object.assign({ catalogs: [c], tabs: [c.dir], teams: [team("t1", [c])], follow }, extra || {});
}
const zoneRead = (page) => page.evaluate(() => {
  const said = (el) => String((el && el.textContent) || "").replace(/ /g, " ");
  const z = document.querySelector("#main [data-zone=member]"), c = document.querySelector("#main .canvas");
  const zr = z && z.getBoundingClientRect(), cr = c && c.getBoundingClientRect();
  const st = z && z.querySelector(".zst");
  return {
    zone: !!z, heading: document.querySelectorAll("#main .zh").length, beside: !!(zr && cr) && zr.left >= cr.right,
    tied: z ? z.querySelectorAll(".port, [data-port-in], [data-port-out], svg.wires").length : 0, wires: document.querySelectorAll("#main .wires > path").length,
    order: z ? Array.from(z.querySelectorAll(".zc[data-zone-catalog]")).map((x) => x.getAttribute("data-zone-catalog")) : [],
    make: z ? z.querySelectorAll('.zc a[data-act="ov-follow"]').length : 0,
    chips: Array.from(document.querySelectorAll("#main .canvas .cc.out, #main .canvas .cc.look")).map(said),
    head: said(document.querySelector("#main .ov-sum .hn")),
    amber: !!(st && st.querySelector(".st-dot.look")), state: said(st),
    cards: z ? z.querySelectorAll(".zc").length : 0, none: z ? z.querySelectorAll(".zc.none").length : 0, standing: z ? z.querySelectorAll(".zstand").length : 0,
  };
});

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
    if (on("oc6")) {
      const page = await boot(browser, 1440, 900, zoneCase(following("following", SENT)));
      const r = await zoneRead(page);
      await page.close();
      const control = await boot(browser, 1440, 900, zoneCase(null));
      const c = await zoneRead(control);
      await control.close();
      /* Two controls: the original at the copy's own rev (9, brought 9), and a team this Studio was removed from: neither shows
         the amber line, so a ">" turned ">=" or the following-state guard dropped is seen. */
      const level = await boot(browser, 1440, 900, zoneCase(following("following", [Object.assign({}, SENT[0], { rev: 9 }), SENT[1]])));
      const lv = await zoneRead(level);
      await level.close();
      const gone = await boot(browser, 1440, 900, zoneCase(following("removed", SENT)));
      const gn = await zoneRead(gone);
      await gone.close();
      const noAhead = (x) => !x.chips.some((s) => /^original now at rev/.test(s));
      check(r.zone && r.heading === 2 && r.beside && r.tied === 0 && r.wires === 1 && r.order.join() === "qa-handbook,escalation" && r.make === 1
        && r.chips.indexOf("your own catalog, a copy of QA handbook from Halina's team") >= 0 && r.chips.indexOf("original now at rev 10") >= 0
        && r.head === "catalogs needing you: 1" && !c.zone && c.heading === 0 && noAhead(lv) && noAhead(gn),
        "oc6 a followed team stands in a zone of its own beside the canvas, tied to nothing, its cards in order, and the copy whose original moved on says so on its own card and counts as a need; with no team followed there is no zone; an original at the copy's own rev, or a team this Studio was removed from, shows no amber line", { r, c, lv, gn });
    }
    if (on("oc7")) {
      const page = await boot(browser, 1440, 900, zoneCase(following("joining", [])));
      const seen = {};
      const want = {
        joining: { amber: true, tail: true, cards: 1, none: 1, standing: 1, words: "waiting for its lead to let this Studio in" },
        following: { amber: false, tail: true, cards: 2, none: 0, standing: 1, words: "editions arrive" },
        unverified: { amber: true, tail: true, cards: 2, none: 0, standing: 1, words: "not verified: not signed by the lead known here. What arrived stays." },
        unread: { amber: true, tail: false, cards: 0, none: 0, standing: 1, words: "membership not readable here: leave, and join again with a new invitation" },
        removed: { amber: true, tail: false, cards: 0, none: 0, standing: 0, words: "taken off the team; a new invitation brings this Studio back" },
        refused: { amber: true, tail: false, cards: 0, none: 0, standing: 0, words: "not admitted; a new invitation can be asked for" },
        moved: { amber: true, tail: false, cards: 2, none: 0, standing: 0, words: "moved to a shared folder, which Studio cannot follow; nothing more arrives" },
      };
      const views = { joining: following("joining", []), following: following("following", SENT), unverified: following("not-reached", SENT, { cause: "unverified" }),
        unread: following("not-reached", [], { cause: "unread" }), removed: following("removed", SENT), refused: following("refused", SENT), moved: following("moved", SENT) };
      for (const k of Object.keys(views)) {
        await page.evaluate((v) => { window.__follow = v; return window.__followChanged && window.__followChanged(); }, views[k]);
        await sleep(400);
        const r = await zoneRead(page), w = want[k];
        const tail = /you are a member/.test(r.state);
        seen[k] = { ok: r.zone && r.amber === w.amber && tail === w.tail && r.state.indexOf(w.words) === 0 && r.cards === w.cards && r.none === w.none && r.standing === w.standing, state: r.state, cards: r.cards, standing: r.standing, amber: r.amber };
      }
      await page.close();
      check(Object.values(seen).every((x) => x.ok), "oc7 the six states (not reached by either cause) each say their own line, the member tail only on joining, following and not verified, and keep or drop the cards and the standing line as the rules say", seen);
    }
    if (on("oc8")) {
      const root8 = path.join(SCRATCH, "projects8");
      fs.mkdirSync(root8, { recursive: true });
      const A = await Studio.newProject(root8, "Harbour lamps", [{ code: "en", name: "English" }]);
      const opens = { [A.dir]: await wire(Studio.openProject(A.dir)) };
      const o = zoneCase(following("following", SENT));
      o.catalogs[0].dir = A.dir; o.tabs = [A.dir]; o.teams = [team("t1", o.catalogs)]; o.opens = opens;
      const page = await boot(browser, 900, 560, o);
      const settled = () => page.evaluate(() => {
        const row = document.querySelector('#main .sx-row[data-row="follow"]'), m = document.querySelector("#main").getBoundingClientRect();
        const q = row && row.getBoundingClientRect();
        /* the box that scrolls the row, and how far it must scroll to bring the row to its top (as far as it can) */
        let sc = row && row.parentElement;
        while (sc && !(sc.scrollHeight > sc.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(sc).overflowY))) sc = sc.parentElement;
        const want = sc ? Math.min(Math.round(q.top - sc.getBoundingClientRect().top + sc.scrollTop), sc.scrollHeight - sc.clientHeight) : 0;
        const brought = !!sc && want > 0 && Math.abs(sc.scrollTop - want) <= 2;
        /* in view, and its scroller moved to bring it as near the top as the page allows (scrollIntoView's start) */
        return { screen: window.STUDIO_READY && window.STUDIO_READY.screen, row: !!row, rowTop: q ? Math.round(q.top - m.top) : null, scrolled: sc ? sc.scrollTop : null, want, inView: brought && q.top >= m.top - 1 && q.top < m.bottom - 20,
          tab: (document.querySelector("#tabs .tab.on[data-dir]") || { getAttribute: () => "" }).getAttribute("data-dir") };
      });
      const back = async () => { await press(page, '#tabs .tab[data-act="to-projects"]'); await sleep(700); await press(page, '#rail [data-act="home"][data-v="overview"]'); await sleep(900); };
      const seen = {};
      for (const [k, sel] of [["whose team", "#main [data-zone=member] .zwho"], ["the copy's outlined chip", "#main .canvas .cc.out"]]) {
        await back();
        const pressed = await press(page, sel);
        await sleep(1500);
        const r = await settled();
        seen[k] = Object.assign({ pressed, ok: pressed && /settings/.test(String(r.screen)) && r.row && r.inView }, r);
        await page.evaluate(() => { const x = document.querySelector('#tabs .tab[data-band^="screen:"] [data-act="close-screen"]'); if (x) x.click(); });
        await sleep(500);
      }
      await back();
      const pressed = await press(page, '#main .canvas [data-act="ov-orig"]');
      await sleep(1500);
      const r = await settled();
      seen["original now at rev N"] = { pressed, screen: r.screen, tab: r.tab, ok: pressed && r.screen === "settings" && r.tab === A.dir };
      await page.close();
      check(Object.values(seen).every((x) => x.ok), "oc8 whose team and the copy's chip open Settings at Teams and keys with the followed team's row in view, and the original's newer rev opens that catalog's own Settings", seen);
    }
    if (on("oc9")) {
      const page = await boot(browser, 1440, 900, zoneCase(null));
      const before = await zoneRead(page);
      await page.evaluate((v) => { window.__follow = v; return window.__followChanged && window.__followChanged(); }, following("following", SENT));
      await sleep(600);
      const after = await zoneRead(page);
      const where = await page.evaluate(() => window.STUDIO_READY && window.STUDIO_READY.screen);
      await page.close();
      check(!before.zone && after.zone && after.order.length === 2 && where === "projects",
        "oc9 a follow told while the Overview shows is painted at once, with no visit elsewhere and back", { before: before.zone, after: after.zone, order: after.order, where });
    }
    if (on("oc10")) {
      const longName = "Harbour lamps and the winter lighting schedule for the eastern breakwater and both piers";
      const o = zoneCase(following("following", SENT));
      o.catalogs[0].name = longName;
      o.teams = [Object.assign(team("t1", o.catalogs), { name: "North quay and the long winter shift with weekend cover" })];
      const page = await boot(browser, 900, 560, o);
      await page.evaluate(() => { window.STUDIO_T && window.STUDIO_T.set && window.STUDIO_T.set("pl"); });
      await press(page, '#rail [data-act="settings"]'); await sleep(600);
      await press(page, '[data-act="set-lang"][data-v="pl"]'); await sleep(400);
      await page.evaluate(() => { const x = document.querySelector('#tabs .tab[data-band^="screen:"] [data-act="close-screen"]'); if (x) x.click(); });
      await sleep(500);
      await press(page, '#tabs .tab[data-act="to-projects"]'); await sleep(700); await press(page, '#rail [data-act="home"][data-v="overview"]'); await sleep(1200);
      const r = await page.evaluate(() => {
        const d = document.documentElement, m = document.querySelector("#main");
        const heads = Array.from(document.querySelectorAll("#main .cv.open .cvh, #main .cv.team .cvh")).map((h) => {
          const n = h.querySelector(".cvn b"), side = h.querySelector(".cports, .cvs"), nr = n.getBoundingClientRect(), sr = side.getBoundingClientRect(), hr = h.getBoundingClientRect();
          const pad = parseFloat(getComputedStyle(h).paddingRight);
          return { lines: Math.round(nr.height / parseFloat(getComputedStyle(n).lineHeight)), below: sr.top >= nr.bottom - 1, right: Math.abs(hr.right - pad - sr.right) < 1.5,
            wraps: Math.round(side.getBoundingClientRect().height) };
        });
        const port = document.querySelector("#main .canvas .cv.open .port.out"), card = port && port.closest(".cv");
        const pr = port.getBoundingClientRect(), cr = card.getBoundingClientRect(), pad = document.querySelector("#main .pad.ov").getBoundingClientRect();
        const dpath = (document.querySelector("#main .wires > path") || { getAttribute: () => "" }).getAttribute("d");
        const m0 = /^M([\d.]+)[ ,]([\d.]+)/.exec(dpath || "");
        const onEdge = pr.left <= cr.right + 1 && pr.right >= cr.right - 1;
        const wireAt = !!m0 && Math.abs(+m0[1] - (pr.left + pr.width / 2 - pad.left)) < 1 && Math.abs(+m0[2] - (pr.top + pr.height / 2 - pad.top)) < 1;
        return { lang: window.STUDIO_T.lang(), heads, onEdge, wireAt, side: Math.max(d.scrollWidth - d.clientWidth, m.scrollWidth - m.clientWidth) };
      });
      await page.close();
      const ok = r.lang === "pl" && r.heads.length === 2 && r.heads.every((h) => h.lines <= 2 && h.below && h.right) && r.onEdge && r.wireAt && r.side <= 0;
      check(ok, "oc10 a name too long for its header takes at most two lines, the words beside it drop under it at the right, the port's dot stays on the card's edge with its wire leaving from it, and nothing scrolls sideways (900x560, Polish)", r);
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
      /* the second zone not painted */
      { mark: "cz-zone", leg: "oc6", rel: "ui/app.js", line: "      + (S.follow ? \"</div></div>\" : \"\")" },
      /* the original's newer rev never seen */
      { mark: "cz-ahead", leg: "oc6", rel: "ui/app.js", line: "    ahead = 0;" },
      /* an original at the copy's own rev read as ahead */
      { mark: "cz-ahead", leg: "oc6", rel: "ui/app.js",
        line: "    ahead = f && f.state === \"following\" && orig && base != null && orig.rev >= base ? orig.rev : 0;" },
      /* the following-state guard dropped */
      { mark: "cz-ahead", leg: "oc6", rel: "ui/app.js", line: "    ahead = f && orig && base != null && orig.rev > base ? orig.rev : 0;" },
      /* the member tail on every state */
      { mark: "cz-tail", leg: "oc7", rel: "ui/app.js", line: "    const tail = true;" },
      /* Settings opened without the followed team's row brought into view */
      { mark: "cz-follow-row", leg: "oc8", rel: "ui/app.js", line: "      const row = null;" },
      /* the home tab not repainted on a follow change */
      { mark: "cz-repaint", leg: "oc9", rel: "ui/app.js", line: "    home = false;" },
      /* the headers not wrapping */
      { mark: "cz-wrap", leg: "oc10", rel: "ui/index.html", line: ".ov .cv.open .cvh,.ov .cv.team .cvh{flex-wrap:nowrap;row-gap:4px}" },
    ],
  });
}
main().then(() => {
  plantPhase();
  process.stdout.write("#counts checks=" + checks + " skipped=" + skipped + " failed=" + fails + "\n");
  process.stdout.write(fails ? "overview-canvas: " + fails + " of " + checks + " FAILED\n" : "overview-canvas: all " + checks + " checks hold\n");
  process.exit(fails ? 1 : 0);
}).catch((e) => { process.stderr.write(String(e && e.stack || e) + "\n"); process.exit(2); });
