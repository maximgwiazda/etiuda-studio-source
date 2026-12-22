/* THE OVERVIEW AS THE CANVAS, held where the eye reads it (the product designer's handoff; the test architect's launch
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
 *   oc2 the same with one catalog open and one closed on no team, which is not drawn: the total reads 2 and one card is drawn
 *   oc3 no sideways scroll at 900x560, 1280x880 and 1440x900: scrollWidth is no more than clientWidth on the document, on #main
 *       and on the canvas, with five catalogs and two teams
 *   oc4 each kind of chip leads to its place (handoff, section 4): cards to Cards, the rev to Archive, the Review's chip (here "Review: 1",
 *       its count read without the Review being opened) to Review, edits not published to that catalog's publish window, each in that catalog; "on no team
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
 * THE REVIEW COUNT ON EVERY CARD: every catalog shows "Review: N" when N is above nought, whether or not its Review was ever opened, and
 * none when nothing waits; read by studio:review-count, stubbed here by folder:
 *   oc11 a catalog whose only waiting thing is a teammate's row, a flagged card, an AI draft (with a service set) or a finding shows
 *       "Review: 1" with its Review never opened this session, and counts in the head; the controls, the same catalog with nothing
 *       waiting and the same draft with no service set, show no chip and do not count; with nothing waiting anywhere the head says so
 *   oc12 nothing is counted twice: one catalog with edits not published, a copy whose original moved on and a waiting row says each
 *       once, and the head counts that catalog once
 *   oc13 while the counts are being read the head states no number (its dot neither amber nor green) and the cards no Review chip, and
 *       the totals known at paint (catalogs, cards, editions kept, teammates) stay drawn with their numbers; when read, the head says its number
 *   oc14 one read at a time, none twice for one catalog at once (a second visit starts no pass of its own), and none after the Overview is left
 *   oc15 a number is true now: a teammate's file that arrives after a catalog's Review was read on a tab shows on its card on the next visit
 *       (no catalog is fronted on the Overview, so the fresh read always wins; was: "a catalog whose Review is on a tab keeps the Review's
 *       own number over what the read found")
 *   oc16 a return visit does not show the number of the last one as settled: until the new read lands the card has no chip and the head says
 *       it is counting, then the new number shows
 *   oc17 a count that fails (an error answered, or a call that throws) says "Review: not counted" on its card, leading to Review, and the head
 *       never says "nothing needs you" while any count is unknown ("not all counted", dot neither amber nor green); a failed count is not kept
 *       as settled: the next paint reads it again and the number shows
 *   oc18 a read that never answers counts as not counted after twenty seconds, and the head stops saying it is counting
 *   oc19 a catalog listed while the reads run is read by the same pass, and so is one listed after they ended
 *
 * WHILE THIS STUDIO LEADS NO TEAM:
 *   oc20 the pointer pressed on Make a team, beside "This Studio leads no team yet.", asks for its name: the press lands on the
 *        button itself (the topmost element at its centre), the bubble hangs from it with the name in hand, and Enter has the shell asked once
 *
 * NO NEW CATALOG CARD (the + tab makes one):
 *   oc21 with no catalog open, the catalogs' column holds no New catalog card and, beside the teams' vacant area, a vacant area of its
 *        own whose button makes a catalog (pressed, the New catalog page stands); with a catalog open neither is drawn. Every dashed
 *        or dotted area on the Overview is transparent, and so are .dashed, .dashed.empty and .strip placed on the page, in both themes
 *
 * THE WIRES ON THEIR PORTS:
 *   oc22 every wire leaves from the centre of its catalog's out-port and lands on the centre of its team's in-port, within a pixel, on
 *        the first visit, after a visit to Settings and back, and after Library and back (one catalog open and one closed on one team,
 *        with the corner's discs whose gutter is laid out after the canvas is fitted)
 *
 * THE CANVAS STANDS WHERE IT WILL STAY:
 *   oc23 coming back to the Overview from Settings and from the Library, the team column stands at its final place from the first frame
 *        and in every frame after it (the corner's gutter is the last visit's while the counts are read, so the column does not
 *        move when they land), with the counts held for 300 ms and then let in
 *   oc24 a catalog's preview ends where the window it shows ends: at 1440x900, 1440x776, 1920x1080 and 1100x640 the preview box's
 *        bottom edge is level with the drawn window's (within 1.5 px, the box's border) and its shape is the window's
 *   oc25 every wire ends on the middle of its arrowhead's left edge and arrives level there (the end point within half a pixel of the
 *        base's middle, the line level over the last pixel and within 5 degrees of level 1.5 px short of it), for ends far above,
 *        level, far below (the team's column pushed 900 px down) and close together (900x560), the head's tip a fixed clearance short of
 *        the in-port, and no corner along the line (the turn between samples three pixels apart under 60 degrees)
 *   oc28 the wires into one team card turn at their own lanes: each curve joins its second at the half-way height of its climb or fall,
 *        the two tangents there equal (outer lanes too), lanes distinct, evenly spaced (12 px, 8 where the room is under 64 px, closing up
 *        as they grow in number to no less than 3), centred between the ports and the arrowheads' bases with room for their bends; among
 *        the wires that climb the higher target is on the left, among those that fall the lower; a level pair is one straight line.
 *        Ten catalogs on one team, three with the team pushed down, and the narrow window
 *   oc29 team cards whose wires span a common height take their lanes together: with two teams whose wires overlap in height, at 1440
 *        and at 900 px wide, no two wires that overlap in height share a lane, and among the climbs (and among the falls) the lanes run
 *        in the order of their targets across both cards; one card, and two cards whose wires do not meet in height, come out byte for
 *        byte as each card laid out alone
 *
 * A CLOSED CATALOG'S CARD IS ONE PRESS (the pointer here is the browser's own, sent into the headless page):
 *   oc26 in both themes, the pointer anywhere on a closed card changes its ground and its border, the arrow staying, over the rev and a stated
 *        chip too, while nothing on the canvas moves (every card, port and wire) and nothing animates; over a chip with an act of its own
 *        the card keeps its rest look
 *   oc27 a press on a closed card's empty ground, its rev, a stated chip and its port's inner half opens that catalog once each, as its
 *        name does; its chip with an act does that act and opens nothing; the port's outer half, a right press, a press begun on the card
 *        and ended off it, one begun on the chip and ended on the card, and a drag that selects the rev open nothing, while a plain press with the rev still selected opens; Enter on the card
 *        and on its name opens once each; the card stays one group holding one link of its name; an open card's empty ground opens nothing
 *
 *   oc30 a long name on a team's card is cut with the fade at the card's width at 1440 and at 900 wide, its revision beside it and the whole
 *        name in its tooltip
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
/* The string table's pairs (ui/lang.js, its PL block): a settled sentence is found by its key, whole or by its opening words,
   and its Polish read beside it, so a change of wording needs no second copy here. */
const TABLE = (() => {
  const t = fs.readFileSync(path.join(ROOT, "ui", "lang.js"), "utf8"), a = t.indexOf("const PL = {"), b = t.indexOf("const PL_FEW = {");
  return new Map([...t.slice(a, b).matchAll(/^ {4}("(?:[^"\\\n]|\\.)*"):\s*\n?\s*("(?:[^"\\]|\\.)*")/gm)].map((m) => [JSON.parse(m[1]), JSON.parse(m[2])]));
})();
const tableSaid = (start, vars) => {
  const k = TABLE.has(start) ? [start] : [...TABLE.keys()].filter((x) => x.startsWith(start));
  if (k.length !== 1) throw new Error("tests/overview-canvas.mjs: " + k.length + " keys of the table open with " + JSON.stringify(start));
  const fill = (t) => Object.keys(vars || {}).reduce((a, n) => a.split("{" + n + "}").join(vars[n]), t);
  return { en: fill(k[0]), pl: fill(TABLE.get(k[0])) };
};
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
      projects: async () => ({ root: "C:/studio", projects: window.__list || o.catalogs, sample: "" }),
      teams: async () => ({ teams: o.teams }),
      reviewCount: async (dir) => {
        const w = window;
        (w.__rc = w.__rc || []).push(String(dir));
        w.__rcNow = (w.__rcNow || 0) + 1; w.__rcMax = Math.max(w.__rcMax || 0, w.__rcNow);
        w.__rcDir = w.__rcDir || {}; w.__rcDir[dir] = (w.__rcDir[dir] || 0) + 1; w.__rcDirMax = Math.max(w.__rcDirMax || 0, w.__rcDir[dir]);
        try {
          if (w.__hold) await w.__hold; /* held until the leg opens it */
          if ((o.never || []).indexOf(dir) >= 0) await new Promise(() => {});
          if ((o.failing || []).indexOf(dir) >= 0) return { error: "no answer" };
          if ((o.throwing || []).indexOf(dir) >= 0) throw new Error("the worker is gone");
          if ((o.failOnce || []).indexOf(dir) >= 0 && !(w.__failed = w.__failed || {})[dir]) { w.__failed[dir] = 1; return { error: "no answer, once" }; }
        } finally { w.__rcNow--; w.__rcDir[dir]--; }
        return Object.assign({ error: null, files: 0, flags: 0, findings: 0, drafts: 0 }, (w.__reviews || o.reviews)[dir] || {});
      },
      aiSettings: async () => ({ error: null, provider: o.ai ? "openai" : "", endpoint: "", model: "" }),
      rowFacts: async (dir) => (o.facts[dir] ? Object.assign({ error: null }, o.facts[dir]) : { error: null, changes: 0, checks: 0, findings: 0 }),
      open: async (dir) => o.opens[dir] || { error: "no such catalog" },
      archive: async () => ({ error: null, editions: [] }),
      /* the publish window's plan, for oc4's edits-not-published chip: a first revision, clean */
      publishPlan: async () => ({ error: null, next: 1, rev: 0, edition: "", strip: { first: true, groups: [] },
        lint: { errors: 0, warnings: 0, awaiting: 0, suggestions: 0, rows: [] } }),
      changesSince: async () => ({ error: null, rev: 0, list: [] }),
      desks: async (dir) => { (window.__desks = window.__desks || []).push(String(dir)); return { error: null }; },
      licence: async () => ({ error: null, licence: { status: "active" }, signIn: [], accountName: o.account }),
      teamNew: async (...a) => { window.__madeName = a[0]; (window.__made = window.__made || []).push(a.length); return { error: null, created: true, relay: true, team: { id: "t-0123456789abcdef" } }; },
    };
    /* the followed team, and the shell's signal that it changed (oc9 sets a new one and calls the signal) */
    if (o.gated) window.__hold = new Promise((r) => { window.__open = r; });
    window.__follow = o.follow || null;
    base.followState = async () => ({ error: null, follow: window.__follow });
    base.onFollowChanged = (fn) => { window.__followChanged = fn; };
    base.onLicenceChanged = (fn) => { window.__licChanged = fn; };
    window.STUDIO = new Proxy(base, { get(t, k) {
      if (k in t) return t[k];
      if (typeof k !== "string" || k === "then") return undefined;
      return /^on[A-Z]/.test(k) ? () => {} : async () => ({ error: null });
    } });
  }, Object.assign({ facts: {}, opens: {}, teams: [], tabs: [], reviews: {}, gated: false, ai: false }, o));
  page.on("pageerror", (e) => process.stderr.write("pageerror " + e.message + "\n"));
  await page.goto(URL_, { waitUntil: "load" });
  await page.waitForSelector("#rail a", { timeout: 10000 });
  await page.waitForFunction(() => !document.querySelector(".e-launch-veil"), { timeout: 12000 }).catch(() => {});
  await page.addStyleTag({ content: "*,*::before,*::after{transition:none !important;animation:none !important}" });
  await page.waitForSelector("#main .pad.ov", { timeout: 8000 }).catch(() => {});
  await sleep(o.settle != null ? o.settle : 700); /* the row facts fill in after the first paint, and the page paints once more */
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
      check(r.total === "2" && r.cards === 1 && r.ready === 2,
        "oc2 one catalog open and one closed on no team, which Catalogs lists: the head's total reads 2 and one catalog card is drawn", r);
    }
    const five = [0, 1, 2, 3, 4].map((i) => cat(i));
    const fiveO = { catalogs: five, tabs: [five[0].dir, five[1].dir, five[2].dir], teams: [team("t1", five.slice(0, 2)), team("t2", five.slice(4, 5))],
      facts: { [five[1].dir]: { changes: 3 }, [five[2].dir]: { changes: 7 } },
      reviews: { [five[0].dir]: { findings: 2 }, [five[2].dir]: { findings: 2 }, [five[4].dir]: { findings: 1 } } };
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
      /* cA is on team t1, and the catalog the press opens says so as a sealed catalog's record does */
      if (opens[A.dir].project) opens[A.dir].project.sealedTeam = "t1";
      const o = { catalogs: [cA, cB], tabs: [cA.dir, cB.dir], teams: [team("t1", [cA])], opens, facts: { [cA.dir]: { changes: 2 }, [cB.dir]: { changes: 0 } }, reviews: { [cA.dir]: { findings: 1 } } };
      const page = await boot(browser, 1440, 900, o);
      const where = () => page.evaluate(() => ({
        screen: window.STUDIO_READY && window.STUDIO_READY.screen,
        cover: window.STUDIO_READY && window.STUDIO_READY.cover,
        tab: (document.querySelector("#tabs .tab.on[data-dir]") || { getAttribute: () => "" }).getAttribute("data-dir"),
        team: !!document.querySelector('#rail a[data-act="home"][data-v="team"].on'),
        desks: (window.__desks || []).slice(window.__desksFrom || 0),
      }));
      /* the home tab keeps the place it was left on (Team, after a press that went there), so the rail's Overview row is pressed too */
      const back = async () => { await press(page, '#tabs .tab[data-act="to-projects"]'); await sleep(700); await press(page, '#rail [data-act="home"][data-v="overview"]'); await sleep(700); await page.waitForSelector("#main .pad.ov .canvas", { timeout: 5000 }).catch(() => {}); await sleep(400); };
      const sel = (dir, v) => '#main [data-cv="cat"][data-dir="' + dir.replace(/\\/g, "\\\\") + '"] [data-act="ov-sec"][data-v="' + v + '"]';
      const seen = {};
      for (const [v, want] of [["cards", "cards"], ["archive", "archive"], ["proposals", "proposals"]]) {
        await back();
        const pressed = await press(page, sel(cA.dir, v));
        await sleep(1200);
        const w = await where();
        seen[v] = { pressed, screen: w.screen, tab: w.tab };
        seen[v].ok = pressed && w.screen === want && w.tab === cA.dir;
      }
      /* moved: edits not published open the publish window over that catalog's Cards, where its changes open in place, the Changes
         page having gone (was: ov-sec to Changes); cA is on t1, so it is the publish window, not the no-team step */
      await back();
      const edits = await press(page, '#main [data-cv="cat"][data-dir="' + cA.dir.replace(/\\/g, "\\\\") + '"] [data-act="ov-publish"]');
      await sleep(1500);
      const we = await where();
      seen["edits not published"] = { pressed: edits, screen: we.screen, cover: we.cover, tab: we.tab,
        ok: edits && we.screen === "cards" && we.cover === "publish" && we.tab === cA.dir };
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
      check(Object.values(seen).every((x) => x.ok), "oc4 each kind of chip leads to its place: cards, rev and the Review's chip open that catalog at Cards, Archive and Review, and edits not published at its publish window; on no team yet opens Team at that catalog; a team's card opens Team at that team (its catalog's roster)", seen);
    }
    if (on("oc5")) {
      const twenty = NAMES.map((n, i) => cat(i));
      const facts = {}, reviews = {};
      [0, 2, 4, 13, 15, 17].forEach((i) => { facts[twenty[i].dir] = { changes: i % 2 ? 2 : 0 }; reviews[twenty[i].dir] = { findings: 1 }; });
      const t20 = { catalogs: twenty, tabs: twenty.slice(0, 4).map((c) => c.dir), teams: [team("t1", twenty.slice(0, 2)), team("t2", twenty.slice(4, 5)), team("t3", twenty.slice(5, 7))], facts, reviews };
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
        joining: { amber: true, tail: true, cards: 1, none: 1, standing: 1, words: tableSaid("waiting for the team leader to accept this Studio").en },
        following: { amber: false, tail: true, cards: 2, none: 0, standing: 1, words: "revisions arrive" },
        unverified: { amber: true, tail: true, cards: 2, none: 0, standing: 1, words: tableSaid("not verified: not signed by the team leader known here").en },
        unread: { amber: true, tail: false, cards: 0, none: 0, standing: 1, words: "membership not readable here: leave, and join again with a new invitation" },
        removed: { amber: true, tail: false, cards: 0, none: 0, standing: 0, words: "taken off the team; a new invitation brings this Studio back" },
        refused: { amber: true, tail: false, cards: 0, none: 0, standing: 0, words: "not admitted; a new invitation can be asked for" },
      };
      const views = { joining: following("joining", []), following: following("following", SENT), unverified: following("not-reached", SENT, { cause: "unverified" }),
        unread: following("not-reached", [], { cause: "unread" }), removed: following("removed", SENT), refused: following("refused", SENT) };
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
      const page = await boot(browser, 900, 360, o);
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
    /* ---- oc11 to oc15: the Review count on every card ---- */
    const rvRead = (page) => page.evaluate(() => {
      const said = (el) => String((el && el.textContent) || "").replace(/\u00a0/g, " ").trim();
      const cards = {};
      document.querySelectorAll('#main [data-cv="cat"]').forEach((c) => { cards[c.getAttribute("data-dir")] = Array.from(c.querySelectorAll(".cc")).map(said).filter((t) => /^Review/.test(t)); });
      const tot = (k) => { const e = document.querySelector('#main .projects [data-total="' + k + '"]'); return e ? e.textContent : null; };
      const hn = document.querySelector("#main .ov-sum .hn"), dot = hn && hn.querySelector(".st-dot");
      return { head: said(hn), amber: !!(dot && dot.classList.contains("look")), cards, calls: (window.__rc || []).length,
        totals: { catalogs: tot("catalogs"), cards: tot("cards"), editions: tot("editions"), teammates: tot("teammates") },
        max: window.__rcMax || 0, dirMax: window.__rcDirMax || 0 };
    });
    const six = [0, 1, 2, 3, 4].map((i) => cat(i));
    const kinds = (ai) => ({ catalogs: six, tabs: [], teams: [team("rv", six)], ai,
      reviews: { [six[0].dir]: { files: 1 }, [six[1].dir]: { flags: 1 }, [six[2].dir]: { drafts: 1 }, [six[3].dir]: { findings: 1 } } });
    if (on("oc11")) {
      const got = {};
      for (const [k, o] of [["with a service", kinds(true)], ["no service", kinds(false)], ["nothing waiting", { catalogs: six, tabs: [], teams: [team("rv", six)] }]]) {
        const page = await boot(browser, 1440, 900, o);
        got[k] = await rvRead(page);
        await page.close();
      }
      const d = (r, i) => r.cards[six[i].dir].join("|");
      const a = got["with a service"], b = got["no service"], c = got["nothing waiting"];
      const ok = [0, 1, 2, 3].every((i) => d(a, i) === "Review: 1") && d(a, 4) === "" && a.head === "catalogs needing you: 4"
        && [0, 1, 3].every((i) => d(b, i) === "Review: 1") && d(b, 2) === "" && d(b, 4) === "" && b.head === "catalogs needing you: 3"
        && [0, 1, 2, 3, 4].every((i) => d(c, i) === "") && c.head === "nothing needs you";
      check(ok, "oc11 a catalog whose only waiting thing is a teammate's row, a flagged card, an AI draft (service set) or a finding shows \"Review: 1\" with its Review never opened, and counts in the head; with nothing waiting, or a draft and no service, it shows no chip and does not count", got);
    }
    if (on("oc12")) {
      const o = zoneCase(following("following", SENT), { facts: {}, reviews: {} });
      const dir = o.catalogs[0].dir;
      o.facts[dir] = { changes: 3 }; o.reviews[dir] = { files: 2 };
      const page = await boot(browser, 1440, 900, o);
      const r = await rvRead(page);
      const chips = await page.evaluate(() => Array.from(document.querySelectorAll('#main [data-cv="cat"] .cc')).map((c) => String(c.textContent).replace(/\u00a0/g, " ").trim()));
      await page.close();
      const n = (re) => chips.filter((t) => re.test(t)).length;
      check(n(/^Review: 2$/) === 1 && n(/^original now at rev 10$/) === 1 && n(/^edits not published: 3$/) === 1 && r.head === "catalogs needing you: 1",
        "oc12 nothing is counted twice: one catalog with edits not published, a copy whose original moved on and two waiting rows says each once, and the head counts that catalog once", { chips, head: r.head });
    }
    if (on("oc13")) {
      const o = Object.assign(kinds(true), { gated: true, settle: 200 });
      const page = await boot(browser, 1440, 900, o);
      const during = await rvRead(page);
      await page.evaluate(() => window.__open());
      await sleep(1500);
      const after = await rvRead(page);
      await page.close();
      const noReview = Object.values(during.cards).every((x) => x.length === 0);
      const known = during.totals.catalogs === "5" && during.totals.cards === "60" && during.totals.editions === "15" && during.totals.teammates === "2";
      check(during.head === "catalogs needing you: still counting" && !/\d/.test(during.head) && !during.amber && noReview && known
        && after.head === "catalogs needing you: 4" && after.amber && after.totals.catalogs === "5",
        "oc13 while the Review counts are read the head says so with no number and a dot neither amber nor green, no card shows a Review chip, the totals known at paint stay drawn with their numbers, and when read the head says its number", { during, after });
    }
    if (on("oc14")) {
      /* the first read is held while the Overview is left and entered again, so a second visit finds a pass running */
      const page = await boot(browser, 1440, 900, Object.assign(kinds(true), { gated: true, settle: 200 }));
      await press(page, '#rail [data-act="home"][data-v="library"]'); await sleep(300);
      await press(page, '#rail [data-act="home"][data-v="overview"]'); await sleep(500);
      await page.evaluate(() => window.__open());
      await sleep(2000);
      const rejoin = await rvRead(page);
      await page.close();
      /* and left for good while it is held: nothing after the one in flight */
      const p2 = await boot(browser, 1440, 900, Object.assign(kinds(true), { gated: true, settle: 200 }));
      await press(p2, '#rail [data-act="home"][data-v="library"]'); await sleep(300);
      await p2.evaluate(() => window.__open());
      await sleep(2000);
      const left = await rvRead(p2);
      await p2.close();
      check(rejoin.max <= 1 && rejoin.dirMax <= 1 && rejoin.calls === 5 && rejoin.head === "catalogs needing you: 4" && left.calls === 1 && left.max <= 1,
        "oc14 the counts are read one at a time, none twice for one catalog at once (a second visit starts no pass of its own), and none after the Overview is left", { rejoin: { max: rejoin.max, dirMax: rejoin.dirMax, head: rejoin.head, calls: rejoin.calls }, left: { calls: left.calls, max: left.max } });
    }
    if (on("oc15")) {
      const root15 = path.join(SCRATCH, "projects15");
      fs.mkdirSync(root15, { recursive: true });
      const A = await Studio.newProject(root15, "Harbour lamps", [{ code: "en", name: "English" }]);
      const opens = { [A.dir]: await wire(Studio.openProject(A.dir)) };
      const cA = cat(0, { id: opens[A.dir].project && opens[A.dir].project.id || "a", dir: A.dir });
      const page = await boot(browser, 1440, 900, { catalogs: [cA], tabs: [cA.dir], teams: [], opens, reviews: { [cA.dir]: { findings: 5 } } });
      const first = await rvRead(page);
      /* the catalog's Review opens and is read on its tab (its own count is what its draft holds), then the lead goes to the Overview */
      await press(page, '#main [data-cv="cat"] [data-act="ov-sec"][data-v="proposals"]');
      await sleep(1200);
      const rail = await page.evaluate(() => String((document.querySelector('#rail a[data-v="proposals"] .num') || {}).textContent || "").trim());
      /* a teammate's file arrives meanwhile: the read now says 7 */
      await page.evaluate((d) => { window.__reviews = { [d]: { files: 7 } }; }, cA.dir);
      await press(page, '#tabs .tab[data-act="to-projects"]'); await sleep(700);
      await press(page, '#rail [data-act="home"][data-v="overview"]'); await sleep(1500);
      const back = await rvRead(page);
      await page.close();
      check(first.cards[cA.dir].join("|") === "Review: 5" && rail !== "" && rail !== "7" && back.cards[cA.dir].join("|") === "Review: 7" && back.head === "catalogs needing you: 1",
        "oc15 a teammate's file that arrives after the Review was read on a tab shows on the catalog's card on the next visit to the Overview: the fresh read wins for every catalog that is not the one whose Review is fronted", { first: first.cards, rail, back: back.cards, head: back.head });
    }
    const rvChipsOf = (page, dir) => page.evaluate((d) => {
      const c = Array.from(document.querySelectorAll('#main [data-cv="cat"]')).find((x) => x.getAttribute("data-dir") === d);
      return c ? Array.from(c.querySelectorAll(".cc")).filter((x) => /^Review/.test(x.textContent.trim())).map((x) => ({ t: x.textContent.replace(/\u00a0/g, " ").trim(), v: x.getAttribute("data-v"), act: x.getAttribute("data-act") })) : null;
    }, dir);
    if (on("oc16")) {
      const one = six.slice(0, 1);
      const page = await boot(browser, 1440, 900, { catalogs: one, tabs: [], teams: [team("rv", one)], reviews: { [one[0].dir]: { files: 1 } } });
      const first = await rvRead(page);
      /* a teammate's file arrives; the next read is held, so the visit is seen while it is read */
      await page.evaluate((d) => { window.__reviews = { [d]: { files: 3 } }; window.__hold = new Promise((r) => { window.__open = r; }); }, one[0].dir);
      await press(page, '#rail [data-act="home"][data-v="library"]'); await sleep(300);
      await press(page, '#rail [data-act="home"][data-v="overview"]'); await sleep(500);
      const during = await rvRead(page);
      await page.evaluate(() => window.__open());
      await sleep(1200);
      const after = await rvRead(page);
      await page.close();
      check(first.cards[one[0].dir].join("|") === "Review: 1" && first.head === "catalogs needing you: 1"
        && during.head === "catalogs needing you: still counting" && !during.amber && during.cards[one[0].dir].length === 0
        && after.cards[one[0].dir].join("|") === "Review: 3" && after.head === "catalogs needing you: 1",
        "oc16 a return visit shows no number as settled until its own read lands: no chip and \"still counting\" while the new read is held, then the new number", { first: first.head, during: { head: during.head, cards: during.cards }, after: { head: after.head, cards: after.cards } });
    }
    if (on("oc17")) {
      const three = six.slice(0, 3);
      const got = {};
      for (const [k, o] of [["error", { failing: [three[0].dir] }], ["throw", { throwing: [three[0].dir] }]]) {
        const page = await boot(browser, 1440, 900, Object.assign({ catalogs: three, tabs: [], teams: [team("rv", three)], reviews: { [three[1].dir]: { findings: 1 } } }, o));
        const r = await rvRead(page);
        got[k] = { head: r.head, amber: r.amber, chip: await rvChipsOf(page, three[0].dir), other: r.cards[three[1].dir] };
        await page.close();
      }
      /* all else clear: the failed one alone must not read as nothing needing the lead */
      const alone = await boot(browser, 1440, 900, { catalogs: three, tabs: [], teams: [team("rv", three)], failing: [three[0].dir] });
      const ra = await rvRead(alone);
      got.alone = { head: ra.head, amber: ra.amber };
      await alone.close();
      /* the next paint reads a failed count again, and the number shows */
      const once = await boot(browser, 1440, 900, { catalogs: three, tabs: [], teams: [team("rv", three)], failOnce: [three[0].dir], reviews: { [three[0].dir]: { files: 2 } } });
      const before = await rvRead(once);
      const chipBefore = await rvChipsOf(once, three[0].dir);
      await once.evaluate(() => window.__followChanged && window.__followChanged());
      await sleep(900);
      const next = await rvRead(once);
      await once.close();
      got.once = { before: before.head, chipBefore, after: next.head, cards: next.cards[three[0].dir] };
      const failedOk = (g) => g.chip && g.chip.length === 1 && g.chip[0].t === "Review: not counted" && g.chip[0].v === "proposals" && g.chip[0].act === "ov-sec"
        && g.head === "catalogs needing you: not all counted" && !g.amber && g.other.join("|") === "Review: 1";
      check(failedOk(got.error) && failedOk(got.throw) && got.alone.head === "catalogs needing you: not all counted" && !got.alone.amber
        && got.once.before === "catalogs needing you: not all counted" && got.once.chipBefore.length === 1 && got.once.chipBefore[0].t === "Review: not counted"
        && got.once.after === "catalogs needing you: 1" && got.once.cards.join("|") === "Review: 2",
        "oc17 a count that fails (an error, a throw) says \"Review: not counted\" on its card, opening the Review, and the head says \"not all counted\" with a neutral dot, never \"nothing needs you\"; the next paint reads it again and the number shows", got);
    }
    if (on("oc18")) {
      const one = six.slice(0, 1);
      const page = await boot(browser, 1440, 900, { catalogs: one, tabs: [], teams: [team("rv", one)], never: [one[0].dir], settle: 200 });
      const early = await rvRead(page);
      await sleep(21000);
      const late = await rvRead(page);
      const chip = await rvChipsOf(page, one[0].dir);
      await page.close();
      check(early.head === "catalogs needing you: still counting" && late.head === "catalogs needing you: not all counted" && chip.length === 1 && chip[0].t === "Review: not counted",
        "oc18 a read that never answers counts as not counted after twenty seconds: \"still counting\" at first, then \"not all counted\" and the card's \"Review: not counted\"", { early: early.head, late: late.head, chip });
    }
    if (on("oc19")) {
      const three = six.slice(0, 3);
      const o = { catalogs: three.slice(0, 2), tabs: [], teams: [team("rv", six.slice(0, 4))], gated: true, settle: 200, reviews: { [three[0].dir]: { files: 1 }, [three[1].dir]: { files: 1 }, [three[2].dir]: { findings: 1 } } };
      const page = await boot(browser, 1440, 900, o);
      /* a catalog is listed while the reads run (the list is read again, as when the window is shown) */
      await page.evaluate((l) => { window.__list = l; return window.STUDIO_HOLD.shown({}); }, three);
      await sleep(500);
      await page.evaluate(() => window.__open());
      await sleep(1500);
      const mid = await rvRead(page);
      /* and one listed after they ended */
      const four = six.slice(0, 4);
      await page.evaluate((r, d) => { window.__reviews = Object.assign({}, r, { [d]: { findings: 1 } }); }, o.reviews, four[3].dir);
      await page.evaluate((l) => { window.__list = l; return window.STUDIO_HOLD.shown({}); }, four);
      await sleep(1200);
      const end = await rvRead(page);
      await page.close();
      check(mid.head === "catalogs needing you: 3" && mid.cards[three[2].dir].join("|") === "Review: 1"
        && end.head === "catalogs needing you: 4" && end.cards[four[3].dir].join("|") === "Review: 1",
        "oc19 a catalog listed while the reads run is read by the same pass, and one listed after they ended by the next", { mid: { head: mid.head, cards: mid.cards }, end: { head: end.head, cards: end.cards } });
    }
    if (on("oc20")) {
      /* one catalog, closed, and no team led: the canvas's team column offers Make a team */
      const page = await boot(browser, 1440, 900, { catalogs: [cat(0)], tabs: [], teams: [], account: "Stanislaw Nowak" });
      await page.evaluate(() => window.__licChanged && window.__licChanged()); await sleep(200);
      const sel = '#main .tcol [data-act="team-new"]';
      const hit = await page.evaluate((s) => {
        const b = document.querySelector(s);
        if (!b) return { button: false };
        b.scrollIntoView({ block: "center" });
        const r = b.getBoundingClientRect(), top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        return { button: true, onIt: !!top && (top === b || b.contains(top)), top: top ? top.tagName + "." + top.className : null };
      }, sel);
      if (hit.button) await page.click(sel);
      await sleep(300);
      /* its bubble hangs from the button with the name's field in hand, the whole of it chosen, and Enter confirms */
      const asked = await page.evaluate(() => { const f = document.querySelector("#dlg #teamNewName"); return { bub: document.querySelector("#dlg").classList.contains("bub"), field: !!f && document.activeElement === f, chosen: !!f && f.selectionStart === 0 && f.selectionEnd === f.value.length, value: f && f.value, made: (window.__made || []).length }; });
      await page.keyboard.type("Night shift");
      await page.keyboard.press("Enter"); await sleep(300);
      const after = await page.evaluate(() => ({ scrim: !document.querySelector("#scrim").hidden, made: (window.__made || []).join(), name: window.__madeName }));
      await page.close();
      check(hit.button && hit.onIt && asked.bub && asked.field && asked.chosen && asked.value === "Stanislaw Nowak's team" && asked.made === 0 && !after.scrim && after.made === "1" && after.name === "Night shift",
        "oc20 the pointer on Make a team, beside the line that this Studio leads no team, lands on the button; its bubble hangs from it with the team's name in hand, and Enter makes the team by the name typed", { hit, asked, after });
    }
    if (on("oc21")) {
      const read = (page) => page.evaluate(() => {
        const alpha = (c) => { const m = /rgba?\(([^)]+)\)/.exec(c || ""); if (!m) return c === "transparent" ? 0 : 1; const v = m[1].split(/[ ,/]+/).filter(Boolean); return v.length > 3 ? +v[3] : 1; };
        const vac = document.querySelector('#main .ccol [data-ov-vacant="catalogs"]'), team = document.querySelector('#main .tcol [data-ov-vacant="teams"]');
        const areas = Array.from(document.querySelectorAll("#main *")).filter((e) => {
          const cs = getComputedStyle(e), r = e.getBoundingClientRect();
          return /dashed|dotted/.test(cs.borderTopStyle) && r.height >= 32 && r.width >= 64;
        }).map((e) => ({ cls: e.className, bg: getComputedStyle(e).backgroundColor, a: alpha(getComputedStyle(e).backgroundColor) }));
        const vr = vac && vac.getBoundingClientRect(), tr = team && team.getBoundingClientRect();
        return { newCard: document.querySelectorAll("#main .cv.new").length, vacant: !!vac, make: !!(vac && vac.querySelector('button[data-act="new"]')),
          words: vac ? vac.querySelector("p").textContent.trim().length : 0, beside: !!(vr && tr) && vr.right <= tr.left && Math.abs(vr.top - tr.top) < 2, areas };
      });
      const closed = await boot(browser, 1440, 900, { catalogs: [cat(0)], tabs: [], teams: [] });
      const a = await read(closed);
      /* the shared shapes, placed on the page in both themes */
      const placed = {};
      for (const theme of ["light", "dark"]) {
        placed[theme] = await closed.evaluate((t) => {
          document.documentElement.setAttribute("data-theme", t);
          const pad = document.querySelector("#main .pad");
          const out = {};
          for (const cls of ["dashed", "dashed empty", "strip"]) {
            const e = document.createElement("div"); e.className = cls; e.textContent = "x"; pad.appendChild(e);
            out[cls] = getComputedStyle(e).backgroundColor; e.remove();
          }
          return out;
        }, theme);
      }
      await closed.evaluate(() => document.documentElement.setAttribute("data-theme", "light"));
      if (a.make) await closed.click('#main .ccol [data-ov-vacant="catalogs"] button[data-act="new"]');
      await sleep(400);
      const made = await closed.evaluate(() => !!document.querySelector("#main .newcat"));
      await closed.close();
      const open = await boot(browser, 1440, 900, { catalogs: [cat(0)], tabs: [cat(0).dir], teams: [] });
      const b = await read(open);
      await open.close();
      const clear = (c) => c === "rgba(0, 0, 0, 0)" || c === "transparent";
      const placedOk = ["light", "dark"].every((t) => Object.values(placed[t]).every(clear));
      check(a.newCard === 0 && a.vacant && a.make && a.words > 0 && a.beside && made && b.newCard === 0 && !b.vacant
        && a.areas.length >= 2 && a.areas.every((x) => x.a === 0) && b.areas.every((x) => x.a === 0) && placedOk,
        "oc21 no New catalog card; with no catalog open a vacant area beside the teams' makes a catalog, with one open none; every dashed area is transparent",
        { a, made, b: { newCard: b.newCard, vacant: b.vacant, areas: b.areas }, placed });
    }
    if (on("oc22")) {
      const cats = [0, 1, 2, 3, 4].map((i) => cat(i));
      const page = await boot(browser, 1440, 900, { catalogs: cats, tabs: [cats[1].dir], teams: [team("t1", cats.slice(0, 2), [])],
        reviews: { [cats[0].dir]: { files: 2 }, [cats[1].dir]: { files: 2 } } });
      const read = () => page.evaluate(() => {
        const pad = document.querySelector("#main .pad.ov");
        if (!pad) return { pad: false };
        const o = pad.getBoundingClientRect();
        const mid = (el) => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2 - o.left, r.top + r.height / 2 - o.top]; };
        const want = [];
        pad.querySelectorAll(".canvas .port.out[data-port-out]").forEach((p) => {
          const to = pad.querySelector('.tcol .port.in[data-port-in="' + CSS.escape(p.getAttribute("data-port-out")) + '"]');
          if (to) want.push(mid(p).concat(mid(to)));
        });
        /* a wire is M x1,y1 C ... C ... ex,y2, or M x1,y1 L ex,y2 where its ends stand level: its last point is the middle of its arrowhead's base, which stands 19 px (8 clear and the head's 11) short of the in-port's centre */
        const got = Array.from(pad.querySelectorAll(".wires > path")).map((p) => {
          const m = /^M([-\d.]+),([-\d.]+)[CL](?:.* )?([-\d.]+),([-\d.]+)$/.exec(p.getAttribute("d") || "");
          return m ? [+m[1], +m[2], +m[3] + 19, +m[4]] : null;
        });
        const off = want.length && got.length === want.length ? Math.max(...want.map((w, i) => got[i] ? Math.max(...w.map((v, j) => Math.abs(v - got[i][j]))) : Infinity)) : Infinity;
        return { pad: true, wires: got.length, off: Math.round(off * 10) / 10 };
      });
      const seen = { first: await read() };
      await press(page, '#rail [data-act="settings"]'); await sleep(600);
      await press(page, '#tabs .tab[data-act="to-projects"]'); await sleep(700); await press(page, '#rail [data-act="home"][data-v="overview"]'); await sleep(900);
      seen.settings = await read();
      await press(page, '#rail [data-act="home"][data-v="library"]'); await sleep(400);
      await press(page, '#rail [data-act="home"][data-v="overview"]'); await sleep(900);
      seen.library = await read();
      await page.close();
      check(Object.values(seen).every((r) => r.pad && r.wires === 2 && r.off <= 1),
        "oc22 each wire leaves from its catalog's port and lands on its team's port, within a pixel, on the first visit, after Settings and back, and after Library and back", seen);
    }
    if (on("oc23")) {
      const cats = [0, 1, 2, 3, 4].map((i) => cat(i));
      const page = await boot(browser, 1440, 900, { catalogs: cats, tabs: [cats[1].dir], teams: [team("t1", cats.slice(0, 2), [])],
        reviews: { [cats[0].dir]: { files: 2 }, [cats[1].dir]: { files: 2 } } });
      /* the team column's left edge in every frame from the press: the counts are held for 300 ms, then let in */
      const back = async (via) => {
        await page.evaluate(() => { window.__hold = new Promise((r) => { window.__open = r; }); });
        const rec = page.evaluate(() => new Promise((res) => {
          const out = [], t0 = performance.now();
          const f = () => {
            const t = document.querySelector("#main .tcol .cv.team");
            out.push({ ms: Math.round(performance.now() - t0), left: t ? Math.round(t.getBoundingClientRect().left * 10) / 10 : null });
            if (performance.now() - t0 === 0 || performance.now() - t0 < 1400) requestAnimationFrame(f); else res(out);
          };
          requestAnimationFrame(f);
          setTimeout(() => window.__open(), 300);
        }));
        await via();
        const frames = await rec;
        const lefts = frames.filter((f) => f.left != null).map((f) => f.left);
        return { frames: frames.length, first: lefts[0], last: lefts[lefts.length - 1], moved: [...new Set(lefts)].length };
      };
      await sleep(900);
      const seen = {};
      await press(page, '#rail [data-act="settings"]'); await sleep(700);
      seen.settings = await back(() => press(page, '#tabs .tab[data-act="to-projects"]'));
      await sleep(900);
      await press(page, '#rail [data-act="home"][data-v="library"]'); await sleep(500);
      seen.library = await back(() => press(page, '#rail [data-act="home"][data-v="overview"]'));
      await page.close();
      check(Object.values(seen).every((r) => r.frames > 10 && r.first != null && r.moved === 1 && r.first === r.last),
        "oc23 coming back from Settings and from the Library, the team column stands at its final place from the first frame and in every frame after it", seen);
    }
    if (on("oc24")) {
      const cats = [0, 1, 2].map((i) => cat(i));
      const seen = {};
      for (const [w, h] of [[1440, 900], [1440, 776], [1920, 1080], [1100, 640]]) {
        const page = await boot(browser, w, h, { catalogs: cats, tabs: [cats[1].dir], teams: [team("t1", cats.slice(0, 2), [])] });
        seen[w + "x" + h] = await page.evaluate(() => {
          const box = document.querySelector("#main .ov-face"), face = box && box.firstElementChild;
          if (!box || !face) return null;
          const b = box.getBoundingClientRect(), f = face.getBoundingClientRect();
          return { gap: Math.round((b.bottom - 1 - f.bottom) * 10) / 10, shape: Math.round((b.width / b.height - innerWidth / (innerHeight - document.querySelector("#band").offsetHeight)) * 100) / 100 };
        });
        await page.close();
      }
      check(Object.values(seen).every((r) => r && Math.abs(r.gap) <= 1.5 && Math.abs(r.shape) <= 0.03),
        "oc24 a catalog's preview ends where the window it shows ends, at four window sizes", seen);
    }
    if (on("oc25")) {
      const cats = [0, 1, 2, 3, 4].map((i) => cat(i));
      const readWires = (page) => page.evaluate(() => {
        const pad = document.querySelector("#main .pad.ov"), out = [];
        const heads = Array.from(pad.querySelectorAll(".wires polygon"));
        Array.from(pad.querySelectorAll(".wires > path")).forEach((p, i) => {
          const L = p.getTotalLength(), end = p.getPointAtLength(L), start = p.getPointAtLength(0), pts = heads[i] ? Array.from(heads[i].points) : [];
          const at = (l) => p.getPointAtLength(Math.max(0, Math.min(L, l)));
          const o = pad.getBoundingClientRect(), to = pad.querySelectorAll(".tcol .port.in")[i];
          let turn = 0, prev = null;
          for (let l = 0; l < L - 3; l += 3) {
            const a = at(l), b = at(l + 3), ang = Math.atan2(b.y - a.y, b.x - a.x);
            if (prev != null) { let d = Math.abs(ang - prev); if (d > Math.PI) d = 2 * Math.PI - d; turn = Math.max(turn, d * 180 / Math.PI); }
            prev = ang;
          }
          const baseMid = pts.length === 3 ? [(pts[0].x + pts[2].x) / 2, (pts[0].y + pts[2].y) / 2] : null;
          const head = Math.abs(pts.length === 3 ? pts[1].x - pts[0].x : 0);
          out.push({ dy: Math.round(end.y - start.y), onBase: baseMid ? Math.hypot(end.x - baseMid[0], end.y - baseMid[1]) : null,
            level1: Math.abs(end.y - at(L - 1).y), tilt: Math.abs(Math.atan2(end.y - at(L - 1.5).y, end.x - at(L - 1.5).x)) * 180 / Math.PI, headLen: head,
            half: pts.length === 3 ? Math.abs(pts[0].y - pts[2].y) / 2 : null, apart: end.x - start.x,
            clear: pts.length === 3 && to ? (to.getBoundingClientRect().left + to.getBoundingClientRect().width / 2 - o.left) - pts[1].x : null, turn });
        });
        return out;
      });
      const judge = (list) => list.length > 0 && list.every((w) => w.onBase != null && w.onBase <= 0.5 && w.level1 <= 0.05 && w.headLen > 8
        && w.tilt <= 5 && Math.abs(w.clear - 8) <= 1 && w.turn < 60);
      const seen = {};
      const many = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => cat(i));
      let page = await boot(browser, 1440, 1400, { catalogs: many, tabs: [many[0].dir], teams: [team("t1", many, [])] });
      seen.apart = await readWires(page);
      await page.close();
      page = await boot(browser, 1440, 900, { catalogs: cats, tabs: [cats[1].dir], teams: [team("t1", cats.slice(0, 3), [])] });
      seen.level = await readWires(page);
      await page.addStyleTag({ content: ".tcol > .cv.team{margin-top:900px !important}" });
      await page.evaluate(() => window.dispatchEvent(new Event("resize"))); await sleep(500);
      seen.below = await readWires(page);
      await page.close();
      page = await boot(browser, 900, 560, { catalogs: cats, tabs: [cats[0].dir], teams: [team("t1", cats.slice(0, 3), [])] });
      seen.close = await readWires(page);
      await page.close();
      const kinds = { level: seen.level.some((w) => Math.abs(w.dy) < 2), above: seen.apart.some((w) => w.dy < -250), below: seen.below.some((w) => w.dy > 400),
        close: seen.close.length > 0 && seen.close.every((w) => w.apart < 60) };
      check(Object.values(kinds).every(Boolean) && judge(seen.apart) && judge(seen.level) && judge(seen.below) && judge(seen.close),
        "oc25 every wire ends on the middle of its arrowhead's left edge and arrives level there, far above, level, far below and close together, with no corner", { kinds, seen });
    }
    if (on("oc28")) {
      const cats = [0, 1, 2, 3, 4].map((i) => cat(i));
      const readLanes = (page) => page.evaluate(() => {
        const pad = document.querySelector("#main .pad.ov");
        return Array.from(pad.querySelectorAll(".wires > path")).map((p) => {
          const d = p.getAttribute("d") || "", n = (d.match(/-?\d+\.?\d*/g) || []).map(Number);
          if (/L/.test(d)) return { straight: true, y1: n[1], y2: n[3], x1: n[0], ex: n[2], right: n.length === 4 };
          const [x1, y1, , , c2x, c2y, jx, jy, c3x, c3y, , , ex, ey] = n;
          return { straight: false, x1, y1, y2: ey, ex, ey, jx, jy, left: [jx - c2x, jy - c2y], right: [c3x - jx, c3y - jy], c2y, c3y, n: n.length };
        });
      });
      const judge = (ws) => {
        const bad = [], curved = ws.filter((w) => !w.straight);
        ws.filter((w) => w.straight).forEach((w) => { if (!w.right || Math.abs(w.y1 - w.y2) >= 1) bad.push("straight " + JSON.stringify(w)); });
        curved.forEach((w) => {
          if (w.n !== 14 || Math.abs(w.jy - (w.y1 + w.y2) / 2) > 0.11) bad.push("join " + JSON.stringify(w));
          const cr = w.left[0] * w.right[1] - w.left[1] * w.right[0];
          if (Math.abs(cr) > 0.01 * Math.hypot(...w.left) * Math.hypot(...w.right) || w.left[0] * w.right[0] <= 0) bad.push("corner " + JSON.stringify(w));
          if (Math.abs(w.c2y - w.y1) > 0.11 || Math.abs(w.c3y - w.y2) > 0.11) bad.push("handles " + JSON.stringify(w));
        });
        const x1 = Math.max(...ws.map((w) => w.x1)), ex = ws[0].ex, room = ex - x1, mid = (x1 + ex) / 2, bend = Math.min(18, room / 4);
        [[curved.filter((w) => w.y1 > w.y2).sort((a, b) => a.y2 - b.y2), "climb"], [curved.filter((w) => w.y2 > w.y1).sort((a, b) => b.y2 - a.y2), "fall"]].forEach(([g, kind]) => {
          const step = g.length > 1 ? Math.max(3, Math.min(room < 64 ? 8 : 12, (room - 2 * bend) / (g.length - 1))) : 0;
          g.forEach((w, i) => {
            if (Math.abs(w.jx - (mid + (i - (g.length - 1) / 2) * step)) > 0.15) bad.push(kind + " lane " + i + " of " + g.length + " at " + w.jx + " not " + (mid + (i - (g.length - 1) / 2) * step));
            if (w.jx - w.x1 < bend - 0.2 || ex - w.jx < bend - 0.2) bad.push(kind + " lane short of room " + w.jx);
          });
        });
        return { bad: bad.slice(0, 4), n: ws.length, curved: curved.length, room: Math.round(room) };
      };
      const seen = {};
      const many = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => cat(i));
      let page = await boot(browser, 1440, 1400, { catalogs: many, tabs: [many[0].dir], teams: [team("t1", many, [])] });
      seen.many = judge(await readLanes(page));
      await page.close();
      page = await boot(browser, 1440, 900, { catalogs: cats, tabs: [cats[1].dir], teams: [team("t1", cats.slice(0, 3), [])] });
      await page.addStyleTag({ content: ".tcol > .cv.team{margin-top:900px !important}" });
      await page.evaluate(() => window.dispatchEvent(new Event("resize"))); await sleep(500);
      const down = await readLanes(page);
      seen.down = judge(down); seen.down.falls = down.filter((w) => !w.straight && w.y2 > w.y1).length;
      await page.close();
      page = await boot(browser, 900, 560, { catalogs: cats, tabs: [cats[0].dir], teams: [team("t1", cats.slice(0, 3), [])] });
      seen.narrow = judge(await readLanes(page));
      await page.close();
      check(Object.values(seen).every((r) => r.bad.length === 0 && r.curved >= 2) && seen.many.n === 10 && seen.down.falls === 3 && seen.narrow.room < 64,
        "oc28 the wires into one team card turn at lanes of their own: joined at the half-way height with equal tangents, evenly spaced, centred, in the order that does not cross, with room for their bends, for ten catalogs, three pushed down, and a narrow window", seen);
    }
    if (on("oc30")) {
      /* A LONG NAME STAYS IN ITS TEAM'S CARD: cut at the card's width with the fade, its revision beside it, the others' whole */
      const long = "Bartholomew-Maximilian Featherstonehaugh-Cholmondeley-Warrington von Hohenzollern-Sigmaringen the Younger of Upper Heyford";
      const seen = {};
      for (const w of [1440, 900]) {
        const page = await boot(browser, w, 900, { catalogs: [cat(0)], tabs: [cat(0).dir], teams: [team("t1", [cat(0)], [mate(long, 2, 1), mate("Jan", 1, 0)])] });
        seen[w] = await page.evaluate(() => {
          const card = document.querySelector("#main .cv.team"), c = card.getBoundingClientRect(), dks = Array.from(card.querySelectorAll(".dk"));
          return { out: dks.map((d) => Math.round(d.getBoundingClientRect().right - c.right)), names: dks.map((d) => { const n = d.querySelector(".dn"); return n.scrollWidth > n.clientWidth + 1 ? (n.classList.contains("is-cut") ? "fades" : "cut") : "whole"; }),
            rev: dks.map((d) => { const m = d.querySelector(".mono").getBoundingClientRect(), r = d.getBoundingClientRect(); return m.width > 0 && m.right <= r.right; }), title: (dks[0].title || "").length };
        });
        await page.close();
      }
      check([1440, 900].every((w) => { const s = seen[w]; return s.out.length === 2 && s.out.every((x) => x < 0) && s.names.join() === "fades,whole" && s.rev.every(Boolean) && s.title > long.length; }),
        "oc30 a long name on a team's card is cut with the fade at the card's width, its revision beside it and the whole name in its tooltip, at 1440 and at 900 wide", seen);
    }
    if (on("oc29")) {
      /* the page's own functions, cut from its source: the reference for what a card laid out alone draws */
      const src = fs.readFileSync(path.join(ROOT, "ui", "repertoire-home.js"), "utf8");
      const code = src.slice(src.indexOf("  const OV_HEAD"), src.indexOf("  /* THE CANVAS LAID OUT"));
      const ref = new Function(code + "; return { ovWire, ovLanes };")();
      /* each wire's ports as ovFit measures them, and the card its in-port is on */
      const parse = (page) => page.evaluate(() => {
        const pad = document.querySelector("#main .pad.ov"), cards = Array.from(pad.querySelectorAll(".tcol > .cv.team")), o = pad.getBoundingClientRect();
        const paths = Array.from(pad.querySelectorAll(".wires > path")), out = [];
        const mid = (el) => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2 - o.left, r.top + r.height / 2 - o.top]; };
        pad.querySelectorAll(".canvas .port.out[data-port-out]").forEach((p, i) => {
          const to = pad.querySelector('.tcol .port.in[data-port-in="' + CSS.escape(p.getAttribute("data-port-out")) + '"]');
          if (!to) return;
          const d = paths[i].getAttribute("d"), [x1, y1] = mid(p), [x2, y2] = mid(to), n = d.match(/-?\d+\.?\d*/g).map(Number);
          out.push({ d, card: cards.indexOf(to.closest(".cv.team")), x1, y1, x2, y2, jx: /L/.test(d) ? null : n[6] });
        });
        return out;
      });
      const alone = (ws) => {
        const by = new Map(), exp = new Map();
        ws.forEach((w) => { if (!by.has(w.card)) by.set(w.card, []); by.get(w.card).push(w); });
        by.forEach((g) => { const L = ref.ovLanes(g, Math.max(...g.map((w) => w.x1)), g[0].x2); g.forEach((w) => exp.set(w, ref.ovWire(w.x1, w.y1, w.x2, w.y2, L.get(w)).d)); });
        return ws.map((w) => exp.get(w));
      };
      const meet = (ws) => ws.some((a, i) => ws.some((b, j) => i < j && a.card !== b.card && Math.abs(a.y2 - a.y1) >= 1 && Math.abs(b.y2 - b.y1) >= 1
        && Math.min(a.y1, a.y2) < Math.max(b.y1, b.y2) && Math.min(b.y1, b.y2) < Math.max(a.y1, a.y2)));
      const judge = (ws) => {
        const bad = [];
        ws.forEach((a, i) => ws.forEach((b, j) => {
          if (i < j && a.jx != null && b.jx != null && Math.min(a.y1, a.y2) < Math.max(b.y1, b.y2) && Math.min(b.y1, b.y2) < Math.max(a.y1, a.y2) && Math.abs(a.jx - b.jx) < 2.9) bad.push("shared " + i + "," + j);
        }));
        [[ws.filter((w) => w.jx != null && w.y1 - w.y2 >= 1).sort((a, b) => a.y2 - b.y2), "climb"], [ws.filter((w) => w.jx != null && w.y2 - w.y1 >= 1).sort((a, b) => b.y2 - a.y2), "fall"]].forEach(([g, k]) => {
          for (let i = 1; i < g.length; i++) if (!(g[i].jx > g[i - 1].jx)) bad.push(k + " order " + i);
        });
        return bad.slice(0, 4);
      };
      const cats = [0, 1, 2, 3, 4, 5].map((i) => cat(i));
      const two = () => [team("t1", cats.slice(0, 3), []), team("t2", cats.slice(3, 6), [])];
      const seen = {};
      for (const [name, w, h] of [["wide", 1440, 1400], ["narrow", 900, 1200]]) {
        const page = await boot(browser, w, h, { catalogs: cats, tabs: [cats[0].dir], teams: two() });
        await page.addStyleTag({ content: ".tcol > .cv.team:first-child{margin-top:600px !important}" });
        await page.evaluate(() => window.dispatchEvent(new Event("resize"))); await sleep(500);
        const ws = await parse(page);
        seen[name] = { n: ws.length, cards: new Set(ws.map((x) => x.card)).size, meet: meet(ws), bad: judge(ws) };
        await page.close();
      }
      let page = await boot(browser, 1440, 1400, { catalogs: cats, tabs: [cats[0].dir], teams: two() });
      await page.addStyleTag({ content: ".tcol > .cv.team:nth-of-type(2){margin-top:1000px !important}" });
      await page.evaluate(() => window.dispatchEvent(new Event("resize"))); await sleep(500);
      let ws = await parse(page);
      seen.apart = { n: ws.length, cards: new Set(ws.map((x) => x.card)).size, meet: meet(ws), same: JSON.stringify(ws.map((w) => w.d)) === JSON.stringify(alone(ws)) };
      await page.close();
      page = await boot(browser, 1440, 1400, { catalogs: cats, tabs: [cats[0].dir], teams: [team("t1", cats, [])] });
      ws = await parse(page);
      seen.one = { n: ws.length, cards: new Set(ws.map((x) => x.card)).size, same: JSON.stringify(ws.map((w) => w.d)) === JSON.stringify(alone(ws)) };
      await page.close();
      check(["wide", "narrow"].every((k) => seen[k].n === 6 && seen[k].cards === 2 && seen[k].meet && seen[k].bad.length === 0)
        && seen.apart.n === 6 && seen.apart.cards === 2 && !seen.apart.meet && seen.apart.same && seen.one.n === 6 && seen.one.cards === 1 && seen.one.same,
        "oc29 team cards whose wires meet in height take their lanes together, wide and narrow; one card, and cards whose wires do not meet, draw byte for byte as each does alone", seen);
    }
    if (on("oc26") || on("oc27")) {
      /* c0 open; c1 closed, a copy of the followed team's catalog (its chip leads to Settings); c2 closed, a copy of a team no longer followed
         (its chip is stated); c3 closed with edits not published. All four on one team, so every one is drawn. */
      const cs = [cat(0), cat(1, { linked: { from: "qa-handbook", team: "t-halina", brought: 10, madeAt: 10 } }), cat(2, { linked: { from: "x", team: "t-gone", brought: 1, madeAt: 1 } }), cat(3)];
      const page = await boot(browser, 1440, 900, { catalogs: cs, tabs: [cs[0].dir], teams: [team("t1", cs)], facts: { [cs[3].dir]: { changes: 2 } },
        follow: following("following", [SENT[0]]) });
      const cardAt = (i) => '#main .cv[data-dir="' + cs[i].dir + '"]';
      /* The middle of `sel` inside the card, or the card's empty ground: the midpoint between its rev and its chips. */
      const spot = (i, sel) => page.evaluate((c, s) => {
        const card = document.querySelector(c), box = (e) => e.getBoundingClientRect();
        if (s) { const q = box(card.querySelector(s)); return { x: q.left + q.width / 2, y: q.top + q.height / 2, r: q.right, l: q.left }; }
        const rev = box(card.querySelector(".cvh > .mono")), chips = box(card.querySelector(".cchips")), q = box(card);
        return { x: (rev.right + chips.left) / 2, y: q.top + q.height / 2, r: q.right, l: q.left };
      }, cardAt(i), sel || "");
      const look = (i) => page.evaluate((c) => {
        const cs = getComputedStyle(document.querySelector(c));
        const all = Array.from(document.querySelectorAll("#main .cv, #main .port, #main .cc")).map((e) => { const q = e.getBoundingClientRect(); return [q.x, q.y, q.width, q.height].join(); })
          .concat(Array.from(document.querySelectorAll("#main .wires > *")).map((w) => w.getAttribute("d") || w.getAttribute("points")));
        const under = window.__at ? document.elementFromPoint(window.__at.x, window.__at.y) : null;
        return { ground: cs.backgroundColor, border: cs.borderTopColor, cursor: under ? getComputedStyle(under).cursor : "", place: all.join("|") };
      }, cardAt(i));
      const over = async (q) => { await page.mouse.move(q.x, q.y); await page.evaluate((p) => { window.__at = p; }, q); await sleep(60); };
      const away = () => over({ x: 700, y: 860 });
      if (on("oc26")) {
        const seen = {};
        for (const theme of ["light", "dark"]) {
          await page.evaluate((t) => document.documentElement.setAttribute("data-theme", t), theme);
          await away();
          const rest = await look(2), rest1 = await look(1);
          const at = {};
          for (const [k, sel] of [["ground", ""], ["name", ".nm b"], ["rev", ".cvh > .mono"], ["stated chip", ".cc"]]) { await over(await spot(2, sel)); at[k] = await look(2); }
          await over(await spot(1, ".cc[data-act]"));
          const chip = await look(1);
          await away();
          seen[theme] = { rest: [rest.ground, rest.border], at: Object.fromEntries(Object.entries(at).map(([k, v]) => [k, { look: [v.ground, v.border], cursor: v.cursor, still: v.place === rest.place }])),
            chip: chip.ground === rest1.ground && chip.border === rest1.border, chipCursor: chip.cursor };
          seen[theme].ok = Object.values(at).every((v) => v.ground === at.ground.ground && v.ground !== rest.ground && v.border !== rest.border && v.cursor === "default" && v.place === rest.place)
            && seen[theme].chip && chip.cursor === "default" && chip.place === rest1.place;
        }
        const rules = fs.readFileSync(path.join(ROOT, "ui", "index.html"), "utf8").split("\n").filter((l) => /^\.ov \.cv\.shut/.test(l));
        const moves = rules.filter((l) => /transition|animation|transform/.test(l));
        check(seen.light.ok && seen.dark.ok && rules.length > 0 && moves.length === 0,
          "oc26 the pointer anywhere on a closed card shows in its ground and border, the arrow staying, in both themes, nothing on the canvas moving and nothing animated; over a chip with an act the card rests", { seen, moves });
      }
      if (on("oc27")) {
        await page.evaluate(() => { window.__opened = []; window.STUDIO.open = async (dir) => { window.__opened.push(String(dir)); return { error: "held shut by the leg" }; }; });
        const opened = async (act) => {
          await page.evaluate(() => { window.__opened.length = 0; const s = getSelection(); if (s) s.removeAllRanges(); });
          await act();
          await sleep(250);
          return page.evaluate(() => window.__opened.slice());
        };
        let selected = "";
        const click = (q, o) => page.mouse.click(q.x, q.y, o);
        const drag = async (a, b) => { await page.mouse.move(a.x, a.y); await page.mouse.down(); await page.mouse.move((a.x + b.x) / 2, (a.y + b.y) / 2); await page.mouse.move(b.x, b.y); await page.mouse.up(); };
        const select = async () => { await drag({ x: rev.l + 1, y: rev.y }, { x: g2.x, y: g2.y }); selected = await page.evaluate(() => String(getSelection() || "")); };
        const g2 = await spot(2), g1 = await spot(1), rev = await spot(2, ".cvh > .mono"), port = await spot(2, ".port.edge"), chip1 = await spot(1, ".cc[data-act]"), g0 = await spot(0, ".cvh");
        const got = {
          name: await opened(async () => click(await spot(2, ".nm b"))), ground: await opened(() => click(g2)), rev: await opened(() => click(rev)),
          stated: await opened(async () => click(await spot(2, ".cc"))), portIn: await opened(() => click({ x: port.l + 3, y: port.y })),
          enter: await opened(async () => { await page.focus(cardAt(2)); await page.keyboard.press("Enter"); }),
          enterName: await opened(async () => { await page.focus(cardAt(2) + " .nm"); await page.keyboard.press("Enter"); }),
        };
        /* the rev left selected by a drag, then a plain press: the selection holds nothing back */
        await select();
        await page.evaluate(() => { window.__opened.length = 0; });
        await click(g2); await sleep(250);
        got.afterSelect = await page.evaluate(() => window.__opened.slice());
        const none = {
          portOut: await opened(() => click({ x: port.r - 2, y: port.y })), right: await opened(() => click(g2, { button: "right" })),
          off: await opened(() => drag(g2, { x: 700, y: 860 })), fromChip: await opened(() => drag(chip1, g1)),
          select: await opened(select),
          openCard: await opened(() => click({ x: g0.x, y: g0.y })),
        };
        const said = await page.evaluate((c) => { const e = document.querySelector(c); return { role: e.getAttribute("role"), act: e.getAttribute("data-act"), links: e.querySelectorAll('[data-act="open"]').length,
          stops: e.querySelectorAll('[tabindex="0"]').length }; }, cardAt(2));
        /* last, since it leaves the Overview */
        const chipOpened = await opened(() => click(chip1));
        const at = await page.evaluate(() => window.STUDIO_READY && window.STUDIO_READY.screen);
        const one = (v) => v.length === 1 && v[0] === cs[2].dir;
        check(Object.values(got).every(one) && Object.values(none).every((v) => v.length === 0) && chipOpened.length === 0 && at === "settings-tab" && selected.length > 0
          && said.role === "group" && said.act === null && said.links === 1 && said.stops === 1,
          "oc27 a press anywhere on a closed card opens its catalog once, as its name does; its chips keep their own act, and a drag, a press that ends elsewhere, a right press, the port's outer half and an open card's ground open nothing", { got, none, selected, said, chipOpened, at });
      }
      await page.close();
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
      /* a catalog's Review count never read: only a Review opened this session says its number */
      { mark: "rv-chip", leg: "oc11", rel: "ui/app.js", line: "    return null;" },
      /* the model's drafts counted whether or not a service is set */
      { mark: "rv-draft", leg: "oc11", rel: "ui/app.js", line: "  const ovReviewSum = (r) => (r.files | 0) + (r.flags | 0) + (r.findings | 0) + (r.drafts | 0);" },
      /* the head counting what needs the lead by chips, not by catalogs */
      { mark: "rv-twice", leg: "oc12", rel: "ui/app.js", line: "      const needN = all.reduce((n, p) => n + (p.unreadable ? 0 : ovChips(p, ovTeamOf(p), tabbed(p)).filter((c) => c.look && (c.port || c.orig || c.ico === \"proposal\" || (c.ico === \"diff\" && ovTeamOf(p)))).length), 0);" },
      /* the head giving a number while counts are still being read */
      { mark: "rv-head", leg: "oc13", rel: "ui/app.js", line: "      const counting = false;" },
      /* the totals known at paint dropped while counting */
      { mark: "rv-totals", leg: "oc13", rel: "ui/app.js", line: "      return '<div class=\"ov-head\"><div class=\"ov-title\"><h1>' + esc(T(\"Overview\")) + \"</h1>\" + lede + '</div><div class=\"ov-sum\">' + count + (counting ? \"\" : totals) + \"</div></div>\";" },
      /* a second visit starting a pass of its own while one runs */
      { mark: "rv-join", leg: "oc14", rel: "ui/app.js", line: '    if (!API || typeof API.reviewCount !== "function") return;' },
      /* the reading going on after the Overview is left */
      { mark: "rv-leave", leg: "oc14", rel: "ui/app.js", line: "        if (false) break;" },
      /* the number of the last visit shown as settled on a return visit */
      { mark: "rv-visit", leg: "oc16", rel: "ui/app.js", line: "  const ovReviewHere = (e) => true;" },
      /* a failed count kept as nothing waiting */
      { mark: "rv-failed", leg: "oc17", rel: "ui/app.js", line: "        : { key, gen: ovRevGen, failed: false, parts: { files: 0, flags: 0, findings: 0, drafts: 0 } };" },
      /* a failed count never tried again */
      { mark: "rv-retry", leg: "oc17", rel: "ui/app.js", line: "    const next = () => listed().find((x) => !x.unreadable && !tried.has(x.dir) && ovReviewPending(x));" },
      /* a read with no time limit */
      { mark: "rv-limit", leg: "oc18", rel: "ui/app.js", line: "      const limit = new Promise(() => {});" },
      /* the pass reading only the catalogs listed when it began (two, in oc19) */
      { mark: "rv-added", leg: "oc19", rel: "ui/app.js", line: "    const listed = () => listedProjects().slice(0, 2);" },
      /* the canvas fitted once per paint, before the corner's discs lay out their gutter, and never again */
      { mark: "ov-refit", leg: "oc22", rel: "ui/app.js", line: "    seen.disconnect();" },
      /* the two curves of a wire leaving their join at different slopes on an outer lane */
      { mark: "ov-join", leg: "oc28", rel: "ui/app.js", line: "    const rh = ovPt(lx + 0.28 * wr, y2);" },
      /* two team cards whose wires span a common height keeping a lane set each */
      { mark: "ov-lanes-together", leg: "oc29", rel: "ui/app.js", line: "    return cards;" },
      /* a closed card with no answer to the pointer */
      { mark: "ov-shut-hover", leg: "oc26", rel: "ui/index.html", line: "" },
      /* a closed card pressed only on its name */
      { mark: "ov-shut-press", leg: "oc27", rel: "ui/app.js", line: "    return null;" },
      /* a press that began elsewhere, and a drag that selects, opening the card it ends on */
      { mark: "ov-shut-began", leg: "oc27", rel: "ui/app.js", line: "" },
    ],
  });
}
main().then(() => {
  plantPhase();
  process.stdout.write("#counts checks=" + checks + " skipped=" + skipped + " failed=" + fails + "\n");
  process.stdout.write(fails ? "overview-canvas: " + fails + " of " + checks + " FAILED\n" : "overview-canvas: all " + checks + " checks hold\n");
  process.exit(fails ? 1 : 0);
}).catch((e) => { process.stderr.write(String(e && e.stack || e) + "\n"); process.exit(2); });
