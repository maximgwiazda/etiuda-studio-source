"use strict";
/* NEXT REPLIES, A DIAGRAM EDITED WHERE IT STANDS. One ground holds every tree, each from its first reply at the left, drawn as the desk draws
   its next replies: the title on the ground, the words in a box under it with the category down its edge, and a line from a dot on the box
   to the next title. A tree is no thing of its own: every act writes the `next` lists of the replies it touches and nothing else, all of
   them in one write (API.saveLinks), and one Undo gives all of them back.
   One function of the names of ui/app.js it reads, called once by ui/app.js before boot; the names it returns are bound there under
   their own, and NR_ACTS joins the act table. */
(window.STUDIO_SCREENS = window.STUDIO_SCREENS || {}).nextReplies = function (core) {
  const {
    $, ACTS, API, CTX_KINDS, I, S, T, announce, cardEditMany, catalogMoving, cardNameField, cards, ctxBad, ctxRow, cutSoon, deskSay, deskSet, dotOf, errOf, errText, EDS, edsHere, esc, firstText, flush,
    hitHtml, keyLabel, linksTook, lookOf, mPlay, mStill, mTier, markOf, nameStart, naming, nextIds, nextStarts, nextTeam, onDir, onScreen, paint, paintRail, paintStatus,
    paintUndo, plBound, ptHeadFit, repliesOf, savedCard, seeHtml, shaped, shown, tell, testNow, text, titleShown, tookTheirs, touchRail, undoOffer, unUndo, worded
  } = core;
  const C = window.STUDIO_T.C, NB = String.fromCharCode(160);
  /* a reply's width, the gaps between columns, replies and trees, where the ground starts, the title's middle, and how far it can be seen from */
  const W = 340, GX = 96, GY = 24, TREE = 60, TOP = 78, LEFT = 28, HEAD = 14, DESK_KEYS = 4, IDEAS = 2, FAR = 0.56, LEAST = 0.1, HITS = 80;
  const NEW = "~";   /* the place a reply is being chosen for */

  /* ---- what the page holds: one catalog's, kept until that catalog is closed ------------------------------------------------- */

  /** `x`, `y`, `z` are the view; `hand` the key of the reply in hand; `order` the trees as they stand and `loose` the first replies with nothing
   *  after them yet; `pin` a tree put down by hand, `tops` the heights the others keep, `keep` a tree's own heights after something was carried
   *  out of it; `open` the repeats shown in place; `slot` the place being filled, `line` the line pressed, `lift` the reply lifted by the keys;
   *  `back` the acts Undo gives back, newest last. */
  const fresh = (dir) => ({ dir, back: [], hand: "", x: LEFT, y: TOP, z: 1, pin: new Map(), tops: new Map(), keep: new Map(), order: [], loose: [], open: new Set(),
    sug: false, slot: null, line: null, lift: null, hint: null, m: null, q: "", hits: [], at: 0, was: null, from: null, empty: false, said: false, none: false });
  const kept = new Map();
  let P = fresh("");
  /** The catalog on screen's own state. */
  function take() {
    const dir = S.open ? S.open.dir : "";
    if (P.dir !== dir) { P = kept.get(dir) || fresh(dir); kept.set(dir, P); }
    return P;
  }
  const nrForget = (dir) => { kept.delete(dir); if (P.dir === dir) P = fresh(""); };
  function nrMoved(from, to) {
    const p = kept.get(from);
    if (p) { kept.delete(from); p.dir = to; kept.set(to, p); }
    waiting.forEach((j) => { if (j.dir === from) j.dir = to; });
  }

  /* ---- the replies as the draft has them, read once for a drawing or an act --------------------------------------------------- */

  let ix = { by: new Map(), to: new Map(), into: new Map() };
  function read() {
    const by = new Map(cards().map((c) => [c.id, c])), to = new Map(), into = new Map();
    by.forEach((c, id) => {
      const l = nextIds(c).filter((t, i, a) => a.indexOf(t) === i);
      to.set(id, l);
      l.forEach((t) => { if (t === id) return; if (!into.has(t)) into.set(t, []); into.get(t).push(id); });
    });
    ix = { by, to, into };
  }
  const cardOf = (id) => ix.by.get(id) || null;
  const live = (id) => { const c = cardOf(id); return !!c && !c.retired; };
  /** Every reply a reply leads to, in its order, one that is gone and the reply itself included, so no list loses one of them. */
  const to = (id) => (ix.to.get(id) || []).slice();
  const into = (id) => ix.into.get(id) || [];
  const named = (id) => { const c = cardOf(id); return c ? titleShown(c) : T("A deleted reply"); };
  /** Everything a reply brings with it. */
  function reach(id) {
    const seen = new Set([id]), todo = [id];
    while (todo.length) (ix.to.get(todo.pop()) || []).forEach((t) => { if (!seen.has(t)) { seen.add(t); todo.push(t); } });
    seen.delete(id);
    return seen;
  }
  const keyOf = (tree, id) => tree + "|" + id, idOf = (k) => String(k || "").split("|")[1] || "";
  const repliesN = (n) => C(n, "{N} reply", "{N} replies"), timesN = (n) => C(n, "{N} time", "{N} times");
  const bound = (draw) => plBound(draw);

  /* ---- the trees ---------------------------------------------------------------------------------------------------------------- */

  /** The first replies in the order they stand: the catalog's, and a tree made or moved here keeps the place it was given. */
  function rootsNow() {
    const starts = nextStarts(P.order).map((c) => c.id), hint = P.hint;
    P.loose = P.loose.filter((id) => cardOf(id) && !into(id).length && starts.indexOf(id) < 0);
    P.hint = null;
    const now = starts.concat(P.loose), out = P.order.filter((id) => now.indexOf(id) >= 0);
    now.filter((id) => out.indexOf(id) < 0).forEach((id) => {
      const on = reach(id);
      if (!P.pin.has(id) && P.pin.size) {
        /* a reply put before a tree that was put down by hand keeps that tree where it is; one that left such a tree stays where it stood */
        const k = [...P.pin.keys()].find((x) => now.indexOf(x) < 0 && on.has(x)), n = P.m && P.m.nodes.find((x) => x.id === id && P.pin.has(x.tree));
        if (k) P.pin.set(id, [P.pin.get(k)[0] - W - GX, P.pin.get(k)[1]]); else if (n) P.pin.set(id, [n.x, n.y]);
      }
      let at = -1;
      if (hint && hint.id === id) at = out.indexOf(hint.before) < 0 ? hint.at : out.indexOf(hint.before);
      if (at < 0) {
        const gone = P.order.find((x) => now.indexOf(x) < 0 && on.has(x));
        if (gone) { const later = P.order.slice(P.order.indexOf(gone)).find((x) => out.indexOf(x) >= 0); at = later ? out.indexOf(later) : out.length; }
      }
      if (at < 0 && P.m) { const n = P.m.nodes.find((x) => x.id === id), i = n ? out.indexOf(n.tree) : -1; if (i >= 0) at = i + 1; }
      if (at < 0) { const next = starts.slice(starts.indexOf(id) + 1).find((x) => out.indexOf(x) >= 0); at = next ? out.indexOf(next) : out.length; }
      out.splice(at, 0, id);
    });
    [...P.pin.keys()].forEach((k) => { if (now.indexOf(k) < 0) P.pin.delete(k); });
    P.order = out;
    return out;
  }

  /** One tree: its replies once each, the links between them and the column each stands in. A reply whose own next replies are drawn in full
   *  above is folded here, with how many follow it. */
  function treeOf(root, full, team) {
    const s = P.slot && P.slot.tree === root ? P.slot : null, top = s && s.kind === "before" ? NEW : root, seen = new Map(), links = [], stack = new Set(), post = [];
    const nexts = (id) => {
      if (id === NEW) return s && s.kind === "line" ? [s.to] : top === NEW ? [root] : [];
      const l = to(id);
      if (s && s.from === id) { if (s.kind === "after") l.splice(s.at, 0, NEW); if (s.kind === "line") l.splice(l.indexOf(s.to), 1, NEW); }
      return l;
    };
    const go = (id) => {
      const l = nexts(id), again = id !== root && id !== NEW && l.length > 0 && full.has(id);
      const fold = again && !P.open.has(keyOf(root, id)) && !(s && s.from === id);
      const n = { key: keyOf(root, id), id, tree: root, kids: [], outs: [], col: 0, fold: fold ? reach(id).size : 0, again: again && !fold };
      seen.set(id, n);
      if (fold) { post.push(id); return; }
      if (l.length) full.add(id);
      stack.add(id);
      l.forEach((t) => { const a = { from: id, to: t, tree: root, back: stack.has(t), n: team.n(id, t) }; links.push(a); n.outs.push(a); if (!seen.has(t)) go(t); });
      stack.delete(id);
      post.push(id);
    };
    go(top);
    /* a reply stands one column past the last reply that leads to it; a line back moves nothing */
    post.slice().reverse().forEach((id) => { const n = seen.get(id); n.outs.forEach((a) => { if (!a.back) { const m = seen.get(a.to); m.col = Math.max(m.col, n.col + 1); } }); });
    const lead = new Map();
    seen.forEach((n) => n.outs.forEach((a) => { if (!a.back && seen.get(a.to).col === n.col + 1 && !lead.has(a.to)) lead.set(a.to, n); }));
    lead.forEach((p, id) => { if (id !== top) { seen.get(id).up = p.id; } });
    seen.forEach((n) => n.outs.forEach((a) => { const m = seen.get(a.to); if (m.up === n.id && n.kids.indexOf(m) < 0) n.kids.push(m); }));
    if (P.sug) [...seen.values()].forEach((n) => {
      if (n.id === NEW || n.fold || !live(n.id)) return;
      team.of(n.id).slice(0, IDEAS).forEach((q) => {
        const a = { from: n.id, to: q.to, tree: root, sug: true, n: q.n };
        links.push(a); n.outs.push(a);
        if (seen.has(q.to)) { a.back = seen.get(q.to).col <= n.col; return; }
        a.ghost = { key: root + "|" + q.to + "|" + n.id, id: q.to, tree: root, kids: [], outs: [], col: n.col + 1, sug: true, from: n.id, n: q.n };
        n.kids.push(a.ghost);
      });
    });
    const all = [], walk = (n) => { all.push(n); n.kids.forEach(walk); };
    walk(seen.get(top));
    return { root, top: seen.get(top), all, links, seen };
  }
  const alone = (id) => { const n = { key: keyOf(id, id), id, tree: id, kids: [], outs: [], col: 0 }; return { root: id, top: n, all: [n], links: [], seen: new Map([[id, n]]) }; };
  const ideasFor = (team) => { const from = new Set(); let n = 0; team.list.forEach((p) => { if (from.has(p.from) || !live(p.from)) return; from.add(p.from); n += team.of(p.from).slice(0, IDEAS).length; }); return n; };
  function modelNow() {
    const team = nextTeam(), full = new Set(), roots = rootsNow(), trees = [], s = P.slot;
    roots.forEach((r, i) => { if (s && s.kind === "start" && s.at === i) trees.push(alone(NEW)); trees.push(treeOf(r, full, team)); });
    if (s && s.kind === "start" && s.at >= roots.length) trees.push(alone(NEW));
    const drawn = new Set(trees.flatMap((t) => t.all.map((n) => n.id))), words = wordsNow();
    /* what a search finds that stands in no tree is at the foot of the ground, so that a tree can begin with it */
    if (words.length) cards().filter((c) => !drawn.has(c.id) && !c.retired && has(c, words)).slice(0, 8).forEach((c) => { trees.push(Object.assign(alone(c.id), { found: true })); });
    /* and what the team copies one after the other outside every tree, dotted, as a tree that could be */
    if (P.sug && !words.length) {
      const left = new Map();
      team.list.forEach((p) => { if (!drawn.has(p.from) && live(p.from)) left.set(p.from, (left.get(p.from) || 0) + p.n); });
      [...left].sort((a, b) => b[1] - a[1]).forEach(([id]) => {
        if (drawn.has(id) || !team.of(id).length) return;
        const t = treeOf(id, full, team);
        t.idea = true;
        t.all.forEach((n) => { drawn.add(n.id); n.idea = true; });
        trees.push(t);
      });
    }
    const nodes = trees.flatMap((t) => t.all), links = trees.flatMap((t) => t.links);
    return { trees, nodes, links, byKey: new Map(nodes.map((n) => [n.key, n])), ideas: ideasFor(team) };
  }

  /* ---- their places ------------------------------------------------------------------------------------------------------------- */

  /** Every reply's place, from the heights the page gave them: the trees one under another, a title level with the first that follows it.
   *  A tree put down by hand stands where it was let go, or on the nearest free ground, and moves no other. */
  function placeAll(m) {
    let y = 0;
    const idea = m.trees.find((t) => t.idea), found = m.trees.find((t) => t.found), pinned = [], done = [];
    const set = (t, X, Y) => {
      const own = P.keep.get(t.root), put = (n, y0) => {
        n.x = X + n.col * (W + GX); n.y = y0;
        let c = y0;
        n.kids.forEach((k) => { c = put(k, Math.max(c, Y + ((own && own.get(k.key)) || 0))) + GY; });
        return Math.max(y0 + n.h, n.kids.length ? c - GY : y0);
      };
      t.x = X; t.y = Y;
      const foot = tie(t, put(t.top, Y));
      t.h = foot - Y;
      return foot;
    };
    m.trees.forEach((t) => {
      const at = pinOf(t);
      if (at) { pinned.push([t, at]); return; }
      if ((t === idea || t === found) && y) y += 34;
      y = Math.max(y, P.tops.get(t.root) || 0);
      y = set(t, 0, y) + TREE;
      done.push(t);
    });
    pinned.forEach(([t, at]) => {
      set(t, at[0], at[1]);
      const free = freeFor(t.all, done, at[0], at[1], t.links);
      if (free[0] !== at[0] || free[1] !== at[1]) set(t, free[0], free[1]);
      done.push(t);
    });
    m.X0 = Math.min(0, ...m.nodes.map((n) => n.x)); m.Y0 = Math.min(0, ...m.nodes.map((n) => n.y));
    m.W = Math.max(W, ...m.nodes.map((n) => n.x + W)); m.H = Math.max(60, ...m.trees.map((t) => t.y + t.h));
  }
  const pinOf = (t) => {
    if (t.root === NEW) return (P.slot && P.slot.xy) || null;
    const p = P.pin.get(t.root);
    return p && t.top.id === NEW ? [p[0] - W - GX, p[1]] : p || null;
  };
  /** The trees that stand one under another keep their heights when something is put down or taken out by hand. */
  const holdTops = () => { if (P.m) P.m.trees.forEach((t) => { if (P.order.indexOf(t.root) >= 0 && !P.pin.has(t.root)) P.tops.set(t.root, t.y); }); };
  /** What stood after a reply that was carried off keeps its place too, until its own tree is changed again. */
  const holdTree = (id) => {
    const t = P.m && P.m.trees.find((x) => x.seen.has(id) && x.root !== id && P.order.indexOf(x.root) >= 0);
    if (t) P.keep.set(t.root, new Map(t.all.map((n) => [n.key, n.y - t.y])));
  };
  const letTrees = (ids) => { if (P.m) P.m.trees.forEach((t) => { if (ids.some((id) => t.seen.has(id))) P.keep.delete(t.root); }); };
  /** The nearest place to (x, y) where these replies cover no other reply and no line; `ns` stand now where they were measured, the first
   *  at (x, y). */
  function freeFor(ns, trees, x, y, own) {
    const o = ns[0], me = ns.map((n) => [n.x - o.x, n.y - o.y, n.h]), moved = new Set(ns);
    const at = trees.flatMap((t) => t.all.filter((n) => !moved.has(n))), pts = trees.flatMap((t) => t.links.filter((a) => !moved.has(a.B) && !moved.has(a.A)).flatMap((a) => a.pts));
    const mine = (own || []).flatMap((a) => a.pts).map((p) => [p[0] - o.x, p[1] - o.y]);
    const free = (X, Y) => me.every(([a, b, h]) => at.every((n) => X + a > n.x + W + 24 || X + a + W + 24 < n.x || Y + b > n.y + n.h + 16 || Y + b + h + 16 < n.y)
        && pts.every((p) => p[0] < X + a - 12 || p[0] > X + a + W + 12 || p[1] < Y + b - 8 || p[1] > Y + b + h + 8))
      && mine.every((p) => at.every((n) => X + p[0] < n.x - 6 || X + p[0] > n.x + W + 6 || Y + p[1] < n.y - 6 || Y + p[1] > n.y + n.h + 6));
    if (free(x, y)) return [x, y];
    for (let k = 1; k < 90; k++) {
      const d = k * 20, l = [];
      for (let i = -k; i <= k; i++) { const e = i * 20; l.push([e, -d], [e, d], [-d, e], [d, e]); }
      const c = l.sort((a, b) => Math.hypot(a[0], a[1]) - Math.hypot(b[0], b[1])).find((q) => free(x + q[0], y + q[1]));
      if (c) return [Math.round(x + c[0]), Math.round(y + c[1])];
    }
    return [x, Math.max(...at.map((n) => n.y + n.h)) + TREE];
  }

  /* ---- the lines, the desk's own (its src/modules/lanes.js) ---------------------------------------------------------------------- */

  /** One tree's lines from where its replies stand: a dot for each on the edge of the box, as the desk spaces them, and the title it ends at. */
  function tie(t, foot) {
    let lane = 0;
    t.links.forEach((a) => {
      a.A = t.seen.get(a.from); a.B = a.ghost || t.seen.get(a.to);
      a.x0 = a.A.x + W; a.y0 = portY(a.A, a.A.outs.indexOf(a)); a.x1 = a.B.x - 1; a.y1 = a.B.y + HEAD;
    });
    t.links.forEach((a) => {
      if (a.back) {
        a.lane = Math.max(...t.all.filter((n) => n.col >= a.B.col && n.col <= a.A.col).map((n) => n.y + n.h)) + 18 + 11 * lane++;
        foot = Math.max(foot, a.lane + 4);
      }
      wire(a, t);
    });
    return foot;
  }
  function portY(n, i) {
    const k = n.outs.length, h = n.h - n.bt;
    return n.y + n.bt + Math.min(20, h / 2) + (k > 1 ? i * Math.min(20, Math.max(0, h - 40) / (k - 1)) : 0);
  }
  const r1 = (v) => Math.round(v * 10) / 10;
  /** The line of one link. One column on it is the desk's curve; further on it runs between the replies it passes; back, under them. */
  function wire(a, t) {
    const { x0, y0, x1, y1 } = a, e = x1 - 7;
    let d;
    if (a.back) {
      const L = a.lane;
      d = `M${x0} ${y0}C${x0 + 40} ${y0},${x0 + 40} ${L},${x0} ${L}L${x1} ${L}C${x1 - 28} ${L},${x1 - 28} ${y1},${e} ${y1}`;
      a.mid = [(x0 + x1) / 2, L];
    } else if (a.B.col - a.A.col > 1) {
      const boxes = t.all.filter((n) => n.col > a.A.col && n.col < a.B.col), clear = (y) => boxes.every((b) => y < b.y - 6 || y > b.y + b.h + 6), off = (y) => Math.abs(y - y0) + Math.abs(y - y1);
      const y = [y0, y1].concat(boxes.flatMap((b) => [b.y - 8, b.y + b.h + 8])).filter(clear).sort((p, q) => off(p) - off(q))[0], g = GX - 14, xa = x0 + g, xb = x1 - g;
      d = `M${x0} ${y0}C${x0 + g * 0.55} ${y0},${xa - g * 0.55} ${y},${xa} ${y}L${xb} ${y}C${xb + g * 0.55} ${y},${e - g * 0.55} ${y1},${e} ${y1}`;
      a.mid = [(xa + xb) / 2, y];
    } else {
      const dx = Math.max(40, (x1 - x0) * 0.55);
      d = `M${x0} ${y0}C${x0 + dx} ${y0},${x1 - dx} ${y1},${e} ${y1}`;
      a.mid = [(x0 + x1) / 2 - 3, (y0 + y1) / 2];
    }
    a.d = d.replace(/\d+\.\d+/g, (v) => r1(+v));
    a.pts = pointsOf(d);
  }
  /** Points along a line, for what must not stand on it and for the hand that comes near it. */
  function pointsOf(d) {
    const out = [];
    let at = [0, 0];
    d.replace(/([MCL])([^MCL]*)/g, (_, c, v) => {
      const q = v.trim().split(/[ ,]+/).map(Number);
      if (c === "M") { at = q; out.push(q); return; }
      for (let i = 1; i <= 8; i++) {
        const u = i / 8, w = 1 - u;
        out.push(c === "L" ? [at[0] + (q[0] - at[0]) * u, at[1] + (q[1] - at[1]) * u]
          : [0, 1].map((k) => w * w * w * at[k] + 3 * w * w * u * q[k] + 3 * w * u * u * q[2 + k] + u * u * u * q[4 + k]));
      }
      at = c === "L" ? q : [q[4], q[5]];
    });
    return out;
  }
  /** How far a point is from a line. */
  function apart(pts, x, y) {
    let least = Infinity;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], dx = pts[i][0] - a[0], dy = pts[i][1] - a[1], l = dx * dx + dy * dy, u = l ? Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / l)) : 0;
      least = Math.min(least, Math.hypot(a[0] + u * dx - x, a[1] + u * dy - y));
    }
    return least;
  }

  /* ---- the markup ------------------------------------------------------------------------------------------------------------------ */

  const wordsNow = () => String(S.q || "").trim().toLowerCase().split(/\s+/).filter(Boolean);
  const has = (c, words) => !!c && words.every((w) => Object.keys(c.title || {}).some((l) => text(c.title, l).toLowerCase().indexOf(w) >= 0));
  /* A reply's first words as the desk writes them, kept while neither the reply nor what they are written from changes: the desk's own writer
     is asked for every reply on the ground at each drawing. */
  const saysKept = new WeakMap();
  let saysOf = "";
  function saysHtml(c) {
    const was = saysKept.get(c);
    if (was && was.of === saysOf && was.body === c.body && was.shape === c.bodyShape && was.lock === c.lockLang) return was.html;
    const set = deskSet(c), L = set ? set.X.cardLang(set.m, set.ctx.langs, shown()[0]) : shown()[0], r = shaped(c) ? repliesOf(c) : null, b = (r ? r.blocks[0].text : c.body) || {};
    const html = seeHtml((text(b, L) || firstText(b)).replace(/\s+/g, " ").trim(), L, set, (n, w) => (w ? "<u>" + esc(w) + "</u>" : ""));
    if (set) saysKept.set(c, { of: saysOf, body: c.body, shape: c.bodyShape, lock: c.lockLang, html });   /* the desk's writer loads on the first ask, and nrFollow then draws again */
    return html;
  }
  const tool = (act, icon, say) => '<button type="button" class="nrn-t" data-act="' + act + '" tabindex="-1" title="' + esc(say) + '" aria-label="' + esc(say) + '">' + I(icon) + "</button>";
  const plus = (act, cls, style, tip, said) => '<button type="button" class="nrn-add' + cls + '" data-act="' + act + '" tabindex="-1"' + (style ? ' style="' + style + '"' : "")
    + ' title="' + esc(tip) + '" aria-label="' + esc(said) + '">' + I("add") + "</button>";
  function nodeHtml(n) {
    if (n.id === NEW) return '<div class="nrn slot" data-k="' + esc(n.key) + '"' + (P.empty ? ' data-act="nr-start" role="button" tabindex="0"' : "") + "><span>"
      + esc(P.empty ? T("Choose the first reply") : T("The reply you choose")) + "</span></div>";
    const c = cardOf(n.id), words = wordsNow(), q = words.join(" "), root = n.id === n.tree && !n.sug, loose = root && !n.outs.length, k = n.outs.length, on = n.key === P.hand;
    const cls = ["nrn", on && "hand", (!c || c.retired) && "ret", n.sug && "sug", n.idea && "idea", (loose || (n.idea && root)) && "loose", q && !has(c, words) && "dim",
      P.lift && P.lift.key === n.key && "lift", root && "root"].filter(Boolean).join(" ");
    const look = c ? lookOf(c.shelf) : null, parts = shaped(c) ? ((repliesOf(c) || {}).blocks || []).length : 0;
    const quiet = !c ? T("Agents do not see it") : c.retired ? T("Retired, so agents do not see it") : "";
    return '<div class="' + cls + '" role="treeitem" aria-level="' + (n.col + 1) + '" aria-selected="' + on + '" tabindex="' + (on ? 0 : -1) + '" data-ctx="nrn" data-where="next" data-k="' + esc(n.key)
      + '" data-id="' + esc(n.id) + '"' + (look ? ' data-ec="' + look.hue + '"' : "") + ">"
      + '<div class="nrn-h"><kbd class="nrk" hidden></kbd>' + (c ? dotOf(c.shelf) : "")
      + (on && c && naming("next", c.id) ? cardNameField(c) : '<span class="tt">' + (c ? hitHtml(titleShown(c), q) : esc(named(n.id))) + "</span>" + (c && c.commits ? markOf() : "")) + "</div>"
      + '<div class="nrn-b"' + (k > 4 ? ' style="min-height:' + (40 + (k - 1) * 13) + 'px"' : "") + ">" + (parts > 1 ? '<span class="nrn-p">1/' + parts + "</span>" : "")
      + (quiet ? '<div class="nrn-w said">' + esc(quiet) + "</div>" : '<div class="nrn-w">' + saysHtml(c) + "</div>") + "</div>"
      + '<span class="nrn-tools">' + (n.sug ? tool("nr-yes", "add", T("Add")) + tool("nr-no", "close", T("Dismiss"))
        : (c ? tool("nr-edit", "edit", T("Edit")) : "") + (n.idea || (loose && P.loose.indexOf(n.id) < 0) ? "" : tool("nr-off", "close", T("Take off the diagram")))) + "</span>"
      + (n.fold ? '<button type="button" class="nrn-more" data-act="nr-open" tabindex="-1" title="' + esc(bound(() => T("What follows is drawn in full further up. Show it here too."))) + '">+' + n.fold + "</button>" : "")
      + (n.sug || !live(n.id) || n.fold ? "" : plus("nr-add", "", k ? "bottom:-12px" : "", k ? T("Add a branch, or drag to a reply") : T("Add the next reply, or drag to one"), T("Add a reply after it")))
      + (root && live(n.id) ? plus("nr-pre", " pre", "", T("Add a reply before it"), T("Add a reply before it")) : "") + "</div>";
  }
  const arrow = (x, y) => `M${r1(x - 1)} ${r1(y)}l-9 -4.5v9z`;
  function linesHtml(m) {
    const lines = m.links.map((a, i) => {
      const made = a.from === NEW || a.to === NEW;
      return '<g class="nrl' + (a.sug ? " sug" : "") + (made ? " new" : "") + (P.line && P.line.i === i ? " held" : "") + '" data-i="' + i + '"><path class="a" d="' + a.d + '"/><path class="h" d="' + arrow(a.x1, a.y1)
        + '"/><path class="hit" d="' + a.d + '"/>' + (a.sug || made ? "" : '<g class="mid" transform="translate(' + r1(a.mid[0]) + " " + r1(a.mid[1]) + ')"><g class="mg"><title>' + esc(T("Add a reply between"))
        + '</title><circle r="16" class="big"/><circle r="10.5"/><path d="M-4.5 0h9M0 -4.5v9"/></g></g>') + "</g>";
    }).join("");
    const dots = m.nodes.map((n) => n.outs.map((a) => '<circle class="p' + (a.sug ? " sug" : "") + '" cx="' + r1(a.x0) + '" cy="' + r1(a.y0) + '" r="' + (n.outs.length > 4 ? 5 : 6) + '"/>').join("")).join("");
    return { lines, dots };
  }
  function headHtml(m) {
    const n = wordsNow().length ? P.hits.length : 0, step = (act, icon, say) => '<button type="button" class="btn sm icon" data-act="' + act + '" title="' + esc(say) + '" aria-label="' + esc(say) + '">' + I(icon) + "</button>";
    return '<div class="rc-head"><h1>' + esc(T("Next replies")) + "</h1>"
      + (m.ideas && !P.empty ? '<button type="button" class="fchip" data-act="nr-sug" aria-pressed="' + P.sug + '" title="' + esc(bound(() => T("Replies the team already copies one after the other"))) + '"><i class="dot w"></i><span class="fl">'
        + esc(T("Suggested ##next")) + " <b>" + m.ideas + "</b></span></button>" : "")
      + (P.empty ? "" : '<p class="nr-how">' + esc(T("Drag the background to move the view.")) + "</p>") + (S.err ? '<span class="nr-err" role="alert">' + esc(errText()) + "</span>" : "")
      + '<span class="rc-acts"><button type="button" class="btn sm" id="nrSize" data-act="nr-full" hidden></button>'
      + (n ? '<span class="rc-shown">' + esc(T("{N} of {TOTAL}", { N: P.at + 1, TOTAL: n })) + "</span>" + step("nr-prev", "move-up", T("Previous match")) + step("nr-next", "move-down", T("Next match")) : "")
      + (cards().some((c) => !c.retired) && !P.empty ? '<button type="button" class="btn sm" data-act="nr-start" aria-label="' + esc(T("Add a first reply")) + '">' + I("add") + '<span class="lb">' + esc(T("Add a first reply")) + "</span></button>" : "") + "</span></div>";
  }

  /* ---- the page --------------------------------------------------------------------------------------------------------------------- */

  const view = () => $("#nrView"), world = () => $("#nrWorld"), page = () => document.querySelector(".nr");
  const here = () => S.screen === "project" && S.section === "paths" && !!view();
  const elOf = (k) => { const n = P.m && P.m.byKey.get(k); return (n && n.el) || null; };
  function paintNext() {
    onScreen("paths");
    if (!S.open) return;
    take();
    const main = $("#main");
    main.classList.add("nr-on");
    if (!view()) {
      main.innerHTML = '<div class="nr" data-dg-skip><div class="nr-view" id="nrView" data-ctx="nrg"><div class="nr-world" id="nrWorld" role="tree" aria-label="' + esc(T("Next replies")) + '"></div></div><div class="nr-top" id="nrTop"></div></div>';
      P.m = null;
    }
    if (P.q === String(S.q || "")) { draw(); return; }
    P.q = String(S.q || ""); P.at = 0; P.slot = null; P.line = null;
    draw();
    if (P.hits[0]) take1(P.hits[0], { focus: false, mid: true });
  }
  /** Another page is drawn in its place: the ground's own marks on the pane, the bubble and what the hand holds go with it. */
  function nrLeave() {
    const main = $("#main");
    if (!main || !main.classList || !main.classList.contains("nr-on")) return;
    main.classList.remove("nr-on");
    letGo(); bubOff();
    core.ceUnhand();
  }
  /** The ground as it now is. Replies that were there glide to their new places and what is new comes in, so a change is seen as one. */
  function draw(o) {
    const w = world(), still = !!(o && o.still);
    if (!w) return;
    onScreen("paths");
    read();
    cancelAnimationFrame(P.tw || 0);
    const had = new Map(), wires = new Set(), act = document.activeElement, back = act && act.closest && act.closest("#nrWorld") && !act.matches("input");
    if (P.m) { P.m.nodes.forEach((n) => had.set(n.key, [n.x, n.y])); P.m.links.forEach((a) => wires.add(a.from + ">" + a.to)); }
    const test = testNow(), draft = S.open.draft;
    saysOf = JSON.stringify([shown()[0], test, new Date().setHours(0, 0, 0, 0), draft.variables, draft.greet, draft.langs]);
    /* with no tree at all the ground asks for its first reply, and shows what the team already copies */
    const none = !nextStarts().length && !P.loose.length, asked = P.slot && P.slot.kind === "start";
    P.empty = false;
    if (!none) P.said = false;
    if (none && !wordsNow().length) { P.sug = true; if (!P.slot && cards().some((c) => !c.retired)) { P.empty = true; P.slot = { kind: "start", tree: NEW, at: 0 }; } } else if (P.none) P.sug = false;
    P.none = none;
    const m = modelNow();
    if (P.empty && !asked) P.slot = null;
    const words = wordsNow(), first = new Set();
    P.hits = words.length ? m.nodes.filter((n) => n.id !== NEW && !n.sug && has(cardOf(n.id), words) && !first.has(n.id) && first.add(n.id)).map((n) => n.key) : [];
    if (P.hand && !m.byKey.has(P.hand)) { const n = m.nodes.find((x) => x.id === idOf(P.hand) && !x.sug); P.hand = n ? n.key : ""; }
    w.innerHTML = '<svg class="nr-svg" aria-hidden="true"><g id="nrLines"></g></svg>' + m.nodes.map(nodeHtml).join("") + '<svg class="nr-svg up" aria-hidden="true"><g id="nrDots"></g><g id="nrAim"></g></svg>';
    w.classList.remove("far");
    const els = w.querySelectorAll(".nrn");
    m.nodes.forEach((n, i) => { n.el = els[i]; });
    P.m = m;
    if (P.line) { const i = m.links.findIndex((a) => a.from === P.line.from && a.to === P.line.to && a.tree === P.line.tree); if (i < 0) P.line = null; else P.line.i = i; }
    keysPaint();
    /* every height is read before any is written, so the page lays the ground out once */
    m.nodes.forEach((n) => { const b = n.el.querySelector(".nrn-b"); n.h = n.el.offsetHeight; n.bt = b ? b.offsetTop : 32; });
    m.nodes.forEach((n) => {
      n.el.style.setProperty("--fl", Math.max(1, Math.floor((n.h - 12) / 30)));
      const add = n.outs.length ? null : n.el.querySelector(".nrn-add:not(.pre)");
      if (add) add.style.top = n.bt + Math.min(20, (n.h - n.bt) / 2) - 11 + "px";
    });
    placeAll(m);
    m.nodes.forEach((n) => { n.el.style.transform = "translate(" + n.x + "px," + n.y + "px)"; });
    const L = linesHtml(m);
    $("#nrLines").innerHTML = L.lines; $("#nrDots").innerHTML = L.dots;
    m.lineEls = [...document.querySelectorAll("#nrLines .nrl")];
    if (!P.hand) { const n = m.nodes.find((x) => x.id !== NEW && !x.sug); if (n) n.el.tabIndex = 0; }
    [[m.trees.find((t) => t.idea), T("The team already copies these one after the other")], [m.trees.find((t) => t.found), T("Not on the diagram yet")]].forEach(([t, said]) => {
      if (!t) return;
      const e = document.createElement("p");
      e.className = "nr-note"; e.textContent = said; e.style.transform = "translate(0," + (t.y - 34) + "px)";
      w.append(e);
    });
    headPaint(); emptyPaint(m); move();
    if (P.slot || P.line) bub(); else bubOff();
    if (had.size && !still) glide(m, had, wires);
    P.from = null;
    if (back && P.hand && !document.querySelector(".nr-bub input")) { const e = elOf(P.hand); if (e) e.focus({ preventScroll: true }); }
  }
  /** The heading's own fitting, and where that is not enough, a search at a narrow width drawn small, the button is its plus alone, named by its tooltip. */
  function headFit() {
    const h = document.querySelector("#nrTop .rc-head"), b = h && h.querySelector('[data-act="nr-start"]');
    if (!h) return;
    h.classList.remove("bare");
    ptHeadFit();
    const bare = !!b && h.scrollWidth > h.clientWidth + 1;
    h.classList.toggle("bare", bare);
    if (b) { if (bare) b.title = b.getAttribute("aria-label"); else b.removeAttribute("title"); }
  }
  let saidErr = null;
  function headPaint() {
    $("#nrTop").innerHTML = headHtml(P.m);
    headFit();
    if (S.err !== saidErr) { saidErr = S.err; announce(); }
  }
  /** From where each reply stood to where it stands, its lines with it; what is new comes in when they have settled. A reply put down by hand
   *  begins at the hand. */
  function glide(m, had, wires) {
    const ms = mTier("travel"), by = new Map(), go = [];
    had.forEach((at, k) => { if (!m.byKey.has(k)) by.set(idOf(k), at); });
    m.nodes.forEach((n) => {
      const h = (P.from && P.from.get(n.id)) || had.get(n.key) || by.get(n.id);
      if (!h) mPlay(n.el, [{ opacity: 0 }, { opacity: 1 }], mTier("move")); else if (h[0] !== n.x || h[1] !== n.y) go.push([n, h, [n.x, n.y]]);
    });
    m.links.forEach((a, i) => { if (!wires.has(a.from + ">" + a.to)) mPlay(m.lineEls[i], [{ opacity: 0 }, { opacity: 1 }], mTier("roll"), { delay: ms * 0.5 }); });
    if (!go.length || !ms || mStill()) return;
    const moved = new Set(go.map((g) => g[0])), trees = m.trees.filter((t) => t.all.some((n) => moved.has(n))), own = new Set(trees.flatMap((t) => t.links)), t0 = performance.now();
    const dots = [...document.querySelectorAll("#nrDots .p")], outs = new Map(m.nodes.flatMap((n) => n.outs).map((a, i) => [a, dots[i]]));
    const lines = m.links.map((a, i) => [a, m.lineEls[i]]).filter(([a, g]) => own.has(a) && g).map(([a, g]) => ({ a, dot: outs.get(a), line: g.querySelector(".a"), hit: g.querySelector(".hit"), head: g.querySelector(".h"), mid: g.querySelector(".mid") }));
    const step = (now) => {
      const k = Math.min(1, Math.max(0, (now - t0) / ms)), e = 1 - Math.pow(1 - k, 3);
      if (P.m !== m || !view()) return;
      go.forEach(([n, h, at]) => { n.x = h[0] + (at[0] - h[0]) * e; n.y = h[1] + (at[1] - h[1]) * e; n.el.style.transform = "translate(" + r1(n.x) + "px," + r1(n.y) + "px)"; });
      trees.forEach((t) => tie(t, 0));
      lines.forEach(({ a, dot, line, hit, head, mid }) => {
        line.setAttribute("d", a.d); hit.setAttribute("d", a.d); head.setAttribute("d", arrow(a.x1, a.y1));
        if (mid) mid.setAttribute("transform", "translate(" + r1(a.mid[0]) + " " + r1(a.mid[1]) + ")");
        if (dot) { dot.setAttribute("cx", r1(a.x0)); dot.setAttribute("cy", r1(a.y0)); }
      });
      if (P.slot || P.line) bubAt();
      if (k < 1) P.tw = requestAnimationFrame(step);
    };
    P.tw = requestAnimationFrame(step);
  }
  /** What stands where there is no tree, and where a search finds nothing. */
  function emptyPaint(m) {
    const old = $("#nrNone"), any = cards().some((c) => !c.retired);
    if (old) old.remove();
    const said = (h, p) => "<h2>" + esc(h) + "</h2>" + (p ? "<p>" + esc(bound(() => p())) + "</p>" : "");
    const html = wordsNow().length && !P.hits.length ? said(T("No reply matches “{WORDS}”", { WORDS: String(S.q).trim() })) + '<button class="btn" data-act="bar-clear">' + esc(T("Clear the search")) + "</button>"
      : !any && !m.nodes.length ? said(T("No next replies yet"), () => T("This catalog has no replies yet."))
      : P.empty ? said(T("No next replies yet"), () => T("Choose which reply can follow another. Etiuda Desk offers it as soon as the first is copied.")) : "";
    if (!html) return;
    const e = document.createElement("div");
    e.id = "nrNone"; e.className = "nr-none" + (P.empty ? " asks" : ""); e.innerHTML = html;
    if (!P.empty) { page().append(e); return; }
    e.style.maxWidth = view().clientWidth - 48 + "px";
    world().append(e);
    if (!P.said) { P.said = true; P.y = TOP + e.offsetHeight + 16; }
  }
  /** The key the desk gives a reply stands before its title: its place after the reply in hand where it follows that one, else after the one it
   *  is drawn after. */
  function keysPaint() {
    const hand = P.m.byKey.get(P.hand), of = (p, id) => (p && p !== NEW ? to(p).filter(live).indexOf(id) : -1);
    P.m.nodes.forEach((n) => {
      const e = n.el && n.el.querySelector(".nrk");
      if (!e) return;
      let i = -1;
      if (!n.sug && n.up) { if (hand && hand.tree === n.tree) i = of(hand.id, n.id); if (i < 0) i = of(n.up, n.id); }
      e.hidden = i < 0 || i >= DESK_KEYS;
      e.textContent = "Ctrl+" + (i + 1);
    });
  }

  /* ---- the view: the ground is pulled by the hand, the wheel or a touchpad, and the dots stay ------------------------------------ */

  let gliding = 0;
  function move(soft) {
    const v = view(), m = P.m;
    if (!v || !m) return;
    const keep = 150, z = P.z, w = world(), size = $("#nrSize"), far = z < FAR;
    P.x = Math.round(Math.max(keep - m.W * z, Math.min(v.clientWidth - keep - m.X0 * z, P.x)));
    P.y = Math.round(Math.max(keep - m.H * z, Math.min(v.clientHeight - keep - m.Y0 * z, P.y)));
    v.classList.toggle("glide", !!soft && !mStill());
    w.style.transform = "translate(" + P.x + "px," + P.y + "px) scale(" + z + ")";
    if (P.k !== z || !w.style.getPropertyValue("--k")) { P.k = z; w.style.setProperty("--k", Math.max(1, 0.85 / z)); }
    if (w.classList.contains("far") !== far) { w.classList.toggle("far", far); cutSoon(); }
    if (size) {
      const was = size.hidden;
      size.hidden = z === 1; size.textContent = Math.round(z * 100) + "%"; size.title = T("Back to full size");
      if (size.hidden !== was) headFit();
    }
    if (soft) { clearTimeout(gliding); gliding = setTimeout(() => { if (view()) view().classList.remove("glide"); bubAt(); }, 400); }
    bubAt();
  }
  /** Nearer or further, about a point of the view: what lies under it stays under it. */
  function zoom(z, cx, cy, soft) {
    const v = view();
    if (!v) return;
    const next = Math.max(LEAST, Math.min(1, z > 0.97 ? 1 : z)), x = cx == null ? v.clientWidth / 2 : cx, y = cy == null ? v.clientHeight / 2 : cy;
    if (next === P.z) return;
    P.x = x - ((x - P.x) * next) / P.z; P.y = y - ((y - P.y) * next) / P.z; P.z = next;
    move(soft);
    if (drag && drag.on && drag.kind !== "pan") { ghostAt(drag); aimNow(drag); }
  }
  /** The whole ground in the view; and back to full size, about the reply in hand where it is seen. */
  function showAll() {
    const v = view(), m = P.m;
    if (!v || !m) return;
    P.z = Math.max(LEAST, Math.min(1, (v.clientWidth - 64) / (m.W - m.X0), (v.clientHeight - TOP - 84) / (m.H - m.Y0)));
    P.x = LEFT - m.X0 * P.z; P.y = TOP - m.Y0 * P.z;
    move(true);
  }
  function fullSize() {
    const n = inHand(), at = handAt();
    zoom(1, at[0], at[1], true);
    if (n && at[0] != null) see(n);
  }
  const handAt = () => {
    const v = view(), n = inHand();
    if (!v || !n) return [null, null];
    const x = P.x + (n.x + W / 2) * P.z, y = P.y + n.y * P.z;
    return x < 0 || y < 0 || x > v.clientWidth || y > v.clientHeight ? [null, null] : [x, y];
  };
  /** The view goes to a reply only as far as it must; `mid` puts it where the eye is, `room` keeps so much free under it. */
  function see(n, o) {
    const v = view(), p = o || {};
    if (!v || !n) return;
    const z = P.z, w = v.clientWidth, h = v.clientHeight, l = P.x + n.x * z, t = P.y + n.y * z, r = l + W * z, b = t + n.h * z, room = p.room || 0;
    let x = P.x, y = P.y;
    if (p.mid && (l < 30 || r > w - 60 || t < TOP || b > h - 90)) {
      x = Math.min(LEFT - P.m.X0 * z, w * 0.42 - (n.x + W / 2) * z); y = Math.min(TOP - P.m.Y0 * z, h * 0.4 - n.y * z);
    } else {
      if (r > w - 60) x -= r - w + 60;
      if (l + (x - P.x) < 30) x += 30 - (l + (x - P.x));
      if (b + room > h - 24) y -= b + room - h + 24;
      if (t + (y - P.y) < TOP) y += TOP - (t + (y - P.y));
    }
    if (x === P.x && y === P.y) return;
    P.x = x; P.y = y;
    move(true);
  }
  const viewNow = () => [P.x, P.y, P.z];
  const inHand = () => (P.m ? P.m.byKey.get(P.hand) || null : null);
  const find = (id, tree) => { const all = P.m ? P.m.nodes.filter((n) => n.id === id && !n.sug) : []; return all.find((n) => n.tree === tree) || all[0] || null; };
  /** A reply taken in hand, the view going to it. */
  function take1(k, o) {
    const p = o || {}, n = P.m && P.m.byKey.get(k), was = P.hand;
    if (!n) return;
    P.hand = k; S.sel = n.id;
    if (was !== k || p.force) {
      P.m.nodes.forEach((x) => { if (x.id === NEW) return; const on = x.key === k; x.el.classList.toggle("hand", on); x.el.setAttribute("aria-selected", on); x.el.tabIndex = on ? 0 : -1; });
      keysPaint();
    }
    if (p.see !== false) see(n, p);
    if (p.focus !== false && n.el) n.el.focus({ preventScroll: true });
  }

  /* ---- EVERY CHANGE: the lists it writes, in one write that one Undo gives back ------------------------------------------------- */

  const listOf = (c) => (c && Array.isArray(c.next) ? c.next : []), plain = (v) => JSON.parse(JSON.stringify(v)), sameList = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  /** What an Undo puts back beside the lists. */
  const stateNow = () => ({ loose: P.loose.slice(), order: P.order.slice(), hand: P.hand, open: new Set(P.open), pin: new Map(P.pin), tops: new Map(P.tops), keep: new Map(P.keep), view: viewNow() });
  function stateBack(p, s) {
    Object.assign(p, { loose: s.loose.slice(), order: s.order.slice(), hand: s.hand, open: new Set(s.open), pin: new Map(s.pin), tops: new Map(s.tops), keep: new Map(s.keep), slot: null, line: null, lift: null });
    [p.x, p.y, p.z] = s.view;
  }
  const putList = (id, list) => { const c = savedCard(id); if (!c) return; if (list.length) c.next = plain(list); else delete c.next; };
  const offer = (say) => { S.undo = worded({ dir: S.open.dir, bulk: true, links: true }, say); paintUndo(); tell(S.undo.said); };
  function afterDraw(o) { if (view()) draw(o); paintRail(); touchRail(); }

  /** `lists` are the whole lists to stand, by reply; `say` says the act. The ground follows at once and the write goes after it: all the lists or
   *  none (sendNext). `o.any` is an act that may move a tree and write nothing. False where nothing changes. */
  function act(lists, say, o) {
    const p = o || {}, ch = [];
    lists.forEach((ids, id) => {
      const was = plain(listOf(savedCard(id))), had = new Map(was.map((e) => [e.to, e])), next = ids.map((t) => had.get(t) || { to: t });
      if (!sameList(was, next)) ch.push({ id, was, next, gone: was.map((e) => e.to).filter((t) => !cardOf(t)) });
    });
    if (!ch.length && !p.any) return false;
    const before = stateNow();
    before.view = P.was || before.view;
    P.was = null;
    S.err = null;
    unUndo();
    if (p.pin) { holdTops(); holdTree(p.hand); P.pin.set(p.hand, p.pin); P.tops.delete(p.hand); } else letTrees(ch.map((c) => c.id));
    ch.forEach((c) => putList(c.id, c.next));
    if (p.loose) P.loose = p.loose;
    if (p.hint) P.hint = p.hint;
    const e = { ch, before, at: ++S.acts, say };
    if (ch.length || p.pin) { P.back.push(e); offer(say); }
    P.slot = null; P.line = null; P.lift = null;
    afterDraw();
    if (p.hand) { const n = find(p.hand, p.tree); if (n) take1(n.key, { force: true, see: !p.pin }); }
    if (ch.length) post({ dir: P.dir, e, changes: ch.map((c) => ({ id: c.id, was: c.was, next: c.next, gone: c.gone })), before });
    return true;
  }
  /* A closed editor's offer older than the diagram's last move: the chord takes the move, not the editor. */
  const takes = (u) => { const last = P.back[P.back.length - 1]; return !!u && !!u.eds && !!last && u.at < last.at; };
  const nrTakes = (u) => here() && takes(u);
  /** The line says what the chord does next: over such an offer stands the move it would take. */
  function underBar() {
    if (takes(undoOffer())) S.undo = worded({ dir: S.open.dir, bulk: true, links: true }, P.back[P.back.length - 1].say);
    paintUndo();
  }
  /** The last act taken back whole: its lists, the places and the view. Where one of its replies has changed since, the write is
   *  refused and nothing is. */
  async function nrUndo() {
    take(); read();
    if (S.undo && S.undo.links) { S.undo = null; paintUndo(); }
    const e = P.back.pop(), dir = P.dir;
    if (!e) return;
    S.err = null; P.slot = null; P.line = null;
    if (e.pair) {
      const r = await API.returnPair(dir, e.pair.from, e.pair.to);
      if (!onDir(dir)) return;
      if (!r || r.error) { P.back.push(e); S.err = errOf(r); } else if (S.stats) S.stats.notPaths = r.notPaths;
      afterDraw();
      underBar();
      return;
    }
    const before = stateNow();
    e.ch.forEach((c) => putList(c.id, c.was));
    stateBack(P, e.before);
    afterDraw();
    const n = inHand();
    if (n) take1(n.key, { force: true, see: false });
    [P.x, P.y, P.z] = e.before.view;
    move(true);
    underBar();
    if (e.ch.length) post({ dir, e, undo: true, changes: e.ch.map((c) => ({ id: c.id, was: c.next, next: c.was, gone: c.gone })), before });
  }
  const notUndone = () => T("This could not be undone, because one of these replies has changed since.");

  /* THE WRITES GO ONE AFTER ANOTHER, each after what the page already had waiting for its replies and after
     a catalog's folder being renamed (nrMoved then names the new one). One refused takes back every act behind it
     too, since each was made on what the one before left. */
  const waiting = [];
  let sending = null;
  const nrWaits = (id) => waiting.some((j) => j.dir === (S.open && S.open.dir) && j.changes.some((c) => c.id === id));
  function post(job) {
    waiting.push(job);
    if (!sending) sending = sendAll().finally(() => { sending = null; });
  }
  /** The writes on their way, waited for: false where one was refused. */
  const nrWritten = () => sending || Promise.resolve(true);
  async function sendAll() {
    let ok = true;
    while (waiting.length) {
      const job = waiting[0];
      S.saving++; paintStatus();
      let r = null;
      try { await flush(true, true); await catalogMoving(); r = await API.saveLinks(job.dir, job.changes); } catch (err) { r = { error: String((err && err.message) || err) }; }
      S.saving--;
      if (r && !r.error && r.refused !== "changed") {
        waiting.shift();
        if (onDir(job.dir)) linksTook(r, nrWaits);
        continue;
      }
      ok = false;
      const p = kept.get(job.dir), all = waiting.filter((j) => j.dir === job.dir);
      all.forEach((j) => waiting.splice(waiting.indexOf(j), 1));
      all.reverse().forEach((j) => {
        if (onDir(job.dir)) j.changes.forEach((c) => putList(c.id, c.was));
        if (!p) return;
        /* an Undo refused over a later change can never be made good, one that failed can */
        if (j.undo) { if (!r || r.refused !== "changed") p.back.push(j.e); } else p.back = p.back.filter((x) => x !== j.e);
        stateBack(p, j.before);
      });
      if (S.undo && S.undo.links) { S.undo = null; paintUndo(); }
      if (onDir(job.dir)) refused(job, r);
      paintStatus();
    }
    return ok;
  }
  /** What a refused write leaves: the ground as it was before the press, or as the draft now has it, and the reason. */
  function refused(job, r) {
    if (r && r.refused === "changed") {
      tookTheirs(r);
      S.err = job.undo ? notUndone() : T("Nothing was changed, because one of these replies has changed in the meantime. The diagram now shows the draft as it stands.");
    } else S.err = errOf(r) || T("the reply was not saved");
    linksTook(null, nrWaits);
    if (view()) { afterDraw(); const n = inHand(); if (n) take1(n.key, { force: true, see: false, focus: false }); } else paint();
  }

  /* ---- what each act writes, and how it is said ------------------------------------------------------------------------------------ */

  const placed = (l, x, at) => { const out = l.filter((t) => t !== x); out.splice(at == null || at < 0 || at > out.length ? out.length : at, 0, x); return out; };
  /** A reply `x` put at a place: after (from, before: the one it comes before), line (from, to), before (to), start (at, xy). `from` is the reply it
   *  follows now where it is moved from there, "" where it is moved and follows none, undefined where it is added. Null where it cannot be: asked before the act
   *  too, so what cannot be done is never offered. */
  function plan(x, at, from) {
    if (!cardOf(x)) return null;
    const lists = new Map(), get = (id) => lists.get(id) || to(id), moved = from != null, under = moved ? reach(x) : new Set(), R = named(x);
    const leave = () => { if (from) lists.set(from, get(from).filter((k) => k !== x)); };
    if (at.kind === "after") {
      const y = at.from, A = named(y), same = y === from;
      if (y === x || !live(y) || under.has(y) || (!same && to(y).indexOf(x) >= 0)) return null;
      leave();
      const l = get(y).filter((k) => k !== x);
      lists.set(y, placed(l, x, at.before ? l.indexOf(at.before) : -1));
      const now = lists.get(y), n = now.length;
      if (same && now.join() === to(y).join()) return null;
      return { lists, hand: x,
        tag: () => (same ? T("Place {N} of {TOTAL} after “{AFTER}”", { N: now.indexOf(x) + 1, TOTAL: n, AFTER: A }) : n > 1 ? T("A branch after “{AFTER}”", { AFTER: A }) : T("After “{AFTER}”", { AFTER: A })),
        say: () => (same ? T("The order after “{AFTER}” has changed.", { AFTER: A }) : under.size ? T("“{REPLY}” now follows “{AFTER}”, with the {REPLIES} after it.", { REPLY: R, AFTER: A, REPLIES: repliesN(under.size) })
          : T("“{REPLY}” now follows “{AFTER}”.", { REPLY: R, AFTER: A })) };
    }
    if (at.kind === "line") {
      const a = at.from, b = at.to, two = { REPLY: R, FIRST: named(a), SECOND: named(b) };
      if (x === a || x === b || !live(a) || under.has(a) || (a !== from && to(a).indexOf(x) >= 0)) return null;
      leave();
      const l = get(a).filter((k) => k !== x), i = l.indexOf(b);
      if (i < 0) return null;
      l.splice(i, 1, x);
      lists.set(a, l);
      if (get(x).indexOf(b) < 0) lists.set(x, get(x).concat([b]));
      return { lists, hand: x, tag: () => T("Between “{FIRST}” and “{SECOND}”", two), say: () => T("“{REPLY}” now stands between “{FIRST}” and “{SECOND}”.", two) };
    }
    if (at.kind === "before") {
      const r = at.to, B = named(r);
      if (x === r || !live(x) || to(x).indexOf(r) >= 0 || (from && under.has(r))) return null;
      leave();
      lists.set(x, get(x).concat([r]));
      return { lists, hand: x, hint: { id: x, before: r, at: Math.max(0, P.order.indexOf(r)) }, tag: () => T("Before “{REPLY}”", { REPLY: B }), say: () => T("“{REPLY}” now follows “{AFTER}”.", { REPLY: B, AFTER: R }) };
    }
    if (at.kind !== "start") return null;
    const first = () => (under.size ? T("“{REPLY}” is now a first reply, with the {REPLIES} after it.", { REPLY: R, REPLIES: repliesN(under.size) }) : T("“{REPLY}” is now a first reply.", { REPLY: R }));
    if (moved && !from) {
      const on = P.order.indexOf(x) >= 0;
      return { lists, hand: x, any: true, pin: at.xy, loose: to(x).length || P.loose.indexOf(x) >= 0 ? P.loose.slice() : P.loose.concat([x]),
        tag: () => (on ? T("Move here") : T("A first reply")), say: () => (on ? T("“{REPLY}” is moved.", { REPLY: R }) : T("“{REPLY}” is now a first reply.", { REPLY: R })) };
    }
    leave();
    const still = into(x).filter((k) => k !== from), A = from ? named(from) : "";
    if (moved && still.length) return { lists, hand: x, tag: () => T("Off “{AFTER}”, still after “{OTHER}”", { AFTER: A, OTHER: named(still[0]) }), say: () => T("“{REPLY}” no longer follows “{AFTER}”.", { REPLY: R, AFTER: A }) };
    return { lists, hand: x, any: true, loose: P.loose.concat(to(x).length ? [] : [x]), hint: { id: x, at: at.at }, pin: at.xy, tag: () => T("A first reply"), say: first };
  }
  const doPlan = (p, tree) => !!p && act(p.lists, p.say, { hand: p.hand, tree, loose: p.loose, hint: p.hint, any: p.any, pin: p.pin });
  /** The link that puts a reply where it stands; "" for a first one. */
  const upOf = (n) => (n.up && n.up !== NEW ? n.up : "");
  /** Off the diagram: from the one it follows here, and a first reply lets go of what follows it. What stood after it stays, as a tree of its own. */
  function takeOff(n) {
    if (n.sug) return dismiss(n);
    read();
    const up = upOf(n), R = named(n.id), own = to(n.id);
    if (!up) {
      const rest = own.filter((k) => to(k).length);
      if (!own.length) { P.loose = P.loose.filter((x) => x !== n.id); P.hand = ""; draw(); return; }
      const e = P.m.nodes.find((x) => x.tree === n.tree && x.id === own[0]);
      /* a follower stays on the diagram where it leads on itself or another reply leads to it */
      const stays = own.every((k) => k === n.id || to(k).length || into(k).some((x) => x !== n.id));
      act(new Map([[n.id, []]]), () => (stays ? T("“{REPLY}” is off the diagram. What followed it stays.", { REPLY: R }) : T("“{REPLY}” is off the diagram.", { REPLY: R })),
        { hand: e && e.id, hint: rest[0] ? { id: rest[0], at: P.order.indexOf(n.id) } : null });
      return;
    }
    const still = into(n.id).filter((k) => k !== up), names = { REPLY: R, AFTER: named(up), OTHER: still.length ? named(still[0]) : "" };
    act(new Map([[up, to(up).filter((k) => k !== n.id)]]), () => (still.length ? T("“{REPLY}” no longer follows “{AFTER}”, and still follows “{OTHER}”.", names)
      : own.length ? T("“{REPLY}” no longer follows “{AFTER}”. It is now a first reply, with what comes after it.", names) : T("“{REPLY}” no longer follows “{AFTER}”.", names)), { hand: up, tree: n.tree });
  }
  function shift(n, d) {
    read();
    const up = upOf(n), l = up ? to(up) : [], i = l.indexOf(n.id), at = i + d;
    if (i < 0 || at < 0 || at >= l.length) return;
    l.splice(at, 0, l.splice(i, 1)[0]);
    act(new Map([[up, l]]), () => T("The order after “{AFTER}” has changed.", { AFTER: named(up) }), { hand: n.id, tree: n.tree });
  }
  /** A line drawn from a reply to another: the other follows it too, and stays where it is. */
  function join(a, b) {
    if (a === b || !live(a) || !live(b) || to(a).indexOf(b) >= 0) return null;
    const back = reach(b).has(a), B = named(b), A = named(a);
    return { lists: new Map([[a, to(a).concat([b])]]), hand: a, tag: () => (back ? T("Back to “{REPLY}”", { REPLY: B }) : T("On to “{REPLY}”", { REPLY: B })), say: () => T("“{REPLY}” now follows “{AFTER}”.", { REPLY: B, AFTER: A }) };
  }
  function cutLine(a) {
    const n = P.m.byKey.get(keyOf(a.tree, a.to));
    if (n && upOf(n) === a.from) { takeOff(n); return; }
    read();
    act(new Map([[a.from, to(a.from).filter((k) => k !== a.to)]]), () => T("“{REPLY}” no longer follows “{AFTER}”.", { REPLY: named(a.to), AFTER: named(a.from) }), { hand: a.from, tree: a.tree });
  }
  async function dismiss(n) {
    const from = n.from, id = n.to || n.id, dir = S.open.dir, r = await API.dismissPair(dir, from, id);
    if (!onDir(dir)) return;
    S.err = null; P.line = null;
    if (!r || r.error) { S.err = errOf(r); draw(); return; }
    if (S.stats) S.stats.notPaths = r.notPaths;
    const say = () => T("“{REPLY}” is no longer suggested after “{AFTER}”.", { REPLY: named(id), AFTER: named(from) });
    P.back.push({ pair: { from, to: id }, at: ++S.acts, say });
    offer(say);
    draw();
  }
  const accept = (n) => { read(); const id = n.to || n.id, p = plan(id, { kind: "after", from: n.from }); if (p) doPlan(p, n.tree); };

  /* ---- THE ONE BUBBLE: a search for the reply that comes to the marked place, or what a line is ---------------------------------- */

  const bubOff = () => { const b = document.querySelector(".nr-bub"); if (b) b.remove(); };
  function ask(slot) {
    if (!P.slot) P.was = viewNow();
    P.line = null;
    P.slot = Object.assign({ q: "", on: 0 }, slot);
    draw();
    const n = P.m.nodes.find((x) => x.id === NEW), f = $("#nrFind");
    if (n) see(n, { room: 330 });
    bubAt();
    if (f) f.focus({ preventScroll: true });
  }
  const askAfter = (n) => { if (n.fold) P.open.add(n.key); ask({ kind: "after", tree: n.tree, from: n.id, at: to(n.id).length }); };
  const askBefore = (n) => { const up = upOf(n); ask(up ? { kind: "line", tree: n.tree, from: up, to: n.id } : { kind: "before", tree: n.tree, to: n.id }); };
  /** The gap between trees a height on the ground falls in. */
  function gapAt(y) {
    let i = 0;
    if (P.m) P.m.trees.forEach((t) => { if (P.order.indexOf(t.root) >= 0 && !P.pin.has(t.root) && y > t.y + t.h / 2) i = P.order.indexOf(t.root) + 1; });
    return i;
  }
  function askStart(xy) {
    const at = gapAt(xy ? xy[1] : (TOP - P.y) / P.z);
    if (xy) holdTops();
    ask({ kind: "start", tree: NEW, at, xy: xy ? [Math.round(xy[0]), Math.round(xy[1])] : null });
  }
  const askSaid = (s) => (s.kind === "after" ? (to(s.from).length ? T("A branch after “{AFTER}”", { AFTER: named(s.from) }) : T("After “{AFTER}”", { AFTER: named(s.from) }))
    : s.kind === "line" ? T("Between “{FIRST}” and “{SECOND}”", { FIRST: named(s.from), SECOND: named(s.to) }) : s.kind === "before" ? T("Before “{REPLY}”", { REPLY: named(s.to) }) : T("A new first reply"));
  /** Every reply that can come to the place: what the team copies there first, then the catalog's order; typed words narrow it, a title that
   *  begins with them first. */
  function hitsFor(s) {
    const words = String(s.q || "").trim().toLowerCase().split(/\s+/).filter(Boolean), whole = words.join(" "), team = nextTeam(), src = s.kind === "after" || s.kind === "line" ? s.from : "";
    const n = (id) => (src ? team.n(src, id) : 0), rank = (c) => { if (!whole) return 0; const t = titleShown(c).toLowerCase(); return t.startsWith(whole) ? 0 : t.indexOf(whole) >= 0 ? 1 : 2; };
    return cards().filter((c) => !c.retired && (!words.length || has(c, words)) && (s.kind === "start" || plan(c.id, s)))
      .map((c, i) => ({ c, n: n(c.id), rank: rank(c), i })).sort((a, b) => a.rank - b.rank || b.n - a.n || a.i - b.i);
  }
  function hitsHtml(s) {
    const hits = s.hits = hitsFor(s), q = String(s.q || "").trim(), src = s.kind === "before" ? "" : s.from;
    if (!hits.length) return '<p class="nr-nohit">' + esc(T("No reply matches “{WORDS}”", { WORDS: q })) + "</p>";
    const on = new Set(P.m.nodes.filter((n) => !n.sug && !n.idea && n.id !== NEW && P.order.indexOf(n.tree) >= 0).map((n) => n.id));
    const why = (h) => {
      if (h.n) return T("the team copied it next {TIMES}", { TIMES: timesN(h.n) });
      const r = reach(h.c.id);
      if (src && r.has(src)) return T("already comes before, so it leads back");
      return !on.has(h.c.id) ? "" : r.size ? T("already on the diagram, {REPLIES} after it", { REPLIES: repliesN(r.size) }) : T("already on the diagram");
    };
    return hits.slice(0, HITS).map((h, i) => {
      const said = why(h);
      return '<button type="button" role="option" aria-selected="' + (i === s.on) + '" class="nr-hit' + (i === s.on ? " on" : "") + '" data-act="nr-hit" data-i="' + i + '" tabindex="-1">' + dotOf(h.c.shelf)
        + '<span class="tx"><span class="tt">' + hitHtml(titleShown(h.c), q) + "</span>" + (said ? '<span class="n">' + esc(said) + "</span>" : "") + "</span></button>";
    }).join("");
  }
  function lineHtml(a) {
    const names = { REPLY: named(a.to), AFTER: named(a.from), TIMES: a.n ? timesN(a.n) : "" }, btn = (act, main, say) => '<button type="button" class="btn sm' + (main ? " nr-main" : "") + '" data-act="' + act + '">' + esc(say) + "</button>";
    return '<p class="b">' + esc(a.sug ? T("The team copied “{REPLY}” next after “{AFTER}” {TIMES}.", names) : T("“{REPLY}” follows “{AFTER}”.", names)) + "</p>"
      + (a.n && !a.sug ? "<p>" + esc(T("The team copied it next {TIMES}.", names)) + "</p>" : "")
      + '<div class="nr-bacts">' + (a.sug ? btn("nr-no", false, T("Dismiss")) + btn("nr-yes", true, T("Add")) : btn("nr-cut", false, T("Remove")) + (live(a.from) ? btn("nr-mid", true, T("Add a reply between ##button")) : "")) + "</div>";
  }
  function bub() {
    const s = P.slot, a = P.line && P.m.links[P.line.i], old = document.querySelector(".nr-bub"), at = document.activeElement, act = old && !s && old.contains(at) ? at.getAttribute("data-act") : "";
    /* the ground drawn again under an open search keeps its field, with the caret in it */
    if (old && s && old.of === s) { $("#nrFound").innerHTML = hitsHtml(s); bubAt(); return; }
    bubOff();
    if (P.empty || (!s && !a)) return;
    const e = document.createElement("div");
    e.className = "bub nr-bub" + (s ? " ask" : "");
    e.of = s;
    e.setAttribute("role", "dialog");
    e.innerHTML = '<span class="bub-tip"></span>' + (s ? '<p id="nrAsk">' + esc(askSaid(s)) + '</p><input class="field" id="nrFind" type="text" autocomplete="off" spellcheck="false" role="combobox" aria-expanded="true" aria-controls="nrFound" aria-labelledby="nrAsk" placeholder="'
      + esc(T("Find a reply")) + '" value="' + esc(s.q || "") + '"><div class="nr-found" id="nrFound" role="listbox">' + hitsHtml(s) + '</div><p class="nr-hint"><kbd>Shift+Enter</kbd> ' + esc(T("adds it and goes on to the next")) + "</p>" : lineHtml(a));
    document.body.append(e);   /* over the round buttons, which stand over the page */
    bubAt();
    if (act) { const b = e.querySelector('[data-act="' + act + '"]'); if (b) b.focus({ preventScroll: true }); }
  }
  /** The bubble hangs from its place on the ground and stays in the window. */
  function bubAt() {
    const e = document.querySelector(".nr-bub"), v = view();
    if (!e || !v) return;
    const s = P.slot, n = s ? P.m.nodes.find((x) => x.id === NEW) : null, a = !s && P.line ? P.m.links[P.line.i] : null;
    if (!n && !a) { bubOff(); return; }
    const b = v.getBoundingClientRect(), z = P.z, x = b.left + P.x + (n ? n.x + W / 2 : a.mid[0]) * z, top = b.top + P.y + (n ? n.y * z : a.mid[1] * z - 8), foot = b.top + P.y + (n ? (n.y + n.h) * z : a.mid[1] * z + 8);
    const w = e.offsetWidth, h = e.offsetHeight, under = foot + 12 + h <= innerHeight - 12 || top - 12 - h < b.top + 50;
    const l = Math.max(b.left + 10, Math.min(b.right - w - 12, x - w / 2)), t = Math.max(b.top + 8, Math.min(innerHeight - h - 12, under ? foot + 12 : top - 12 - h));
    e.dataset.side = under ? "below" : "above";
    e.style.left = Math.round(l) + "px"; e.style.top = Math.round(t) + "px";
    e.querySelector(".bub-tip").style.left = Math.max(14, Math.min(w - 26, x - l - 6)) + "px";
  }
  /** The bubble put away, and the place it was for. */
  function shut() {
    if (!P.slot && !P.line) return false;
    const slot = P.slot;
    P.slot = null; P.line = null; P.was = null;
    draw({ still: !slot });
    const n = inHand();
    if (n && n.el) n.el.focus({ preventScroll: true });
    return true;
  }
  /** The reply chosen in the search; `on` goes on to the one after it. */
  function choose(i, on) {
    const s = P.slot, h = s && s.hits && s.hits[i];
    if (!h) return;
    const x = h.c.id;
    if (s.kind !== "start") {
      if (!doPlan(plan(x, s), s.tree)) return;
      const n = inHand();
      if (on && n && live(n.id)) askAfter(n);
      return;
    }
    /* one that stands on the ground already is shown there; another stands as a first reply and asks at once for the one after it */
    const n = P.m.nodes.find((k) => k.id === x && !k.sug && !k.idea && P.order.indexOf(k.tree) >= 0);
    P.slot = null;
    if (n) { draw(); take1(n.key, { mid: true, force: true }); return; }
    if (!to(x).length) P.loose = P.loose.concat([x]);
    P.hint = { id: x, at: s.at };
    if (s.xy) P.pin.set(x, s.xy);
    draw();
    const k = find(x, x);
    if (k) { take1(k.key, { force: true, focus: false }); askAfter(k); }
  }

  /* ---- the presses -------------------------------------------------------------------------------------------------------------------- */

  /** The reply's own editor, over the diagram, by the door every list opens it through. */
  function edit(id) { if (!savedCard(id)) return; shut(); cardEditMany([id]); }
  const nodeAt = (el) => { const e = el && el.closest ? el.closest(".nrn") : null; return e && P.m ? P.m.byKey.get(e.dataset.k) || null : null; };
  const lineSug = () => { const a = P.line && P.m.links[P.line.i]; return a ? { from: a.from, to: a.to, tree: a.tree } : null; };
  const unfold = (n) => { P.open.add(n.key); P.hand = n.key; draw(); };
  const fold = (n) => { P.open.delete(n.key); draw(); };
  function match(d) {
    const l = P.hits;
    if (!l.length) return;
    P.at = (P.at + d + l.length) % l.length;
    take1(l[P.at], { focus: false, mid: true });
    headPaint(); move();
  }
  function ideas() {
    P.sug = !P.sug; P.slot = null; P.line = null;
    draw();
    if (P.sug) {
      const v = view(), all = P.m.nodes.filter((n) => n.sug || n.idea), seen = all.some((n) => { const t = P.y + n.y * P.z, l = P.x + n.x * P.z; return t > 40 && t < v.clientHeight - 60 && l > -40 && l < v.clientWidth - 60; });
      if (all[0] && !seen) see(all[0], { mid: true });
    }
    const b = document.querySelector('[data-act="nr-sug"]');
    if (b) b.focus({ preventScroll: true });
  }
  /** The team's totals, read once a visit; where they cannot be read the ground has the catalog's links alone, and Statistics says why. */
  async function nextLoad() {
    const dir = S.open.dir, r = await API.stats(dir);
    if (!onDir(dir)) return false;
    if (r && !r.error) { S.stats = core.whoShown(r); S.statsAll = {}; }
    paint();
    return true;
  }
  /** From a reply elsewhere: the ground at that reply. One in no tree stands there as a first reply. `sug` shows what the team copies too. */
  function nextShow(id, sug) {
    if (!savedCard(id)) return null;
    take();
    S.section = "paths"; S.sel = id; S.nextPick = null; S.err = null; S.q = ""; S.find = null;
    P.slot = null; P.line = null;
    if (sug) P.sug = true;
    const eds = edsHere();
    if (eds) { if (eds.st.show) EDS.endShow(eds.st); EDS.toDesk(eds.st); }   /* the editors go to their button, the diagram in front */
    paint(); read();
    let n = find(id);
    if (!n && live(id)) { P.loose = P.loose.concat([id]); P.hint = { id, at: 0 }; draw(); n = find(id); }
    if (n) take1(n.key, { mid: true, force: true });
    return S.stats ? null : nextLoad();
  }
  const NR_ACTS = {
    "nr-start": () => askStart(), "nr-sug": () => ideas(), "nr-full": () => fullSize(), "nr-next": () => match(1), "nr-prev": () => match(-1),
    "nr-show": (el) => nextShow(el.getAttribute("data-id"), el.hasAttribute && el.hasAttribute("data-sug")),
    "nr-add": (el) => { const n = nodeAt(el); if (n) { P.hand = n.key; askAfter(n); } },
    "nr-pre": (el) => { const n = nodeAt(el); if (n) { P.hand = n.key; askBefore(n); } },
    "nr-edit": (el) => { const n = nodeAt(el); if (n) edit(n.id); },
    "nr-off": (el) => { const n = nodeAt(el); if (n) takeOff(n); },
    "nr-open": (el) => { const n = nodeAt(el); if (n) unfold(n); },
    "nr-yes": (el) => { const n = nodeAt(el) || lineSug(); if (n) accept(n); },
    "nr-no": (el) => { const n = nodeAt(el) || lineSug(); if (n) return dismiss(n); },
    "nr-cut": () => { const a = P.line && P.m.links[P.line.i]; if (a) cutLine(a); },
    "nr-mid": () => { const a = P.line && P.m.links[P.line.i]; if (a) ask({ kind: "line", tree: a.tree, from: a.from, to: a.to }); },
    "nr-hit": (el) => choose(Number(el.getAttribute("data-i")), shiftDown),
  };
  /* the right button: a reply's acts, and the ground's, where a tree begins where it was pressed. A line's bubble is its menu. */
  const lined = (r) => Object.assign(r, { line: true });
  CTX_KINDS.nrn = (el) => {
    const n = nodeAt(el), c = n && cardOf(n.id);
    if (!n) return null;
    take1(n.key, { focus: false });
    const copy = c ? [[T("Copy the title"), titleShown(c)]] : [], open = ctxRow(T("Edit"), I("edit"), () => edit(n.id), "Enter");
    if (n.sug) return { copy, own: false, acts: [ctxRow(T("Add"), I("add"), () => accept(n)), ctxRow(T("Dismiss"), I("close"), () => dismiss(n)), open] };
    const up = upOf(n), l = up ? to(up) : [], i = l.indexOf(n.id), rename = c ? () => nameStart("next", n.id) : null, acts = c ? [open, ctxRow(T("Rename"), I("rename"), rename, keyLabel("rename", "F2"))] : [];
    if (live(n.id)) acts.push(lined(ctxRow(T("Add a reply after it"), I("add"), () => askAfter(n), keyLabel("nextAfter", "Insert"))), ctxRow(T("Add a reply before it"), I("add"), () => askBefore(n), keyLabel("nextBefore", "Shift+Insert")));
    if (c) acts.push(lined(ctxRow(to(n.id).length ? T("Move with what follows it") : T("Move ##reply"), "", () => lift(n), "Ctrl+X")));
    if (P.lift && liftPlan(n)) acts.push(ctxRow(T("Put “{REPLY}” after it", { REPLY: named(P.lift.id) }), "", () => drop(n), "Ctrl+V"));
    if (i > 0) acts.push(ctxRow(T("Move up"), I("move-up"), () => shift(n, -1), keyLabel("nextMoveUp", "Alt+Up")));
    if (i >= 0 && i < l.length - 1) acts.push(ctxRow(T("Move down"), I("move-down"), () => shift(n, 1), keyLabel("nextMoveDown", "Alt+Down")));
    if (n.fold) acts.push(ctxRow(T("Show what follows here"), I("expand"), () => unfold(n)));
    if (n.again && P.open.has(n.key)) acts.push(ctxRow(T("Fold what follows"), I("collapse"), () => fold(n)));
    if (up || to(n.id).length || P.loose.indexOf(n.id) >= 0) acts.push(ctxBad(ctxRow(T("Take off the diagram"), I("close"), () => takeOff(n), keyLabel("nextRemove", "Delete")), true));
    return { copy, own: false, acts, rename };
  };
  CTX_KINDS.nrg = () => {
    const xy = pressedAt;
    return cards().some((c) => !c.retired) ? { copy: [], own: false, acts: [ctxRow(T("Add a first reply"), I("add"), () => askStart(xy)),
      P.z < 1 ? ctxRow(T("Full size"), "", () => fullSize(), "0") : ctxRow(T("Show the whole diagram"), "", () => showAll(), "0")] } : null;
  };
  /* Ctrl+X lifts a reply with what follows it, Ctrl+V puts it after the reply in hand. */
  function lift(n) {
    P.lift = { key: n.key, id: n.id, from: upOf(n), tree: n.tree };
    P.m.nodes.forEach((x) => x.el.classList.toggle("lift", x.key === n.key));
    tell(T("“{REPLY}” is ready to move. Ctrl+V places it after the selected reply.", { REPLY: named(n.id) }));
  }
  const liftPlan = (n) => (P.lift && !n.sug ? plan(P.lift.id, { kind: "after", from: n.id }, P.lift.from) : null);
  function drop(n) { read(); const p = liftPlan(n); if (!p) return; if (n.fold) P.open.add(n.key); doPlan(p, n.tree); }

  /* ---- THE HAND: a reply is carried, a line is drawn from its "+", and the ground is pulled ----------------------------------------- */

  let drag = null, shiftDown = false, pressedAt = null, dragged = false, last = { k: "", t: 0 };
  const onGround = (cx, cy) => { const b = view().getBoundingClientRect(); return [(cx - b.left - P.x) / P.z, (cy - b.top - P.y) / P.z]; };
  document.addEventListener("pointerdown", (e) => {
    const t = e.target;
    if (!here() || !t.closest) return;
    shiftDown = e.shiftKey;
    if (t.closest(".edw, .nr-bub, #ctxMenu, #undo, .discs")) return;
    const v = t.closest("#nrView");
    if (e.button === 2 && v) { pressedAt = P.empty ? null : onGround(e.clientX, Math.max(e.clientY, v.getBoundingClientRect().top + TOP)); return; }
    if (!v || e.button) { if ((P.slot || P.line) && !v && !t.closest("#nrTop") && t.closest("#main, #rail")) shut(); return; }
    const n = nodeAt(t), line = t.closest(".nrl"), add = t.closest(".nrn-add:not(.pre)");
    if (t.closest("input") || (t.closest("button") && !add) || (n && n.id === NEW)) return;
    read();
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, cx: e.clientX, cy: e.clientY, n, line, add: !!add, mid: !!t.closest(".mid"), view: viewNow(), on: false,
      kind: n ? (add ? "draw" : n.sug || n.idea || !cardOf(n.id) ? "press" : "carry") : line ? "line" : "pan" };
    if (!t.closest("button")) e.preventDefault();
  });
  document.addEventListener("pointermove", (e) => {
    const d = drag;
    if (!d || e.pointerId !== d.id) return;
    if (!d.on) {
      if (Math.hypot(e.clientX - d.x, e.clientY - d.y) < 5) return;
      d.on = true;
      if (d.kind === "line" || d.kind === "press") d.kind = "pan";
      if (d.kind === "pan") { view().classList.remove("glide"); document.body.classList.add("pt-pan"); } else if (!takeUp(d)) return;
    }
    d.cx = e.clientX; d.cy = e.clientY;
    if (d.kind !== "pan") { aimNow(d); return; }
    P.x = d.view[0] + e.clientX - d.x; P.y = d.view[1] + e.clientY - d.y;
    move();
  });
  /** The reply comes off the ground: a copy of it goes with the hand, and what goes with it fades where it stood. */
  function takeUp(d) {
    if (P.slot || P.line) {
      const k = d.n.key;
      P.slot = null; P.line = null;
      draw({ still: true });
      d.n = P.m.byKey.get(k);
      if (!d.n) { drag = null; return false; }
    }
    document.body.classList.add("nr-held");
    d.edge = requestAnimationFrame(() => edge(d));
    if (d.kind === "draw") return true;
    const going = d.going = new Set(), go = (n) => { going.add(n); n.kids.forEach(go); };
    d.from = upOf(d.n);
    go(d.n);
    going.forEach((n) => n.el.classList.add("going"));
    P.m.links.forEach((a, i) => P.m.lineEls[i].classList.toggle("going", going.has(a.A) || (a.B === d.n && a.from === d.from)));
    const g = d.ghost = d.n.el.cloneNode(true), k = reach(d.n.id).size, r = d.n.el.getBoundingClientRect();
    g.className = "nrn ghost" + (k ? " many" : "");
    ["tabindex", "data-ctx", "data-k"].forEach((x) => g.removeAttribute(x));
    g.style.cssText = "width:" + W + "px;height:" + d.n.h + "px;--fl:" + Math.max(1, Math.floor((d.n.h - 12) / 30));
    g.querySelectorAll(".nrn-tools,.nrn-add,.nrn-more").forEach((x) => x.remove());
    g.insertAdjacentHTML("beforeend", (k ? '<b class="nrg-n">+' + k + "</b>" : "") + '<span class="nrg-t"></span>');
    document.body.append(g);
    d.dx = Math.min(24, d.x - r.left); d.dy = Math.min(16, d.y - r.top);
    /* the lines and the free ground of a carry do not change while it lasts */
    d.trees = P.m.trees.map((t) => ({ all: t.all.filter((n) => !going.has(n)), links: t.links.filter((a) => !going.has(a.A) && !going.has(a.B)) }));
    ghostAt(d);
    return true;
  }
  function ghostAt(d) {
    if (!d.ghost) return;
    d.ghost.classList.toggle("far", P.z < FAR);
    d.ghost.style.setProperty("--u", 1 / P.z);
    d.ghost.style.transform = "translate(" + (d.cx - d.dx) + "px," + (d.cy - d.dy) + "px) scale(" + P.z + ")";
  }
  /** Near an edge the ground comes along, so a reply can be carried further than the window shows. */
  function edge(d) {
    if (drag !== d || !view()) return;
    const b = view().getBoundingClientRect(), zone = 46, m = P.m, pull = (a, lo, hi) => Math.max(-14, Math.min(14, a < lo + zone ? (lo + zone - a) / 4 : a > hi - zone ? -(a - hi + zone) / 4 : 0));
    let sx = pull(d.cx, b.left, b.right), sy = pull(d.cy, b.top, b.bottom);
    if ((sx > 0 && P.x + m.X0 * P.z >= LEFT) || (sx < 0 && P.x + m.W * P.z < b.width - 200)) sx = 0;
    if ((sy > 0 && P.y + m.Y0 * P.z >= TOP) || (sy < 0 && P.y + m.H * P.z < b.height - 160)) sy = 0;
    if (sx || sy) { P.x += sx; P.y += sy; move(); aimNow(d); }
    d.edge = requestAnimationFrame(() => edge(d));
  }
  const within = (n, x, y, p) => x > n.x - p && x < n.x + W + p && y > n.y - p && y < n.y + n.h + p;
  /** The place under the hand: on a line, on a reply, in the column of what follows one, just past a last one, before a first one, or the ground. */
  function under(d, x, y) {
    const m = P.m, going = d.going, ns = m.nodes.filter((n) => !going.has(n) && n.id !== NEW && !n.sug && !n.idea), own = (n) => n.kids.filter((k) => !k.sug && k.id !== NEW && k !== d.n);
    if (within(d.n, x, y, 22) || [...going].some((n) => within(n, x, y, 3))) return null;
    const over = ns.find((n) => within(n, x, y, 0));
    if (over) return { kind: "after", from: over.id, n: over, all: true };
    let best = null, near = 15 / P.z;
    m.links.forEach((a, i) => {
      if (a.sug || going.has(a.A) || (a.B === d.n && a.from === d.from) || x < Math.min(a.x0, a.x1) - 20 || x > Math.max(a.x0, a.x1) + 50) return;
      const q = apart(a.pts, x, y);
      if (q < near) { near = q; best = { kind: "line", from: a.from, to: a.to, a, i }; }
    });
    if (best) return best;
    for (const n of ns) {
      const ks = own(n), kx = n.x + W + GX;
      if (!ks.length || n.fold || x < kx - 34 || x > kx + W + 24) continue;
      for (let i = 0; i <= ks.length; i++) {
        const a = ks[i - 1], b = ks[i], top = a ? a.y + a.h : b.y - 30, foot = b ? b.y : a.y + a.h + 40, half = (top + foot) / 2;
        if (y >= top && y <= foot && (!a || !b || y - top < 40 || foot - y < 40)) return { kind: "after", from: n.id, n, before: b ? b.id : "", bar: true,
          y: a && b ? (y - top < foot - y ? Math.min(top + 8, half) : Math.max(foot - 8, half)) : a ? top + 8 : b.y - 8 };
      }
    }
    const past = ns.find((n) => !own(n).length && !n.fold && x > n.x + W && x < n.x + W * 2 + GX && y > n.y - 12 && y < n.y + n.h + 12);
    if (past) return { kind: "after", from: past.id, n: past, all: true };
    const first = ns.find((n) => n.id === n.tree && x < n.x && x > n.x - 110 && y > n.y - 10 && y < n.y + n.h + 10);
    if (first) return { kind: "before", to: first.id, n: first };
    const v = view().getBoundingClientRect(), X = Math.round((d.cx - d.dx - v.left - P.x) / P.z), Y = Math.round((Math.max(TOP, d.cy - d.dy - v.top) - P.y) / P.z);
    return { kind: "start", at: gapAt(y), xy: freeFor([d.n].concat([...going].filter((n) => n !== d.n)), d.trees, X, Y) };
  }
  const boxHtml = (x, y, h) => '<rect class="box" x="' + x + '" y="' + y + '" width="' + W + '" height="' + h + '" rx="10"/>';
  const curveHtml = (x0, y0, x1, y1) => { const dx = Math.max(40, (x1 - x0) * 0.55); return `<path class="a" d="M${x0} ${y0}C${x0 + dx} ${y0},${x1 - dx} ${y1},${x1 - 7} ${y1}"/><path class="h" d="${arrow(x1, y1)}"/>`; };
  function aimNow(d) {
    const v = view().getBoundingClientRect(), [x, y] = onGround(d.cx, d.cy), marks = $("#nrAim");
    if (d.aimed) d.aimed.classList.remove("aim");
    d.aimed = null;
    const aim = (el) => { d.aimed = el; el.classList.add("aim"); };
    if (d.kind === "draw") {
      const n = P.m.nodes.find((k) => k.id !== NEW && !k.sug && within(k, x, y, 4)), p = d.plan = n ? join(d.n.id, n.id) : null, x0 = d.n.x + W, y0 = d.n.outs.length ? d.n.y + d.n.h : portY(d.n, 0);
      if (p) aim(n.el);
      marks.innerHTML = p ? curveHtml(x0, y0, n.x - 1, n.y + HEAD) : `<path class="a" d="M${x0} ${y0}C${x0 + 50} ${y0},${x - 50} ${y},${x} ${y}"/>`;
      tag(d, p ? p.tag() : "");
      return;
    }
    ghostAt(d);
    const inside = d.cx > v.left && d.cx < v.right && d.cy > v.top && d.cy < v.bottom, at = d.at = inside ? under(d, x, y) : null, p = d.plan = at ? plan(d.n.id, at, d.from) : null, n = at && at.n;
    let h = "";
    if (p && at.kind === "line") aim(P.m.lineEls[at.i]);
    else if (p && at.kind === "after") {
      const ks = n.kids.filter((k) => !k.sug && k !== d.n), end = ks[ks.length - 1], X = n.x + W + GX, ny = at.bar ? at.y : end ? end.y + end.h + GY / 2 : n.y + HEAD;
      if (at.all) aim(n.el);
      h = curveHtml(n.x + W, ks.length ? Math.min(n.y + n.h - 8, portY(n, n.outs.length - 1) + 14) : portY(n, 0), X, ny) + (ks.length ? '<path class="bar" d="M' + X + " " + ny + "h" + W + '"/>' : boxHtml(X, n.y, d.n.h));
    } else if (p && at.kind === "before") { aim(n.el); h = curveHtml(n.x - GX, n.y + 54, n.x - 1, n.y + HEAD) + boxHtml(n.x - GX - W, n.y, d.n.h); } else if (p && at.xy) h = boxHtml(at.xy[0], at.xy[1], d.n.h);
    marks.innerHTML = h;
    tag(d, p ? p.tag() : "");
  }
  /** What the drop will do, in words by the hand; where it would do nothing, nothing is said and nothing is marked. */
  function tag(d, said) {
    let t = d.ghost ? d.ghost.querySelector(".nrg-t") : $("#nrTag");
    if (!t) { t = document.createElement("span"); t.id = "nrTag"; t.className = "nrg-t free"; document.body.append(t); }
    if (t.textContent !== said) t.textContent = said;
    t.hidden = !said;
    if (d.ghost) d.ghost.classList.toggle("no", !said); else t.style.transform = "translate(" + (d.cx + 14) + "px," + (d.cy + 16) + "px)";
  }
  /** The hand lets go, whatever it held: what it held, or null. */
  function letGo() {
    const d = drag, t = $("#nrTag");
    drag = null;
    if (!d) return null;
    cancelAnimationFrame(d.edge || 0);
    if (d.ghost) d.ghost.remove();
    if (t) t.remove();
    document.body.classList.remove("nr-held", "pt-pan");
    if (view()) { $("#nrAim").innerHTML = ""; document.querySelectorAll("#nrWorld .going,#nrWorld .aim").forEach((e) => e.classList.remove("going", "aim")); }
    return d;
  }
  document.addEventListener("pointerup", (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const d = letGo();
    if (!view()) return;
    if (d.on) { dragged = true; setTimeout(() => { dragged = false; }, 0); if (d.kind !== "pan" && d.plan) putDown(d); return; }
    if (d.kind === "pan") { shut(); return; }
    if (d.add) return;
    if (d.line) { linePress(d); return; }
    const k = d.n.key, twice = last.k === k && Date.now() - last.t < 420;
    last = { k: twice ? "" : k, t: Date.now() };
    if (P.slot || P.line) { P.slot = null; P.line = null; draw(); }
    take1(k);
    if (twice && savedCard(d.n.id)) edit(d.n.id);
  });
  function putDown(d) {
    const n = d.at && d.at.n;
    if (n && n.fold) P.open.add(n.key);
    P.was = d.view;
    if (d.ghost) { const [X, Y] = onGround(d.cx - d.dx, d.cy - d.dy); P.from = new Map([...d.going].filter((k) => k.id !== NEW).map((k) => [k.id, [X + k.x - d.n.x, Y + k.y - d.n.y]])); }
    doPlan(d.plan, d.at && d.at.kind !== "start" ? (n ? n.tree : d.at.a.tree) : d.n.tree);
  }
  function linePress(d) {
    const i = +d.line.dataset.i, a = P.m.links[i], same = P.line && P.line.i === i;
    if (!a || a.from === NEW || a.to === NEW) return;
    if (d.mid) { ask({ kind: "line", tree: a.tree, from: a.from, to: a.to }); return; }
    if (P.slot) { P.slot = null; draw(); return; }
    P.line = same ? null : { i, from: a.from, to: a.to, tree: a.tree };
    document.querySelectorAll("#nrLines .nrl.held").forEach((g) => g.classList.remove("held"));
    if (same) { bubOff(); return; }
    d.line.classList.add("held");
    bub();
    const b = document.querySelector(".nr-bub .nr-main") || document.querySelector(".nr-bub .btn");
    if (b) b.focus({ preventScroll: true });
  }
  document.addEventListener("pointercancel", letGo);
  /* the press that ended a drag is not also a press on what lay under it */
  document.addEventListener("click", (e) => { if (dragged && e.target.closest && e.target.closest(".nr")) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);
  /* from far a title may be too small to read, so the pointer has it said */
  document.addEventListener("pointerover", (e) => {
    const n = here() && e.target.closest ? e.target.closest("#nrWorld .nrn[data-id]") : null;
    if (!n) return;
    if (P.z < FAR) n.title = named(n.dataset.id); else n.removeAttribute("title");
  });

  /* TWO FINGERS on a touch screen bring the ground nearer or further and carry it between them. */
  const fingers = new Map();
  let two = null;
  const span = () => { const [a, b] = [...fingers.values()]; return [Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; };
  window.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "touch" || !here() || !e.target.closest || !e.target.closest("#nrView")) return;
    fingers.set(e.pointerId, [e.clientX, e.clientY]);
    if (fingers.size !== 2) return;
    e.stopImmediatePropagation();
    letGo();
    const s = span();
    two = { d: s[0], x: s[1], y: s[2], z: P.z };
  }, true);
  window.addEventListener("pointermove", (e) => {
    if (!fingers.has(e.pointerId)) return;
    fingers.set(e.pointerId, [e.clientX, e.clientY]);
    if (!two || fingers.size !== 2 || !view()) return;
    e.stopImmediatePropagation();
    const s = span(), b = view().getBoundingClientRect(), z = (two.z * s[0]) / two.d;
    P.x += s[1] - two.x; P.y += s[2] - two.y; two.x = s[1]; two.y = s[2];
    if (Math.max(LEAST, Math.min(1, z)) === P.z) move(); else zoom(z, s[1] - b.left, s[2] - b.top);
  }, true);
  const lifted = (e) => { if (!fingers.delete(e.pointerId) || !two) return; e.stopImmediatePropagation(); if (!fingers.size) two = null; };
  window.addEventListener("pointerup", lifted, true);
  window.addEventListener("pointercancel", lifted, true);
  /* CTRL AND THE WHEEL, which is also a touchpad's pinch, brings this ground nearer or further about the pointer; elsewhere it is the size of
     all of Studio. The wheel alone carries the ground. */
  window.addEventListener("wheel", (e) => {
    if (!e.ctrlKey || !here() || !e.target.closest || !e.target.closest("#nrView, #nrTop, .nrn.ghost")) return;
    e.preventDefault(); e.stopImmediatePropagation();
    const b = view().getBoundingClientRect(), d = Math.max(-120, Math.min(120, e.deltaY * (e.deltaMode === 1 ? 33 : 1)));
    zoom(P.z * Math.exp(-d * (Math.abs(d) < 40 ? 0.01 : 0.0018)), e.clientX - b.left, e.clientY - b.top);
  }, { passive: false, capture: true });
  document.addEventListener("wheel", (e) => {
    if (e.ctrlKey || !here() || !e.target.closest || !e.target.closest("#nrView, #nrTop")) return;
    e.preventDefault();
    const u = e.deltaMode === 1 ? 30 : 1, side = e.shiftKey && !e.deltaX;
    P.x -= (side ? e.deltaY : e.deltaX) * u; P.y -= side ? 0 : e.deltaY * u;
    move();
    if (drag && drag.on && drag.kind !== "pan") aimNow(drag);
  }, { passive: false });
  document.addEventListener("input", (e) => {
    if (e.target.id !== "nrFind" || !P.slot) return;
    P.slot.q = e.target.value; P.slot.on = 0;
    $("#nrFound").innerHTML = hitsHtml(P.slot); $("#nrFound").scrollTop = 0;
    bubAt();
  });

  /* ---- THE KEYS: the arrows go along the lines and from tree to tree; every act of the hand has one --------------------------------- */

  function walk(n, key) {
    const m = P.m, real = m.nodes.filter((x) => x.id !== NEW), down = key === "ArrowDown";
    if (key === "ArrowRight") return n.kids.find((k) => k.id !== NEW) || null;
    if (key === "ArrowLeft") return real.find((x) => x.kids.indexOf(n) >= 0) || null;
    if (key === "Home") return real[0] || null;
    if (key === "End") { const t = m.trees[m.trees.length - 1]; return t.top.id === NEW ? null : t.top; }
    const next = real.filter((x) => x.col === n.col && (down ? x.y > n.y : x.y < n.y)).sort((a, b) => (down ? a.y - b.y : b.y - a.y))[0];
    return next || (down ? m.trees.map((t) => t.top).find((x) => x.id !== NEW && x.y > n.y) : null) || null;
  }
  const chord = (e, id) => typeof StudioKeys !== "undefined" && !!StudioKeys.matchKey && StudioKeys.matchKey(e, id);
  /* Another act's offer takes the chord first; a closed editor's only where it was closed after the diagram's last move. */
  const isUndo = (e) => {
    const u = undoOffer(), last = P.back[P.back.length - 1];
    return chord(e, "undo") && !!last && (!u || !!u.links || takes(u));
  };
  /** The search's own keys. */
  function findKey(e, stop) {
    const s = P.slot, n = Math.min((s.hits || []).length, HITS);
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      stop();
      s.on = Math.max(0, Math.min(n - 1, s.on + (e.key === "ArrowDown" ? 1 : -1)));
      document.querySelectorAll("#nrFound .nr-hit").forEach((x, i) => { x.classList.toggle("on", i === s.on); x.setAttribute("aria-selected", i === s.on); if (i === s.on) x.scrollIntoView({ block: "nearest" }); });
    } else if (e.key === "Enter") { stop(); choose(s.on, e.shiftKey); } else if (e.key === "Escape" || e.key === "Tab") { stop(); shut(); } else if (isUndo(e) && !e.target.value) { stop(); nrUndo(); }
  }
  document.addEventListener("keydown", (e) => {
    const t = e.target;
    if (!here() || S.cover || S.tour != null || S.ctx || S.places || !t.closest || t.closest(".edw, #titlebar, .winctl, #ctxMenu")) return;
    const stop = () => { e.preventDefault(); e.stopImmediatePropagation(); }, mod = e.ctrlKey || e.metaKey, key = e.key;
    if (key === "Escape" && drag && drag.on) { stop(); const d = letGo(); [P.x, P.y] = d.view; move(); return; }
    if (t.id === "nrFind") { if (P.slot) findKey(e, stop); return; }
    if (t.id === "q") {
      if (!P.hits.length || ["Enter", "ArrowDown", "ArrowUp"].indexOf(key) < 0) return;
      stop();
      if (key === "ArrowDown" && P.hits.length === 1) take1(P.hits[0]); else match(key === "ArrowUp" || (key === "Enter" && e.shiftKey) ? -1 : 1);
      return;
    }
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
    if (isUndo(e)) { stop(); nrUndo(); return; }
    if (key === "Escape") {
      if (P.slot || P.line) { stop(); shut(); } else if (P.lift) { stop(); P.lift = null; draw({ still: true }); }
      return;
    }
    if (!mod && !e.altKey && !P.empty && /^[-+=0]$/.test(key)) {
      stop();
      if (key !== "0") zoom(P.z * (key === "-" ? 0.8 : 1.25), ...handAt(), true); else if (P.z < 1) fullSize(); else showAll();
      return;
    }
    if (key === "Enter" && t.closest(".nrn.slot")) { stop(); askStart(); return; }
    const n = nodeAt(t);
    if (!n || !t.classList.contains("nrn")) return;
    if (chord(e, "nextMoveUp") || chord(e, "nextMoveDown")) { stop(); shift(n, chord(e, "nextMoveUp") ? -1 : 1); return; }
    if (chord(e, "nextRemove")) { stop(); takeOff(n); return; }
    if (chord(e, "nextAfter") || chord(e, "nextBefore")) { if (n.sug || !live(n.id)) return; stop(); if (chord(e, "nextBefore")) askBefore(n); else askAfter(n); return; }
    if (mod && !e.altKey && !e.shiftKey) {
      const k = key.toLowerCase();
      if (k === "x" && !n.sug && !n.idea && cardOf(n.id)) { stop(); lift(n); } else if (k === "v" && P.lift) { stop(); drop(n); }
      return;
    }
    if (mod || e.altKey) return;
    if (/^(Arrow|Home$|End$)/.test(key)) { stop(); const k = walk(n, key); if (k) take1(k.key); } else if (key === "Enter" || key === " ") {
      stop();
      if (n.sug) accept(n); else if (key === "Enter") edit(n.id); else take1(n.key);
    } else if (key === "PageDown" || key === "PageUp") { stop(); P.y += (key === "PageDown" ? -0.8 : 0.8) * view().clientHeight; move(true); }
  }, true);
  document.addEventListener("focusin", (e) => {
    const n = here() && e.target.classList && e.target.classList.contains("nrn") ? nodeAt(e.target) : null;
    if (n && n.id !== NEW && n.key !== P.hand && !drag) take1(n.key, { focus: false });
  });
  let sized = 0;
  window.addEventListener("resize", () => { clearTimeout(sized); sized = setTimeout(() => { if (here()) { headFit(); move(); } }, 60); });

  /** A reply saved from an editor or a list while the ground shows: drawn again, unless its name is being typed there or the hand holds one. */
  function nrFollow(still) { if (here() && !drag && !document.querySelector("#nrWorld [data-naming]")) draw({ still: !!still }); }

  return { NR_ACTS, nextLoad, nextShow, nrFollow, nrForget, nrLeave, nrMoved, nrTakes, nrUndo, nrWaits, nrWritten, paintNext };
};
