/* THE TRAVEL BETWEEN A CATALOG AND ITS CARD ON THE OVERVIEW (the canvas's motion): the places' own glide, with a card's face as its
 * end where a grid slot was.
 *
 *     node tests/overview-motion.mjs            OVERVIEW_MOTION_ONLY=<id> runs one check (the plants use it)
 *
 * gate-kind: node
 *
 * Headless Chrome on ui/index.html with window.STUDIO stubbed, no Electron window and no input from outside the page: a press is the
 * element's own click(), a key is a KeyboardEvent dispatched in the page. The catalogs opened are real drafts made in a scratch
 * folder by src/studio.mjs. Every animation the page starts is caught as it starts (Element.animate wrapped before the page loads)
 * and, while the leg holds them, paused, so that a frame is read at a chosen point of the travel from the page's own layout.
 *
 *   ovm1 Ctrl+Up's press, the band's Overview tab pressed from a catalog: the band changes tab at once (the Overview is on screen
 *        while the travel runs), and the catalog's window starts as the whole area under the band and ends on its card's face, its
 *        left, top and width those of the face's own still and its visible height the face box's, each within 1.5 px
 *   ovm2 that travel lasts 280 ms on cubic-bezier(.2, 0, 0, 1), and the page under it fades in over its first 60%
 *   ovm3 the card it lands in has the focus, and keeps it once the travel is over and the overlay gone
 *   ovm4 into the catalog from its face, pressed, and by Enter on its card: the same travel backwards (from the face's still to the
 *        whole area under the band), and the catalog is on screen in its tab when the overlay goes
 *   ovm5 under reduced motion both ways are a 120 ms cross-fade: the window does not travel, only its opacity changes
 *   ovm6 a catalog with no large card (closed, a one-line card) opens with a plain tab change, no overlay and no animation; and the
 *        Overview tab pressed while the home tab keeps the Library changes tab plainly too
 *   ovm7 a rapid second and third press while a travel runs (the tab, then Ctrl+Up, then the tab) leave no window in the overlay,
 *        no overlay up, nothing under the band inert and nothing still running, and the Overview on screen
 *   ovm8 the desk's bubble raised over a catalog goes down as its window travels out, and is in neither the copy the travel
 *        carries nor the card's face
 *   ovm9 from a screen tab (Settings, opened over a catalog), the Overview tab pressed changes tab plainly: a screen tab keeps no
 *        window, and no catalog's window is flown in its place (st6 of tests/screen-tabs.mjs, retired with the places, said the
 *        places listed the catalogs' tabs only)
 *   ovm10 Esc pressed while a window travels out ends the travel and goes back into that catalog
 *   ovm11 a relay change and a follow change told while a window travels out repaint the Overview after it, and the card it landed
 *        in keeps the focus
 *   ovm12 a card's face shows the catalog's window as it was left, its list scrolled where it stood, and the window it opens too
 *   ovm13 into a catalog whose open is slow (3 s): the grown window goes soon after the travel (by 1.1 s), so the Overview is not
 *        held under a still, and the catalog is on screen once its open lands
 *
 * WHAT IT CANNOT SEE, said rather than implied: how the travel looks to the eye (the frames at 0, 30, 60 and 100% are rendered for
 * that, outside this leg), and the real window's own compositor.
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
const SCRATCH = path.join(ROOT, "scratch", "overview-motion");
const ONLY = process.env.OVERVIEW_MOTION_ONLY || "";
const executablePath = [process.env.ETIUDA_CHROME, "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe", "/usr/bin/google-chrome", "/usr/bin/chromium",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].filter(Boolean).find((p) => fs.existsSync(p));
if (!executablePath) { process.stderr.write("No Chrome browser found to drive\n"); process.exit(1); }

let checks = 0, fails = 0, skipped = 0;
function skip(line) { skipped++; process.stdout.write("  SKIP  " + line + "\n"); }
function check(ok, line, detail) {
  checks++;
  if (ok) process.stdout.write("  ok   " + line + "\n");
  else { fails++; process.stdout.write("  FAIL " + line + (detail !== undefined ? ": " + JSON.stringify(detail).slice(0, 1800) : "") + "\n"); }
}
const on = (id) => !ONLY || ONLY === id;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const wire = (p) => Promise.resolve(p).then((v) => JSON.parse(JSON.stringify(Object.assign({ error: null }, v))));
const near = (a, b, eps) => typeof a === "number" && typeof b === "number" && Math.abs(a - b) <= (eps || 1.5);

/** A page on the Overview with the catalogs listed, `tabs` of them open, one led team carrying them all. */
async function boot(browser, o, opts) {
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  await page.emulateMediaFeatures([{ name: "prefers-color-scheme", value: "light" },
    { name: "prefers-reduced-motion", value: opts && opts.reduced ? "reduce" : "no-preference" }]);
  await page.evaluateOnNewDocument((o) => {
    /* every animation the page starts, caught; paused at its start while the leg holds them */
    window.__anims = []; window.__hold = false;
    const animate = Element.prototype.animate;
    Element.prototype.animate = function (kf, opt) {
      const a = animate.call(this, kf, opt);
      window.__anims.push({ el: this, a });
      if (window.__hold) a.pause();
      return a;
    };
    const base = {
      host: async () => ({ version: "0.1.0", tour: { offered: true, taken: true, at: 0 }, tabs: { open: o.tabs.map((d) => { const c = o.catalogs.find((x) => x.dir === d); return { dir: d, name: c.name, rev: c.rev }; }), on: "" } }),
      projects: async () => ({ root: "C:/studio", projects: o.catalogs, sample: "" }),
      teams: async () => ({ teams: o.teams }),
      rowFacts: async () => ({ error: null, changes: 0, checks: 0, findings: 0 }),
      open: async (dir) => { if (window.__slow) await new Promise((r) => setTimeout(r, window.__slow)); return o.opens[dir] || { error: "no such catalog" }; },
      archive: async () => ({ error: null, editions: [] }),
      changesSince: async () => ({ error: null, rev: 0, list: [] }),
      desks: async () => ({ error: null }),
      licence: async () => ({ error: null, licence: { status: "active" }, signIn: [] }),
      followState: async () => ({ error: null, follow: window.__follow || null }),
      onFollowChanged: (fn) => { window.__followFn = fn; },
      relayLapse: async () => ({ error: null, teams: window.__relay || [], due: [] }),
      onRelayLapse: (fn) => { window.__relayFn = fn; },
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
  await page.waitForSelector("#main .pad.ov .canvas", { timeout: 8000 }).catch(() => {});
  await sleep(700);
  return page;
}
const press = (page, sel) => page.evaluate((s) => { const e = document.querySelector(s); if (e) e.click(); return !!e; }, sel);
const esc = (dir) => dir.replace(/\\/g, "\\\\");
const cardSel = (dir) => '#main [data-cv="cat"][data-dir="' + esc(dir) + '"]';
const where = (page) => page.evaluate(() => ({
  screen: window.STUDIO_READY && window.STUDIO_READY.screen,
  tab: (document.querySelector("#tabs .tab.on[data-dir]") || { getAttribute: () => "" }).getAttribute("data-dir"),
  overview: !!document.querySelector('#tabs .tab.on[data-act="to-projects"]'),
}));
/** Holds every animation the page starts from now on, paused at its start. */
const hold = (page) => page.evaluate(() => { window.__anims = []; window.__hold = true; });
/** Lets every held animation run, and waits for the page to settle. */
async function release(page, ms) {
  await page.evaluate(() => { window.__hold = false; window.__anims.forEach(({ a }) => { try { if (a.playState === "paused") a.play(); } catch (e) { /* cancelled */ } }); });
  await sleep(ms || 900);
}
/** Waits for a held travel to have started (an animation on an element in the overlay). */
const started = (page) => page.waitForFunction(() => window.__anims.some(({ el }) => el.closest && el.closest("#places")), { timeout: 4000 }).then(() => true, () => false);

/** The travelling window read at a point of the held travel (0 to 1): its rectangle, its visible height under the clip, its opacity. */
const frame = (page, f) => page.evaluate((f) => {
  const held = window.__anims.filter(({ el, a }) => el.closest && el.closest("#places") && a.playState !== "idle");
  held.forEach(({ a }) => { const d = a.effect.getComputedTiming().duration; a.currentTime = f * d; });
  const face = document.querySelector("#places .tv > .face");
  if (!face) return null;
  const r = face.getBoundingClientRect(), cs = getComputedStyle(face);
  const m = /inset\(\s*([\d.]+)px\s+([\d.]+)px\s+([\d.]+)px/.exec(cs.clipPath || "");
  const s = face.offsetWidth ? r.width / face.offsetWidth : 1;
  const visH = m ? (face.offsetHeight - parseFloat(m[1]) - parseFloat(m[3])) * s : r.height;
  return { left: r.left, top: r.top, width: r.width, height: visH, opacity: +cs.opacity };
}, f);
/** What the held travel is made of: the window's animation and the page's veil, their timing and keyframes. */
const timing = (page) => page.evaluate(() => {
  const of = (sel) => {
    const x = window.__anims.find(({ el }) => el.matches && el.matches(sel));
    if (!x) return null;
    const t = x.a.effect.getTiming(), k = x.a.effect.getKeyframes();
    return { duration: t.duration, easing: t.easing, frames: k.map((q) => ({ offset: q.computedOffset, opacity: q.opacity, transform: q.transform })) };
  };
  return { face: of("#places .tv > .face"), veil: of("#places .tv-veil, #places .tv-page") };
});
/** The card's face on the canvas: the face box's inner rectangle, read where its still is drawn. */
const faceBox = (page, dir) => page.evaluate((sel) => {
  const box = document.querySelector(sel + " .ov-face"), still = box && box.querySelector(".face");
  if (!box || !still) return null;
  const r = still.getBoundingClientRect();
  return { left: r.left, top: r.top, width: r.width, height: box.clientHeight };
}, cardSel(dir));
const under = (page) => page.evaluate(() => {
  const band = document.querySelector("#band").getBoundingClientRect(), box = document.querySelector("#places");
  return { band: band.bottom, width: innerWidth, height: innerHeight - band.bottom, up: !!box && !box.hidden };
});
const settledWell = (page) => page.evaluate(() => {
  const box = document.querySelector("#places");
  const inert = Array.from(document.querySelectorAll("[inert]")).filter((e) => !e.closest(".face")).map((e) => e.id || e.className);
  const running = window.__anims.filter(({ el, a }) => el.closest && el.closest("#places") && (a.playState === "running" || a.playState === "paused")).length;
  return { overlay: !!box && !box.hidden, kids: box ? box.children.length : -1, inert, running };
});

async function main() {
  clearScratch(SCRATCH);
  const root = path.join(SCRATCH, "projects");
  fs.mkdirSync(root, { recursive: true });
  const A = await Studio.newProject(root, "Harbour lamps", [{ code: "en", name: "English" }]);
  const B = await Studio.newProject(root, "Quay ropes", [{ code: "en", name: "English" }]);
  const shelf = (await Studio.addTag(A.dir, "shelf", { en: "Opening" })).tag.id;
  for (let i = 1; i <= 40; i++) await Studio.addCard(A.dir, shelf, "Card " + i, "Reply " + i + ".");
  const opens = { [A.dir]: await wire(Studio.openProject(A.dir)), [B.dir]: await wire(Studio.openProject(B.dir)) };
  const cat = (x, name, i) => ({ id: (opens[x.dir].project && opens[x.dir].project.id) || "c" + i, name, dir: x.dir, rev: i + 1, editions: i + 1, counts: { cards: 10 + i },
    langs: ["en"], opened: "2026-11-2" + i + "T10:00:00.000Z", edited: "2026-11-2" + i + "T10:00:00.000Z", edition: "2026-11-2" + i });
  const cA = cat(A, "Harbour lamps", 0), cB = cat(B, "Quay ropes", 1);
  const team = { id: "t1", led: true, sealed: true, connection: "relay", relay: true, projects: [cA, cB].map((c) => ({ id: c.id, dir: c.dir, name: c.name })),
    catalogs: [cA.id, cB.id], teammates: [{ id: "k-Ewa", name: "Ewa", admitted: true, catalog: { rev: 1, current: true } }] };
  /* A open in its tab (a large card); B closed on the team (a one-line card) */
  const o = { catalogs: [cA, cB], tabs: [cA.dir], teams: [team], opens };
  const browser = await puppeteer.launch({ executablePath, headless: true, args: ["--hide-scrollbars", "--no-sandbox", "--allow-file-access-from-files"] });
  try {
    /** From the Overview into A by its face, unheld, and settled on A's screen. */
    const intoA = async (page) => { await press(page, cardSel(A.dir) + " .ov-face"); await sleep(1200); };

    if (on("ovm1") || on("ovm2") || on("ovm3")) {
      const page = await boot(browser, o);
      await intoA(page);
      const w0 = await where(page);
      await hold(page);
      await press(page, '#tabs .tab[data-act="to-projects"]');
      const go = await started(page);
      const u = await under(page), w1 = await where(page);
      const t = await timing(page);
      const f0 = await frame(page, 0), f1 = await frame(page, 1);
      const end = await faceBox(page, A.dir);
      const focus0 = await page.evaluate((sel) => document.activeElement === document.querySelector(sel), cardSel(A.dir));
      await release(page);
      const after = await settledWell(page);
      const focus1 = await page.evaluate((sel) => document.activeElement === document.querySelector(sel), cardSel(A.dir));
      await page.close();
      if (on("ovm1")) {
        const startOk = !!f0 && near(f0.left, 0) && near(f0.top, u.band) && near(f0.width, u.width) && near(f0.height, u.height);
        const endOk = !!f1 && !!end && near(f1.left, end.left) && near(f1.top, end.top) && near(f1.width, end.width) && near(f1.height, end.height);
        check(w0.screen !== "projects" && go && u.up && w1.overview && w1.screen === "projects" && startOk && endOk && !after.overlay && after.kids === 0,
          "ovm1 from a catalog, the Overview tab pressed: the band changes tab at once, and the catalog's window starts as the whole area under the band and ends on its card's face (left, top, width and visible height within 1.5 px), the overlay gone after",
          { w0, go, u, w1, f0, f1, end, after });
      }
      if (on("ovm2")) {
        const ease = (s) => String(s || "").replace(/\s+/g, "").replace(/0\./g, ".");
        const v = t.veil && t.veil.frames;
        const fadeIn = !!v && v.length === 3 && near(v[0].offset, 0, 0.001) && +v[0].opacity === 1 && near(v[1].offset, 0.6, 0.001) && +v[1].opacity === 0 && +v[2].opacity === 0;
        check(!!t.face && t.face.duration === 280 && ease(t.face.easing) === "cubic-bezier(.2,0,0,1)" && !!t.veil && t.veil.duration === 280 && fadeIn,
          "ovm2 the travel lasts 280 ms on cubic-bezier(.2, 0, 0, 1), and the page under it fades in over the first 60% of that time", t);
      }
      if (on("ovm3")) check(focus0 && focus1 && !after.overlay, "ovm3 the card the window lands in has the focus, during the travel and after it", { focus0, focus1, after });
    }

    if (on("ovm4")) {
      const page = await boot(browser, o);
      await intoA(page);
      await press(page, '#tabs .tab[data-act="to-projects"]'); await sleep(900);
      const start = await faceBox(page, A.dir);
      await hold(page);
      await press(page, cardSel(A.dir) + " .ov-face");
      const go = await started(page);
      const u = await under(page);
      const f0 = await frame(page, 0), f1 = await frame(page, 1);
      await release(page, 1200);
      const w1 = await where(page), after = await settledWell(page);
      /* and by Enter on the card */
      await press(page, '#tabs .tab[data-act="to-projects"]'); await sleep(900);
      await hold(page);
      await page.evaluate((sel) => { const c = document.querySelector(sel); c.focus(); c.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", code: "Enter", bubbles: true, cancelable: true })); }, cardSel(A.dir));
      const goEnter = await started(page);
      const g0 = await frame(page, 0);
      await release(page, 1200);
      const w2 = await where(page), after2 = await settledWell(page);
      await page.close();
      const startOk = !!f0 && !!start && near(f0.left, start.left) && near(f0.top, start.top) && near(f0.width, start.width) && near(f0.height, start.height);
      const endOk = !!f1 && near(f1.left, 0) && near(f1.top, u.band) && near(f1.width, u.width) && near(f1.height, u.height);
      const enterOk = goEnter && !!g0 && !!start && near(g0.left, start.left) && near(g0.width, start.width);
      check(go && startOk && endOk && w1.screen !== "projects" && w1.tab === A.dir && !after.overlay && after.kids === 0
        && enterOk && w2.screen !== "projects" && w2.tab === A.dir && !after2.overlay,
        "ovm4 into the catalog from its face, pressed and by Enter on its card: the window travels from the face's still to the whole area under the band, and the catalog is on screen in its tab with the overlay gone",
        { start, f0, f1, u, w1, after, goEnter, g0, w2, after2 });
    }

    if (on("ovm5")) {
      const page = await boot(browser, o, { reduced: true });
      await intoA(page);
      await hold(page);
      await press(page, '#tabs .tab[data-act="to-projects"]');
      const go = await started(page);
      const u = await under(page);
      const t = await timing(page), f0 = await frame(page, 0), f1 = await frame(page, 1);
      await release(page);
      await hold(page);
      await press(page, cardSel(A.dir) + " .ov-face");
      const back = await started(page);
      const tb = await timing(page), b0 = await frame(page, 0), b1 = await frame(page, 1);
      await release(page, 1200);
      const w = await where(page), after = await settledWell(page);
      await page.close();
      const still = (x, y) => !!x && !!y && near(x.left, y.left, 0.5) && near(x.top, y.top, 0.5) && near(x.width, y.width, 0.5) && near(x.height, y.height, 0.5);
      check(go && back && !!t.face && t.face.duration === 120 && still(f0, f1) && f0.opacity !== f1.opacity && near(f0.left, 0) && near(f0.top, u.band) && near(f0.width, u.width) && near(f0.height, u.height)
        && !!tb.face && tb.face.duration === 120 && still(b0, b1) && near(b0.width, u.width) && b0.opacity !== b1.opacity && w.tab === A.dir && !after.overlay,
        "ovm5 under reduced motion both ways are a 120 ms cross-fade: the window stands still at the whole area under the band and only its opacity changes",
        { u, t, f0, f1, tb, b0, b1, w, after });
    }

    if (on("ovm6")) {
      const page = await boot(browser, o);
      await hold(page);
      await press(page, cardSel(B.dir) + ' .nm[data-act="open"]');
      await sleep(1200);
      const w1 = await where(page);
      const plain1 = await page.evaluate(() => ({ anims: window.__anims.filter(({ el }) => el.closest && el.closest("#places")).length, up: !document.querySelector("#places").hidden }));
      await release(page, 300);
      /* the home tab on the Library, a catalog in front, the Overview tab pressed */
      await press(page, '#tabs .tab[data-act="to-projects"]'); await sleep(700);
      await press(page, '#rail [data-act="home"][data-v="library"]'); await sleep(700);
      await press(page, '#tabs .tab[data-dir="' + esc(A.dir) + '"]'); await sleep(1200);
      const wA = await where(page);
      await hold(page);
      await press(page, '#tabs .tab[data-act="to-projects"]');
      await sleep(1200);
      const w2 = await where(page);
      const plain2 = await page.evaluate(() => ({ anims: window.__anims.filter(({ el }) => el.closest && el.closest("#places")).length, up: !document.querySelector("#places").hidden,
        library: !!document.querySelector('#rail [data-act="home"][data-v="library"].on') }));
      await release(page, 300);
      await page.close();
      check(w1.tab === B.dir && w1.screen !== "projects" && plain1.anims === 0 && !plain1.up
        && wA.tab === A.dir && w2.screen === "projects" && plain2.library && plain2.anims === 0 && !plain2.up,
        "ovm6 a catalog with no large card opens with a plain tab change, no overlay and no animation; and the Overview tab pressed while the home tab keeps the Library changes tab plainly",
        { w1, plain1, wA, w2, plain2 });
    }

    if (on("ovm7")) {
      const page = await boot(browser, o);
      await intoA(page);
      await hold(page);
      await press(page, '#tabs .tab[data-act="to-projects"]');
      const go = await started(page);
      await page.evaluate(() => document.activeElement.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowUp", code: "ArrowUp", ctrlKey: true, bubbles: true, cancelable: true })));
      await sleep(150);
      await press(page, '#tabs .tab[data-act="to-projects"]');
      await sleep(150);
      const during = await page.evaluate(() => document.querySelectorAll("#places .tv > .face").length);
      await release(page, 1500);
      const after = await settledWell(page), w = await where(page);
      await page.close();
      check(go && during <= 1 && !after.overlay && after.kids === 0 && after.inert.length === 0 && after.running === 0 && w.screen === "projects" && w.overview,
        "ovm7 a second and a third press while the travel runs leave no window in the overlay, no overlay up, nothing under the band inert and nothing running, with the Overview on screen",
        { go, during, after, w });
    }
    const cardHas = (page) => page.evaluate((sel) => document.activeElement === document.querySelector(sel), cardSel(A.dir));
    const anyPlaces = (page) => page.evaluate(() => ({ anims: window.__anims.filter(({ el }) => el.closest && el.closest("#places")).length, up: !document.querySelector("#places").hidden }));

    if (on("ovm8")) {
      const page = await boot(browser, o);
      await intoA(page);
      await page.evaluate(() => { const b = document.querySelector("#arrive"); document.querySelector("#arriveTitle").textContent = "A file from a desk"; b.hidden = false; });
      await hold(page);
      await press(page, '#tabs .tab[data-act="to-projects"]');
      const go = await started(page);
      const r = await page.evaluate(() => ({
        hidden: document.querySelector("#arrive").hidden,
        inTravel: document.querySelectorAll('#places [aria-labelledby="arriveTitle"]').length,
        inFace: document.querySelectorAll('#main .ov-face [aria-labelledby="arriveTitle"]').length,
      }));
      await release(page);
      await page.close();
      check(go && r.hidden && r.inTravel === 0 && r.inFace === 0,
        "ovm8 the desk's bubble goes down as the window travels out, and is in neither the travelling copy nor the card's face", Object.assign({ go }, r));
    }

    if (on("ovm9")) {
      const page = await boot(browser, o);
      await intoA(page);
      await page.evaluate(() => { const a = document.createElement("button"); a.setAttribute("data-act", "settings"); document.body.appendChild(a); a.click(); a.remove(); });
      await sleep(900);
      const w0 = await where(page);
      await hold(page);
      await press(page, '#tabs .tab[data-act="to-projects"]');
      await sleep(1200);
      const w1 = await where(page), p = await anyPlaces(page);
      await release(page, 300);
      await page.close();
      check(/settings/.test(String(w0.screen)) && w1.screen === "projects" && p.anims === 0 && !p.up,
        "ovm9 from the Settings tab the Overview tab changes tab plainly, and no catalog's window is flown in its place", { w0, w1, p });
    }

    if (on("ovm10")) {
      const page = await boot(browser, o);
      await intoA(page);
      await hold(page);
      await press(page, '#tabs .tab[data-act="to-projects"]');
      const go = await started(page);
      await page.evaluate(() => document.activeElement.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", code: "Escape", bubbles: true, cancelable: true })));
      await release(page, 1500);
      const w = await where(page), after = await settledWell(page);
      await page.close();
      check(go && w.screen !== "projects" && w.tab === A.dir && !after.overlay && after.kids === 0,
        "ovm10 Esc while a window travels out ends the travel and goes back into that catalog", { go, w, after });
    }

    if (on("ovm11")) {
      const page = await boot(browser, o);
      await intoA(page);
      await hold(page);
      await press(page, '#tabs .tab[data-act="to-projects"]');
      const go = await started(page);
      const mid0 = await cardHas(page);
      await page.evaluate(() => { window.__relay = [{ team: "t1", step: "still" }]; if (window.__relayFn) window.__relayFn(); if (window.__followFn) window.__followFn(); });
      await sleep(500);
      const mid = await cardHas(page);
      await release(page, 900);
      const after = await cardHas(page);
      const asked = await page.evaluate(() => !!window.__relayFn && !!window.__followFn);
      await page.close();
      check(go && asked && mid0 && mid && after,
        "ovm11 a relay change and a follow change told while a window travels out wait for its end, and the card it lands in keeps the focus", { go, asked, mid0, mid, after });
    }

    if (on("ovm12")) {
      const page = await boot(browser, o);
      await intoA(page);
      /* The Replies page scrolls in its own pane; its size and the heading's place say the still is styled as the window is. */
      const read = (root) => page.evaluate((r) => {
        const pane = document.querySelector(r + " .rc-pane"), head = document.querySelector(r + " .rc-head h1");
        return pane && head ? { top: pane.scrollTop, w: pane.clientWidth, h: pane.clientHeight, headTop: head.offsetTop, headH: head.offsetHeight } : null;
      }, root);
      await page.evaluate(() => { document.querySelector("#main .rc-pane").scrollTop = 300; });
      const left = await read("#main");
      await press(page, '#tabs .tab[data-act="to-projects"]');
      await sleep(1500);
      const shown = await read(cardSel(A.dir) + " .ov-face > .face");
      await intoA(page);
      const back = await read("#main");
      await page.close();
      const same = (x) => !!x && !!left && ["top", "w", "h", "headTop", "headH"].every((k) => Math.abs(x[k] - left[k]) <= 1);
      check(!!left && left.top === 300 && same(shown) && same(back),
        "ovm12 a card's face shows the catalog's window as it was left, its list scrolled where it stood, and the window opened from it stands there too", { left, shown, back });
    }

    if (on("ovm13")) {
      const page = await boot(browser, o);
      await intoA(page);
      await press(page, '#tabs .tab[data-act="to-projects"]'); await sleep(900);
      await page.evaluate(() => { window.__slow = 3000; });
      await press(page, cardSel(A.dir) + " .ov-face");
      await sleep(1100);
      const soon = await page.evaluate(() => ({ up: !document.querySelector("#places").hidden, kids: document.querySelector("#places").children.length, screen: window.STUDIO_READY && window.STUDIO_READY.screen }));
      await sleep(3000);
      const w = await where(page), after = await settledWell(page);
      await page.close();
      check(!soon.up && soon.kids === 0 && soon.screen === "projects" && w.screen !== "projects" && w.tab === A.dir && !after.overlay,
        "ovm13 into a catalog whose open takes 3 s: the grown window is gone by 1.1 s, the Overview stands meanwhile, and the catalog is on screen once its open lands", { soon, w, after });
    }
  } finally {
    await browser.close();
    dropScratch(SCRATCH, "tests/overview-motion.mjs");
  }
}

const PLANTS_OFF = process.env.ETIUDA_PLANTS === "off";
function plantPhase() {
  if (ONLY) return;
  if (PLANTS_OFF) process.stdout.write("overview-motion: plants off (ETIUDA_PLANTS=off)" + String.fromCharCode(10));
  copyPlants({
    root: ROOT, self: SELF, label: "overview-motion", onlyVar: "OVERVIEW_MOTION_ONLY", check, skip, timeout: 240000,
    plants: [
      /* the travel ends on the card's whole box, not its face */
      { mark: "ovm-end", leg: "ovm1", rel: "ui/app.js", line: "    const end = rectIn(card); /* plant:ovm-end */" },
      /* the travel on the sheet's general tier, not its own */
      { mark: "ovm-ease", leg: "ovm2", rel: "ui/app.js", line: "  const TRAVEL = { ms: 371, ease: \"cubic-bezier(.2,.7,.3,1)\", still: 120, fade: 0.6 }; /* plant:ovm-ease */" },
      /* the card not given the focus */
      { mark: "ovm-focus", leg: "ovm3", rel: "ui/app.js", line: "    void card; /* plant:ovm-focus */" },
      /* backwards, the window starts at the whole area, not at its face */
      { mark: "ovm-back", leg: "ovm4", rel: "ui/app.js", line: "    const from = full; /* plant:ovm-back */" },
      /* reduced motion travels like the rest */
      { mark: "ovm-still", leg: "ovm5", rel: "ui/app.js", line: "    const still = false; /* plant:ovm-still */" },
      /* a one-line card travels too */
      { mark: "ovm-plain", leg: "ovm6", rel: "ui/app.js", line: "    const fb = card; /* plant:ovm-plain */" },
      /* a travel replaced is not taken down */
      { mark: "ovm-stop", leg: "ovm7", rel: "ui/app.js", line: "    return; /* plant:ovm-stop */" },
      /* the bubble copied into the still */
      { mark: "ovm-arrive-skip", leg: "ovm8", rel: "ui/app.js", line: "  const FACE_SKIP = new Set([\"band\", \"tourInvite\", \"mkTip\", \"said\", \"places\"]);" },
      /* the bubble left up as the window travels */
      { mark: "ovm-arrive-hide", leg: "ovm8", rel: "ui/app.js", line: "    void 0;" },
      /* any screen with a catalog open is flown, a screen tab among them */
      { mark: "ovm-screen", leg: "ovm9", rel: "ui/app.js", line: "      const from = el && (el.__travel || (el.closest && el.closest(\"#tabs\"))) && S.open" },
      /* Esc swallowed while a window travels */
      { mark: "ovm-esc", leg: "ovm10", rel: "ui/app.js", line: "    if (e.key === \"Escape\" && !S.cover && !S.menu && !S.acctPop && !S.tabList && !S.ctx && !S.places && S.tour == null" },
      /* the relay's repaint mid-travel, dropping the focus */
      { mark: "ovm-relay", leg: "ovm11", rel: "ui/app.js", line: "        paintOverview();" },
      /* a face without its scroll */
      { mark: "ovm-scroll", leg: "ovm12", rel: "ui/app.js", line: "    face.__scroll = null;" },
      /* the grown window waits for the open however long it takes */
      { mark: "ovm-wait", leg: "ovm13", rel: "ui/app.js", line: "    const waited = opening;" },
    ],
  });
}
main().then(() => {
  plantPhase();
  process.stdout.write("#counts checks=" + checks + " skipped=" + skipped + " failed=" + fails + "\n");
  process.stdout.write(fails ? "overview-motion: " + fails + " of " + checks + " FAILED\n" : "overview-motion: all " + checks + " checks hold\n");
  process.exit(fails ? 1 : 0);
}).catch((e) => { process.stderr.write(String(e && e.stack || e) + "\n"); process.exit(2); });
