/* THE EDITORS' STACK STANDS WHERE THE DESK'S DOES, AND DOES WHAT THE DESK'S DOES (board 1018, piece F).
 *
 * gate-kind: node
 *
 *     node tests/editor-stack.mjs
 *
 * ui/editor-stack.js is placement and state with no DOM, ported from the desk's dialog.js. The oracle is the desk's own rule set: tests/module-calls.mjs legs
 * 1018a to 1018g and the 983 legs that concern placement. Rules are ported, not DOM assertions: where the desk reads
 * offsetLeft and offsetTop off stub nodes, this reads x and y off layout(), and the numbers are the desk's own
 * (a 1280 by 800 window, a 560 card 500 high, a band of 36). Studio's card is 760 (the engine's editor panel), so the desk's
 * numbers are asked with the width given, and Studio's own width, its two-row showcase and a kind added have legs of their own.
 *
 * WHICH LEGS WERE TAKEN, and from where
 *   ef1018a  1018a  place by width: 960, 1280 and 1920 with two and three editors
 *   ef1018b  1018b  three where two fit: the least recently used goes to the button and two stand; closing the one in hand brings it back
 *   ef1018c  1018c  minimise: the other comes forward alone, typing kept; one minimised comes back at once from the button
 *   ef1018d  1018d  the background click minimises every editor; the count; amber only while a minimised one is unsaved
 *   ef1018e  1018e  the showcase: half size side by side, the last used ringed; digit, arrows, Enter, Esc, a press
 *   ef1018f  1018f  Esc held closes all and leaves the one Undo's records; a short Esc is not the stack's
 *   ef983w2  983w2 and 983w3  the next editor takes its place by the rule, from inside an editor and from the desk
 *   ef983w4  983w4  F6 walks the editors showing in the order opened, then the desk; from the desk it presses the button
 *   ef983w5  983w5  an entry already open comes forward untouched; another entry of an open kind takes that kind's window
 *   ef983b2  983b2 and 983b4  a narrow window stacks, the newest in front, heads above it, each a step smaller
 *   ef983b6  983b6  crossing the room two need puts one away and brings it back; the boundary is the desk's (row <= W - 16)
 *   ef983r1  983r1 and 983r2 and 983r3  the desk in front: every editor minimised, none takes room; the button brings one back
 *   ef983t1  983t1 and 983t4  closing every editor at once keeps the unsaved ones in the Undo's order; clean ones keep nothing
 *   ef983d   983a to 983g, 983k, 983n  no drag: no place is kept, nothing moves it, and layout reads state and window only
 *   efk      (no desk leg: the desk opens one editor per kind)  a window is named by its key, so two entries of one kind stand
 *            side by side: two card records, each its own key and entry, a row at 1280 and the last alone at 900 by key, find()
 *            names the window an entry stands in, a digit in the showcase and Esc held answer with the key
 *   efst     (the rule for want of room)  what the program put away comes back by itself, what the person put away does not; the edge held;
 *            a window that is no editor put away and brought back by the same rule; the desk in front and the showcase leave all as it is
 * NOT TAKEN, because they assert the desk's DOM or other modules: 1018g (the sheet's CSS lines and the Polish words), 983b1 and
 * 983b3's node moves and Undo bubbles, 983b7 and 983b8 (modality and the X's click), 983r4 to 983r9 and 983z2 (focus, a dialog of
 * another kind opened over a resting editor, the keys of other modules), 983s* and 983w6 (what an entry shows after another
 * editor saved), 983k's scan of every openDialog site. Those belong to the page's host.
 *
 * PROVED BY MAKING IT FAIL: STACK_SRC=<a module> reads that module instead, and ef10 plants one fault per deciding line
 * in a copy held in memory (ETIUDA_PLANTS=off skips them); the line of each is in the report.
 *
 * Node only, no window, no DOM. Exit 0 when every check holds, 1 when any fails.
 */
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const SRC = process.env.STACK_SRC ? path.resolve(process.env.STACK_SRC) : path.join(ROOT, "ui", "editor-stack.js");
const PLANTS_OFF = process.env.ETIUDA_PLANTS === "off";
const srcText = fs.readFileSync(SRC, "utf8");

/* The showcase's places are the engine's panel's (edShowSpots), read off the pinned module as the page reads them. */
const PANEL = fs.readFileSync(path.join(ROOT, "engine", "pinned", "src", "modules", "ed-panel.js"), "utf8");
const edShowSpots = new Function(PANEL.slice(0, PANEL.lastIndexOf("export {")) + "\nreturn edShowSpots;")();
function load(text) {
  const mod = { exports: {} };
  new Function("module", "window", text).call({}, mod, undefined);
  return mod.exports;
}

const EXPECTED = 114 + (PLANTS_OFF ? 0 : 1);
let asserted = 0, failed = 0;
function check(cond, line) {
  asserted++;
  if (cond) process.stdout.write("  ok   " + line + "\n");
  else { failed++; process.stdout.write("  FAIL " + line + "\n"); }
}
const J = (x) => JSON.stringify(x);

/* All the legs, over one module, so the plants can run the same legs over a planted copy and read which turned red. */
function legs(S, say) {
  const out = [];
  const leg = (id, cond) => out.push([id, !!cond]);
  /* The page measures the card: 560, or the window less the dialog's 16 px of padding a side where it is narrower (the desk's 983b legs). */
  const view = (W, H) => ({ W: W, H: H == null ? 800 : H, w: Math.min(560, W - 32), band: 36, heights: { card: 500, intent: 500, category: 500 }, spots: edShowSpots });
  const KINDS = ["card", "intent", "category"];
  /* The page settles after every act and then places: `lay` does both, `fit` settles alone. */
  const rig = (W, kinds, H, aside) => {
    const st = S.create(KINDS.concat(aside || []), aside), v = view(W, H);
    const fit = (wait) => S.settle(st, v, wait);
    kinds.forEach((k) => { S.open(st, k, k + "1"); fit(); });
    return { st, v, fit, lay: () => { fit(); return S.layout(st, v); } };
  };
  const up = (st) => S.showing(st).map((r) => r.key).join();
  const roomOf = (st) => st.wins.filter((r) => r.room).map((r) => r.key).join();
  const at = (lay) => lay.items.map((i) => i.kind + " " + i.x + " " + i.y).sort().join(", ");

  /* ef1018a: the desk's 1018a, number for number. */
  {
    const l = (W, kinds) => { const r = rig(W, kinds), a = r.lay(); return a.mode + ": " + at(a); };
    leg("ef1018a.1", l(960, ["card", "intent"]) === "alone: ");
    leg("ef1018a.2", l(1280, ["card", "intent"]) === "row: card 68 150, intent 652 150");
    leg("ef1018a.3", l(1280, ["card", "intent", "category"]) === "row: category 652 150, intent 68 150");
    leg("ef1018a.4", l(1920, ["card", "intent", "category"]) === "row: card 96 150, category 1264 150, intent 680 150");
    leg("ef1018a.5", [S.CARD_W, S.EDGE, S.GAP, S.SHOW_S, S.SHOW_GAP, S.BAND].join() === "760,8,24,0.5,28,36");
    /* Studio's own width where none is given: two side by side at 1920, the card 760. */
    const wide = rig(1920, ["card", "intent"]);
    leg("ef760.1", at(S.layout(wide.st, { W: 1920, H: 800, heights: wide.v.heights })) === "card 188 150, intent 972 150");
    /* A kind added by the host opens; one it did not name does not. */
    const four = S.create(KINDS.concat("variable"));
    leg("ef760.2", S.open(four, "variable", "v1") === true && S.open(four, "variable-2", "v2") === true && S.open(four, "about", "x") === false);
  }
  /* ef1018b */
  {
    const r = rig(1280, ["card", "intent", "category"]);
    const a = r.lay();
    leg("ef1018b.1", up(r.st) === "intent,category" && roomOf(r.st) === "card" && r.st.wins[0].min && r.st.active.kind === "category");
    leg("ef1018b.2", a.items.every((i) => i.scale === 1 && i.room === 642) && S.marks(r.st).count === 1);
    S.close(r.st);
    const b = r.lay();
    leg("ef1018b.3", b.mode === "row" && r.st.active.kind === "intent" && at(b) === "card 68 150, intent 652 150" && roomOf(r.st) === "");
  }
  /* ef1018c */
  {
    const r = rig(1280, ["card", "intent"]);
    S.setDirty(r.st, "intent", true);
    leg("ef1018c.1", S.open(r.st, "about", "x") === false && r.st.wins.length === 2);
    const rec = r.st.active;
    S.minimise(r.st);
    const m = S.marks(r.st);
    leg("ef1018c.2", r.st.active.kind === "card" && rec.min === true && r.st.wins.indexOf(rec) >= 0 && rec.dirty === true);
    leg("ef1018c.3", m.visible && m.count === 1 && m.one && m.unsaved && m.above);
    leg("ef1018c.4", r.lay().mode === "alone" && r.lay().items.length === 0);
    leg("ef1018c.5", S.fabPress(r.st, r.v) === true && r.st.active.kind === "intent" && !rec.min && !S.marks(r.st).visible && r.st.show === false);
    leg("ef1018c.6", r.lay().mode === "row" && at(r.lay()) === "card 68 150, intent 652 150");
    /* One alone has nowhere to go: minimise sends it to the desk. */
    const one = rig(1280, ["card"]);
    leg("ef1018c.7", S.minimise(one.st) === true && one.st.rest === true && one.st.wins[0].min === true && S.marks(one.st).count === 1);
  }
  /* ef1018d */
  {
    const r = rig(1920, ["card", "intent", "category"]);
    const none = S.marks(r.st);
    leg("ef1018d.1", !none.visible && none.count === 0 && !none.above);
    leg("ef1018d.2", S.toDesk(r.st) === true && r.st.rest && r.st.wins.every((w) => w.min));
    const m = S.marks(r.st);
    leg("ef1018d.3", m.visible && m.count === 3 && !m.unsaved && !m.above && !m.one);
    const d = rig(1280, ["card", "intent"]);
    S.setDirty(d.st, "intent", true);
    leg("ef1018d.4", S.marks(d.st).dots.join() === "intent" && !S.marks(d.st).visible);
    S.minimise(d.st);
    const one = S.marks(d.st);
    leg("ef1018d.5", one.count === 1 && one.unsaved && one.above);
    S.toDesk(d.st);
    const two = S.marks(d.st);
    leg("ef1018d.6", two.count === 2 && two.unsaved && !two.above);
    /* Clean ones are never amber. */
    const c = rig(1280, ["card", "intent"]);
    S.minimise(c.st);
    leg("ef1018d.7", S.marks(c.st).unsaved === false);
    /* Amber is for a minimised editor's unsaved work only: one still showing does not turn it. */
    S.setDirty(c.st, "card", true);
    leg("ef1018d.9", c.st.active.kind === "card" && S.marks(c.st).count === 1 && S.marks(c.st).unsaved === false);
    /* The click with the desk already in front, or the showcase up, does nothing more. */
    leg("ef1018d.8", S.toDesk(r.st) === false);
  }
  /* ef1018e */
  {
    const r = rig(1280, ["card", "intent", "category"]);
    S.toDesk(r.st);
    leg("ef1018e.1", S.fabPress(r.st, r.v) === true && r.st.show === true);
    const th = () => S.layout(r.st, view(1280)).items.map((i) => [i.kind, i.x, i.y, i.scale, i.pick ? "ring" : ""].join(" ")).sort().join(", ");
    leg("ef1018e.2", S.layout(r.st, view(1280)).mode === "show" && th() === "card 192 275 0.5 , category 808 275 0.5 ring, intent 500 275 0.5 ");
    leg("ef1018e.3", S.keys(r.st, { key: "ArrowRight" }).act === "move" && th() === "card 192 275 0.5 ring, category 808 275 0.5 , intent 500 275 0.5 ");
    leg("ef1018e.4", S.keys(r.st, { key: "ArrowLeft" }).act === "move" && S.keys(r.st, { key: "ArrowLeft" }).act === "move" && r.st.showAt === 1);
    const esc = S.keys(r.st, { key: "Escape", repeat: false });
    leg("ef1018e.5", esc.taken && esc.act === "leave" && !r.st.show && r.st.rest && S.marks(r.st).count === 3);
    /* A press on one brings back that one alone. */
    S.fabPress(r.st, r.v);
    leg("ef1018e.6", S.pick(r.st, "intent") && !r.st.show && r.st.active.kind === "intent" && S.marks(r.st).count === 2 && S.showing(r.st).length === 1);
    /* A digit picks; the others stay minimised and nothing is closed. */
    S.fabPress(r.st, r.v);
    const dg = S.keys(r.st, { key: "1" });
    leg("ef1018e.7", dg.act === "pick" && dg.kind === "card" && r.st.active.kind === "card" && !r.st.show && S.marks(r.st).count === 1 && r.st.wins.length === 3);
    /* Enter and Space pick the ringed one; a digit past the count and Tab are taken and do nothing. */
    const q = rig(1280, ["card", "intent", "category"]);
    S.toDesk(q.st); S.fabPress(q.st, q.v);
    leg("ef1018e.8", S.keys(q.st, { key: "9" }).act === "" && S.keys(q.st, { key: "Tab" }).taken === true && q.st.show);
    const en = S.keys(q.st, { key: "Enter" });
    leg("ef1018e.9", en.act === "pick" && en.kind === "category" && q.st.active.kind === "category" && !q.st.show);
    /* The keys are not the stack's with no showcase up. */
    leg("ef1018e.10", S.keys(q.st, { key: "ArrowRight" }).taken === false && S.keys(q.st, { key: "Enter" }).taken === false);
    /* The thumbnails shrink to fit a window too narrow for half size, never below the edge. */
    const n = rig(900, ["card", "intent", "category"]);
    S.toDesk(n.st); S.fabPress(n.st, n.v);
    const nl = S.layout(n.st, view(900)).items;
    leg("ef1018e.11", Math.abs(nl[0].scale - (900 - 16 - 56) / 1680) < 1e-9 && nl[0].x === 8 && nl[2].x + 560 * nl[2].scale <= 892.5);
    /* Eight of Studio's width would fall below a third of full size in one row, so they stand in two, four and four. */
    const many = S.create(KINDS);
    for (let i = 1; i <= 8; i++) S.open(many, i === 1 ? "card" : "card-" + i, "c" + i);
    S.toDesk(many); S.fabPress(many, { W: 1280, w: 760 });
    const tall = {}; many.wins.forEach((r) => { tall[r.key] = 620; });
    const mi = S.layout(many, { W: 1280, H: 800, heights: tall, spots: edShowSpots }).items;
    const rows = Array.from(new Set(mi.map((i) => i.y)));
    leg("ef760.3", rows.length === 2 && mi.filter((i) => i.y === rows[0]).length === 4 && mi.every((i) => i.scale > 1 / 3 && i.scale <= 0.5 && i.room === 620));
    leg("ef760.4", mi.every((i) => i.x >= 8 && i.x + 760 * i.scale <= 1272.5));
    /* Two minimised: the first top is at least band + 8 in a short window. */
    const sh = rig(900, ["card", "intent"], 300);
    S.toDesk(sh.st); S.fabPress(sh.st, sh.v);
    leg("ef1018e.12", S.layout(sh.st, sh.v).items.every((i) => i.y === 44));
    /* Every open editor is in it, the one in hand too, the last used of those away ringed; the one in hand chosen, it only closes. */
    const all = rig(1280, ["card", "intent", "category"]);
    S.toDesk(all.st); S.bringUp(all.st, "card"); all.fit();
    leg("ef1018e.13", S.fabPress(all.st, all.v) && all.st.show && S.layout(all.st, all.v).items.filter((i) => !i.off).map((i) => i.kind + (i.pick ? "*" : "")).join() === "card,intent,category*");
    const was = J([up(all.st), S.marks(all.st).count]);
    leg("ef1018e.14", S.keys(all.st, { key: "1" }).key === "card" && !all.st.show && !all.fit() && all.st.active.key === "card" && J([up(all.st), S.marks(all.st).count]) === was);
    /* One away changes places with the one standing, with no showcase; several that fit all stand, the last used of them in hand. */
    const swap = rig(900, ["card", "intent"]);
    leg("ef1018e.15", S.fabPress(swap.st, swap.v) && !swap.st.show && swap.fit() && up(swap.st) === "card" && swap.st.active.key === "card" && roomOf(swap.st) === "intent");
    const fits = rig(1280, ["card", "intent"]);
    S.toDesk(fits.st);
    leg("ef1018e.16", S.fabPress(fits.st, fits.v) && !fits.st.show && !fits.st.rest && up(fits.st) === "card,intent" && fits.st.active.key === "intent");
    /* A window closed from the showcase leaves the others; fewer than two away end it. */
    const x = rig(900, ["card", "intent", "category"]);
    S.toDesk(x.st); S.fabPress(x.st, x.v);
    S.drop(x.st, "category");
    const still = x.st.show && x.st.showAt === 1;
    S.drop(x.st, "card");
    leg("ef1018e.17", still && !x.st.show && x.st.rest && x.st.active.key === "intent");
    /* The one in hand is open and not away: with it and one other left, there is nothing to choose, and it stands as it stood. */
    const y = rig(900, ["card", "intent", "category"]);
    S.fabPress(y.st, y.v);
    const two = y.st.show && S.marks(y.st).count === 2;
    S.drop(y.st, "card");
    leg("ef1018e.18", two && !y.st.show && !y.fit() && up(y.st) === "category" && y.st.active.key === "category" && S.marks(y.st).count === 1);
  }
  /* ef1018f */
  {
    const r = rig(1280, ["card", "intent", "category"]);
    S.setDirty(r.st, "card", true);
    S.minimise(r.st);
    const short = S.keys(r.st, { key: "Escape", repeat: false });
    leg("ef1018f.1", short.taken === false && short.act === "");
    S.close(r.st);
    leg("ef1018f.2", r.st.active.kind === "card" && r.st.wins.length === 2 && S.marks(r.st).count === 1);
    const held = S.keys(r.st, { key: "Escape", repeat: true });
    leg("ef1018f.3", held.taken === true && held.act === "close-all");
    const kept = S.closeAll(r.st);
    leg("ef1018f.4", J(kept.map((k) => k.kind)) === '["card"]' && r.st.wins.length === 0 && r.st.active === null && !S.marks(r.st).visible);
    leg("ef1018f.5", S.keys(r.st, { key: "Escape", repeat: true }).taken === false);
    /* Esc held works with the desk in front and in the showcase. */
    const d = rig(900, ["card", "intent"]);
    S.toDesk(d.st);
    leg("ef1018f.6", S.keys(d.st, { key: "Escape", repeat: true }).act === "close-all");
    S.fabPress(d.st, d.v);
    leg("ef1018f.7", S.keys(d.st, { key: "Escape", repeat: true }).act === "close-all" && d.st.show);
  }
  /* ef983w2 */
  {
    const r = rig(1280, ["card"]);
    leg("ef983w2.1", r.lay().mode === "alone");
    S.open(r.st, "category", "k1");
    const a = r.lay();
    leg("ef983w2.2", a.mode === "row" && at(a) === "card 68 150, category 652 150" && a.items.every((i) => i.y === 150));
    const x = a.items.map((i) => i.x);
    leg("ef983w2.3", x[1] - x[0] - 560 === 24 && x[0] === Math.round((1280 - (2 * 560 + 24)) / 2));
    const n = rig(900, ["card"]);
    S.open(n.st, "intent", "i1");
    leg("ef983w2.4", n.lay().mode === "alone" && n.st.active.kind === "intent" && up(n.st) === "intent");
  }
  /* ef983w4 */
  {
    const r = rig(1280, ["card", "intent", "category"]);
    S.bringForward(r.st, "card");
    leg("ef983w4.1", r.st.active.kind === "card" && r.st.hist[r.st.hist.length - 1].kind === "card");
    const order = [];
    r.fit();
    for (let i = 0; i < 3; i++) { S.f6(r.st, r.v); r.fit(); order.push(r.st.rest ? "desk" : r.st.active.kind); }
    leg("ef983w4.2", order.join() === "intent,category,desk");
    leg("ef983w4.3", r.st.wins.every((w) => w.min) && r.lay().mode === "alone");
    leg("ef983w4.4", S.f6(r.st, r.v) === true && r.st.show === true);
    S.keys(r.st, { key: "Escape", repeat: false });
    const one = rig(900, ["card", "intent"]);
    S.toDesk(one.st);
    leg("ef983w4.5", S.f6(one.st, one.v) === true && one.st.show === true && one.st.rest === true);
    /* One the person put away is passed over; one away for want of room is not. */
    const own = rig(1280, ["card", "intent", "category"]);
    S.bringUp(own.st, "intent"); own.fit(); S.minimise(own.st); own.fit(); S.bringForward(own.st, "card");
    const seen = [own.st.active.kind];
    for (let i = 0; i < 2; i++) { S.f6(own.st, own.v); own.fit(); seen.push(own.st.rest ? "desk" : own.st.active.kind); }
    leg("ef983w4.8", seen.join() === "card,category,desk");
    /* Closing the last showing editor leaves the desk in front. */
    const c = rig(1280, ["card", "intent"]);
    S.minimise(c.st);
    S.close(c.st);
    leg("ef983w4.6", c.st.rest === true && c.st.active.kind === "intent" && c.st.active.min === true);
    leg("ef983w4.7", S.f6(S.create()) === false);
  }
  /* ef983w5 */
  {
    const r = rig(1280, ["card", "intent"]);
    S.minimise(r.st);
    const seqBefore = r.st.wins.map((w) => w.seq).join();
    leg("ef983w5.1", S.alreadyOpen(r.st, "intent", "intent1") && !S.alreadyOpen(r.st, "intent", "i2") && !S.alreadyOpen(r.st, "category", "x"));
    S.open(r.st, "intent", "intent1");
    leg("ef983w5.2", r.st.active.kind === "intent" && r.st.wins.length === 2 && r.st.wins.map((w) => w.seq).join() === seqBefore);
    S.open(r.st, "card", "card1");
    leg("ef983w5.3", r.st.active.kind === "card" && r.st.wins.every((w) => !w.min));
    S.setDirty(r.st, "intent", true);
    S.open(r.st, "intent", "other");
    const w = r.st.wins.filter((x) => x.kind === "intent")[0];
    leg("ef983w5.4", r.st.wins.length === 2 && w.id === "other" && w.seq === 2 && r.st.active === w && w.dirty === false);
    /* From the desk, an open entry comes forward and the desk steps back. */
    const d = rig(1280, ["card", "intent"]);
    S.toDesk(d.st);
    S.open(d.st, "card", "card1");
    leg("ef983w5.5", !d.st.rest && d.st.active.kind === "card" && !d.st.active.min && S.marks(d.st).count === 1);
  }
  /* ef983b2: a narrow window. */
  {
    const r = rig(546, ["card", "intent"], 900);
    leg("ef983b2.1", r.lay().mode === "alone" && up(r.st) === "intent" && roomOf(r.st) === "card");
    const t = rig(546, ["card", "intent", "category"], 900);
    leg("ef983b2.2", up(t.st) === "category" && roomOf(t.st) === "card,intent");
    S.bringUp(t.st, "card"); t.fit();
    leg("ef983b2.3", up(t.st) === "card" && t.st.active.kind === "card" && roomOf(t.st) === "intent,category");
    leg("ef983b2.4", S.settle(t.st, { W: 200, w: 168 }) === false && up(t.st) === "card");
  }
  /* ef983b6 */
  {
    const r = rig(1280, ["card", "category"]);
    const side = (W) => { S.settle(r.st, view(W)); const a = S.layout(r.st, view(W)); return a.mode + " / " + r.st.active.kind + " / " + at(a); };
    const wide = side(1280), narrow = side(1000), again = side(1280);
    leg("ef983b6.1", wide === "row / category / card 68 150, category 652 150" && narrow === "alone / category / " && again === wide);
    leg("ef983b6.2", S.fits(view(1144 + 16)) === 2 && S.fits(view(1144 + 15)) === 1);
    leg("ef983b6.3", S.fits(view(1728 + 16)) === 3 && S.fits(view(1728 + 15)) === 2 && S.fits({ W: 1560 }) === 2 && S.fits({ W: 1559 }) === 1 && S.fits({ W: 60, w: 68 }) === 1);
  }
  /* ef983r1: the desk in front. */
  {
    const r = rig(546, ["card"], 900);
    S.toDesk(r.st);
    leg("ef983r1.1", r.st.rest && r.st.active.min && S.marks(r.st).visible && S.marks(r.st).count === 1);
    leg("ef983r1.2", r.lay().mode === "alone" && r.lay().items.length === 0);
    const t = rig(1280, ["card", "intent"]);
    S.toDesk(t.st);
    leg("ef983r1.3", t.lay().mode === "alone");
    S.openShow(t.st);
    S.pick(t.st, "card");
    leg("ef983r1.4", !t.st.rest && !t.st.show && t.st.active.kind === "card" && t.lay().mode === "alone" && S.showing(t.st).length === 1);
    S.bringUp(t.st, "intent");
    leg("ef983r1.5", t.lay().mode === "row" && S.marks(t.st).count === 0);
    const held = rig(1280, ["card", "intent"]);
    held.st.rest = true;
    leg("ef983r1.7", held.lay().mode === "alone");
    leg("ef983r1.6", S.toDesk(S.create()) === false && S.fabPress(S.create()) === false);
  }
  /* ef983t1 */
  {
    const r = rig(1280, ["card", "intent", "category"]);
    S.setDirty(r.st, "card", true); S.setDirty(r.st, "category", true);
    const kept = S.closeAll(r.st);
    leg("ef983t1.1", J(kept.map((k) => [k.kind, k.front])) === '[["category",true],["card",false]]');
    const c = rig(1280, ["card", "intent"]);
    leg("ef983t1.2", S.closeAll(c.st).length === 0 && c.st.wins.length === 0);
  }
  /* ef983d: no drag, nothing kept. */
  {
    const r = rig(1280, ["card", "intent"]);
    const before = J(r.st), a = J(r.lay()), b = J(r.lay());
    leg("ef983d.1", a === b && J(r.st) === before);
    const names = Object.keys(S).join(" ");
    leg("ef983d.2", !/drag|place|store|save|remember|glide/i.test(names.replace(/\blayout\b/, "")) && !("x" in r.st.wins[0]) && !("y" in r.st.wins[0]));
    const one = [546, 900, 1280, 1920].map((W) => S.layout(rig(W, ["card"]).st, view(W)).mode);
    leg("ef983d.3", one.every((m) => m === "alone"));
    /* The same window and the same state give the same places however the editors were opened. */
    const x = rig(1280, ["card", "intent"]), y = rig(1280, ["intent"]);
    S.open(y.st, "card", "card1");
    S.bringForward(y.st, "intent");
    leg("ef983d.4", at(x.lay()) === "card 68 150, intent 652 150" && y.lay().mode === "row");
  }
  /* efk: two windows of one kind, by key. */
  {
    const st = S.create(KINDS), v = (W) => Object.assign(view(W), { heights: { card: 500, "card-2": 500 } });
    S.open(st, "card", "c1");
    S.open(st, "card-2", "c2");
    const byKey = (lay) => lay.items.map((i) => i.key + " " + i.kind + " " + i.x + " " + i.y).sort().join(", ");
    leg("efk.1", st.wins.length === 2 && J(st.wins.map((r) => [r.key, r.kind, r.id])) === J([["card", "card", "c1"], ["card-2", "card", "c2"]])
      && st.active.key === "card-2" && S.kindOf("card-2") === "card" && S.kindOf("category") === "category");
    leg("efk.2", byKey(S.layout(st, v(1280))) === "card card 68 150, card-2 card 652 150");
    S.settle(st, v(900));
    leg("efk.3", S.layout(st, v(900)).mode === "alone" && up(st) === "card-2" && roomOf(st) === "card");
    leg("efk.4", S.find(st, "card", "c2") === st.wins[1] && S.find(st, "card", "c3") === null && S.alreadyOpen(st, "card-2", "c2") && !S.alreadyOpen(st, "card", "c2"));
    S.toDesk(st);
    S.fabPress(st, v(900));
    const k = S.keys(st, { key: "2", repeat: false });
    leg("efk.5", k.act === "pick" && k.key === "card-2" && k.kind === "card" && st.active.key === "card-2" && !st.active.min && st.wins[0].min);
    S.setDirty(st, "card-2", true);
    const kept = S.closeAll(st);
    leg("efk.6", J(kept.map((r) => [r.key, r.kind, r.id])) === J([["card-2", "card", "c2"]]));
  }
  /* efst: what the program puts away for want of room, and what brings it back. */
  {
    const r = rig(1280, ["card", "intent", "category"]);
    S.bringUp(r.st, "card"); r.fit();
    leg("efst.1", up(r.st) === "card,category" && roomOf(r.st) === "intent" && r.st.active.key === "card");
    leg("efst.2", r.fit() === false);
    /* The one in hand put away by the person: the most recent standing is in hand, and the one away for want of room stands beside it. */
    S.minimise(r.st); r.fit();
    leg("efst.3", up(r.st) === "intent,category" && r.st.active.key === "category" && r.st.wins[0].min && !r.st.wins[0].room);
    /* What the person put away never comes back by itself, whatever room there is. */
    S.drop(r.st, "intent");
    leg("efst.4", r.fit() === false && up(r.st) === "category" && S.settle(r.st, view(3840)) === false);
    S.close(r.st);
    leg("efst.5", r.st.rest && up(r.st) === "" && r.fit() === false);
    /* All put away by the person: nothing keeps the program's mark, and nothing returns. */
    const d = rig(900, ["card", "intent"]);
    S.toDesk(d.st);
    leg("efst.6", roomOf(d.st) === "" && S.settle(d.st, view(1920)) === false && up(d.st) === "");
    /* The edge held: one that does not fit goes at once, one that would fit again waits for the width to stand still. */
    const e = rig(1920, ["card", "intent", "category"]);
    const went = S.settle(e.st, view(1200), true) && up(e.st) === "intent,category", held = S.settle(e.st, view(1920), true) === false && up(e.st) === "intent,category";
    leg("efst.7", went && held && S.settle(e.st, view(1920)) === true && up(e.st) === "card,intent,category" && e.st.active.key === "category" && roomOf(e.st) === "");
    /* As many as fit, the most recent first. */
    S.settle(e.st, view(900));
    leg("efst.8", roomOf(e.st) === "card,intent" && S.settle(e.st, view(1280)) && up(e.st) === "intent,category");
    /* In the showcase nothing moves. */
    const s = rig(900, ["card", "intent", "category"]);
    S.openShow(s.st);
    leg("efst.9", s.st.show && S.settle(s.st, view(1920)) === false && roomOf(s.st) === "card,intent");
    /* The window that is no editor: put away and brought back by the same rule, never counted nor shown. */
    const p = rig(900, ["publish"], 800, ["publish"]);
    S.open(p.st, "card", "c1"); p.fit();
    leg("efst.10", up(p.st) === "card" && roomOf(p.st) === "publish" && !S.marks(p.st).visible && S.fabPress(p.st, p.v) === false);
    S.close(p.st);
    leg("efst.11", up(p.st) === "publish" && p.st.active.key === "publish" && !p.st.rest && roomOf(p.st) === "");
    S.open(p.st, "card", "c1"); p.fit(); S.open(p.st, "intent", "i1"); p.fit(); S.minimise(p.st);
    leg("efst.12", up(p.st) === "card" && p.st.active.key === "card" && S.editors(p.st).map((x) => x.key).join() === "card,intent");
    S.minimise(p.st);
    leg("efst.13", up(p.st) === "publish" && !p.st.rest);
    S.minimise(p.st);
    leg("efst.14", p.st.rest && p.fit() === false && S.marks(p.st).count === 2);
    S.fabPress(p.st, p.v);
    leg("efst.15", p.st.show && S.layout(p.st, p.v).items.map((i) => i.kind + (i.off ? " off" : "")).join() === "publish off,card,intent");
    const m = rig(1920, ["card", "intent", "category"]);
    S.bringForward(m.st, "card"); S.minimise(m.st);
    leg("efst.16", m.st.active.key === "category");
  }
  return out;
}

const base = legs(load(srcText), true);
base.forEach(([id, ok]) => check(ok, id));
check(new Set(base.map((b) => b[0])).size === base.length, "ef10x every leg id is its own");

/* ef10 PLANTS: one deciding line each, changed in a copy held in memory, every leg run on it; the legs that turn red are named. A
   plant that turns nothing red, or an occurrence that is not found exactly once, fails here. */
if (!PLANTS_OFF) {
  const PLANTS = [
    ["gap", "GAP = 24", "GAP = 12"],
    ["card-w", "CARD_W = 760", "CARD_W = 700"],
    ["edge", "EDGE = 8,", "EDGE = 4,"],
    ["band", "BAND = 36,", "BAND = 30,"],
    ["show-s", "SHOW_S = 0.5", "SHOW_S = 0.4"],
    ["show-gap", "SHOW_GAP = 28", "SHOW_GAP = 20"],
    ["fits", "Math.floor((view.W - 2 * EDGE + GAP) / (w + GAP))", "Math.floor((view.W - 2 * EDGE) / (w + GAP))"],
    ["fits-one", "return Math.max(1, Math.floor(", "return Math.max(0, Math.floor("],
    ["settle-lru", "const rec = st.hist.filter((r) => !r.min && r !== st.active)[0];", "const rec = last(st.hist.filter((r) => !r.min && r !== st.active));"],
    ["settle-mark", "rec.min = true; rec.room = true; moved = true;", "rec.min = true; moved = true;"],
    ["settle-back", "const rec = last(st.hist.filter((r) => r.room));", "const rec = null;"],
    ["settle-recent", "const rec = last(st.hist.filter((r) => r.room));", "const rec = st.hist.filter((r) => r.room)[0];"],
    ["settle-own", "const rec = last(st.hist.filter((r) => r.room));", "const rec = last(st.hist.filter((r) => r.min));"],
    ["settle-wait", "while (!wait && showing(st).length < n)", "while (showing(st).length < n)"],
    ["settle-still", "if (st.rest || st.show) return false;\n    const n", "if (st.rest) return false;\n    const n"],
    ["desk-clears", "r.min = true; r.room = false;", "r.min = true;"],
    ["row-centre", "x0 = Math.round((W - row) / 2);", "x0 = 0;"],
    ["row-top", "const top = Math.max(floor, Math.round((H - tall) / 2)), x0", "const top = floor, x0"],
    ["one-alone", "if (st.rest || up.length < 2)", "if (st.rest || up.length < 1)"],
    ["rest-alone", "if (st.rest || up.length < 2)", "if (up.length < 2)"],
    ["show-rows", "room: at.rows > 1 ? tall :", "room:"],
    ["show-scale", "most: SHOW_S, top: floor", "most: 9, top: floor"],
    ["show-ring", "st.showAt = list.indexOf(last(st.hist.filter((r) => away.indexOf(r) >= 0)));", "st.showAt = 0;"],
    ["show-arrows", "(st.showAt + (e.key === \"ArrowRight\" ? 1 : list.length - 1)) % list.length", "(st.showAt + 1) % list.length"],
    ["show-all", "const list = editors(st), n = list.length;", "const list = minimised(st), n = list.length;"],
    ["show-away", "if (minimised(st).length < 2) st.show = false;", "if (left < 2) st.show = false;"],
    ["show-off", "return i < 0 ? { key: r.key, kind: r.kind, off: true }", "return i < 0 ? { key: r.key, kind: r.kind, off: false, x: 0, y: 0 }"],
    ["fab-one", "if (list.length === 1) return bringUp(st, list[0].key);", "if (list.length === 1) return openShow(st);"],
    ["fab-all", "if (showing(st).length + list.length > fits(view)) return openShow(st);", "return openShow(st);"],
    ["fab-amber", "const unsaved = list.some((r) => r.dirty);", "const unsaved = st.wins.some((r) => r.dirty);"],
    ["fab-above", "above: list.length > 0 && !st.rest && !st.show,", "above: list.length > 0,"],
    ["min-next", "if (!next) return toDesk(st);", "if (!next) return false;"],
    ["min-next-recent", "const nextUp = (st) => last(st.hist.filter((r) => r !== st.active && !r.min))", "const nextUp = (st) => st.hist.filter((r) => r !== st.active && !r.min)[0]"],
    ["esc-held", "if (e.key === \"Escape\" && e.repeat) return { taken: true, act: \"close-all\" };", "if (e.key === \"Escape\" && e.repeat && st.show) return { taken: true, act: \"close-all\" };"],
    ["esc-short", "if (e.key === \"Escape\") { endShow(st); return { taken: true, act: \"leave\" }; }", "if (e.key === \"Escape\") { return { taken: true, act: \"leave\" }; }"],
    ["next-room", " || last(st.hist.filter((r) => r !== st.active && r.room));", ";"],
    ["f6-order", "st.wins.filter((r) => !r.min || r.room).sort((a, b) => a.seq - b.seq), i", "st.hist.filter((r) => !r.min || r.room), i"],
    ["f6-room", "st.wins.filter((r) => !r.min || r.room)", "st.wins.filter((r) => !r.min)"],
    ["f6-own", "st.wins.filter((r) => !r.min || r.room)", "st.wins.filter(() => true)"],
    ["f6-desk", "if (st.rest) return fabPress(st, view);", "if (st.rest) return false;"],
    ["close-next", "const next = nextUp(st);\n      st.active", "const next = last(st.wins);\n      st.active"],
    ["close-desk", "if (next) stand(next); else st.rest = true;", "if (next) stand(next);"],
    ["open-kind", "const w = byKey(st, key);\n    if (st.show) endShow(st);", "const w = null;\n    if (st.show) endShow(st);"],
    ["open-seq", "if (w.id !== id) { w.id = id; w.dirty = false; }", "if (w.id !== id) { w.id = id; w.dirty = false; w.seq = ++st.seq; }"],
    ["open-kinds", "if (st.kinds.indexOf(kind) < 0) return false;", ""],
    ["undo-order", "((a === st.active ? 0 : 1) - (b === st.active ? 0 : 1)) || (a.seq - b.seq)", "(a.seq - b.seq)"],
    ["undo-clean", "st.wins.filter((r) => r.dirty)\n      .sort", "st.wins\n      .sort"],
    ["key-by", "const byKey = (st, key) => st.wins.filter((r) => r.key === key)[0] || null;", "const byKey = (st, key) => st.wins.filter((r) => r.kind === kindOf(key))[0] || null;"],
    ["key-kind", "replace(/-[0-9]+$/, \"\")", "replace(/-x$/, \"\")"],
    ["key-row", "items: up.map((r, i) => ({ key: r.key, kind: r.kind, x: x0", "items: up.map((r, i) => ({ key: r.kind, kind: r.kind, x: x0"],
  ];
  const turned = {};
  for (const [tag, from, to] of PLANTS) {
    if (srcText.split(from).length !== 2) { turned[tag] = "marker:" + (srcText.split(from).length - 1); continue; }
    let red;
    try { red = legs(load(srcText.replace(from, () => to)), false).filter((l) => !l[1]).map((l) => l[0].split(".")[0]); }
    catch (e) { red = ["threw"]; }
    turned[tag] = red.length ? "red " + Array.from(new Set(red)).join("+") : "held";
  }
  const bad = Object.keys(turned).filter((k) => turned[k].indexOf("red") !== 0);
  check(bad.length === 0, "ef10 each deciding line planted turns a leg red: " + (bad.length ? "NOT RED " + J(bad.map((k) => k + "=" + turned[k])) : Object.keys(turned).length + " planted"));
  if (process.env.EDITOR_STACK_PLANTS === "list") Object.keys(turned).forEach((k) => process.stdout.write("       plant " + k + ": " + turned[k] + "\n"));
}

check(asserted + 1 === EXPECTED, "ef10e every leg ran: " + (asserted + 1) + " of " + EXPECTED + " assertion(s)");
process.stdout.write("editor-stack: " + asserted + " assertion(s), " + failed + " failure(s)\n");
process.exit(failed ? 1 : 0);
