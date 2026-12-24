/* THE OPENING (board 957, the designer handover, decisions 30 and 31):
 * the mark in fine lines in Studio's colours over the window's own ground (theme token), landing in the band's mark (25 x 25 at
 * 14, 6.5) with no jump, then the window arriving; nothing of the UI before the landing; one clock with the band's mark.
 *
 *     node tests/opening.mjs
 *
 * Node only, no window (headless): measures what the eye sees across the opening timeline, the DOM and the sheet.
 * Claims, one section each:
 *   1  the work hidden until the opening lands (the header, panes and Projects screen not visible before, visible after)
 *   2  the landing on the corner mark (centre within 1 px, size within 2 per cent, no jump in the corner mark's phase at the hand-over)
 *   3  a key, a click and the wheel each end it at once
 *   4  reduced motion plays no opening: nothing drawn, the window shown once the page is ready
 *   5  the Projects screen afterwards byte for byte as before
 *   9  the band's mark is one canvas, painted by logo.js, which the page loads before the opening; the opening's mark ends as it stands
 */
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { loadPage } from "./page-stand-in.mjs";
import { uiCode } from "./ui-code.mjs";

const require = createRequire(import.meta.url);

const HERE = path.dirname(fileURLToPath(import.meta.url));
/* The drawing records what is asked of it, and the flight's own canvases are stand-ins: no page here has pixels. */
const drawn = [];
require.cache[require.resolve("../ui/turning.js")] = { id: "turning", loaded: true, exports: { LINES_FROM: 80, paintMark: (g, o) => drawn.push(o) } };
const blankCtx = (canvas) => new Proxy({ canvas }, { get: (t, k) => (k in t ? t[k] : () => {}), set: (t, k, v) => { t[k] = v; return true; } });
globalThis.document = { documentElement: { getAttribute: () => "light" }, createElement: () => { const c = { width: 0, height: 0 }; const g = blankCtx(c); c.getContext = () => g; return c; } };
const ROOT = path.resolve(HERE, "..");
const EXPECTED = 34;

let asserted = 0, failed = 0;
function check(cond, line) {
  asserted++;
  if (cond) process.stdout.write("  ok   " + line + "\n");
  else { failed++; process.stderr.write("  FAIL " + line + "\n"); }
}

const settle = (ms) => new Promise((r) => setTimeout(r, ms || 10));
const thrown = [];
process.on("unhandledRejection", (e) => { thrown.push(String(e && e.stack || e).slice(0, 300)); });

/* ---- 2: the landing on the corner mark ---- */
{
  let openingMod = null;
  try {
    openingMod = require("../ui/opening.js");
  } catch (e) {
    /* opening.js not created yet on 56eb648 */
  }

  const W = 1280, H = 880;
  const cornerTarget = { cx: 26.5, cy: 19, w: 25 };
  const getAt = openingMod && openingMod.figureAt ? openingMod.figureAt : () => ({ cx: 0, cy: 0, w: 0, phi: 0 });

  // At landing t = 2.90s: centre within 1 px of corner mark, size within 2%
  const atLand = getAt(2.90, W, H);
  const dCenter = Math.hypot(atLand.cx - cornerTarget.cx, atLand.cy - cornerTarget.cy);
  check(dCenter <= 1.0,
    "2c landing on the corner mark has centre within 1 px: " + dCenter.toFixed(3) + " px (cx=" + atLand.cx + ", cy=" + atLand.cy + ", target=" + cornerTarget.cx.toFixed(3) + "," + cornerTarget.cy.toFixed(3) + ")");

  const sizeCorner = cornerTarget.w;
  const sizeLand = atLand.w;
  const sizeDiff = Math.abs(sizeLand - sizeCorner) / sizeCorner;
  check(sizeDiff <= 0.02,
    "2d landing on the corner mark has size within 2 per cent: " + (sizeDiff * 100).toFixed(2) + "% (land=" + sizeLand.toFixed(2) + " px, corner=" + sizeCorner.toFixed(2) + " px)");

  // Phase at hand-over t = 3.25s: no jump in phase between opening mark and corner mark
  const atArrive = getAt(3.25, W, H);
  const cornerPhase = (openingMod && openingMod.cornerPhase ? openingMod.cornerPhase(3.25) : -999);
  const phaseDiff = Math.abs(atArrive.phi - cornerPhase);
  check(phaseDiff < 1e-4,
    "2f corner mark carries on at the clock's turn from 2.35 s with no jump at hand-over: diff=" + phaseDiff.toFixed(6));
}

/* ---- 3: a key, a click and the wheel each end it at once ---- */
{
  let openingMod = null;
  try { openingMod = require("../ui/opening.js"); } catch (e) {}

  let keyEnded = false, clickEnded = false, wheelEnded = false;
  if (openingMod && openingMod.openingMark) {
    const fakeDoc = () => {
      const listeners = {};
      return {
        addEventListener: (k, fn) => { (listeners[k] = listeners[k] || []).push(fn); },
        removeEventListener: () => {},
        dispatch: (k, ev) => (listeners[k] || []).forEach((fn) => fn(ev)),
        body: { classList: { add() {}, remove() {}, toggle() {}, contains: () => true } },
        documentElement: { dataset: {} }
      };
    };

    // key ends it
    const d1 = fakeDoc();
    const inst1 = openingMod.openingMark({ doc: d1, window: d1, still: () => false });
    d1.dispatch("keydown", { key: "a" });
    keyEnded = inst1.reason === "key" || inst1.ended;

    // click ends it
    const d2 = fakeDoc();
    const inst2 = openingMod.openingMark({ doc: d2, window: d2, still: () => false });
    d2.dispatch("pointerdown", { target: {} });
    clickEnded = inst2.reason === "click" || inst2.ended;

    // wheel ends it
    const d3 = fakeDoc();
    const inst3 = openingMod.openingMark({ doc: d3, window: d3, still: () => false });
    d3.dispatch("wheel", {});
    wheelEnded = inst3.reason === "wheel" || inst3.ended;
  }

  check(keyEnded, "3a a key ends the opening at once: " + keyEnded);
  check(clickEnded, "3b a click ends the opening at once: " + clickEnded);
  check(wheelEnded, "3c the wheel ends the opening at once: " + wheelEnded);
}

/* ---- 4: reduced motion plays no opening ---- */
{
  let openingMod = null;
  try { openingMod = require("../ui/opening.js"); } catch (e) {}

  let motionStill = false, holdDuration = -1, drawn = 0, gaveWay = null;
  if (openingMod && openingMod.openingMark) {
    const d = {
      addEventListener: () => {}, removeEventListener: () => {},
      body: { classList: { add() {}, remove() {}, toggle() {}, contains: () => true } },
      documentElement: { dataset: {} }
    };
    const t0 = performance.now();
    const inst = openingMod.openingMark({ doc: d, window: d, still: () => true });
    motionStill = inst.isStill === true;
    holdDuration = inst.holdMs;
    await new Promise((r) => setTimeout(r, 0));
    gaveWay = inst.ended === true ? inst.reason : null;
  }

  check(motionStill, "4a reduced motion is read as still");
  check(holdDuration === 0 && gaveWay === "still",
    "4b reduced motion plays no opening: no hold, and the window is given way at once once ready: hold " + holdDuration + " ms, gave way " + gaveWay);
}

/* ---- 5: the Projects screen afterwards byte for byte as before ---- */
/* The screen is Overview since board 982's finding 14 (the copywriter's words), its heading and lede with it. */
/* Its unconnected map draws each place as wide as its words since board 994 (min-width, not width, and the stages laid out from them). */
{
  const P = loadPage();
  const S = P.page.S;
  S.screen = "projects"; S.projects = []; S.root = "C:\\Projects"; S.rootMissing = false; S.q = "";
  P.page.paintProjects();
  const emptyHtml = P.node("#main").innerHTML;

  /* The screen is the question a Studio with no catalog asks: its four answers and the catalogs folder, no heading above. */
  const icon = (name) => P.page.__get('I("' + name + '")');
  const way = (act, glyph, said, line) => '<button type="button" class="fh-way" data-act="' + act + '">' + icon(glyph)
    + "<span><b>" + said + "</b><small>" + line + "</small></span>" + icon("chevron-right") + "</button>";
  const EXPECTED_EMPTY = '<div class="pad projects ov"><div class="none fh-none"><div class="fd-mark fh-mk" aria-hidden="true"><canvas is="etiuda-mark" aria-hidden="true"></canvas></div>'
    + '<div class="fh-ask"><h1>Where are your team&#39;s replies now?</h1><div class="fh-ways">'
    + way("bring", "import", "In a document, a spreadsheet or another program", "Choose the file, or copy the replies and paste them here.")
    + way("open-catalog", "open-project", "In an Etiuda catalog file", "It opens as it is, ready to edit and publish.")
    + way("new", "new-project", "Not written down yet", "Start an empty catalog and write the first one.")
    + way("practice-add", "cards", "I want to look round first", "A practice catalog opens, with a tour.")
    + '</div><p class="fh-dir">Catalogs are kept in C:\\Projects.</p></div></div></div>';

  if (emptyHtml !== EXPECTED_EMPTY) {
    let k = 0; while (k < emptyHtml.length && emptyHtml[k] === EXPECTED_EMPTY[k]) k++;
    process.stderr.write("5a differs at " + k + ": " + JSON.stringify(emptyHtml.slice(Math.max(0, k - 40), k + 80)) + " against " + JSON.stringify(EXPECTED_EMPTY.slice(Math.max(0, k - 40), k + 80)) + "\n");
  }
  check(emptyHtml === EXPECTED_EMPTY, "5a the empty Projects screen is afterwards byte for byte as before");

  S.projects = [{ dir: "C:\\Projects\\a", name: "a", counts: { cards: 3 }, rev: 0 }];
  P.page.paintProjects();
  const listHtml = P.node("#main").innerHTML;
  /* the canvas's head opens the page since 2026-11-29 (was: the heading straight after the pad, '<div class="pad projects"><h1>Overview</h1>') */
  check(listHtml.startsWith('<div class="pad projects ov"><div class="ov-head"><div class="ov-title"><h1>Overview</h1>') && !listHtml.includes('data-act="sample-open"') && !/<table/.test(listHtml),
    "5b the Projects list screen is afterwards the Overview, with no table and no sample door");
}

/* ---- 6: the page is never left hidden ---- */
{
  let openingMod = null;
  try { openingMod = require("../ui/opening.js"); } catch (e) {}
  const page = (extra) => Object.assign({
    addEventListener: () => {}, removeEventListener: () => {},
    body: { classList: { add() {}, remove() {}, toggle() {}, contains: () => true } },
    documentElement: { dataset: {} }
  }, extra || {});
  let thrown = null, noFrames = null, stillNever = null;
  if (openingMod && openingMod.openingMark) {
    /* 6a a frame that throws: the window is given way, not left veiled. The first read of the window's width throws. */
    try {
      let reads = 0;
      const w = page({ requestAnimationFrame: (cb) => { cb(16); return 1; }, cancelAnimationFrame: () => {} });
      Object.defineProperty(w, "innerWidth", { get() { reads++; if (reads === 1) throw new Error("planted frame fault"); return 1280; } });
      const inst = openingMod.openingMark({ doc: w, window: w, still: () => false, ready: Promise.resolve() });
      thrown = { ended: inst.ended, reason: inst.reason };
    } catch (e) { thrown = { threw: String(e && e.message || e) }; }
    /* 6b no frames at all and a ready that never comes; 6c the same on the reduced-motion path. */
    const never = new Promise(() => {});
    let i6b = null, i6c = null;
    try { const w = page(); i6b = openingMod.openingMark({ doc: w, window: w, still: () => false, ready: never }); } catch (e) { noFrames = { threw: String(e) }; }
    try { const w = page(); i6c = openingMod.openingMark({ doc: w, window: w, still: () => true, ready: never }); } catch (e) { stillNever = { threw: String(e) }; }
    await new Promise((r) => setTimeout(r, 3250 + 1500 + 400));
    if (i6b) noFrames = { ended: i6b.ended, reason: i6b.reason };
    if (i6c) stillNever = { ended: i6c.ended, reason: i6c.reason };
  }
  check(!!thrown && thrown.ended === true && (thrown.reason === "error" || thrown.reason === "failsafe"),
    "6a a frame that throws still gives the window way: " + JSON.stringify(thrown));
  check(!!noFrames && noFrames.ended === true && noFrames.reason === "failsafe",
    "6b with no frames and a ready that never comes, the failsafe gives the window way 1.5 s after the arrival: " + JSON.stringify(noFrames));
  check(!!stillNever && stillNever.ended === true && stillNever.reason === "failsafe",
    "6c under reduced motion, a ready that never comes still gives the window way by the failsafe: " + JSON.stringify(stillNever));
}

/* ---- 7: the opening clock and hand-over (board 957) ---- */
let openingMod = null;
try { openingMod = require("../ui/opening.js"); } catch (e) {}

class LaunchSyncPromise {
  constructor(fn) {
    this.s = 0; this.v = undefined; this.cb = [];
    if (fn) {
      try { fn(v => this.settle(1, v), e => this.settle(2, e)); }
      catch (e) { this.settle(2, e); }
    }
  }
  settle(s, v) {
    if (this.s) return;
    if (s === 1 && v && typeof v.then === "function") { v.then(x => this.settle(1, x), x => this.settle(2, x)); return; }
    this.s = s; this.v = v;
    const cb = this.cb; this.cb = []; cb.forEach(f => f());
  }
  then(ok, no) {
    return new LaunchSyncPromise((res, rej) => {
      const run = () => {
        const f = this.s === 1 ? ok : no;
        if (typeof f !== "function") { (this.s === 1 ? res : rej)(this.v); return; }
        try { res(f(this.v)); } catch (e) { rej(e); }
      };
      if (this.s) run(); else this.cb.push(run);
    });
  }
  static resolve(v) { return v instanceof LaunchSyncPromise ? v : new LaunchSyncPromise(r => r(v)); }
}

function launchLab(o) {
  o = o || {};
  let clock = 0, seq = 0, frames = [], timers = [];
  const heard = [];
  const doc = { activeElement: null };
  function el(tag, rect) {
    const e = {
      tagName: tag, className: "", children: [], parentNode: null, attrs: {},
      rect: rect || { left: 0, top: 0, width: 0, height: 0 },
      style: { setProperty(k, v) { this[k] = v; }, removeProperty(k) { delete this[k]; } },
      setAttribute(k, v) { this.attrs[k] = v; },
      getAttribute(k) { return this.attrs[k] || null; },
      get offsetWidth() { return this.rect.width; },
      get offsetHeight() { return this.rect.height; },
      getBoundingClientRect() { return this.rect; },
      appendChild(c) { c.parentNode = this; this.children.push(c); return c; },
      remove() { if (this.parentNode) this.parentNode.children = this.parentNode.children.filter(x => x !== this); this.parentNode = null; },
      contains(x) { for (; x; x = x.parentNode) if (x === this) return true; return false; },
      querySelector(s) {
        const want = s.replace(/^\./, "");
        for (const c of this.children) {
          if ((" " + c.className + " ").includes(" " + want + " ")) return c;
          const d = c.querySelector(s); if (d) return d;
        }
        return null;
      },
      focus() { doc.activeElement = this; },
      getContext() { return this.ctx || (this.ctx = blankCtx(this)); }
    };
    const set = new Set();
    e.classList = {
      add: c => set.add(c),
      remove: c => set.delete(c),
      contains: c => set.has(c) || (" " + e.className + " ").includes(" " + c + " ")
    };
    return e;
  }
  doc.body = el("body");
  doc.documentElement = el("html");
  doc.createElement = t => el(t);

  const win = {
    document: doc,
    Promise: LaunchSyncPromise,
    devicePixelRatio: 1,
    innerWidth: 1280,
    innerHeight: 880,
    performance: { now: () => clock },
    requestAnimationFrame: fn => { frames.push({ id: ++seq, fn }); return seq; },
    cancelAnimationFrame: id => { frames = frames.filter(f => f.id !== id); },
    setTimeout: (fn, ms) => { timers.push({ id: ++seq, at: clock + (ms || 0), fn }); return seq; },
    clearTimeout: id => { timers = timers.filter(x => x.id !== id); },
    addEventListener: (ev, fn) => heard.push({ ev, fn }),
    removeEventListener: (ev, fn) => { const i = heard.findIndex(h => h.ev === ev && h.fn === fn); if (i >= 0) heard.splice(i, 1); },
    dispatch: (ev, e) => heard.filter(h => h.ev === ev).forEach(h => h.fn(e)),
    Event: class { constructor(type, o) { this.type = type; Object.assign(this, o || {}); } }
  };
  win.window = win;

  const timersTo = t => {
    for (;;) {
      const due = timers.filter(x => x.at <= t).sort((a, b) => a.at - b.at || a.id - b.id)[0];
      if (!due) break;
      timers = timers.filter(x => x !== due);
      clock = Math.max(clock, due.at);
      due.fn();
    }
    clock = t;
  };

  let open = null;
  const ready = new LaunchSyncPromise(r => { open = r; });
  let inst = null;
  let t0 = 0;
  let lastDrawnWallMs = 0;
  let lastHandover = null;

  const launch = extra => {
    t0 = clock;
    lastDrawnWallMs = 0;
    inst = openingMod.openingMark(Object.assign({
      doc,
      window: win,
      ready,
      still: () => !!o.still,
      onHandover: phi => { lastHandover = phi; win.__lastSetCornerPhase = phi; }
    }, extra || {}));
    return inst;
  };

  const frame = (t, stamp) => {
    timersTo(t);
    const run = frames;
    frames = [];
    const st = stamp == null ? t : stamp;
    lastDrawnWallMs = Math.max(0, st - t0);
    run.forEach(x => x.fn(st));
  };

  const play = (until, every) => {
    const d = every || 1000 / 60;
    for (let t = clock + d; t <= until; t += d) frame(t);
    timersTo(until);
  };

  return {
    sb: win,
    doc,
    el,
    timersTo,
    launch,
    ready: () => { if (open) open(); },
    frames: () => frames.length,
    frame,
    play,
    dispatch: (ev, e) => win.dispatch(ev, e),
    k: () => ({ get ms() { return inst && inst.clockMs != null ? inst.clockMs : (inst && inst.k ? inst.k.ms : lastDrawnWallMs); } }),
    now: () => clock,
    get lastHandover() { return lastHandover != null ? lastHandover : win.__lastSetCornerPhase; }
  };
}

{

  // Leg 7a
  let got7a = null;
  try {
    /* TIME DECIDES THE FRAME: a slow computer leaves frames out and never plays the flight slower. Only the first four frames, where
       each comes over 100 ms late, are the first drawing's wait, and each counts for one: 283 ms are left out of a gap of 300. */
    const runs = (every, wait) => {
      const L = launchLab(), h = L.launch(); L.ready();
      let off = 0;
      for (let t = 0; t <= 6000 && !h.ended; t += every) { L.frame(t); if (L.k() && t > 4 * every && L.k().ms < 2900) off = Math.max(off, Math.abs(L.k().ms + wait - t)); }
      return [h.reason, off < 1e-6, L.now() <= 3250 + wait + every];
    };
    got7a = [runs(1000 / 60, 0), runs(64, 0), runs(300, 3400 / 3)];
  } catch (e) { got7a = "threw: " + (e && e.message || e); }
  check(Array.isArray(got7a) && got7a.every(r => r.join() === "time,true,true"), "7a the opening takes its real time at 60 frames a second, at a frame every 64 ms and at one every 300 ms once its first drawing is there, and ends by its clock, never by the failsafe: " + JSON.stringify(got7a));

  // Leg 7h
  let got7h = null;
  try {
    /* THE FIRST DRAWING CAN HOLD THE SCREEN for most of a second, a few frames in: the clock waits for it, so the fade is seen from its start. */
    const start = stamps => { const L = launchLab(), h = L.launch(); L.ready(); stamps.forEach(t => L.frame(t)); return Math.round(L.k().ms); };
    got7h = [start([0, 4, 804, 808, 988, 1138]), start([0, 8, 16, 24, 32]), start([0, 60, 120, 180]), start([0, 50, 100, 150, 550])];
  } catch (e) { got7h = "threw: " + (e && e.message || e); }
  check(JSON.stringify(got7h) === "[58,32,180,550]", "7h the opening's clock waits for the first drawing: gaps of 800, 180 and 150 ms among the first frames count for a frame each, while a frame every 8 or 60 ms counts whole, and so does a stall once the mark is coming up: " + JSON.stringify(got7h));

  // Leg 7i
  let got7i = null;
  try {
    /* THE FAILSAFE COUNTS ON THE OPENING'S CLOCK; a first frame that never comes is given up on 4.75 s from the launch. */
    const from = (first, ready) => { const L = launchLab(), h = L.launch(); if (ready) L.ready(); if (first == null) { L.timersTo(9900); return [h.reason, h.ms]; }
      for (let t = first; t <= 9900 && !h.ended; t += 1000 / 60) L.frame(t); L.timersTo(9900); return [h.reason, h.ms > first + 3200 && h.ms < first + (ready ? 3300 : 4760)]; };
    got7i = [from(2500, true), from(4000, true), from(2500, false), from(null, true)];
  } catch (e) { got7i = "threw: " + (e && e.message || e); }
  check(JSON.stringify(got7i) === '[["time",true],["time",true],["failsafe",true],["failsafe",4750]]', "7i a first frame 2.5 or 4 s late still plays the whole opening, a page never ready is shown 1.5 s after the arrival by the same clock, and with no frame at all the window comes 4.75 s from the launch: " + JSON.stringify(got7i));

  // Leg 7b
  let got7b = null;
  try {
    const L = launchLab(); L.timersTo(300);
    const h = L.launch(), k = L.k();
    L.frame(400, 30); L.ready();
    const first = k.ms;
    L.frame(800);
    const drawn = Math.round(k.ms);
    [880, 960, 1460].forEach(t => L.frame(t));
    const after = Math.round(k.ms);
    got7b = [first, drawn, after];
  } catch (e) { got7b = "threw: " + (e && e.message || e); }
  const ok7b = JSON.stringify(got7b) === "[0,17,677]";
  check(ok7b, "7b the clock starts with the first frame, one stamped before the launch at the launch, waits for its drawing, and the frame after a later stall stands where the time does: " + JSON.stringify(got7b));

  // Leg 7c
  let got7c = null;
  try {
    const L = launchLab();
    const target = openingMod.cornerTarget ? openingMod.cornerTarget() : { cx: 26.5, cy: 19.0 };
    const h = L.launch(); L.ready();
    L.play(1000);
    L.frame(1400);
    L.play(2000);
    L.frame(2400);
    L.play(2900);
    const at = () => { const s = L.sb.window.__launchOpeningState(); return Math.hypot(s.cx - target.cx, s.cy - target.cy); };
    const before = at();
    L.frame(2901);
    got7c = [Math.abs(L.k().ms - 2901) < 1e-6, before > 0, at() <= 1];
  } catch (e) { got7c = "threw: " + (e && e.message || e); }
  const ok7c = Array.isArray(got7c) && got7c[0] === true && got7c[1] === true && got7c[2] === true;
  check(ok7c, "7c after two stalls the landing keeps its time and stands where the corner mark is: " + JSON.stringify(got7c));

  // Leg 7d
  let got7d = null;
  try {
    const L = launchLab(); const h = L.launch(); L.ready();
    L.play(2000);
    L.frame(2600); // 600 ms stall
    while (!h.ended && L.now() < 10000) {
      L.frame(L.now() + 1000 / 60);
    }
    const phi = L.lastHandover != null ? L.lastHandover : (L.sb.window.__lastSetCornerPhase != null ? L.sb.window.__lastSetCornerPhase : -999);
    const flightPhase = L.sb.window.__launchOpeningState ? L.sb.window.__launchOpeningState().phase : 0;
    got7d = [h.reason === "time", Math.abs(phi - flightPhase) < 1e-4];
  } catch (e) { got7d = "threw: " + (e && e.message || e); }
  const ok7d = Array.isArray(got7d) && got7d[0] === true && got7d[1] === true;
  check(ok7d, "7d the hand-over after a stall has no phase jump: " + JSON.stringify(got7d));

  // Leg 7e
  let got7e = null;
  try {
    const L = launchLab();
    const h = L.launch();
    for (let t = 0; t <= 4700; t += 90) L.frame(t);
    const flightPhaseBefore = L.sb.window.__launchOpeningState ? L.sb.window.__launchOpeningState().phase : -999;
    L.timersTo(4750);
    const phi = L.lastHandover != null ? L.lastHandover : (L.sb.window.__lastSetCornerPhase != null ? L.sb.window.__lastSetCornerPhase : -999);
    got7e = [h.reason === "failsafe", Math.abs(phi - flightPhaseBefore) < 1e-4, L.frames() === 0];
  } catch (e) { got7e = "threw: " + (e && e.message || e); }
  const ok7e = Array.isArray(got7e) && got7e[0] === true && got7e[1] === true && got7e[2] === true;
  check(ok7e, "7e the failsafe firing mid-flight cuts to the end state with the corner mark at the flight's phase and no fast-forward frame: " + JSON.stringify(got7e));

  // Leg 7f
  let got7f = null;
  try {
    const landsAt = (every, early) => {
      const L = launchLab(), h = L.launch(); L.ready();
      L.frame(0);
      if (early) L.frame(0.5);
      for (let t = (early ? 0.5 : 0) + every; t < 6000 && !h.ended; t += every) L.frame(t);
      return [h.reason, L.now()];
    };
    const d60 = landsAt(1000 / 60, true), d144 = landsAt(1000 / 144, false), d144e = landsAt(1000 / 144, true);
    const onTime = (r, every) => r[0] === "time" && r[1] <= 3250 + 3 * every;
    const L = launchLab(), h = L.launch(); L.ready(); L.frame(0);
    let fast = true, was = 0;
    for (let t = 1000 / 360; t < 6000 && !h.ended; t += 1000 / 360) {
      L.frame(t);
      const ms = L.k() ? L.k().ms : was, step = ms - was;
      if (!h.ended && ms < 2900 && !(Number.isFinite(step) && Math.abs(step - 1000 / 360) < 1e-6)) fast = false;
      was = ms;
    }
    const d360 = [h.reason, L.now()];
    got7f = [onTime(d60, 1000 / 60), onTime(d144, 1000 / 144), onTime(d144e, 1000 / 144), fast && onTime(d360, 1000 / 360)];
  } catch (e) { got7f = "threw: " + (e && e.message || e); }
  const ok7f = Array.isArray(got7f) && got7f[0] === true && got7f[1] === true && got7f[2] === true && got7f[3] === true;
  check(ok7f, "7f 60 Hz after a duplicate stamp, 144 Hz, 144 Hz after one, and 360 Hz all land on time by the clock, not by the failsafe, and at 360 Hz every step equals the frame's own dt: " + JSON.stringify(got7f));

  // Leg 7g
  let got7g = null;
  try {
    const L = launchLab();
    const h = L.launch(); L.ready();
    L.play(2950);
    const veil = L.doc.body.children.filter(c => String(c.className || "").indexOf("e-launch-veil") >= 0)[0];
    L.dispatch("pointerdown", { target: veil, clientX: 1240, clientY: 760, button: 0, stopPropagation() {}, preventDefault() {} });
    const finishing = h.ended && !!veil && !veil.classList.contains("e-going");
    L.timersTo(L.now() + 650); // no frame comes: a window minimised in the finish
    got7g = [!!veil, finishing, !!(veil && veil.classList.contains("e-going"))];
  } catch (e) { got7g = "threw: " + (e && e.message || e); }
  const ok7g = Array.isArray(got7g) && got7g.every(v => v === true);
  check(ok7g, "7g a press in the corner's finish with no frame after it still shows the window within 650 ms: " + JSON.stringify(got7g));
}

/* ---- 8: launch review triage legs (board 957, items 1, 2, 4, 7, 8) ---- */
{
  let openingMod = null;
  try { openingMod = require("../ui/opening.js"); } catch (e) {}

  // 1: during the flight a click on a control presses it, the opening is over, and focus is not moved to #q
  let got8a = null;
  try {
    const L = launchLab();
    const btn = L.el("button");
    let clicked = 0;
    btn.click = () => { clicked += 1; };
    btn.focus = () => { L.doc.activeElement = btn; };
    btn.rect = { left: 10, top: 10, width: 100, height: 30 };
    L.doc.body.appendChild(btn);

    const qInput = L.el("input");
    qInput.id = "q";
    qInput.focus = () => { L.doc.activeElement = qInput; };
    L.doc.body.appendChild(qInput);

    let hitVeilGone = false;
    L.doc.elementFromPoint = (x, y) => {
      const veilNow = L.doc.body.children.filter(c => String(c.className || "").indexOf("e-launch-veil") >= 0)[0];
      hitVeilGone = !!(veilNow && veilNow.style && veilNow.style.pointerEvents === "none");
      return (x >= 10 && x <= 110 && y >= 10 && y <= 40) ? btn : L.doc.body;
    };

    const h = L.launch({
      focus: () => {
        qInput.focus();
        return qInput;
      }
    });
    L.frame(500);
    const veil = L.doc.body.children.filter(c => String(c.className || "").indexOf("e-launch-veil") >= 0)[0];
    let stopped = false, prevented = false;
    L.dispatch("pointerdown", {
      target: veil,
      clientX: 50,
      clientY: 20,
      button: 0,
      stopPropagation() { stopped = true; },
      preventDefault() { prevented = true; }
    });
    const atDown = clicked;
    L.dispatch("pointerup", { target: btn, clientX: 52, clientY: 22, button: 0 });
    L.ready();
    got8a = [atDown === 0, clicked === 1, h.ended === true, L.doc.activeElement !== qInput, stopped === false, prevented === false, hitVeilGone === true];
  } catch (e) { got8a = "threw: " + (e && e.message || e); }
  const ok8a = Array.isArray(got8a) && got8a.every(v => v === true);
  check(ok8a, "during the flight a down and an up on one control press it at the release, the opening is over, and focus is not moved to #q: " + JSON.stringify(got8a));

  /* A down on the control and an up off it, or a down then a drag across text, press nothing: a drag or a
     selection begun in the flight stays one, and the opening is over in each case. */
  let got8a2 = null;
  try {
    const offUp = (upX, upY) => {
      const L = launchLab();
      const btn = L.el("button");
      let clicked = 0;
      btn.click = () => { clicked += 1; };
      btn.focus = () => { L.doc.activeElement = btn; };
      L.doc.body.appendChild(btn);
      const text = L.el("p");
      L.doc.body.appendChild(text);
      L.doc.elementFromPoint = (x, y) => ((x >= 10 && x <= 110 && y >= 10 && y <= 40) ? btn : y > 100 ? text : L.doc.body);
      const h = L.launch();
      L.frame(500);
      const veil = L.doc.body.children.filter(c => String(c.className || "").indexOf("e-launch-veil") >= 0)[0];
      L.dispatch("pointerdown", { target: veil, clientX: 50, clientY: 20, button: 0, stopPropagation() {}, preventDefault() {} });
      L.dispatch("pointerup", { target: L.doc.elementFromPoint(upX, upY), clientX: upX, clientY: upY, button: 0 });
      return [clicked === 0, h.ended === true];
    };
    got8a2 = offUp(300, 20).concat(offUp(60, 200));
  } catch (e) { got8a2 = "threw: " + (e && e.message || e); }
  const ok8a2 = Array.isArray(got8a2) && got8a2.every(v => v === true);
  check(ok8a2, "a down on a control and an up off it, and a down then a drag across text, press nothing, and the opening is over in each: " + JSON.stringify(got8a2));

  /* A Shift+release in the flight presses with Shift, so a range tick stays a range. */
  let got8a3 = null;
  try {
    const L = launchLab();
    const btn = L.el("button");
    let heard = null;
    btn.dispatchEvent = (ev) => { heard = ev; return true; };
    btn.focus = () => { L.doc.activeElement = btn; };
    L.doc.body.appendChild(btn);
    L.doc.elementFromPoint = (x, y) => ((x >= 10 && x <= 110 && y >= 10 && y <= 40) ? btn : L.doc.body);
    L.sb.window.MouseEvent = function (type, init) { this.type = type; Object.assign(this, init); };
    const h = L.launch();
    L.frame(500);
    const veil = L.doc.body.children.filter(c => String(c.className || "").indexOf("e-launch-veil") >= 0)[0];
    L.dispatch("pointerdown", { target: veil, clientX: 50, clientY: 20, button: 0, shiftKey: true, stopPropagation() {}, preventDefault() {} });
    L.dispatch("pointerup", { target: btn, clientX: 50, clientY: 20, button: 0, shiftKey: true });
    got8a3 = [!!heard && heard.type === "click", !!heard && heard.shiftKey === true, !!heard && heard.bubbles === true, h.ended === true];
  } catch (e) { got8a3 = "threw: " + (e && e.message || e); }
  const ok8a3 = Array.isArray(got8a3) && got8a3.every(v => v === true);
  check(ok8a3, "a Shift+release in the flight presses with Shift, the click bubbling as a real one: " + JSON.stringify(got8a3));

  // 2: at 60 Hz with one 6 ms gap early, and with a 120 Hz to 60 Hz switch mid-flight, the landing comes within three frames of 3.25 s, not by the failsafe.
  // 3.25 s is TIMING.ARRIVE, when the opening gives way. TIMING.LAND 2.90 s is the mark reaching the corner on that same clock.
  let got8b = null;
  try {
    const near = (reason, now) => reason === "time" && Math.abs(now - 3250) <= 3 * (1000 / 60);
    const earlyRun = () => {
      const L = launchLab();
      const h = L.launch();
      L.ready();
      L.frame(0);
      L.frame(6);
      for (let t = 6 + 1000 / 60; t <= 6000 && !h.ended; t += 1000 / 60) L.frame(t);
      return [h.reason, L.now(), near(h.reason, L.now())];
    };
    const switchRun = () => {
      const L = launchLab();
      const h = L.launch();
      L.ready();
      L.frame(0);
      for (let t = 1000 / 120; t <= 1600 && !h.ended; t += 1000 / 120) L.frame(t);
      for (let t = L.now() + 1000 / 60; t <= 6000 && !h.ended; t += 1000 / 60) L.frame(t);
      return [h.reason, L.now(), near(h.reason, L.now())];
    };
    const early = earlyRun();
    const switched = switchRun();
    got8b = [early[2] === true, switched[2] === true, early[0], early[1], switched[0], switched[1]];
  } catch (e) { got8b = "threw: " + (e && e.message || e); }
  const ok8b = Array.isArray(got8b) && got8b[0] === true && got8b[1] === true;
  check(ok8b, "at 60 Hz with one 6 ms gap early, and with a 120 Hz to 60 Hz switch mid-flight, the landing comes within three frames of 3.25 s, not by the failsafe: " + JSON.stringify(got8b));

  // 4: a key pressed before paint lands in #q
  let got8c = null;
  try {
    const L = launchLab();
    let qInput = null;
    const h = L.launch({
      focus: () => qInput
    });
    L.doc.activeElement = L.doc.body;
    L.dispatch("keydown", { key: "x" });
    const endedEarly = h.ended;

    qInput = L.el("input");
    qInput.id = "q";
    qInput.value = "";
    qInput.focus = () => { L.doc.activeElement = qInput; };
    L.doc.body.appendChild(qInput);
    L.ready();

    got8c = [endedEarly === true, qInput.value === "x", L.doc.activeElement === qInput];
  } catch (e) { got8c = "threw: " + (e && e.message || e); }
  const ok8c = Array.isArray(got8c) && got8c[0] === true && got8c[1] === true && got8c[2] === true;
  check(ok8c, "a key pressed before paint lands in #q: " + JSON.stringify(got8c));

  // 7: the band's mark has one painter: the page wires it once, at the start, and the opening only hands it a turn
  const appSrc = uiCode(ROOT);
  check((appSrc.match(/\.wireHeaderMark\(/g) || []).length === 1 && (appSrc.match(/^    markStart\(\);$/gm) || []).length === 1
    && !/wireHeaderMark|querySelector\("path"\)/.test(fs.readFileSync(path.join(ROOT, "ui", "opening.js"), "utf8")),
    "8d the band's mark is wired in one place, once at the start, and the opening paints it nowhere");

  // 8: at dpr 1.25 and 1.5 the canvas is sized once across the opening
  let got8e = null;
  try {
    const runDpr = (dpr) => {
      let sizeCount = 0;
      const L = launchLab();
      L.sb.devicePixelRatio = dpr;
      L.sb.innerWidth = 1281;
      L.sb.innerHeight = 881;
      const origCreate = L.doc.createElement;
      L.doc.createElement = (tag) => {
        const e = origCreate(tag);
        if (tag === "canvas") {
          let w = 0, h = 0;
          Object.defineProperty(e, "width", {
            get() { return w; },
            set(v) { w = Math.trunc(Number(v)); sizeCount += 1; }
          });
          Object.defineProperty(e, "height", {
            get() { return h; },
            set(v) { h = Math.trunc(Number(v)); }
          });
        }
        return e;
      };
      const h = L.launch();
      L.ready();
      for (let t = 0; t <= 300 && !h.ended; t += 1000 / 60) L.frame(t);
      return sizeCount;
    };
    const c125 = runDpr(1.25);
    const c150 = runDpr(1.5);
    got8e = [c125, c150, c125 === 1, c150 === 1];
  } catch (e) { got8e = "threw: " + (e && e.message || e); }
  const ok8e = Array.isArray(got8e) && got8e[2] === true && got8e[3] === true;
  check(ok8e, "at dpr 1.25 and 1.5 the canvas is sized once across the opening: " + JSON.stringify(got8e));
}

/* ---- 9: the band's mark, and the opening's mark ending as it stands ---- */
{
  const pageHtml = fs.readFileSync(path.join(ROOT, "ui", "index.html"), "utf8");
  const markCss = (/\n\.mark\{([^}]*)\}/.exec(pageHtml) || [])[1] || "", at = (f) => pageHtml.indexOf('<script src="' + f + '"></script>');
  check(pageHtml.includes('<span class="brand"><canvas class="mark" aria-hidden="true"></canvas>') && /width:25px;height:25px/.test(markCss)
    && !/id="depth|mark-masks|e-landing-mark/.test(pageHtml),
    "9a the band's mark is one canvas of 25 px, and no mark or mask is drawn in the page's markup");
  check(at("turning.js") > 0 && at("turning.js") < at("logo.js") && at("logo.js") < at("opening.js") && at("opening.js") < at("app.js"),
    "9b the page loads the drawing, then logo.js, then the opening, before the app that wires them");

  let got = null;
  try {
    const L = launchLab(), mark = L.el("canvas", { left: 14, top: 6.5, width: 25, height: 25 });
    L.sb.devicePixelRatio = 1.5;
    L.doc.querySelector = (s) => (s === "#band .brand .mark" ? mark : null);
    L.sb.getComputedStyle = () => ({ color: "rgb(255, 255, 255)" });
    globalThis.getComputedStyle = L.sb.getComputedStyle;
    drawn.length = 0;
    const h = L.launch(); L.ready();
    L.play(1500);
    const big = drawn[drawn.length - 1];
    L.play(2880);
    const cvs = L.doc.body.children[0].children[0], cleared = [];
    cvs.ctx.clearRect = (...r) => cleared.push([h.ended, ...r]);
    L.play(3400);
    const end = drawn[drawn.length - 1];
    delete globalThis.getComputedStyle;
    got = [[big.kind, big.px, big.colours.join()], [end.kind, end.px, end.colours.join()], h.reason, JSON.stringify(cleared[cleared.length - 1])];
  } catch (e) { got = "threw: " + (e && e.stack || e); }
  /* 14 to 39 at 1.5 is 21 to 58.5, painted on 21 to 59 */
  check(JSON.stringify(got) === JSON.stringify([["lines", 450, "#6a2be0,#8148f0,#a56bff"], ["solid", 38, "#ffffff,#ffffff"], "time", "[true,0,0,1920,1320]"]),
    "9c the opening's mark is fine lines in Studio's colours at 300 px, and ends as the solid in the band's ink at the very pixels the band's canvas has, its own drawing gone in the frame the band's shows: " + JSON.stringify(got));

  let asked = [];
  try {
    const P = loadPage();
    P.sandbox.EtiudaLogo = Object.assign({}, P.sandbox.EtiudaLogo, { wireHeaderMark: () => asked.push("band"), wireStillMarks: () => asked.push("still") });
    P.sandbox.StudioOpening = { openingMark: () => { asked.push("opening"); return {}; } };
    P.page.__get("boot")().catch(() => {});
    await settle(50);
  } catch (e) { asked = "threw: " + (e && e.message || e); }
  check(JSON.stringify(asked) === '["still","band","opening"]' || JSON.stringify(asked) === '["still","band"]',
    "9d the start of Studio wires the marks before the opening, with a host or with none: " + JSON.stringify(asked));
}

check(asserted + 1 === EXPECTED, "every leg ran: " + (asserted + 1) + " of " + EXPECTED + " assertion(s)");
process.stdout.write("opening: " + asserted + " assertion(s), " + failed + " failure(s)\n");
process.exit(failed ? 1 : 0);
