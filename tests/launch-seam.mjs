/* THE OPENING'S MARK LANDS IN THE CORNER AND STAYS THERE (the owner's word: the mark should move to the upper left corner
 * and then stay there, without any disappearance and reappearance), AND BECOMES THE CORNER'S MARK BY DEGREES (the owner's
 * word: the transition needs to be smooth like butter).
 *
 * gate-kind: node
 *
 *     node tests/launch-seam.mjs            LAUNCH_SEAM_SHOTS=<folder> also writes the frames there as PNG
 *
 * Headless Chrome on ui/index.html with window.STUDIO stubbed, no Electron window. The page's clock is the test's: from the
 * still before the flight on, each step moves performance.now, the frame callbacks, the timers and every CSS animation by
 * 16 ms, and the corner and the mark wherever it stands are photographed after each step. The mark is read from the pixels: its ground is the median colour of
 * two strips beside its box, its strength the 95th percentile of each pixel's distance (CIE76) from that ground inside the box,
 * its place the centroid and extent of the pixels past half that strength, its shape the pixels past a quarter of it (the far
 * pass of the corner's depth included, so a second mark beside it shows and the depth does not).
 *   ls1 light, played through: from the landing until the veil is gone, every frame shows the mark at a strength a person
 *       sees (at least STRONG), its centroid within 0.75 px (1.5 in the first 60 ms, while its ink whitens) and its extent within 1.5 px of where it stands afterwards, its
 *       shape that of the mark afterwards (no second mark beside it), and its clock turning on without a step back or a leap
 *   ls2 dark, the same
 *   ls3 light, a key pressed once the mark is in the corner, the page not yet ready (keys end the opening only until then):
 *       the same from the corner to the end
 *   ls4 light, a click 256 ms after the landing began: the same
 *   ls5 dark, a click as in ls4: the same (a key comes before the page is ready, which is before it takes its theme)
 *   ls6 light, a key pressed in the flight before the band, the page not yet ready: the opening takes the veil's exit, not
 *       the finish (named if a press tips over), and once the corner's mark has reached its strength it keeps it, in place
 *   ls7 to ls11, the runs of ls1 to ls5 from the still before the flight to the end: no frame moves the mark's colour, the
 *       whole mark, the band under the corner or, once the mark stands there, any of its pixels by more than STEP_DE; its
 *       place and size follow the figure's path and its turn keeps its pace (smooth(), below)
 *   ls12 light, the same runs and ls13 to ls14: the mark stands at least FLOOR from what lies under it in every frame
 *   ls13 to ls15, a key (light) and a click (light, dark) in the flight's last stretch, the mark wholly over the band: as ls1;
 *       ls16 to ls18 as ls7; ls19 to ls21, the window usable within USABLE_MS of the press (usable()). A key reaches this
 *       stretch on a slow start: the flight waits short of the landing until the page is ready, and keys end it until then
 *   ls22 light key, ls23 dark click, earlier in the flight: the window usable within USABLE_MS of the press. A dark key is
 *       not run: keys end the opening only before the page is ready, and the page takes its theme when it is
 *   ls24 to ls28, light, played through at display scales of 100, 125, 150, 110 and 137.5 per cent: from the landing to the
 *       end no row of the band changes and the mark's centre stays within HOLD_PX of the frame before and, once white, of where it stands afterwards, both read
 *       in device pixels, where a length rounded in CSS pixels shows as a step
 *   ls29 light, the same with the window's Size put on in the flight
 * Exit 0 when every check holds, 1 when any fails.
 */
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const URL_ = "file:///" + path.join(ROOT, "ui", "index.html").replace(/\\/g, "/");
const SHOTS = process.env.LAUNCH_SEAM_SHOTS ? path.resolve(process.env.LAUNCH_SEAM_SHOTS) : "";
const executablePath = [process.env.ETIUDA_CHROME, "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe", "/usr/bin/google-chrome", "/usr/bin/chromium",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].filter(Boolean).find((p) => fs.existsSync(p));
if (!executablePath) { process.stderr.write("No Chrome browser found to drive\n"); process.exit(1); }

let DPR = 2;
const STEP = 16, LAND_MS = 2900, FREEZE_MS = 2200, FLIGHT_MS = 2350;
/* The cuts below were set from a clock frozen at 2780 ms; LEAD steps carry them to the same times from FREEZE_MS. */
const LEAD = Math.round((2780 - FREEZE_MS) / STEP);
/* A colour difference of 10 (CIE76) is plainly seen; white on the light page's ground measures about 2. */
const STRONG = 10;
/* Steps after LEAD, from the frame before the landing: 16 is 256 ms on, inside the landing's 350 ms. */
const CUT_STEP = LEAD + 16, FLIGHT_AT = 2780;
const CLIP = { x: 0, y: 0, width: 200, height: 48 }, PANE = { x: 0, y: 40, width: 240, height: 200 };
/* CUTS IN THE FLIGHT. In its last stretch, the mark wholly over the band, the window is usable within USABLE_MS of the press
   while the corner mark finishes its blend on the opening's own clock; earlier, the cut lands at once. */
const LAST_MS = 2840, EARLY_MS = 2550, USABLE_MS = 200;

let checks = 0, fails = 0;
function check(ok, line, detail) {
  checks++;
  if (!ok) fails++;
  process.stdout.write((ok ? "  ok   " : "  FAIL ") + line + (!ok && detail !== undefined ? ": " + JSON.stringify(detail).slice(0, 1500) : "") + "\n");
}

function decodePng(buf) {
  let off = 8, w = 0, h = 0, bpp = 4;
  const idat = [];
  while (off < buf.length) {
    const len = buf.readUInt32BE(off), type = buf.subarray(off + 4, off + 8).toString("ascii"), data = buf.subarray(off + 8, off + 8 + len);
    off += 12 + len;
    if (type === "IHDR") { w = data.readUInt32BE(0); h = data.readUInt32BE(4); bpp = data[9] === 2 ? 3 : 4; }
    else if (type === "IDAT") idat.push(data);
    else if (type === "IEND") break;
  }
  const raw = zlib.inflateSync(Buffer.concat(idat)), stride = w * bpp, px = new Uint8Array(w * h * 3);
  let prev = new Uint8Array(stride);
  const paeth = (a, b, c) => { const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c); return pa <= pb && pa <= pc ? a : pb <= pc ? b : c; };
  for (let y = 0; y < h; y++) {
    const f = raw[y * (stride + 1)], row = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1)), rec = new Uint8Array(stride);
    for (let x = 0; x < stride; x++) {
      const a = x >= bpp ? rec[x - bpp] : 0, b = prev[x], c = x >= bpp ? prev[x - bpp] : 0, v = row[x];
      rec[x] = (f === 0 ? v : f === 1 ? v + a : f === 2 ? v + b : f === 3 ? v + ((a + b) >> 1) : v + paeth(a, b, c)) & 255;
    }
    for (let x = 0; x < w; x++) for (let k = 0; k < 3; k++) px[(y * w + x) * 3 + k] = rec[x * bpp + k];
    prev = rec;
  }
  return { w, h, px };
}

function lab(r, g, b) {
  const lin = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
  const R = lin(r), G = lin(g), B = lin(b);
  const f = (t) => (t > 216 / 24389 ? Math.cbrt(t) : (24389 / 27 * t + 16) / 116);
  const x = f((0.4124 * R + 0.3576 * G + 0.1805 * B) / 0.95047), y = f(0.2126 * R + 0.7152 * G + 0.0722 * B), z = f((0.0193 * R + 0.1192 * G + 0.9505 * B) / 1.08883);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}

/** The mark in one frame: ground, strength, the pixels past half of it, their centroid and extent, in CSS px. */
function readMark(img, box) {
  const at = (x, y) => { const i = (y * img.w + x) * 3; return [img.px[i], img.px[i + 1], img.px[i + 2]]; };
  const S = (v) => Math.round(v * DPR);
  const strip = [];
  for (let y = S(box.y + 4); y < S(box.y + box.h - 4); y++) for (let x = S(box.x - 7); x < S(box.x - 3); x++) strip.push(at(x, y));
  for (let y = S(1); y < S(box.y - 1.5); y++) for (let x = S(box.x + 4); x < S(box.x + box.w - 4); x++) strip.push(at(x, y));
  const med = [0, 1, 2].map((k) => strip.map((c) => c[k]).sort((a, b) => a - b)[strip.length >> 1]);
  const g = lab(...med);
  const x0 = S(box.x - 1), x1 = S(box.x + box.w + 1), y0 = S(box.y - 1), y1 = S(box.y + box.h + 1);
  const de = [];
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const l = lab(...at(x, y)); de.push(Math.hypot(l[0] - g[0], l[1] - g[1], l[2] - g[2])); }
  const sorted = de.slice().sort((a, b) => a - b), strength = sorted[Math.floor(sorted.length * 0.95)];
  const W = x1 - x0, mask = de.map((v) => (v >= strength / 4 ? 1 : 0));
  let n = 0, sx = 0, sy = 0, minx = 1e9, maxx = -1, miny = 1e9, maxy = -1;
  de.forEach((v, i) => {
    if (v < strength / 2) return;
    const x = i % W, y = (i / W) | 0;
    n++; sx += x; sy += y; minx = Math.min(minx, x); maxx = Math.max(maxx, x); miny = Math.min(miny, y); maxy = Math.max(maxy, y);
  });
  return { ground: med, strength, mask, cx: n ? (x0 + sx / n) / DPR : -1, cy: n ? (y0 + sy / n) / DPR : -1,
    ew: n ? (maxx - minx + 1) / DPR : 0, eh: n ? (maxy - miny + 1) / DPR : 0 };
}
/* Lab by colour, cached: a frame repeats few colours. */
const labCache = new Map();
function labOf(r, g, b) {
  const key = (r << 16) | (g << 8) | b;
  let v = labCache.get(key);
  if (!v) { v = lab(r, g, b); labCache.set(key, v); }
  return v;
}
const dE = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
function meanLab(list) {
  if (!list.length) return [0, 0, 0];
  const s = [0, 0, 0];
  for (const l of list) { s[0] += l[0]; s[1] += l[1]; s[2] += l[2]; }
  return s.map((v) => v / list.length);
}

/** The mark wherever the figure stands: its box is the corner's box scaled by the figure's size about the figure's centre, as
    the flight aims it. Ground: the median of a ring 3 to 7 px outside the box, taken apart above and below the band's foot (the
    window's ground of the first frame where a part has too little ring); each pixel is read against the ground of its own
    side. Strength: the 95th percentile distance from it inside the box. Near: the mean colour of the
    tenth of the pixels that stand furthest from it, the mark's strongest parts: a mark of many tones has no one colour of its own. Whole: the
    mean colour of the line, the far pass and the depth included. Place: the centroid of every pixel by how far
    it stands from its ground towards the near colour, so that lines turning solid do not move it, and the extent of those past half
    way, in CSS px of the page. */
async function seeFlying(page, box, s, known) {
  const c0 = box.c0, kr = s.size / c0.w, bx = Math.round(box.x), by = Math.round(box.y);
  const fb = { x: s.cx - (c0.cx - bx) * kr, y: s.cy - (c0.cy - by) * kr, w: box.w * kr, h: box.h * kr };
  const x0 = Math.max(0, Math.floor(fb.x - 9)), y0 = Math.max(0, Math.floor(fb.y - 9));
  const x1 = Math.min(1280, Math.ceil(fb.x + fb.w + 9)), y1 = Math.min(800, Math.ceil(fb.y + fb.h + 9));
  const shot = await page.screenshot({ clip: { x: x0, y: y0, width: x1 - x0, height: y1 - y0 }, type: "png" });
  const img = decodePng(shot);
  const S = (v) => Math.round(v * DPR), L = (x, y) => { const i = (y * img.w + x) * 3; return labOf(img.px[i], img.px[i + 1], img.px[i + 2]); };
  const bx0 = Math.max(0, S(fb.x - x0) - 2), by0 = Math.max(0, S(fb.y - y0) - 2), bx1 = Math.min(img.w, S(fb.x + fb.w - x0) + 2), by1 = Math.min(img.h, S(fb.y + fb.h - y0) + 2);
  const rings = [[], []], r0 = S(3), r1 = S(7), foot = S(box.band - y0);
  for (let y = Math.max(0, by0 - r1); y < Math.min(img.h, by1 + r1); y++) for (let x = Math.max(0, bx0 - r1); x < Math.min(img.w, bx1 + r1); x++) {
    const out = Math.max(bx0 - x, x - bx1 + 1, by0 - y, y - by1 + 1);
    if (out >= r0 - 2 && out < r1 - 2) rings[y < foot ? 0 : 1].push(L(x, y));
  }
  const med = (r) => [0, 1, 2].map((k) => r.map((c) => c[k]).sort((a, b) => a - b)[r.length >> 1]);
  const window0 = known[0] || (rings[1].length >= 16 ? med(rings[1]) : med(rings[0]));
  const above = rings[0].length >= 16 ? med(rings[0]) : window0, below = rings[1].length >= 16 ? med(rings[1]) : window0;
  const ground = rings[0].length >= rings[1].length ? above : below;
  const px = [];
  for (let y = by0; y < by1; y++) for (let x = bx0; x < bx1; x++) { const l = L(x, y), g = y < foot ? above : below; px.push([x, y, l, dE(l, g), g]); }
  const strength = px.map((p) => p[3]).sort((a, b) => a - b)[Math.floor(px.length * 0.95)];
  const near = meanLab(px.slice().sort((a, b) => b[3] - a[3]).slice(0, Math.ceil(px.length / 10)).map((p) => p[2]));
  /* The line: past a quarter of the way from its own ground to the near colour; inside it only, its rim of mixed pixels left
     out, whose share grows as the mark shrinks, which is no change of colour. */
  const W = bx1 - bx0, reach = px.map((p) => p[3] / Math.max(1e-6, dE(near, p[4]))), on = reach.map((r) => r >= 0.25);
  const inner = px.filter((p, i) => on[i] && p[0] > bx0 && p[0] < bx1 - 1 && on[i - 1] && on[i + 1] && on[i - W] && on[i + W]);
  const whole = meanLab(inner.map((p) => p[2]));
  let n = 0, sx = 0, sy = 0, minx = 1e9, maxx = -1, miny = 1e9, maxy = -1;
  /* As far out as the ring, or a mark that jumped would be cut at the box and read as having gone half as far, and no further: the band
     in a row past the ring would be weighed as the mark. Until it stands wholly over the band: from there a press or the arrival can
     bring the name in beside it. */
  const far = s.cy + s.size / 2 > box.band ? r1 - 3 : 0;
  for (let y = Math.max(0, by0 - far); y < Math.min(img.h, by1 + far); y++) for (let x = Math.max(0, bx0 - far); x < Math.min(img.w, bx1 + far); x++) {
    const g = y < foot ? above : below, w = Math.min(1, dE(L(x, y), g) / Math.max(1e-6, dE(near, g)));
    if (w < 0.05) continue;
    n += w; sx += w * x; sy += w * y;
    if (w < 0.5 || x < bx0 || x >= bx1 || y < by0 || y >= by1) continue;
    minx = Math.min(minx, x); maxx = Math.max(maxx, x); miny = Math.min(miny, y); maxy = Math.max(maxy, y);
  }
  const cx = x0 + sx / n / DPR, cy = y0 + sy / n / DPR, ext = Math.sqrt((maxx - minx + 1) * (maxy - miny + 1)) / DPR;
  return { ground, strength, near, whole, cx, cy, ext, shot, at: [x0, y0] };
}

/** The corner's own pixels from one frame to the next: the mean distance (CIE76) over every pixel either frame shows as the
    mark (past a quarter of its strength), so a part dimmed, brightened or recoloured in one step shows, whatever its size. */
function cornerStep(a, b, box) {
  const A = decodePng(a.png), B = decodePng(b.png), S = (v) => Math.round(v * DPR);
  const ga = labOf(...a.mark.ground), gb = labOf(...b.mark.ground);
  let n = 0, sum = 0;
  for (let y = S(box.y - 1); y < S(box.y + box.h + 1); y++) for (let x = S(box.x - 1); x < S(box.x + box.w + 1); x++) {
    const i = (y * A.w + x) * 3, la = labOf(A.px[i], A.px[i + 1], A.px[i + 2]), lb = labOf(B.px[i], B.px[i + 1], B.px[i + 2]);
    if (dE(la, ga) < a.mark.strength / 4 && dE(lb, gb) < b.mark.strength / 4) continue;
    n++; sum += dE(la, lb);
  }
  return n ? sum / n : 0;
}

const shapeGap = (a, b) => a.mask.reduce((s, v, i) => s + Math.abs(v - b.mask[i]), 0) / a.mask.length;

/* The page's clock, run by the browser's frames until the opening's own clock reaches FREEZE_MS, then by __step alone. */
function clockInit(freezeAt) {
  const rNow = performance.now.bind(performance), rRaf = window.requestAnimationFrame.bind(window);
  let F = rNow(), lastReal = F, manual = false, seq = 0;
  const frames = new Map(), timers = new Map(), held = new Map();
  performance.now = () => F;
  window.requestAnimationFrame = (cb) => { const id = ++seq; frames.set(id, cb); return id; };
  window.cancelAnimationFrame = (id) => { frames.delete(id); };
  window.setTimeout = (fn, ms, ...a) => { const id = ++seq; timers.set(id, { at: F + (+ms || 0), fn, a }); return id; };
  window.clearTimeout = (id) => { timers.delete(id); };
  const hold = () => {
    for (const an of document.getAnimations()) {
      let r = held.get(an);
      if (!r) { r = { base: an.currentTime || 0, at: F }; held.set(an, r); an.pause(); }
      an.currentTime = r.base + (F - r.at);
    }
  };
  const tick = (dt) => {
    F += dt;
    for (;;) {
      let next = null;
      for (const [id, t] of timers) if (t.at <= F && (!next || t.at < next[1].at)) next = [id, t];
      if (!next) break;
      timers.delete(next[0]);
      try { if (typeof next[1].fn === "function") next[1].fn(...next[1].a); } catch (e) {}
    }
    const due = [...frames.values()];
    frames.clear();
    for (const cb of due) { try { cb(F); } catch (e) {} }
    if (manual) hold();
  };
  const pump = () => {
    if (manual) return;
    /* Never past freezeAt: a machine that stalls in the flight would step over it, the landing too, and the first frame
       photographed would already stand in the corner. A millisecond over, so the sum of the steps reaches it. */
    const n = rNow(), was = window.__launchOpeningState && window.__launchOpeningState();
    tick(Math.min(n - lastReal, Math.max(1, freezeAt + 1 - (was ? was.clockMs : 0))));
    lastReal = n;
    const st = window.__launchOpeningState && window.__launchOpeningState();
    if (st && st.clockMs >= freezeAt) { manual = true; hold(); window.__frozen = true; return; }
    rRaf(pump);
  };
  rRaf(pump);
  window.__step = (ms) => {
    tick(ms);
    const st = window.__launchOpeningState && window.__launchOpeningState();
    const veil = document.querySelector(".e-launch-veil");
    return { clock: st ? st.clockMs : -1, ended: st ? st.ended : null, veil: !!veil,
      phase: window.EtiudaLogo.markTurn(), cx: st ? st.cx : 0, cy: st ? st.cy : 0, size: st ? st.size : 0,
      through: !veil || getComputedStyle(veil).pointerEvents === "none", going: !!veil && veil.classList.contains("e-going") };
  };
}

let planted = null;   // a plant's own logo.js, answered in place of the tree's
async function scenario(browser, name, theme, cut, hold, size) {
  const page = await browser.newPage();
  if (planted) {
    await page.setRequestInterception(true);
    page.on("request", (q) => (/\/logo\.js$/.test(q.url()) ? q.respond({ contentType: "text/javascript", body: planted }) : q.continue()));
  }
  /* The scale is the browser's own (launch()), never an emulated one: 0 overrides nothing. Under a Size the window's
     measures divide evenly, and the Size is one whose band and mark stay on whole pixels, as an emulated scale paints them. */
  const [w, h] = size ? [1200, 750] : [1280, 800];
  await page.setViewport({ width: w, height: h, deviceScaleFactor: 0 });
  await page.emulateMediaFeatures([{ name: "prefers-color-scheme", value: theme }, { name: "prefers-reduced-motion", value: "no-preference" }]);
  await page.evaluateOnNewDocument((hold) => {
    const host = { version: "0.1.0", tour: { offered: true, taken: true, at: 0 } };
    /* Held, the page is not ready until the test releases it, as on a slow start. */
    const ready = hold ? new Promise((r) => { window.__release = () => r(host); }) : null;
    window.STUDIO = { host: async () => (ready ? ready : host),
      projects: async () => ({ root: "C:/studio", projects: [], sample: "" }),
      onMaximized: () => {}, onTrayGo: () => {}, onOpenDir: () => {}, onTask: () => {}, onTeamMoved: () => {},
      onRelayLapse: () => {}, onRelaySyncNote: () => {} };
  }, !!hold);
  await page.evaluateOnNewDocument(clockInit, FREEZE_MS);
  await page.goto(URL_, { waitUntil: "domcontentloaded" });
  const t0 = Date.now();
  while (!(await page.evaluate(() => !!window.__frozen))) {
    if (Date.now() - t0 > 20000) throw new Error(name + ": the opening never reached " + FREEZE_MS + " ms");
    await new Promise((r) => setTimeout(r, 20));
  }
  /* The window's Size put on with the opening under way: the page's pixels change and the window's do not, so a canvas
     sized in device pixels keeps its size and only its drawing scale is out of date. */
  if (size) await page.setViewport({ width: w / size, height: h / size, deviceScaleFactor: DPR });
  const box = await page.evaluate(() => {
    const r = document.querySelector("#band .brand .mark").getBoundingClientRect();
    const c0 = window.StudioOpening.cornerTarget({ x: Math.round(r.left), y: Math.round(r.top), w: r.width, h: r.height });
    return { x: r.left, y: r.top, w: r.width, h: r.height, c0, band: document.getElementById("band").getBoundingClientRect().bottom, dark: document.documentElement.getAttribute("data-theme") === "dark" };
  });
  const frames = [];
  let cutDone = !cut, cutAt = -1, afterVeil = 0;
  for (let i = 0; i < 220; i++) {
    const s = await page.evaluate((ms) => window.__step(ms), STEP);
    if (!cutDone && (cut.at ? s.clock >= cut.at : i + 1 >= cut.step)) {
      cutDone = true;
      cutAt = i;
      if (cut.by === "key") await page.keyboard.press("Shift");
      else await page.mouse.click(1240, 760);
      s.cut = true;
    }
    if (hold && (cut && cut.at ? cutAt >= 0 && i === cutAt + 5 : i === CUT_STEP + 5)) await page.evaluate(() => window.__release());
    const png = await page.screenshot({ clip: CLIP, type: "png" });
    const mark = readMark(decodePng(png), box);
    let seen = await seeFlying(page, box, s, frames.length ? [frames[0].seen.ground] : []);
    /* ONE MISREAD IS READ AGAIN. The page's clock stands still between steps, so the mark cannot move between two reads of
       one frame: a frame whose centre leaves the figure's path by more than smooth()'s PATH_PX is read once more, and the
       second read stands. A real displacement reads the same twice and stays red; a capture caught mid-composite (on a slow
       runner, two adjacent frames exactly 13.55 or 15 px off and back, with the figure standing still) does not. */
    const pv = frames[frames.length - 1];
    const offPath = (v) => pv ? Math.hypot((v.cx - pv.seen.cx) - (s.cx - pv.cx), (v.cy - pv.seen.cy) - (s.cy - pv.cy)) : 0;
    if (pv && offPath(seen) > PATH_PX) {
      const again = await seeFlying(page, box, s, [frames[0].seen.ground]);
      process.stdout.write("       read again at " + Math.round(s.clock) + " ms: " + offPath(seen).toFixed(2) + " px off, then "
        + offPath(again).toFixed(2) + "\n");
      seen = again;
    }
    /* The window's rail and chrome, read for when the window stands usable after a cut. */
    const pane = cut && cut.at ? await page.screenshot({ clip: PANE, type: "png" }) : null;
    frames.push(Object.assign(s, { png, mark, seen, pane }));
    if (!s.veil && ++afterVeil > 10) break;
  }
  await page.close();
  /* A run that begins past the still has not seen the flight, and says so rather than reading green on what is left. */
  if (!(frames[0].clock <= FREEZE_MS + 2 * STEP)) check(false, name + ": the first frame stands at " + Math.round(frames[0].clock)
    + " ms, past the still at " + FREEZE_MS + " ms, so the flight was not seen");
  return { name, theme, box, frames, darkOn: box.dark };
}

/** Every frame from `from` on: strong, in place, one mark of the final shape, its clock turning on. */
function judge(id, run, from, label) {
  const got = run.frames, last = got[got.length - 1].mark;
  const i0 = got.findIndex(from);
  const bad = [];
  if (i0 < 0) { check(false, id + " " + label, "no frame to start from"); return; }
  const landed = got[i0].mark.strength;
  let prevPhase = null;
  /* The solid's back is see-through, so while its ink still whitens the pixels past half strength are not yet the same ones: their
     centroid may stand off by PLACE_INKING for the first frames after the landing, by 0.75 px from INKING_MS on. The extent is held
     throughout. */
  for (let i = i0; i < got.length; i++) {
    const f = got[i], m = f.mark, why = [];
    if (m.strength < STRONG) why.push("strength " + m.strength.toFixed(1));
    if (Math.hypot(m.cx - last.cx, m.cy - last.cy) > (f.clock < INKING_MS ? PLACE_INKING : 0.75)) why.push("centroid off " + Math.hypot(m.cx - last.cx, m.cy - last.cy).toFixed(2));
    if (Math.abs(m.ew - last.ew) > 1.5 || Math.abs(m.eh - last.eh) > 1.5) why.push("extent " + m.ew + "x" + m.eh + " against " + last.ew + "x" + last.eh);
    const gap = shapeGap(m, last);
    if (gap > 0.12) why.push("shape off " + gap.toFixed(3));
    if (f.phase != null && prevPhase != null && (f.phase < prevPhase - 1e-9 || f.phase - prevPhase > 0.01)) why.push("clock " + prevPhase.toFixed(4) + " to " + f.phase.toFixed(4));
    if (f.phase != null) prevPhase = f.phase;
    if (why.length) bad.push({ ms: f.clock, veil: f.veil, why: why.join(", ") });
  }
  const turned = got[got.length - 1].phase != null && got[i0].phase != null && got[got.length - 1].phase > got[i0].phase;
  check(!bad.length && turned, id + " " + label + " (" + (got.length - i0) + " frames, landed strength " + landed.toFixed(1)
    + ", weakest " + Math.min(...got.slice(i0).map((f) => f.mark.strength)).toFixed(1) + ", widest shape gap "
    + Math.max(...got.slice(i0).map((f) => shapeGap(f.mark, last))).toFixed(3) + ")", { bad: bad.slice(0, 12), count: bad.length, turned });
}

/* THE MARK BECOMES THE CORNER'S BY DEGREES (the owner's word: the transition needs to be smooth like butter). STEP_DE: no 16 ms
   frame moves a colour by more than this (CIE76). 2.3 is about the least difference a person sees side by side; a frame under
   twice that is a fade, and the landing that read as a snap moved 9 to 14 a frame. The screen's 8-bit colour moves a measured
   step by up to about one either way from frame to frame, so the opening is paced near 3.5 and the line drawn at 5; the whole
   mark at 6 (WHOLE_DE), since which pixels count as its lines moves that reading too. FLOOR:
   the weakest the mark may stand against what lies under it in the light theme, where its ink crosses to white on the band. */
const STEP_DE = 5, WHOLE_DE = 6, FLOOR = 18, FAINT = 24, PLACE_INKING = 1.5, INKING_MS = LAND_MS + 60, ARRIVE_MS = 3250;
/* How far a frame may take the mark off the figure's path, in CSS px, wherever it is: the reading wanders by up to 0.65 as it turns solid. */
const PATH_PX = 1;
/** From the first stepped frame to the end: while it moves, the mark's own colour (near) and the whole mark (depth and all);
    once it stands in the corner, each of its pixels; and throughout, the band under the corner, step by at most STEP_DE a frame; its place and size follow the
    figure's own path with no step (each frame's move within PATH_PX and 6 per cent of the figure's); its turn keeps its
    pace (a frame's turn within 0.0015 rad of the last, about twice the whole turn of a frame, so only a stop or a start
    passes). Returns the weakest strength seen. */
function smooth(id, run, label, plant) {
  const got = run.frames, bad = [];
  let worst = { near: 0, whole: 0, ground: 0, pixel: 0 }, weakest = Infinity;
  for (let i = 0; i < got.length; i++) {
    const f = got[i], v = f.seen;
    weakest = Math.min(weakest, v.strength);
    if (!i) continue;
    const p = got[i - 1], u = p.seen, why = [];
    const still = p.clock >= LAND_MS - 1;
    /* Over the band's foot the mark lies on two grounds and its strongest parts are those of one side, then of the other. */
    const astride = [p, f].some((q) => q.cy + q.size / 2 + 2 > run.box.band && q.cy - q.size / 2 - 2 < run.box.band);
    /* Faint, its darkest and its lightest parts stand equally far from the band, and now the ones, now the others are the furthest. */
    const faint = Math.min(u.strength, v.strength) < FAINT;
    const steps = { near: still || astride || faint ? 0 : dE(u.near, v.near), whole: still ? 0 : dE(u.whole, v.whole),
      ground: dE(labOf(...p.mark.ground), labOf(...f.mark.ground)), pixel: still ? cornerStep(p, f, run.box) : 0 };
    for (const k of Object.keys(steps)) { worst[k] = Math.max(worst[k], steps[k]); if (steps[k] > (k === "whole" ? WHOLE_DE : STEP_DE)) why.push(k + " " + steps[k].toFixed(1)); }
    const mv = Math.hypot((v.cx - u.cx) - (f.cx - p.cx), (v.cy - u.cy) - (f.cy - p.cy));
    if (mv > PATH_PX) why.push("moved " + mv.toFixed(2) + " px off the figure's path");
    const sz = Math.abs(Math.log(v.ext / u.ext) - Math.log(f.size / p.size));
    if (sz > 0.06) why.push("size " + u.ext.toFixed(1) + " to " + v.ext.toFixed(1));
    if (i >= 2 && p.clock >= FLIGHT_MS + STEP && f.phase != null && p.phase != null && got[i - 2].phase != null) {
      const turn = Math.abs((f.phase - p.phase) - (p.phase - got[i - 2].phase));
      if (turn > 0.0015) why.push("turn pace " + turn.toFixed(4));
    }
    if (why.length) bad.push({ ms: f.clock, why: why.join(", ") });
  }
  const paled = plant && bad.some((b) => b.ms < LAND_MS && /near/.test(b.why));
  check(plant ? paled : !bad.length, id + " " + label + " (" + got.length + " frames from " + Math.round(got[0].clock) + " ms; worst step near "
    + worst.near.toFixed(1) + ", whole " + worst.whole.toFixed(1) + ", band " + worst.ground.toFixed(1) + ", pixels " + worst.pixel.toFixed(1)
    + "; weakest " + weakest.toFixed(1) + ")", { bad: bad.slice(0, 12), count: bad.length });
  return weakest;
}

/** Steps from the press until the window's rail and chrome stand as they do at the end (mean CIE76 under 1.5 a pixel), and
    the veil takes no press from the frame after the press on (each frame's state is read before that frame's press). */
function usable(id, run, label) {
  const got = run.frames, at = got.findIndex((f) => f.cut), last = decodePng(got[got.length - 1].pane);
  let settled = -1;
  for (let i = at; i < got.length && settled < 0; i++) {
    const img = decodePng(got[i].pane);
    let sum = 0;
    for (let k = 0; k < img.px.length; k += 3) sum += dE(labOf(img.px[k], img.px[k + 1], img.px[k + 2]), labOf(last.px[k], last.px[k + 1], last.px[k + 2]));
    if (sum / (img.px.length / 3) < 1.5) settled = i;
  }
  const ms = settled < 0 ? Infinity : (settled - at) * STEP;
  const open = got.slice(at + 1).every((f) => f.through);
  check(at >= 0 && ms <= USABLE_MS && open, id + " " + label + " (pressed at " + Math.round(got[at].clock) + " ms, the window stood in " + ms
    + " ms, the veil let presses through from the press: " + open + ")");
}

function keep(run) {
  if (!SHOTS) return;
  fs.mkdirSync(SHOTS, { recursive: true });
  const got = run.frames, land = got.findIndex((f) => f.clock >= LAND_MS);
  const marks = [land - 3, land - 1, land, land + 6, land + 11, land + 16, land + 22, land + 28, got.length - 1];
  for (const i of marks) if (got[i]) fs.writeFileSync(path.join(SHOTS, run.name + "-" + String(Math.round(got[i].clock)).padStart(4, "0") + "ms.png"), got[i].png);
  /* Every frame, for sheets: the corner, and the mark wherever it stands (its clip's place in the file's name). */
  const all = path.join(SHOTS, run.name);
  fs.mkdirSync(all, { recursive: true });
  got.forEach((f, i) => {
    const stem = String(i).padStart(3, "0") + "-" + String(Math.round(f.clock)).padStart(4, "0") + "ms";
    fs.writeFileSync(path.join(all, stem + "-corner.png"), f.png);
    fs.writeFileSync(path.join(all, stem + "-mark-at-" + f.seen.at.join("-") + ".png"), f.seen.shot);
  });
  fs.writeFileSync(path.join(SHOTS, run.name + "-frames.json"), JSON.stringify(got.map((f) => ({ ms: Math.round(f.clock), veil: f.veil, cut: !!f.cut,
    phase: f.phase, strength: +f.mark.strength.toFixed(1), ground: f.mark.ground, cx: +f.mark.cx.toFixed(2), cy: +f.mark.cy.toFixed(2),
    ew: f.mark.ew, eh: f.mark.eh, shape: +shapeGap(f.mark, got[got.length - 1].mark).toFixed(3),
    seen: { strength: +f.seen.strength.toFixed(1), near: f.seen.near.map((v) => +v.toFixed(1)), whole: f.seen.whole.map((v) => +v.toFixed(1)),
      cx: +f.seen.cx.toFixed(2), cy: +f.seen.cy.toFixed(2), ext: +f.seen.ext.toFixed(2) }, fig: { cx: +f.cx.toFixed(2), cy: +f.cy.toFixed(2), size: +f.size.toFixed(2) } })), null, 1));
}

/** A browser on a display of this scale. Under an emulated scale Chromium snaps its painting to CSS pixels and not to the
    device's, so a length rounded the wrong way shows nothing there and steps on a real display. */
const launch = (scale, ...more) => puppeteer.launch({ executablePath, headless: true,
  args: ["--hide-scrollbars", "--no-sandbox", "--allow-file-access-from-files", "--force-color-profile=srgb", "--force-device-scale-factor=" + scale, ...more] });

/** The band and the mark in device pixels, from the landing on, against the last frame. The band is one column left of the mark. */
const HOLD_PX = 0.3, HOLD_LEVELS = 6;
async function holds(id, display, size) {
  const was = DPR, browser = await launch(display), scale = display * (size || 1);
  DPR = scale;
  try {
    const run = await scenario(browser, "light-scale-" + scale, "light", null, false, size);
    keep(run);
    const foot = Math.round(run.box.band * scale), x = Math.round(6 * scale), b = run.box;
    const rows = run.frames.filter((f) => f.clock >= LAND_MS).map((f) => {
      const img = decodePng(f.png), at = (px, py) => Array.from(img.px.subarray((py * img.w + px) * 3, (py * img.w + px) * 3 + 3));
      const col = [];
      for (let y = 0; y < foot; y++) col.push(at(x, y));
      const ground = at(x, Math.floor(foot / 2));
      let n = 0, sx = 0, sy = 0;
      for (let y = Math.floor(b.y * scale) - 3; y < Math.ceil((b.y + b.h) * scale) + 3; y++)
        for (let px = Math.floor(b.x * scale) - 3; px < Math.ceil((b.x + b.w) * scale) + 3; px++) {
          const d = at(px, y).reduce((a, v, k) => a + Math.abs(v - ground[k]), 0);
          if (d >= 24) { n += d; sx += d * px; sy += d * y; }
        }
      return { ms: Math.round(f.clock), col, cx: sx / n, cy: sy / n };
    });
    if (decodePng(run.frames[0].png).w !== Math.round(CLIP.width * scale)) { check(false, id + " the page ran at " + scale); return; }
    const last = rows[rows.length - 1], worst = { band: 0, row: -1, px: 0, ms: 0 };
    /* Every frame is held to the one before, the hand-over's too, where a rounded length or a snap shows as a step; and from the
       arrival on to the last, not before: while the ink whitens the see-through back whitens after the front, which moves the centre. */
    /* A Size put on here is only emulated: the browser then paints the header's canvas on whole CSS pixels (see launch() above), not on
       the device's, where the opening aims; the hand-over is held to that difference. */
    const by = (v, l) => (Math.round(v) + l / 2) * scale - (Math.round(v * scale) + Math.round((v + l) * scale)) / 2;
    const seam = size ? [by(b.x, b.w), by(b.y, b.h)] : [0, 0], over = rows.findIndex((m) => m.ms >= ARRIVE_MS);
    for (const [i, m] of rows.entries()) {
      m.col.forEach((c, y) => { const d = Math.max(...c.map((v, k) => Math.abs(v - last.col[y][k]))); if (d > worst.band) { worst.band = d; worst.row = y; } });
      const at = rows[Math.max(0, i - 1)], [dx, dy] = i === over ? seam : [0, 0];
      const off = Math.max(Math.hypot(m.cx - at.cx - dx, m.cy - at.cy - dy), m.ms >= ARRIVE_MS ? Math.hypot(m.cx - last.cx, m.cy - last.cy) : 0);
      if (off > worst.px) { worst.px = off; worst.ms = m.ms; }
    }
    check(rows.length >= 20 && worst.band <= HOLD_LEVELS && worst.px <= HOLD_PX, id + " light, a display at " + +(100 * display).toFixed(1)
      + " per cent" + (size ? ", Size " + 100 * size + " put on in the flight" : "") + ": the band and the mark stand still from the landing on (" + rows.length + " frames; the band's widest change " + worst.band
      + " levels" + (worst.row >= 0 ? ", row " + worst.row + " of " + foot : "") + "; the mark " + worst.px.toFixed(2) + " px)");
  } finally {
    DPR = was;
    await Promise.race([browser.close(), new Promise((r) => setTimeout(r, 10000))]);
  }
}

async function main() {
  const browser = await launch(DPR);
  try {
    /* The mark is in the corner from LAND_MS, or held a millisecond short of it while the page is not ready. */
    const landed = (f) => f.clock >= LAND_MS - 1;
    const plan = [
      ["ls1", "light-played", "light", null, false, "light, played through: one mark from the landing on, seen, in place, turning"],
      ["ls2", "dark-played", "dark", null, false, "dark, played through: the same"],
      ["ls3", "light-key", "light", { step: CUT_STEP, by: "key" }, true, "light, a key once the mark is in the corner: the same"],
      ["ls4", "light-click", "light", { step: CUT_STEP, by: "click" }, false, "light, a click in the landing: the same"],
      ["ls5", "dark-click", "dark", { step: CUT_STEP, by: "click" }, false, "dark, a click in the landing: the same"],
      ["ls13", "light-last-key", "light", { at: LAST_MS, by: "key" }, true, "light, a key in the flight's last stretch: the same"],
      ["ls14", "light-last-click", "light", { at: LAST_MS, by: "click" }, false, "light, a click in the flight's last stretch: the same"],
      ["ls15", "dark-last-click", "dark", { at: LAST_MS, by: "click" }, false, "dark, a click in the flight's last stretch: the same"],
    ];
    const SMOOTH = { ls1: ["ls7", "light, played through: the big mark becomes the corner's by degrees, no step"],
      ls2: ["ls8", "dark, played through: the same"], ls3: ["ls9", "light, a key once in the corner: the same"],
      ls4: ["ls10", "light, a click in the landing: the same"], ls5: ["ls11", "dark, a click in the landing: the same"],
      ls13: ["ls16", "light, a key in the last stretch: the corner mark finishes by degrees"],
      ls14: ["ls17", "light, a click in the last stretch: the same"], ls15: ["ls18", "dark, a click in the last stretch: the same"] };
    const USABLE = { ls13: "ls19", ls14: "ls20", ls15: "ls21" };
    let lightWeakest = Infinity;
    for (const [id, name, theme, cut, hold, label] of plan) {
      const run = await scenario(browser, name, theme, cut, hold);
      keep(run);
      if ((theme === "dark") !== run.darkOn) { check(false, id + " the page took the " + theme + " theme"); continue; }
      judge(id, run, landed, label);
      const weak = smooth(SMOOTH[id][0], run, SMOOTH[id][1]);
      if (theme === "light") lightWeakest = Math.min(lightWeakest, weak);
      if (USABLE[id]) usable(USABLE[id], run, theme + ", the same cut: the window usable within " + USABLE_MS + " ms of the press");
    }
    /* Earlier in the flight the cut lands at once: the window usable within the same time. */
    for (const [id, name, theme, by, hold] of [["ls22", "light-early-key", "light", "key", true], ["ls23", "dark-early-click", "dark", "click", false]]) {
      const run = await scenario(browser, name, theme, { at: EARLY_MS, by }, hold);
      keep(run);
      if ((theme === "dark") !== run.darkOn) { check(false, id + " the page took the " + theme + " theme"); continue; }
      usable(id, run, theme + ", a " + by + " in the flight before the band: the window usable within " + USABLE_MS + " ms of the press");
    }
    check(lightWeakest >= FLOOR, "ls12 light: the mark stands at least " + FLOOR + " from what lies under it in every frame of the flight and the landing (weakest "
      + lightWeakest.toFixed(1) + ")");
    /* A key in the flight: the travelling mark goes with the veil; the corner's own mark, once at strength, keeps it. */
    /* By the opening's clock, not by a count of steps: the press is made at the first frame at or past FLIGHT_AT, 2780 ms, within one
       16 ms step of it, before the band. */
    const flight = await scenario(browser, "light-flight-key", "light", { at: FLIGHT_AT, by: "key" }, true);
    keep(flight);
    const fin = flight.frames[flight.frames.length - 1].mark.strength;
    /* The press is made after its frame's state is read: the next frame shows which way the opening went. */
    const pressed = flight.frames.findIndex((f) => f.cut), after = flight.frames[pressed + 1];
    if (!after || !after.going) check(false, "ls6 light, a key in the flight before the band: the opening took the veil's exit",
      after ? "it took the finish, the press at " + flight.frames[pressed].clock.toFixed(0) + " ms" : "no frame after the press");
    else judge("ls6", flight, (f) => f.mark.strength >= 0.9 * fin && Math.hypot(f.mark.cx - flight.frames[flight.frames.length - 1].mark.cx,
      f.mark.cy - flight.frames[flight.frames.length - 1].mark.cy) <= 0.75,
      "light, a key in the flight before the band (the veil's exit, the press at " + flight.frames[pressed].clock.toFixed(0)
        + " ms): the corner's mark, once at strength, keeps it in place");
    for (const [i, scale] of [1, 1.25, 1.5, 1.1, 1.375].entries()) await holds("ls" + (24 + i), scale);
    await holds("ls29", 1, 1.25);
    /* The flight's lines drawn under a pixel wide, on a browser without a graphics side: all pale in one frame. */
    if (process.env.ETIUDA_PLANTS !== "off") {
      const soft = await launch(DPR, "--disable-gpu", "--disable-accelerated-2d-canvas"), whole = fs.readFileSync(path.join(ROOT, "ui", "logo.js"), "utf8");
      planted = whole.replace("LINES_LEAST = 220", "LINES_LEAST = 20");
      try {
        if (planted === whole) check(false, "ls7 plant: the drawing's least size is not where the plant looks for it");
        else smooth("ls7", await scenario(soft, "plant-thin-lines", "light", null, false), "plant: lines let under a pixel wide pale in one frame, and it is caught", true);
      } finally {
        planted = null;
        await Promise.race([soft.close(), new Promise((r) => setTimeout(r, 10000))]);
      }
    }
  } finally {
    await Promise.race([browser.close(), new Promise((r) => setTimeout(r, 10000))]);
  }
  process.stdout.write("#counts checks=" + checks + " failures=" + fails + "\n");
  process.exit(fails ? 1 : 0);
}

main().catch((err) => { process.stderr.write(String((err && err.stack) || err) + "\n"); process.exit(2); });
