/* THE STATUS TEXT, WHICH REPLACED THE STATUS BAR (board 1081): node tests/status-text.mjs
 *
 * gate-kind: node
 *
 * Headless Chrome on ui/index.html and ui/app.js with a stub window.STUDIO and one two-language catalog; what the eye sees is
 * read as computed styles, boxes and the seenOf a page draws, never as source text. Events come from the page's own acts: a
 * body typed into a reply's editor (a save), the Undo of a change in the publish window's list. A problem comes from the stub refusing
 * the write.
 *   st1  the words stand 12.5px on 17px, 7px from the window's foot and 14px from its left edge, over the rail, and behind them a
 *        ::before reaches 8px above and below and 16px at the sides, blurs 2.5px, tints --bg at 26 per cent and is masked on four
 *        sides to nothing; no border, no ground of its own; the words carry the two shadows
 *   st2  the line takes no pointer: a press at its words reaches what lies beneath; only its one button takes one
 *   st3  an event stays six seconds and fades in and out on the surface tier
 *   st4  the pointer over an event holds it, and it goes once the pointer has left
 *   st5  the same event again restarts the clock and does not blink: no change to the line, no dip in its opacity
 *   st6  the newest event replaces the last, in place
 *   st7  a problem stays (past an event's six seconds) with its glyph and its colour in each theme, an event during it stands in
 *        the line above, and it goes when it is solved; a refusal can be put away with Close
 *   st8  under reduced motion the event comes and goes with no fade
 *   st9  no bar: the work area runs to the window's foot, nothing is drawn behind the words, the rail and the page end 28px lower
 *        than their last row
 *   st10 the action buttons stand 22px from the foot and no text moves them; the words stop short of them, the folder cut first
 *   st11 the ticked replies' bar lifts the words by its height
 *   st12 a screen reader hears what it did: the polite region says the two states that need a person and is empty after, the
 *        lines are no live region
 *   st14 while an update waits the Menu button carries the amber dot of the Administration tab, and the Menu has the offer's row; with none, neither
 *   st13 in Polish and in the dark theme the same lines, with the colours of the dark
 *   st15 the signature once at opening (board 1081): the credit shows in the event's place for six seconds, a little dimmer than an
 *        event, in both languages and with no "v" before the version; any event or problem replaces it at once and it never returns
 *
 * Every timed read is taken against the page's own clock, never after a wait of the leg's own: a log kept inside the page from its first
 * frame (window.__ln, one record at each change of the line, stamped with performance.now) says what the line held at any moment of the
 * page's time, and the leg reads it afterwards. An act that must land inside a window (the second save, an event while the credit stands)
 * is pressed in the page at a mark on that same clock, and a red says whether the page was off its stated time or the leg was late.
 *
 * Plants stay off; a guard here is a drawing's measure, not a floor. STATUS_TEXT_ONLY=<id> runs one leg.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
/* STATUS_TEXT_UI=<a folder holding another ui/ tree's index.html> reads that copy instead: how the leg is shown to bite on the tree before the change. */
const UI_DIR = process.env.STATUS_TEXT_UI ? path.resolve(process.env.STATUS_TEXT_UI) : path.join(ROOT, "ui");
const URL_ = "file:///" + path.join(UI_DIR, "index.html").split(path.sep).join("/");
const ONLY = process.env.STATUS_TEXT_ONLY || "";
/* STATUS_TEXT_FORCE_REDUCED=1 launches Chrome as a runner that reports prefers-reduced-motion: reduce, as the hosted one does. */
const FORCE_REDUCED = !!process.env.STATUS_TEXT_FORCE_REDUCED;
/* STATUS_TEXT_CPU=<n> slows every page's CPU n times (the DevTools throttle): how a runner slower than this desk is stood in for. */
const CPU = Math.max(1, Number(process.env.STATUS_TEXT_CPU) || 1);
const executablePath = [process.env.ETIUDA_CHROME, "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe", "/usr/bin/google-chrome", "/usr/bin/chromium",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].filter(Boolean).find((p) => fs.existsSync(p));
if (!executablePath) { process.stderr.write("No Chrome browser found to drive\n"); process.exit(1); }

let checks = 0, fails = 0;
const want = (id) => !ONLY || ONLY === id;
function check(id, ok, line, detail) {
  if (!want(id)) return;
  checks++;
  if (!ok) { fails++; process.stdout.write("  FAIL " + id + " " + line + (detail !== undefined ? ": " + JSON.stringify(detail) : "") + "\n"); }
  else process.stdout.write("  ok   " + id + " " + line + "\n");
}
async function slowed(page) { if (CPU > 1) await (await page.target().createCDPSession()).send("Emulation.setCPUThrottlingRate", { rate: CPU }); return page; }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
/* A leg that throws is one failure, named, and the others go on. */
const guard = (name, p) => p.catch((e) => { checks++; fails++; process.stdout.write("  FAIL " + name + " threw: " + String((e && e.message) || e).split("\n")[0] + "\n"); });

/* The stub window.STUDIO: one catalog of two replies. window.__mode is what a write answers ("ok", "disk" or "no"). */
const bridge = (o) => `(() => {
  const O = ${JSON.stringify(o)};
  const CARDS = [
    { id: "c1", intents: ["greeting"], shelf: "intro", title: { en: "First card" }, body: { en: "Hello.", pl: "Witaj." }, next: [{ to: "c2" }] },
    { id: "c2", intents: ["follow_up"], shelf: "intro", title: { en: "Second card" }, body: { en: "Next step." } }
  ];
  const CATALOG = {
    dir: O.dir, name: "Sample Catalog", fileName: "sample-cat",
    project: { id: "sample", rev: 1, langs: ["en", "pl"], name: "Sample Catalog", endsMeant: [] },
    draft: { id: "sample", name: "Sample Catalog", lang: "en", langs: [{ code: "en", name: "EN" }, { code: "pl", name: "PL" }],
      tags: [ { id: "greeting", kind: "intent", label: { en: "Greeting" } }, { id: "follow_up", kind: "intent", label: { en: "Follow up" } }, { id: "intro", kind: "shelf", label: { en: "Intro" } } ],
      cards: CARDS, facts: "", variables: { list: [] } },
    langs: { rows: [{ code: "en", name: "EN", active: true }, { code: "pl", name: "PL", active: true }], primary: "en" },
    counts: { cards: 2, intents: 2, cats: 1, trash: 0 }, editions: [],
    lint: { errors: 0, warnings: 0, awaiting: 0, suggestions: 0, list: [] }, awaiting: [], tokens: [], likely: [],
    looks: { intro: { hue: "blue", icon: "cards" } }, changes: 0, linked: null,
  };
  window.__mode = "ok";
  const handlers = {
    prefs: async () => ({ theme: O.theme, lang: O.lang, tourSeen: true }),
    projects: async () => ({ root: "C:/synth", made: true, projects: [{ dir: CATALOG.dir, name: CATALOG.name, counts: CATALOG.counts }] }),
    open: async () => JSON.parse(JSON.stringify(CATALOG)),
    tabs: async () => [],
    host: async () => ({ tabs: O.restore ? { open: [{ dir: O.dir, name: "Sample Catalog", rev: 1, id: "sample" }], on: O.dir } : undefined, version: "0.1.0", theme: O.theme, signIn: ["google"], providers: ["google"], tour: { offered: true, taken: true }, lang: O.lang }),
    licence: async () => ({ ok: true, by: "signin", provider: "google", email: "alex@example.invalid", name: "Alex" }),
    teams: async () => ({ ok: true, teams: [] }),
    proposals: async () => [], aiDrafts: async () => [], aiSettings: async () => ({}),
    tour: async () => ({ offered: true, taken: true }), maker: async () => ({ ok: true }), signing: async () => ({ ok: true }),
    seatNames: async () => [], lintProject: async () => [], shortcuts: async () => ({}),
    saveCard: async (dir, id, patch) => {
      window.__saves = (window.__saves || 0) + 1;
      window.__saveAt = performance.now();
      if (window.__mode === "disk") return { error: "disk", disk: true };
      if (window.__mode === "no") return { error: "no" };
      const c = JSON.parse(JSON.stringify(CARDS.find((x) => x.id === id)));
      Object.assign(c, patch);
      return { card: c, edited: new Date().toISOString(), draft: CATALOG.draft, counts: CATALOG.counts, lint: CATALOG.lint };
    },
    saveFacts: async (dir, text) => (window.__mode === "disk" ? { error: "disk", disk: true } : { facts: text, lint: CATALOG.lint }),
    update: async () => (O.update ? { running: "0.1.0", about: "offer", offer: { version: "0.2.0", strip: true } } : { running: "0.1.0", about: "newest", offer: null }),
    /* one reply retired since rev 1: the publish window counts it and lists it with its Undo */
    publishPlan: async () => ({ next: 2, rev: 1, strip: { first: false, groups: [{ cards: ["r"] }] } }),
    changesSince: async () => ({ rev: 1, next: 2, list: [{ n: 1, at: "2026-12-16T14:06:00", did: { kind: "retire", cards: 1 },
      cards: [{ id: "c2", was: CARDS[1], now: Object.assign({}, CARDS[1], { retired: true }) }] }] }),
    undoChange: async () => ({ draft: CATALOG.draft, counts: CATALOG.counts, lint: CATALOG.lint, awaiting: [] }),
  };
  window.STUDIO = new Proxy({}, { get(_t, k) { if (k in handlers) return handlers[k]; if (typeof k === "string" && k.startsWith("on")) return () => {}; return async () => ({ ok: true }); } });
})();`;

const DIR = "C:/synth/sample-cat";
/* A wait that fails says, on the throw's first line, what the page held then: its screen, the launch veil, an open target and what
   stands at its centre, and the page's errors. Read within 3 s, so a page that no longer answers says that instead. */
async function waitSaying(page, sel, timeout) {
  try { await page.waitForSelector(sel, { timeout }); }
  catch (e) {
    const held = await Promise.race([page.evaluate(() => {
      const t = document.querySelector('[data-act="open"][data-dir], [data-act="to-project"][data-dir]');
      const r = t && t.getBoundingClientRect(), at = r ? document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) : null;
      return { screen: (window.STUDIO_READY || {}).screen || null, veil: !!document.querySelector(".e-launch-veil"),
        target: t ? t.tagName + "." + t.className : null, atTarget: at ? at.tagName + "#" + at.id + "." + at.className : null,
        edw: document.querySelectorAll(".edw:not([hidden])").length, view: [innerWidth, innerHeight],
        /* the open window's kind, its fields by data-f and data-l, and whether it is still flying in */
        win: Array.from(document.querySelectorAll(".edw:not([hidden])")).map((w) => (w.id || "?") + ":" + (w.getAttribute("data-kind") || "")
          + ":" + Array.from(w.querySelectorAll("textarea, input")).map((f) => (f.getAttribute("data-f") || f.tagName) + "/" + (f.getAttribute("data-l") || "")).join(",")
          + ":anims " + w.getAnimations({ subtree: true }).length),
        since: window.__sigAt ? Date.now() - window.__sigAt : null };
    }).catch((x) => "unread: " + String((x && x.message) || x).split("\n")[0]), new Promise((r) => setTimeout(() => r("no answer in 3 s"), 3000))]);
    throw new Error("waiting for " + sel + " failed; the page held " + JSON.stringify(held) + ", errors " + JSON.stringify((page.__errs || []).slice(0, 3)));
  }
}
/* THE LINE'S LOG, kept in the page from its first frame: a record at each change of #sbEvent (shown or not, its words, whether it is the
   credit, its ink; the credit's first record also its pointer, bold words and blur), stamped with the page's own performance.now. A change
   of the line's hidden is stamped where the page makes it, not where the observer is told of it: a slow page runs on through the rest of
   its task before the observer hears, and the six seconds are the page's own from that moment. */
const lineLogScript = () => {
  window.__ln = [];
  let flipped = null, was = true;
  const own = Object.getOwnPropertyDescriptor(HTMLElement.prototype, "hidden");
  Object.defineProperty(HTMLElement.prototype, "hidden", { configurable: true, enumerable: own.enumerable, get() { return own.get.call(this); },
    set(v) { if (this.id === "sbEvent" && !!v !== !!own.get.call(this)) flipped = performance.now(); own.set.call(this, v); } });
  document.addEventListener("DOMContentLoaded", () => {
    const el = document.querySelector("#sbEvent");
    if (!el) return;
    const note = () => {
      const hidden = !!el.hidden, t = hidden !== was && flipped !== null ? flipped : performance.now();
      was = hidden; flipped = null;
      const k = hidden ? null : el.querySelector(".sb-t, .sb-p");
      const rec = { t, hidden, text: hidden ? "" : el.textContent, sig: el.classList.contains("sig"), ink: k ? getComputedStyle(k).color : "" };
      if (!hidden && rec.sig && !window.__sigAt) {
        window.__sigAt = Date.now(); window.__sigPerf = t;
        rec.snap = { pe: getComputedStyle(document.querySelector("#sbar")).pointerEvents, bold: Array.from(el.querySelectorAll("b")).map((x) => x.textContent), blur: getComputedStyle(el, "::before").backdropFilter };
      }
      window.__ln.push(rec);
    };
    new MutationObserver(note).observe(el, { attributes: true, childList: true, characterData: true, subtree: true });
    if (!el.hidden) note();
  });
};
const lnOf = (page) => page.evaluate(() => window.__ln.slice());
/* what the line held at page time t: the last record at or before it (null before the first) */
const stateAt = (ln, t) => { let s = null; for (const r of ln) { if (r.t <= t) s = r; else break; } return s; };
const textAt = (ln, t) => { const s = stateAt(ln, t); return s && !s.hidden ? s.text : null; };
/* each stretch the line stood, split where the credit gives way to an event: { on, off (null while it stands), rec: its first record } */
function spansOf(ln) {
  const out = []; let cur = null;
  for (const r of ln) {
    if (r.hidden) { if (cur) { cur.off = r.t; cur = null; } continue; }
    if (cur && cur.rec.sig !== r.sig) { cur.off = r.t; cur = null; }
    if (!cur) { cur = { on: r.t, off: null, rec: r }; out.push(cur); }
  }
  return out;
}
/* the page's own time reaches t (a page time from its clock) */
const untilPage = (page, t) => page.waitForFunction((x) => performance.now() >= x, { polling: 50, timeout: 30000 }, t);
/* the span of the event the last save drew, by the stub's stamp of that save on the page's clock */
async function eventSpan(page) {
  const save = await page.evaluate(() => window.__saveAt), ln = await lnOf(page);
  return { save, ln, sp: spansOf(ln).find((s) => !s.rec.sig && s.on >= save) || null };
}
async function boot(browser, o) {
  const opt = Object.assign({ w: 1280, h: 820, theme: "light", lang: "en", dir: DIR, still: false, update: false, sig: false, restore: false, nav: true }, o || {});
  const page = await slowed(await browser.newPage());
  page.__errs = [];
  page.on("pageerror", (e) => page.__errs.push(e.message));
  await page.setViewport({ width: opt.w, height: opt.h });
  /* Every scene but the reduced-motion one says no-preference, so a runner that reports reduce (the hosted one does) cannot still the fades. */
  await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: opt.still ? "reduce" : "no-preference" }]);
  await page.evaluateOnNewDocument(bridge(opt));
  /* THE OPENING IS OVER WHEN THE CREDIT HAS SHOWN: it is drawn once the start-up's reads are done, which a slow machine reaches
     well after the band and the rail are there. The moment it first shows is kept, so a leg acts only after it. */
  await page.evaluateOnNewDocument(lineLogScript);
  await page.goto(URL_, { waitUntil: "load" });
  /* the opening must end: a credit that never shows is a red that says so, not a leg run on a page still starting */
  await page.waitForFunction(() => !!window.__sigAt, { timeout: 20000 }).catch(async () => {
    const line = await page.evaluate(() => { const e = document.querySelector("#sbEvent"); return e ? { hidden: e.hidden, cls: e.className, text: e.textContent.slice(0, 60) } : null; }).catch(() => "unread");
    throw new Error("the opening's credit never showed within 20 s, so the opening did not end; the line held " + JSON.stringify(line) + ", errors " + JSON.stringify((page.__errs || []).slice(0, 3)));
  });
  await page.waitForFunction(() => document.documentElement.dataset.theme && document.querySelector("#btnMenu"), { timeout: 15000 });
  if (!opt.nav) return page;
  /* a restored tab opens the catalog as the start-up ends, so a leg that has to act inside the credit's six seconds has no walk to make */
  if (!opt.restore) {
    await waitSaying(page, 'a[data-act="home"][data-v="library"]', 10000);
    await page.click('a[data-act="home"][data-v="library"]');
    await waitSaying(page, '[data-act="open"][data-dir], [data-act="to-project"][data-dir]', 10000);
    await page.click('[data-act="open"][data-dir], [data-act="to-project"][data-dir]');
  }
  await waitSaying(page, 'a[data-act="section"][data-v="paths"]', 10000);
  if (!opt.sig) await sleep(250);
  /* The credit shows for six seconds at each opening; a leg that is not about it waits for it to go, so its first event is its own. */
  if (!opt.sig) await page.waitForFunction(() => { const e = document.querySelector("#sbEvent"); return !e || e.hidden; }, { timeout: 12000 }).catch(async () => {
    const line = await page.evaluate(() => { const e = document.querySelector("#sbEvent"); return e ? { cls: e.className, text: e.textContent.slice(0, 60) } : null; }).catch(() => "unread");
    throw new Error("the opening's credit stood past 12 s, its six seconds over; the line held " + JSON.stringify(line));
  });
  return page;
}
/* The first reply's editor opened, and a word typed into its text and saved by the window's Save. */
async function openEditor(page, settle) {
  await page.click('tr[data-id="c1"] [data-act="card-edit"]'); /* a click on a row now only chooses it; the edit glyph opens */
  await waitSaying(page, 'textarea[data-f="body"][data-l="en"]', 8000);
  await sleep(settle === undefined ? 300 : settle);
}
/* The word goes in as one insertion (a key at a time is a round trip each, and a slow runner spends seconds on them); the window holds its
   typing until its Save, so Save is pressed. Answers the page time of that press. */
async function typeWord(page, word) {
  await typeIn(page, word);
  return page.evaluate(() => { const b = document.querySelector('.edw:not([hidden]) [data-act="ce-save"]'); if (b) b.click(); return performance.now(); });
}
/* For a leg that has seconds to spare and no more: the whole act (the edit glyph, the editor's field, the word, Save) is done in the page,
   with no round trip between its steps. Answers the page time of the Save, or null when the field never came. */
const pressInPage = (page, word, problemMode) => page.evaluate((w, mode) => new Promise((done) => {
  const until = performance.now() + 9000;
  if (mode) window.__mode = mode;
  const g = document.querySelector('tr[data-id="c1"] [data-act="card-edit"]'); if (g) g.click();
  (function go() {
    const ta = document.querySelector('textarea[data-f="body"][data-l="en"]');
    if (!ta) { if (performance.now() > until) done(null); else setTimeout(go, 10); return; }
    ta.focus(); ta.value = ta.value + w; ta.dispatchEvent(new Event("input", { bubbles: true }));
    const b = document.querySelector('.edw:not([hidden]) [data-act="ce-save"]'); if (b) b.click();
    done(performance.now());
  })();
}), word || " More.", problemMode || "");
/* MOVED: a change the disk refused waits in the page only where the page itself made it. A window's refused Save stays in its window, which
   says so, so the line's problem is raised by the Quick facts' own text. Done in the page, as pressInPage is. */
const factsInPage = (page, word, problemMode) => page.evaluate((w, mode) => new Promise((done) => {
  const until = performance.now() + 9000;
  if (mode) window.__mode = mode;
  const g = document.querySelector('a[data-act="section"][data-v="facts"]'); if (g) g.click();
  (function go() {
    const ta = document.querySelector("#main textarea[data-facts]");
    if (!ta) { if (performance.now() > until) done(null); else setTimeout(go, 10); return; }
    ta.focus(); ta.value = ta.value + w; ta.dispatchEvent(new Event("input", { bubbles: true }));
    done(performance.now());
  })();
}), word, problemMode || "");
async function typeIn(page, word) {
  await page.focus('textarea[data-f="body"][data-l="en"]');
  await page.keyboard.sendCharacter(word || " More.");
}
async function eventShown(page, within) {
  try { await page.waitForFunction(() => { const e = document.querySelector("#sbEvent"); return e && !e.hidden && e.textContent.length > 0; }, { timeout: within || 4000 }); return true; }
  catch { return false; }
}
async function problemShown(page) {
  await page.waitForFunction(() => { const e = document.querySelector("#sbProblem"); return e && !e.hidden; }, { timeout: 3000 }).catch(() => {});
}
/* The publish window opened by its disc, and its count of retired replies pressed: the list with the change's Undo. */
async function publishList(page) {
  await page.evaluate(() => document.querySelector("#discPublish").click());
  await page.waitForSelector('#dlg [data-act="pr-count"][data-k="r"]', { timeout: 6000 });
  await page.click('#dlg [data-act="pr-count"][data-k="r"]');
  await page.waitForSelector('#dlg [data-act="pr-undo"]', { timeout: 6000 });
}
const ev = (page) => page.evaluate(() => { const e = document.querySelector("#sbEvent"); return !e || e.hidden ? null : e.textContent; });
const pr = (page) => page.evaluate(() => { const e = document.querySelector("#sbProblem"); return !e || e.hidden ? null : e.textContent; });
/* Every frame the page draws, from now: [ms, event hidden, the line's own opacity, text, its ::before's opacity, its ::before's backdrop filter]. */
const sample = (page) => page.evaluate(() => {
  window.__seen = []; const t0 = performance.now(); window.__t0 = t0;
  (function f() {
    const e = document.querySelector("#sbEvent"), t = Math.round(performance.now() - t0);
    if (!e) window.__seen.push([t, true, 0, "", 0, ""]);
    else { const b = getComputedStyle(e, "::before"); window.__seen.push([t, e.hidden, +getComputedStyle(e).opacity, e.textContent, +b.opacity, b.backdropFilter]); }
    requestAnimationFrame(f);
  })();
});
const seenOf = (page) => page.evaluate(() => window.__seen);
const rectOf = (page, sel) => page.evaluate((s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; }, sel);

/* One browser a leg: a page that is not in front gets no frames, so its presses and its clock would stall beside others. */
const launch = () => puppeteer.launch({ executablePath, headless: true, protocolTimeout: 30000, args: ["--hide-scrollbars", "--no-sandbox", "--allow-file-access-from-files"].concat(FORCE_REDUCED ? ["--force-prefers-reduced-motion"] : []) });
/* Two legs at a time: every leg's browser at once is more than a small machine runs, and then a press comes after the event it was for has gone. */
const AT_ONCE = 2, queue = [];
let running = 0;
async function withBrowser(fn) {
  if (running >= AT_ONCE) await new Promise((go) => queue.push(go));
  else running++;
  let browser = null;
  try { browser = await launch(); return await fn(browser); }
  finally {
    if (browser) await Promise.race([browser.close(), new Promise((r) => setTimeout(r, 10000))]);
    if (queue.length) queue.shift()(); else running--;
  }
}

async function main() {
  const legs = [];

  /* st1, st2, st12: the look, the pointer and the reader, on the one saved event. */
  legs.push(guard("st1, st2, st12 (the look)", withBrowser(async (browser) => {
    if (!["st1", "st2", "st12"].some(want)) return;
    const page = await boot(browser);
    await openEditor(page);
    await typeWord(page);
    const shown = await eventShown(page);
    await sleep(400);
    const look = !shown ? { b: {}, shadow: "" } : await page.evaluate(() => {
      const bar = document.querySelector("#sbar"), el = document.querySelector("#sbEvent"), cs = getComputedStyle(el), b = getComputedStyle(el, "::before");
      const r = el.getBoundingClientRect(), rail = document.querySelector("#rail").getBoundingClientRect(), bg = getComputedStyle(document.documentElement).getPropertyValue("--bg").trim();
      const probe = Object.assign(document.createElement("i"), {}); probe.style.color = bg; document.body.appendChild(probe);
      const bgRgb = getComputedStyle(probe).color; probe.remove();
      return { text: el.textContent, fs: cs.fontSize, lh: cs.lineHeight, pos: getComputedStyle(bar).position, left: r.left, gapFoot: innerHeight - r.bottom, h: r.height,
        railRight: rail.right, bgRgb, shadow: cs.textShadow,
        b: { top: b.top, left: b.left, right: b.right, bottom: b.bottom, w: parseFloat(b.width), h: parseFloat(b.height), blur: b.backdropFilter, bg: b.backgroundColor,
          mask: b.maskImage || b.webkitMaskImage, comp: b.maskComposite || b.webkitMaskComposite, bw: b.borderTopWidth + b.borderLeftWidth, z: b.zIndex, content: b.content },
        ew: r.width, border: cs.borderTopWidth, ground: cs.backgroundColor };
    });
    const m = look.b || {}, shadows = (look.shadow.match(/rgb[a]?\([^)]*\)\s+0px 0px (\d+)px/g) || []);
    check("st1", shown && look.fs === "12.5px" && look.lh === "17px" && look.pos === "fixed" && look.left === 14 && Math.abs(look.gapFoot - 7) < 0.6 && look.left < look.railRight,
      "the words stand 12.5px on 17px, 14px from the window's left edge and 7px from its foot, over the rail", look);
    check("st1", m.top === "-8px" && m.left === "-16px" && m.right === "-16px" && m.bottom === "-8px" && Math.abs(m.w - (look.ew + 32)) < 1 && Math.abs(m.h - (look.h + 16)) < 1 && m.z === "-1",
      "behind the words a ::before 8px beyond them above and below and 16px at the sides", m);
    check("st1", m.blur === "blur(2.5px)" && /0\.84/.test((m.bg || "")),
      "the blur is 2.5px and the tint is --bg at 84 per cent, so the line reads over the replies", m);
    const stops = ["rgba(0, 0, 0, 0.25) 5px", "rgba(0, 0, 0, 0.75) 11px", "rgb(0, 0, 0) 16px", "rgba(0, 0, 0, 0.25) 3px", "rgba(0, 0, 0, 0.75) 7px", "rgb(0, 0, 0) 10px"];
    check("st1", ((m.mask || "").match(/linear-gradient/g) || []).length === 2 && stops.every((s) => (m.mask || "").indexOf(s) >= 0) && ((m.mask || "").match(/rgba\(0, 0, 0, 0\)/g) || []).length === 4
      && /intersect/.test(m.comp || "") && m.bw === "0px0px" && look.border === "0px" && look.ground === "rgba(0, 0, 0, 0)",
      "two gradients intersected fade it to nothing on all four sides; no border, no ground of its own", { mask: (m.mask || "").slice(0, 120), comp: m.comp });
    check("st1", look.shadow.split(/,\s(?=rgb)/).length === 2 && look.shadow.indexOf(look.bgRgb || "?") >= 0 && /2px/.test(look.shadow) && /4px/.test(look.shadow),
      "the words carry the text-shadow 0 0 2px and 0 0 4px of --bg", look.shadow);

    const hit = !shown ? { pe: "none shown" } : await page.evaluate(() => {
      const el = document.querySelector("#sbEvent"), r = el.getBoundingClientRect();
      const at = document.elementFromPoint(r.left + 30, r.top + r.height / 2);
      return { pe: getComputedStyle(document.querySelector("#sbar")).pointerEvents, line: getComputedStyle(el).pointerEvents, hits: at && !at.closest("#sbar") };
    });
    check("st2", hit.pe === "none" && hit.hits === true, "the line takes no pointer: a press at its words reaches what lies beneath", hit);

    const saysHeld = await ev(page);
    check("st12", shown && (await page.evaluate(() => !document.querySelector("#sbEvent").closest("[aria-live],[role=status],[role=alert]")))
      && (await page.evaluate(() => { const s = document.querySelector("#sbSaid"); return s.getAttribute("role") === "status" && s.getAttribute("aria-live") === "polite"; }))
      && (await page.evaluate(() => document.querySelector("#sbSaid").textContent)) === "" && saysHeld.indexOf("draft saved") > 0,
      "the saved event is drawn and not said: its line is no live region, and the polite region stays empty", saysHeld);
    await page.close();
  })));

  /* st3, st4: six seconds, and the pointer's hold. */
  legs.push(guard("st3, st4 (six seconds, the hold)", withBrowser(async (browser) => {
    if (!["st3", "st4"].some(want)) return;
    const page = await boot(browser);
    await openEditor(page);
    await sample(page);
    await typeWord(page);
    await eventShown(page);
    await page.mouse.move(640, 300);
    /* read from the page's own log of the line: 5.2 s and 7.2 s after the event first showed, on the page's clock, whenever the leg looks */
    const saved = await eventSpan(page);
    if (saved.sp) await untilPage(page, saved.sp.on + 7400); else await sleep(8000);
    const lg = await lnOf(page), sp = spansOf(lg).find((x) => saved.sp && x.on === saved.sp.on) || null;
    const still = sp ? textAt(lg, sp.on + 5200) : null, gone = sp ? textAt(lg, sp.on + 7200) : "no event shown";
    const seen = await seenOf(page);
    const on = seen.find((f) => !f[1]);
    const dips = seen.filter((f) => !f[1] && f[4] < 1);
    const stayed = sp && sp.off !== null ? (sp.off - sp.on) / 1000 : 0;
    check("st3", !!still && gone === null && stayed > 5.8 && stayed < 6.6 && dips.length > 1,
      "an event stays six seconds and fades in and out", { stayed, dips: dips.length, still, gone, blame: sp ? "page: the event's own run, on the page's clock" : "page: no event shown after the save, which the stub took at " + saved.save });
    const inFirst = seen.find((f) => !f[1]);
    check("st3", inFirst && inFirst[4] < 1, "it comes in on a fade from nothing", inFirst);
    /* THE FADE IS NEVER THE HOST'S OPACITY: that would make the line the backdrop root of its ::before and kill the blur until the fade ends. */
    const shown = seen.filter((f) => !f[1]), mid = (a) => a.filter((f) => f[4] > 0 && f[4] < 1);
    const firstOff = shown.length ? shown[shown.length - 1][0] : 0;
    check("st3", shown.length > 10 && shown.every((f) => f[2] === 1 && f[5] === "blur(2.5px)") && mid(shown.filter((f) => f[0] < on[0] + 400)).length > 0
      && mid(shown.filter((f) => f[0] > firstOff - 400)).length > 0,
      "while it fades in and out the host's opacity is 1 and the blur is live in every frame, and the ::before's opacity passes between 0 and 1", { n: shown.length, hostBad: shown.filter((f) => f[2] !== 1).length, blurBad: shown.filter((f) => f[5] !== "blur(2.5px)").length, midIn: mid(shown.filter((f) => f[0] < on[0] + 400)).length, midOut: mid(shown.filter((f) => f[0] > firstOff - 400)).length });
    await page.close();

    /* the hold: a pointer over the words keeps the event past its time, and it goes when the pointer has left */
    const p2 = await boot(browser);
    await openEditor(p2);
    await typeWord(p2);
    await eventShown(p2);
    const r = await rectOf(p2, "#sbEvent");
    await p2.mouse.move(r.l + 40, r.t + r.h / 2);
    await sleep(8200);
    const held = await ev(p2);
    await p2.mouse.move(640, 300);
    await sleep(900);
    const after = await ev(p2);
    check("st4", !!held && after === null, "the pointer over an event holds it past six seconds, and it goes once the pointer has left", { held, after });
    await p2.close();
  })));

  /* st5, st6: the same event again, and the newest. */
  legs.push(guard("st5, st6 (restart, newest)", withBrowser(async (browser) => {
    if (!["st5", "st6"].some(want)) return;
    const page = await boot(browser);
    await openEditor(page);
    await typeWord(page);
    await eventShown(page);
    const first = await ev(page);
    const save1 = await page.evaluate(() => window.__saveAt), saves0 = await page.evaluate(() => window.__saves);
    /* the second body is typed once the first save has settled, and its Save is pressed in the page 3.6 s after the first save's own moment
       on the page's clock; the leg's own speed decides only whether the typing was done by then */
    await untilPage(page, save1 + 600);
    await typeIn(page, " Again.");
    const typedBy = await page.evaluate(() => performance.now());
    await sample(page);
    const press = await page.evaluate(() => new Promise((done) => { const at = window.__saveAt + 3600;
      (function go() { if (performance.now() >= at) { const b = document.querySelector('.edw:not([hidden]) [data-act="ce-save"]'); if (b) b.click(); done({ at, now: performance.now() }); } else setTimeout(go, 10); })(); }));
    await page.waitForFunction((n) => window.__saves > n, { timeout: 4000 }, saves0).catch(() => {});
    const saves1 = await page.evaluate(() => window.__saves);
    const saveAt = await page.evaluate(() => window.__saveAt), t0 = await page.evaluate(() => window.__t0);
    await untilPage(page, saveAt + 7500);
    const lg = await lnOf(page), seen = await seenOf(page);
    const sp = spansOf(lg).find((x) => !x.rec.sig && x.on >= save1) || null;
    const wentAt = sp && sp.off !== null ? sp.off - saveAt : 0;
    const muts = lg.filter((r) => r.t >= press.now && r.t <= saveAt + 4500);
    const mid = textAt(lg, saveAt + 4500), gone = textAt(lg, saveAt + 7400);
    const live = seen.filter((f) => t0 + f[0] > saveAt + 900 && t0 + f[0] < (sp && sp.off !== null ? sp.off : saveAt) - 400);
    const lag = Math.round(press.now - press.at), ended = sp && sp.off !== null && sp.off <= saveAt;
    const blame = ended ? (sp.off - save1 < 3600 + lag && lag < 500 ? "page: the first event ended " + Math.round(sp.off - save1) + " ms after its save, short of its six seconds"
      : "leg: Save pressed " + lag + " ms past its mark, typed by " + Math.round(typedBy - save1) + " ms, after the first event had gone at " + Math.round(sp.off - save1) + " ms")
      : lag >= 500 ? "leg: Save pressed " + lag + " ms past its mark" : "page: the restart, on the page's clock";
    check("st5", saves1 > saves0 && !ended && mid === first && muts.length === 0 && live.every((f) => !f[1] && f[2] === 1 && f[4] === 1) && gone === null && wentAt > 6000 && wentAt < 7300,
      "the same event again restarts the clock and does not blink: no write to the line, no dip, gone six seconds after the second", { saves0, saves1, muts: muts.length, wentAt: Math.round(wentAt), mid, first, dips: live.filter((f) => f[1] || f[2] !== 1).length, blame });

    /* the newest replaces the last: a save, then an Undo, in one line */
    const p2 = await boot(browser);
    await openEditor(p2);
    await typeWord(p2);
    await eventShown(p2);
    const saved = await ev(p2);
    await p2.keyboard.press("Escape");
    await sleep(400);
    await publishList(p2);
    await sample(p2);
    await p2.click('#dlg [data-act="pr-undo"]');
    await sleep(900);
    const now = await ev(p2);
    const seen2 = await seenOf(p2);
    const lines = await p2.evaluate(() => Array.from(document.querySelectorAll("#sbar .stx")).filter((e) => !e.hidden).length);
    check("st6", saved && saved.indexOf("draft saved") > 0 && (now || "").replace(/\u00a0/g, " ") === "Undone: Retired: 1 reply." && lines === 1 && seen2.every((f) => !f[1]),
      "the newest event replaces the last, in place and in one line", { saved, now, lines, hidden: seen2.filter((f) => f[1]).slice(0, 2) });
    await page.close(); await p2.close();
  })));

  /* st7: a problem. */
  legs.push(guard("st7 (a problem)", withBrowser(async (browser) => {
    if (!["st7"].some(want)) return;
    const page = await boot(browser);
    /* the changes read once, by the publish window, before a write is refused: Publish stays shut while one is */
    await publishList(page);
    await page.evaluate(() => document.querySelector('#dlg [data-act="cover-close"]').click());
    await sleep(300);
    await factsInPage(page, "Open at eight.", "disk");
    await problemShown(page);
    const look = !(await pr(page)) ? { text: "no problem line" } : await page.evaluate(() => { const p = document.querySelector("#sbProblem"), b = p.querySelector(".bad"), cs = getComputedStyle(b);
      return { text: p.textContent, color: cs.color, weight: cs.fontWeight, glyph: !!b.querySelector("svg"), btn: (p.querySelector("button") || {}).textContent, btnPe: getComputedStyle(p.querySelector("button")).pointerEvents, barPe: getComputedStyle(document.querySelector("#sbar")).pointerEvents,
        foot: innerHeight - p.getBoundingClientRect().bottom }; });
    await sleep(7000);
    const stays = await pr(page);
    /* an event while it stands takes the line above it */
    /* Publish stays shut while a write is refused, so the list's Undo is pressed as the page's own act, on a stand-in of its button */
    await page.evaluate(() => { const b = document.createElement("button"); b.setAttribute("data-act", "pr-undo"); b.setAttribute("data-n", "1"); document.body.appendChild(b); b.click(); b.remove(); });
    await eventShown(page);
    const rows = await page.evaluate(() => { const e = document.querySelector("#sbEvent").getBoundingClientRect(), p = document.querySelector("#sbProblem").getBoundingClientRect();
      return { eb: e.bottom, pt: p.top, pb: innerHeight - p.bottom, ev: document.querySelector("#sbEvent").textContent }; });
    check("st7", look.text === "Sample Catalog · changes waiting to be written to the folderTry again" && look.color === "rgb(163, 74, 8)" && look.weight === "600" && look.glyph
      && look.btn === "Try again" && look.btnPe === "auto" && look.barPe === "none" && Math.abs(look.foot - 7) < 0.6 && !!stays,
      "a problem stays past an event's six seconds, with its glyph, weight 600 and #a34a08 in the light, and takes a pointer at its one button alone", { look, stays });
    check("st7", rows.eb <= rows.pt + 0.5 && Math.abs(rows.pb - 7) < 0.6 && /^Undone:/.test(rows.ev), "an event during a problem takes the line above it", rows);
    await page.evaluate(() => { window.__mode = "ok"; });
    await page.evaluate(() => document.querySelector(".stx-go").click());
    await page.waitForFunction(() => { const e = document.querySelector("#sbProblem"); return !e || e.hidden; }, { timeout: 3000 }).catch(() => {});
    await sleep(300);
    check("st7", (await pr(page)) === null && /draft saved/.test((await ev(page)) || ""), "Try again sends the held change, the problem goes and the save is the event");
    /* a refusal that is not the disk's can be put away */
    await page.evaluate(() => { window.__mode = "no"; });
    await page.keyboard.press("Escape");
    await page.click('a[data-act="section"][data-v="cards"]');
    await sleep(300);
    await openEditor(page);
    await typeWord(page, " No.");
    await problemShown(page);
    const refused = await pr(page);
    await page.evaluate(() => document.querySelector(".stx-go").click());
    await sleep(300);
    check("st7", refused === "Sample Catalog · a change was not savedClose" && (await pr(page)) === null, "a refusal stays until it is put away with Close", refused);
    await page.close();
  })));

  /* st8: reduced motion. */
  legs.push(guard("st8 (reduced motion)", withBrowser(async (browser) => {
    if (!want("st8")) return;
    const page = await boot(browser, { still: true });
    await openEditor(page);
    await sample(page);
    await typeWord(page);
    await eventShown(page);
    const saved = await eventSpan(page);
    if (saved.sp) await untilPage(page, saved.sp.on + 7000); else await sleep(7000);
    const seen = await seenOf(page);
    const on = seen.find((f) => !f[1]), after = seen.filter((f) => f[0] > on[0]);
    const off = after.find((f) => f[1]);
    check("st8", !!on && on[4] === 1 && after.filter((f) => !f[1]).every((f) => f[2] === 1 && f[4] === 1) && !!off,
      "under reduced motion the event comes and goes with no fade", { on, off });
    await page.close();
  })));

  /* st9, st10, st11: the bar's absence, the buttons, the lift. */
  legs.push(guard("st9, st10, st11 (the bar's absence)", withBrowser(async (browser) => {
    if (!["st9", "st10", "st11"].some(want)) return;
    /* low enough that the list of pages scrolls too */
    const page = await boot(browser, { w: 1000, h: 460 });
    const bar = await page.evaluate(() => {
      const bar = document.querySelector("#sbar"), cs = getComputedStyle(bar), w = document.querySelector(".work").getBoundingClientRect();
      return { gone: !document.querySelector("#sbLeft") && !document.querySelector("#sbRight"), pos: cs.position, bt: cs.borderTopWidth, bg: cs.backgroundColor, workBottom: w.bottom, vh: innerHeight, h: bar.getBoundingClientRect().height };
    });
    check("st9", bar.gone && bar.pos === "fixed" && bar.bt === "0px" && bar.bg === "rgba(0, 0, 0, 0)" && bar.workBottom === bar.vh && bar.h <= 1,
      "no bar: nothing in the window's flow, no edge, no ground, and the work area runs to the foot", bar);
    /* the scroll's ends: the rail and the page end 28px lower than their last row */
    await page.evaluate(() => { const tb = document.querySelector("#main tbody"), r = tb.querySelector("tr"); for (let i = 0; i < 40; i++) tb.appendChild(r.cloneNode(true)); });
    const ends = await page.evaluate(() => {
      const out = {};
      /* Replies scroll in their own pane under the heading */
      for (const [k, sel, last] of [["main", "#main .rc-pane", "#main tbody tr:last-child"], ["rail", "#rail", "#rail a:last-of-type"]]) {
        const e = document.querySelector(sel); e.scrollTop = e.scrollHeight;
        const lr = document.querySelector(last).getBoundingClientRect();
        out[k] = { scrolls: e.scrollHeight > e.clientHeight, gap: Math.round(e.getBoundingClientRect().bottom - lr.bottom) };
      }
      return out;
    });
    check("st9", ends.main.scrolls && ends.rail.scrolls && ends.main.gap >= 28 && ends.rail.gap >= 28,
      "the list of pages and the page end 28px lower than their last row", ends);
    /* the same on the other list the line sits over: scenarios, their rows made many */
    const more = {};
    for (const v of ["intents"]) {
      await page.evaluate((v) => document.querySelector('#rail a[data-v="' + v + '"]').click(), v);
      await sleep(700);
      more[v] = await page.evaluate(() => {
        const m = document.querySelector("#main");
        let best = null;
        for (const p of m.querySelectorAll("tbody, .pad")) { const k = [...p.children].filter((c) => c.getBoundingClientRect().height > 20); if (k.length >= 1 && (!best || k.length > best.k.length)) best = { p, k }; }
        if (!best) return { rows: 0, gap: 0 };
        const last = best.k[best.k.length - 1];
        for (let i = 0; i < 40; i++) best.p.appendChild(last.cloneNode(true));
        m.scrollTop = m.scrollHeight;
        const rows = [...best.p.children];
        return { rows: rows.length, gap: Math.round(m.getBoundingClientRect().bottom - rows[rows.length - 1].getBoundingClientRect().bottom) };
      });
    }
    check("st9", Object.values(more).every((x) => x.rows > 10 && x.gap >= 28), "so does the scenarios list", more);
    await page.close();

    const p2 = await boot(browser, { w: 800, h: 600, dir: "C:/synth/" + "a-long-folder-name/".repeat(7) + "sample-cat" });
    const discs0 = await p2.evaluate(() => Array.from(document.querySelectorAll("#discs .disc")).filter((d) => getComputedStyle(d).display !== "none" && d.getAttribute("aria-hidden") !== "true").map((d) => { const r = d.getBoundingClientRect(); return [r.left, r.bottom]; }));
    await openEditor(p2);
    await typeWord(p2);
    await eventShown(p2);
    await p2.keyboard.press("Escape");
    await sleep(400);
    const discs1 = await p2.evaluate(() => Array.from(document.querySelectorAll("#discs .disc")).filter((d) => getComputedStyle(d).display !== "none" && d.getAttribute("aria-hidden") !== "true").map((d) => { const r = d.getBoundingClientRect(); return [r.left, r.bottom]; }));
    const room = await p2.evaluate(() => {
      const el = document.querySelector("#sbEvent"), dir = el.querySelector(".sb-dir"), nm = el.querySelector(".sb-p");
      const shown = Array.from(document.querySelectorAll("#discs .disc")).filter((d) => getComputedStyle(d).display !== "none" && getComputedStyle(d).visibility !== "hidden" && d.getAttribute("aria-hidden") !== "true");
      const left = Math.min(...shown.map((d) => d.getBoundingClientRect().left));
      const nr = nm.getBoundingClientRect();
      return { right: el.getBoundingClientRect().right, left, cut: dir.scrollWidth > dir.clientWidth, nameWhole: nm.scrollWidth <= nm.clientWidth + 1, nameW: nr.width, vh: innerHeight };
    });
    check("st10", discs0.length > 0 && discs0.every((d) => Math.abs(innerHeight0(d, 600) - 22) < 0.6) && JSON.stringify(discs0) === JSON.stringify(discs1),
      "the action buttons stand 22px from the foot, and the text does not move them", { discs0, discs1 });
    check("st10", room.right <= room.left - 12 + 0.5 && room.cut && room.nameWhole,
      "the words run on to the buttons and never under them, the folder's path cut first and the name whole", room);
    await p2.close();

    /* the ticked replies' bar lifts the words by its height */
    const p3 = await boot(browser);
    await openEditor(p3);
    await typeWord(p3);
    await eventShown(p3);
    await p3.keyboard.press("Escape");
    await sleep(300);
    const rest = await p3.evaluate(() => innerHeight - document.querySelector("#sbEvent").getBoundingClientRect().bottom);
    await p3.click('tr[data-id="c2"] .cbx');
    await sleep(500);
    const lifted = await p3.evaluate(() => { const b = document.querySelector("#bulk"), e = document.querySelector("#sbEvent");
      return { shown: !!b && !b.hidden, bulk: b.getBoundingClientRect().height, foot: innerHeight - e.getBoundingClientRect().bottom, ev: !e.hidden }; });
    check("st11", Math.abs(rest - 7) < 0.6 && lifted.shown && lifted.ev && Math.abs(lifted.foot - (7 + lifted.bulk)) < 1.5,
      "the ticked replies' bar lifts the words by its height", { rest, lifted });
    await p3.close();
  })));

  /* st12 (the held and refused words, said once) and st13: Polish and the dark theme. */
  legs.push(guard("st12, st13 (the reader, Polish and dark)", withBrowser(async (browser) => {
    if (!["st12", "st13"].some(want)) return;
    const page = await boot(browser);
    await factsInPage(page, "Open at eight.", "disk");
    await problemShown(page);
    const said = await page.evaluate(() => document.querySelector("#sbSaid").textContent);
    const probHidden = await page.evaluate(() => { const t = document.querySelector("#sbProblem .bad > span"); return !!t && t.closest("[aria-hidden=true]") === null; });
    await page.evaluate(() => { window.__mode = "ok"; });
    await page.evaluate(() => document.querySelector(".stx-go").click());
    await sleep(600);
    const after = await page.evaluate(() => document.querySelector("#sbSaid").textContent);
    check("st12", said === "changes waiting to be written to the folder" && after === "" && probHidden,
      "a reader is told the held change once, the region empties when it is solved, and the problem's button stays reachable", { said, after, probHidden });
    await page.close();

    if (!want("st13")) return;
    const pl = await boot(browser, { lang: "pl", theme: "dark" });
    await openEditor(pl);
    await typeWord(pl);
    await eventShown(pl);
    const saved = await ev(pl);
    await factsInPage(pl, "Jeszcze.", "disk");
    await problemShown(pl);
    const dark = await pl.evaluate(() => { const b = document.querySelector("#sbProblem .bad"); return { text: document.querySelector("#sbProblem").textContent, color: getComputedStyle(b).color,
      svg: getComputedStyle(b.querySelector("svg")).color, shadow: getComputedStyle(document.querySelector("#sbEvent")).textShadow }; });
    check("st13", /szkic zapisany/.test(saved || "") && dark.text === "Sample Catalog · zmiany czekają na zapis w folderzeSpróbuj ponownie"
      && dark.color === "rgb(245, 166, 35)" && dark.svg === "rgb(245, 166, 35)",
      "in Polish and in the dark theme: the same lines, the problem in #f5a623", { saved, dark });
    await pl.close();
  })));

  /* st14: the update's dot on the Menu button. */
  legs.push(guard("st14 (the Menu button's dot)", withBrowser(async (browser) => {
    if (!want("st14")) return;
    const look = (page) => page.evaluate(() => {
      const b = document.querySelector("#btnMenu"), a = getComputedStyle(b, "::after"), r = b.getBoundingClientRect();
      const probe = document.createElement("i"); probe.style.color = "var(--state-look)"; document.body.appendChild(probe);
      const amber = getComputedStyle(probe).color; probe.remove();
      return { content: a.content, w: a.width, h: a.height, bg: a.backgroundColor, amber, radius: a.borderTopLeftRadius, inside: parseFloat(a.right) >= 0 && r.width > 0 };
    });
    const withIt = await boot(browser, { update: true });
    await sleep(500);
    const on = await look(withIt);
    await withIt.click("#btnMenu"); await sleep(300);
    const row = await withIt.evaluate(() => (document.querySelector('#menuList [data-act="update-open"]') || {}).textContent || "");
    const without = await boot(browser, { update: false });
    await sleep(500);
    const off = await look(without);
    check("st14", on.content !== "none" && on.w === "8px" && on.h === "8px" && on.bg === on.amber && /^(50%|4px)$/.test(on.radius) && /0\.2\.0 available/.test(row)
      && (off.content === "none" || off.content === "normal"),
      "while an update waits the Menu button carries an 8px amber dot like the Administration tab's, and the Menu has the offer's row; with none, no dot", { on, row, off });
  })));

  /* st15: the signature once at opening, in the event's place. */
  const YEAR = new Date().getFullYear();
  const SIG = { en: "Created by Max Gwiazda © " + YEAR + " · Etiuda Studio 0.1.0 · Etiuda Source-Available Licence 1.0",
    pl: "Autorstwa Maksa Gwiazdy © " + YEAR + " · Etiuda Studio 0.1.0 · Etiuda Source-Available Licence 1.0" };
  const textColor = (page) => page.evaluate(() => { const t = document.querySelector("#sbEvent .sb-t, #sbEvent .sb-p"); return t ? getComputedStyle(t).color : ""; });
  /* A colour's alpha, from rgb(), rgba() or the color(srgb ... / a) a mixed colour computes to. */
  const alphaOf = (c) => { const s = String(c || ""), slash = /\/\s*([\d.]+)/.exec(s); if (slash) return parseFloat(slash[1]);
    const m = /rgba?\(([^)]*)\)/.exec(s); if (!m) return NaN; const p = m[1].split(",").map((x) => x.trim()); return p.length > 3 ? parseFloat(p[3]) : 1; };
  /* The credit stood when the leg pressed Save: its own record from the log, the page's clock against the mark. A red says which was late. */
  function creditHeld(spans, pressed) {
    const c = spans.find((x) => x.rec.sig) || null;
    if (pressed === null) return { ok: false, text: c ? c.rec.text : null, credit: null, blame: "leg: the editor's field never came within 9 s" };
    if (!c) return { ok: false, text: null, credit: null, blame: "page: the credit never showed" };
    const credit = { onToPress: Math.round(pressed - c.on), ranFor: c.off === null ? null : Math.round(c.off - c.on) };
    if (c.off === null || c.off >= pressed) return { ok: true, text: c.rec.text, credit };
    return { ok: false, text: c.rec.text, credit, blame: c.off - c.on < 5800 ? "page: the credit went after " + credit.ranFor + " ms, short of its six seconds"
      : "leg: Save pressed " + credit.onToPress + " ms after the credit first showed, past its " + credit.ranFor + " ms" };
  }
  legs.push(guard("st15 (the signature: six seconds, once)", withBrowser(async (browser) => {
    if (!want("st15")) return;
    const page = await slowed(await browser.newPage());
    await page.setViewport({ width: 1280, height: 820 });
    await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "no-preference" }]);
    await page.evaluateOnNewDocument(bridge({ w: 1280, h: 820, theme: "light", lang: "en", dir: DIR, update: false }));
    await page.evaluateOnNewDocument(lineLogScript);
    /* the sampler runs from the document's first frame, so the line's whole life is seen */
    await page.evaluateOnNewDocument(`(() => { window.__seen = []; const t0 = performance.now();
      (function f() { const e = document.querySelector("#sbEvent");
        window.__seen.push([Math.round(performance.now() - t0), !e || e.hidden, e ? e.textContent : "", e ? e.classList.contains("sig") : false]); requestAnimationFrame(f); })(); })();`);
    await page.goto(URL_, { waitUntil: "load" });
    await page.waitForFunction(() => !!window.__sigAt, { timeout: 15000 }).catch(() => {});
    /* the credit's words, ink and look are the page's own record of its first showing, and its six seconds run from that moment on the page's clock */
    const first = spansOf(await lnOf(page)).find((x) => x.rec.sig) || null;
    if (first) await untilPage(page, first.on + 7500);
    const lg = await lnOf(page), cs = first && spansOf(lg).find((x) => x.on === first.on), seen = await seenOf(page);
    const said = first ? first.rec.text : null, col = first ? first.rec.ink : "", look = first ? first.rec.snap : {};
    const on = seen.find((f) => !f[1]), off = on && seen.find((f) => f[0] > on[0] && f[1]);
    const stayed = cs && cs.off !== null ? (cs.off - cs.on) / 1000 : 0;
    check("st15", said === SIG.en && !/\bv\d/.test(said || ""), "at opening the status text's place says the credit, the version without a v", { said, blame: "page: the credit's first showing" });
    check("st15", stayed > 5.8 && stayed < 6.8, "it stays six seconds, fade included", { stayed, blame: "page: the credit's own run, on the page's clock" });
    check("st15", seen.filter((f) => !f[1]).every((f) => f[2] === SIG.en) && !!off && seen.filter((f) => f[0] > off[0] + 100).every((f) => f[1]),
      "nothing else shows before it or after it: it does not come back", { after: seen.filter((f) => off && f[0] > off[0] + 100 && !f[1]).length });
    check("st15", look.pe === "none" && look.bold.join("|") === "Max Gwiazda|0.1.0|Etiuda Source-Available Licence 1.0" && look.blur === "blur(2.5px)", "it takes no pointer, bolds the name before the ©, the version and the licence, and has the event's blur", look);
    /* slightly dimmer than an event: the same words in the same ink, less opaque */
    const p2 = await boot(browser);
    await openEditor(p2);
    await typeWord(p2);
    await eventShown(p2);
    const evCol = await textColor(p2), evSaid = await ev(p2);
    check("st15", alphaOf(col) > 0.5 && alphaOf(col) < alphaOf(evCol) && alphaOf(evCol) === 1, "the credit's ink is dimmer than an event's", { credit: col, event: evCol });
    await p2.close();
    await page.close();
  })));
  legs.push(guard("st15 (news replaces it and it never returns)", withBrowser(async (browser) => {
    if (!want("st15")) return;
    /* the catalog is open as the start-up ends, and the editor's word is pressed in the page at once, inside the credit's six seconds on the page's clock */
    const page = await boot(browser, { sig: true, restore: true });
    const pressed = await pressInPage(page);
    const gotEv = await page.waitForFunction(() => { const e = document.querySelector("#sbEvent"); return e && !e.hidden && /draft saved/.test(e.textContent); }, { timeout: 4000 }).then(() => true, () => false);
    const mid = await page.evaluate(() => { const e = document.querySelector("#sbEvent"); return { text: e.textContent, sig: e.classList.contains("sig"), lines: Array.from(document.querySelectorAll("#sbar .stx")).filter((x) => !x.hidden).length }; });
    const held = creditHeld(spansOf(await lnOf(page)), pressed);
    check("st15", held.ok && held.text === SIG.en && gotEv && !mid.sig && mid.text.indexOf("Created by") < 0 && mid.lines === 1,
      "an event replaces the credit at once, in place, and the credit is not under it", { first: held.text, mid, blame: held.blame || "page: the replacement" });
    const evOn = spansOf(await lnOf(page)).find((x) => !x.rec.sig && x.on >= pressed);
    if (evOn) await untilPage(page, evOn.on + 7500); else await sleep(7500);
    await page.keyboard.press("Escape");
    await sleep(500);
    await page.click('a[data-act="section"][data-v="changes"]').catch(() => {});
    await sleep(600);
    check("st15", (await ev(page)) === null, "once the event has gone the place stays empty: the credit does not return", await ev(page));
    await page.close();

    /* a problem replaces it too */
    const p2 = await boot(browser, { sig: true, restore: true });
    const pressed2 = await factsInPage(p2, "Open at eight.", "disk");
    await problemShown(p2);
    const after = await ev(p2);
    const held2 = creditHeld(spansOf(await lnOf(p2)), pressed2);
    check("st15", held2.ok && held2.text === SIG.en && !!(await pr(p2)) && after === null, "a problem takes the credit's place at once", { before: held2.text, after, credit: held2.credit, blame: held2.blame || "page: the replacement" });
    await untilPage(p2, pressed2 + 7000);
    check("st15", (await ev(p2)) === null, "and the credit does not come back when the problem stands", await ev(p2));
    await p2.close();
  })));
  legs.push(guard("st15 (Polish, dark)", withBrowser(async (browser) => {
    if (!want("st15")) return;
    const page = await boot(browser, { lang: "pl", theme: "dark", sig: true, nav: false });
    const first = spansOf(await lnOf(page)).find((x) => x.rec.sig) || null;
    const said = first ? first.rec.text : null, col = first ? first.rec.ink : "";
    check("st15", said === SIG.pl && !/\bv\d/.test(said || "") && alphaOf(col) < 1, "in Polish and in the dark theme the credit is the Polish words, the version without a v, and dim", { said, col });
    await page.close();
  })));

  await Promise.all(legs);
  process.stdout.write("#counts checks=" + checks + " failures=" + fails + "\n");
  process.exit(fails ? 1 : 0);
}
const innerHeight0 = (d, vh) => vh - d[1];
main().catch((err) => { process.stderr.write(String((err && err.stack) || err) + "\n"); process.exit(2); });
