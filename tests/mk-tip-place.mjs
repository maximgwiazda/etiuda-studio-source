/* The marker-pen panel opens clear of its own mark and stays closed after Escape or a list press
 * until the pointer leaves and comes back (or the person presses).
 *
 *     node tests/mk-tip-place.mjs
 */
import { loadPage } from "./page-stand-in.mjs";

let asserted = 0, failed = 0;
function check(cond, msg) {
  asserted++;
  if (cond) process.stdout.write("  ok   " + msg + "\n");
  else { failed++; process.stdout.write("  FAIL " + msg + "\n"); }
}

function overlaps(tipRect, rects) {
  return rects.some((r) =>
    tipRect.top < r.bottom && tipRect.bottom > r.top
    && tipRect.left < r.right && tipRect.right > r.left);
}

function makeMark(k, i, rects) {
  const attrs = { "data-k": k, "data-i": String(i) };
  const top = Math.min(...rects.map((r) => r.top));
  const bottom = Math.max(...rects.map((r) => r.bottom));
  const left = Math.min(...rects.map((r) => r.left));
  const right = Math.max(...rects.map((r) => r.right));
  const box = { top, bottom, left, right, width: right - left, height: bottom - top };
  return {
    tagName: "SPAN",
    className: "mk",
    classList: { contains: (c) => c === "mk", add() {}, remove() {}, toggle() {} },
    getAttribute: (n) => (Object.prototype.hasOwnProperty.call(attrs, n) ? attrs[n] : null),
    setAttribute(n, v) { attrs[n] = String(v); },
    removeAttribute(n) { delete attrs[n]; },
    closest: (sel) => (sel === ".mk" ? mark : null),
    matches: () => false,
    focus() {},
    getClientRects: () => rects,
    getBoundingClientRect: () => box,
  };
  var mark;
}

function mkNode(k, i, rects) {
  const attrs = { "data-k": k, "data-i": String(i) };
  const top = Math.min(...rects.map((r) => r.top));
  const bottom = Math.max(...rects.map((r) => r.bottom));
  const left = Math.min(...rects.map((r) => r.left));
  const right = Math.max(...rects.map((r) => r.right));
  const box = { top, bottom, left, right, width: right - left, height: bottom - top };
  const el = {
    tagName: "SPAN",
    className: "mk",
    classList: { contains: (c) => c === "mk", add() {}, remove() {}, toggle() {} },
    getAttribute: (n) => (Object.prototype.hasOwnProperty.call(attrs, n) ? attrs[n] : null),
    setAttribute(n, v) { attrs[n] = String(v); },
    removeAttribute(n) { delete attrs[n]; },
    closest: (sel) => (sel === ".mk" ? el : null),
    matches: () => false,
    focus() {},
    getClientRects: () => rects,
    getBoundingClientRect: () => box,
  };
  return el;
}

const { page, doc, sandbox } = loadPage();
const { S, ACTS } = page;
const mkPlace = page.__get("mkPlace");

const tip = doc.querySelector("#mkTip");
Object.defineProperty(tip, "offsetWidth", {
  get() {
    const mw = parseFloat(tip.style.maxWidth);
    return Number.isFinite(mw) && mw > 0 ? Math.min(300, mw) : 300;
  },
  configurable: true,
});
tip.offsetHeight = 100;
tip.querySelector = () => ({ style: {} });

function tipRect() {
  const left = parseFloat(tip.style.left);
  const top = parseFloat(tip.style.top);
  return { left, top, right: left + tip.offsetWidth, bottom: top + tip.offsetHeight };
}

/* ---- 1. Placement clear of every line of the mark ---- */
sandbox.innerWidth = 1280;
sandbox.innerHeight = 300;
const multiRects = [
  { top: 150, bottom: 170, left: 260, right: 660, width: 400, height: 20 },
  { top: 174, bottom: 194, left: 260, right: 440, width: 180, height: 20 },
];
mkPlace(mkNode("k1", 0, multiRects));
check(!overlaps(tipRect(), multiRects),
  "1a multi-line mark above placement clears the first line (" + JSON.stringify(tipRect()) + ")");

sandbox.innerWidth = 1280;
sandbox.innerHeight = 220;
const shortRects = [{ top: 100, bottom: 120, left: 260, right: 560, width: 300, height: 20 }];
mkPlace(mkNode("k1", 0, shortRects));
check(!overlaps(tipRect(), shortRects),
  "1b short window where neither below nor above fits places panel clear to the right (" + JSON.stringify(tipRect()) + ")");

sandbox.innerWidth = 1000;
sandbox.innerHeight = 220;
const rightEdgeRects = [{ top: 100, bottom: 120, left: 600, right: 950, width: 350, height: 20 }];
mkPlace(mkNode("k1", 0, rightEdgeRects));
check(!overlaps(tipRect(), rightEdgeRects),
  "1c short window near right edge places panel clear to the left (" + JSON.stringify(tipRect()) + ")");

sandbox.innerWidth = 1024;
sandbox.innerHeight = 728;
const lowMultiRects = [
  { top: 590, bottom: 613, left: 613, right: 957, width: 344, height: 23 },
  { top: 610, bottom: 633, left: 613, right: 966, width: 353, height: 23 },
  { top: 631, bottom: 654, left: 613, right: 959, width: 346, height: 23 },
  { top: 651, bottom: 674, left: 613, right: 921, width: 308, height: 23 },
];
mkPlace(mkNode("k1", 0, lowMultiRects));
const lowTr = tipRect();
check(!overlaps(lowTr, lowMultiRects) && lowTr.top >= 0 && lowTr.bottom <= 728 && lowTr.left >= 0 && lowTr.right <= 1024,
  "1d low multi-line mark at 1024x728 clears every line and stays in window (" + JSON.stringify(lowTr) + ")");

sandbox.innerWidth = 800;
sandbox.innerHeight = 250;
const tightRects = [
  { top: 100, bottom: 120, left: 250, right: 650, width: 400, height: 20 },
  { top: 124, bottom: 144, left: 250, right: 650, width: 400, height: 20 },
];
mkPlace(mkNode("k1", 0, tightRects));
const tightTr = tipRect();
check(!overlaps(tightTr, tightRects) && tightTr.left >= 0 && tightTr.right <= 800 && tightTr.top >= 0 && tightTr.bottom <= 250,
  "1e tight window narrows panel beside mark so it clears every line (" + JSON.stringify(tightTr) + ")");

/* ---- 2. Stays closed after Escape or list press until pointer leaves and returns ---- */
sandbox.innerWidth = 1280;
sandbox.innerHeight = 880;
S.screen = "project";
S.section = "queue";
S.open = {
  dir: "C:/work/a", name: "A",
  project: { langs: ["en"] },
  draft: { tags: [], langs: ["en"], cards: [] },
  cards: [], lint: { errors: [], warnings: [] },
};
S.rv = {
  open: { file: "f.md", changes: [{ key: "k1", segs: [{ i: 0, text: "new", was: "old" }] }] },
  reverted: {},
};

const fire = (type, ev) => {
  for (const h of doc.heard) if (h.type === type) h.fn(ev);
};
const mainEl = { closest: (sel) => (sel === "#main" ? mainEl : null) };

const m1 = mkNode("k1", 0, [{ top: 100, bottom: 120, left: 260, right: 400, width: 140, height: 20 }]);
fire("mouseover", { target: m1 });
check(S.mkOn === m1 && tip.hidden === false, "2a hovering mark opens panel");

fire("keydown", { key: "Escape", target: m1, preventDefault() {} });
check(S.mkOn === null && tip.hidden === true, "2b Escape closes panel");

fire("mouseover", { target: m1 });
check(S.mkOn === null && tip.hidden === true, "2c resting pointer over same mark does not reopen after Escape");

fire("mouseover", { target: mainEl });
fire("mouseover", { target: m1 });
check(S.mkOn === m1 && tip.hidden === false, "2d leaving and returning reopens panel");

const listBtn = {
  classList: { contains: () => false },
  getAttribute: (n) => (n === "data-k" ? "k1" : n === "data-i" ? "0" : null),
  closest: () => null,
};
ACTS["rv-mark"](listBtn);
check(S.mkOn === null && tip.hidden === true, "2e list press closes panel");

const m1Repainted = mkNode("k1", 0, [{ top: 100, bottom: 120, left: 260, right: 400, width: 140, height: 20 }]);
fire("mouseover", { target: m1Repainted });
check(S.mkOn === null && tip.hidden === true,
  "2f synthetic mouseover on repainted mark under resting pointer does not reopen after list press");

fire("mouseover", { target: mainEl });
fire("mouseover", { target: m1Repainted });
check(S.mkOn === m1Repainted && tip.hidden === false, "2g leaving and returning reopens panel after list press");

process.stdout.write("mk-tip-place  " + asserted + " assertion(s), " + failed + " failure(s)\n");
process.exit(failed ? 1 : 0);
