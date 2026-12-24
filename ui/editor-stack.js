"use strict";
/* WHERE THE OPEN EDITORS STAND, AND WHICH OF THEM DO, AS ARITHMETIC AND RECORDS.
 *
 * By ruling: no dragging, and no window ever lies behind another. The open editors stand side by side, as many as fit; the rest wait
 * whole on one action button with a count, which shows every open editor side by side, shrunk, to pick one. This file is placement
 * and state only. It has no DOM, reads no window and binds no look; how an editor is drawn and how it saves are the page's
 * (ui/app.js, the editors' host).
 *
 * WHAT THE PROGRAM PUT AWAY FOR WANT OF ROOM COMES BACK BY ITSELF WHEN THERE IS ROOM; WHAT THE PERSON PUT AWAY STAYS AWAY. A record
 * away has min; one the program put away has `room` too. settle() alone decides it, and the page calls it after every open, close,
 * minimise, restore and change of width, before it places anything.
 *
 * The card's size is the engine's editor panel's, 760 wide; which kinds of editor there are is the host's (create(kinds)), and
 * the showcase's places are the panel's own (view.spots, ed-panel.js edShowSpots): two rows below a third of full size.
 *
 * THE RULE IS THE DESK'S (the engine's src/modules/dialog.js), with the same numbers. What is left to the page, as on the desk:
 * measuring the card and its band, the nodes, the classes and the focus, and the dialog of another kind opened over editors.
 * Nothing here keeps a place: no editor is dragged, so nothing is stored.
 *
 * THE STATE is one plain object from create(kinds, aside): wins (one record per window, {key, kind, id, seq, min, room, dirty}), hist
 * (most recently in front last), active (the record in hand), rest (the desk in front, every editor minimised), show (the showcase is
 * up), showAt (the ringed thumbnail) and seq. A function that acts changes the state and returns true where it acted, as the
 * desk's do.
 *
 * A WINDOW IS NAMED BY ITS KEY, NOT ITS KIND (board 1018): the kind's own name for the first window of a kind ("card"), and the
 * kind with a number for each more ("card-2"), so two entries of one kind stand side by side; which key an entry takes is the
 * page's choice. Every function below that takes a key reads a kind's name as its first window's key.
 */
(function (root) {
  const CARD_W = 760, BAND = 36, EDGE = 8, GAP = 24, SHOW_S = 0.5, SHOW_GAP = 28;

  /* `kinds`, the host's own list of kinds of editor: a key of another kind opens nothing. `aside`, those of them that are no editor (the
     publish window): placed, put away and brought back with the rest, and never counted or in the showcase. */
  function create(kinds, aside) {
    return { kinds: (kinds || []).slice(), aside: (aside || []).slice(), wins: [], hist: [], active: null, rest: false, show: false, showAt: 0, seq: 0 };
  }
  const kindOf = (key) => String(key || "").replace(/-[0-9]+$/, "");
  const byKey = (st, key) => st.wins.filter((r) => r.key === key)[0] || null;
  /* The window of a kind that shows an entry, or null. */
  const find = (st, kind, id) => st.wins.filter((r) => r.kind === kind && r.id === id)[0] || null;
  const showing = (st) => st.wins.filter((r) => !r.min).sort((a, b) => a.seq - b.seq);
  /* The editors, in the order opened: every window but one of `aside`. */
  const editors = (st) => st.wins.filter((r) => (st.aside || []).indexOf(r.kind) < 0).sort((a, b) => a.seq - b.seq);
  const minimised = (st) => editors(st).filter((r) => r.min);
  const toFrontOfHist = (st, rec) => { st.hist = st.hist.filter((r) => r !== rec); st.hist.push(rec); };
  const last = (list) => list[list.length - 1];
  const stand = (rec) => { rec.min = false; rec.room = false; };

  /* ---- How many stand. The most whose row fits the width, and one at the least, however narrow. */
  function fits(view) {
    const w = view.w == null ? CARD_W : view.w;
    return Math.max(1, Math.floor((view.W - 2 * EDGE + GAP) / (w + GAP)));
  }
  /* Too many standing: the least recently used go, never the one in hand. Fewer than fit: the most recent of those that went come back,
     unless `wait` (the width is still moving). Nothing with the desk in front or the showcase up. True where any went or came. */
  function settle(st, view, wait) {
    if (st.rest || st.show) return false;
    const n = fits(view);
    let moved = false;
    while (showing(st).length > n) {
      const rec = st.hist.filter((r) => !r.min && r !== st.active)[0];
      if (!rec) break;
      rec.min = true; rec.room = true; moved = true;
    }
    while (!wait && showing(st).length < n) {
      const rec = last(st.hist.filter((r) => r.room));
      if (!rec) break;
      stand(rec); moved = true;
    }
    return moved;
  }

  /* ---- Placement. view is {W, H, w (the card's width, 760), band (36), heights: {key: its height}, spots (edShowSpots)}. The answer is
     {mode, items}: mode "alone" (nothing placed: one editor, or the desk in front, stands where every dialog stands, centred),
     "row" or "show"; each item {key, kind, x, y, room (the height it may fill from y), scale, pick, off}. The state is a settled one. */
  function layout(st, view) {
    const W = view.W, H = view.H, w = view.w == null ? CARD_W : view.w, band = view.band == null ? BAND : view.band;
    const heights = view.heights || {}, h = (r) => Number(heights[r.key]) || 0;
    const floor = band + EDGE, foot = H - EDGE;
    if (st.show) {
      const list = editors(st), n = list.length;
      const tall = Math.max.apply(null, [1].concat(list.map(h)));
      const at = view.spots({ n, w, h: tall, gap: SHOW_GAP, edge: EDGE, most: SHOW_S, top: floor, W, H });
      return {
        mode: "show",
        items: st.wins.slice().sort((a, b) => a.seq - b.seq).map((r) => {
          const i = list.indexOf(r);
          return i < 0 ? { key: r.key, kind: r.kind, off: true }
            : { key: r.key, kind: r.kind, x: at.spots[i].x, y: at.spots[i].y, room: at.rows > 1 ? tall : (foot - at.spots[i].y) / at.scale,
              scale: at.scale, pick: i === st.showAt, off: false };
        }),
      };
    }
    const up = showing(st);
    if (st.rest || up.length < 2) return { mode: "alone", items: [] };
    const row = up.length * w + (up.length - 1) * GAP;
    const tall = Math.max.apply(null, up.map((r) => Math.min(h(r), Math.max(0, foot - floor))));
    const top = Math.max(floor, Math.round((H - tall) / 2)), x0 = Math.round((W - row) / 2);
    return {
      mode: "row",
      items: up.map((r, i) => ({ key: r.key, kind: r.kind, x: x0 + i * (w + GAP), y: top, room: foot - top, scale: 1 })),
    };
  }

  /* ---- Opening. A window opens once per key: the key's window takes another entry in its place (its seq kept); asked for the
     entry it already shows, that window comes forward untouched, minimised or not. A new key takes the next seq and the front,
     the desk's rest ending. True where a window was made or brought forward. */
  function open(st, key, id) {
    const kind = kindOf(key);
    if (st.kinds.indexOf(kind) < 0) return false;
    const w = byKey(st, key);
    if (st.show) endShow(st);
    if (w) {
      if (w.id !== id) { w.id = id; w.dirty = false; }
      if (w !== st.active) { activate(st, w); return true; }
      stand(w);
      endRest(st);
      toFrontOfHist(st, w);
      return true;
    }
    const rec = { key, kind, id, seq: ++st.seq, min: false, room: false, dirty: false };
    st.wins.push(rec);
    st.active = rec;
    toFrontOfHist(st, rec);
    endRest(st);
    return true;
  }
  function alreadyOpen(st, key, id) {
    const w = byKey(st, key);
    return !!w && w.id === id;
  }
  /* A window goes, whichever it is, the rest standing as they stood. Where it was the one in hand: the most recent still standing is,
     else the most recent the program put away, which stands again; where neither is left, the desk is in front. */
  function drop(st, key) {
    const gone = byKey(st, key);
    if (!gone) return false;
    st.wins = st.wins.filter((r) => r !== gone);
    st.hist = st.hist.filter((r) => r !== gone);
    if (!st.wins.length) { st.active = null; st.rest = false; st.show = false; st.showAt = 0; return true; }
    if (st.active === gone) {
      const next = nextUp(st);
      st.active = next || last(st.hist) || last(st.wins);
      if (next) stand(next); else st.rest = true;
      toFrontOfHist(st, st.active);
    }
    const left = editors(st).length;
    st.showAt = Math.max(0, Math.min(st.showAt, left - 1));
    if (minimised(st).length < 2) st.show = false;
    return true;
  }
  const nextUp = (st) => last(st.hist.filter((r) => r !== st.active && !r.min)) || last(st.hist.filter((r) => r !== st.active && r.room));
  /* The editor in hand closes. */
  function close(st) { return !!st.active && drop(st, st.active.key); }
  /* Every editor closes at once (Esc held, the tour). The records that held unsaved work come back in the order the desk
     keeps them for its one Undo: the one in hand first, then by seq. */
  function closeAll(st) {
    const kept = st.wins.filter((r) => r.dirty)
      .sort((a, b) => ((a === st.active ? 0 : 1) - (b === st.active ? 0 : 1)) || (a.seq - b.seq))
      .map((r) => ({ key: r.key, kind: r.kind, id: r.id, seq: r.seq, front: r === st.active }));
    st.wins = []; st.hist = []; st.active = null; st.rest = false; st.show = false; st.showAt = 0;
    return kept;
  }
  function setDirty(st, key, dirty) {
    const w = byKey(st, key);
    if (!w) return false;
    w.dirty = !!dirty;
    return true;
  }

  /* ---- Standing aside. */
  function endRest(st) {
    if (!st.rest) return false;
    st.rest = false;
    if (st.active) stand(st.active);
    return true;
  }
  function activate(st, rec) {
    if (!rec || rec === st.active || st.wins.indexOf(rec) < 0) return false;
    stand(rec);
    st.active = rec;
    toFrontOfHist(st, rec);
    endRest(st);
    return true;
  }
  /* A press on a window puts it in hand. */
  function bringForward(st, key) { return activate(st, byKey(st, key)); }
  /* Every editor to the button by the person's own hand, the desk in front (also the click on the background): none comes back by itself. */
  function toDesk(st) {
    if (st.rest || st.show || !st.wins.length) return false;
    st.wins.forEach((r) => { r.min = true; r.room = false; });
    st.rest = true;
    return true;
  }
  /* The editor in hand to the button; the next in hand is found as after a close, else the desk is in front. */
  function minimise(st) {
    if (!st.active || st.rest || st.show) return false;
    const next = nextUp(st);
    if (!next) return toDesk(st);
    st.active.min = true;
    activate(st, next);
    return true;
  }
  function toFront(st) { return st.rest ? endRest(st) : false; }
  /* One minimised editor shown again, the others left where they are. */
  function bringUp(st, key) {
    const rec = byKey(st, key);
    if (!rec) return false;
    stand(rec);
    if (rec !== st.active) { activate(st, rec); return true; }
    if (st.rest) return toFront(st);
    return true;
  }

  /* ---- The one action button. */
  function fabPress(st, view) {
    if (st.show || !st.wins.length) return false;
    const list = minimised(st);
    if (!list.length) return false;
    if (list.length === 1) return bringUp(st, list[0].key);
    if (showing(st).length + list.length > fits(view)) return openShow(st);
    /* All fit beside those standing: every one stands again, the last used of them in hand. */
    const rec = last(st.hist.filter((r) => list.indexOf(r) >= 0));
    list.forEach(stand);
    return activate(st, rec) || endRest(st);
  }
  /* What the button says: how many wait, whether the one that waits alone, and amber while a minimised one is unsaved. */
  function marks(st) {
    const list = minimised(st);
    const unsaved = list.some((r) => r.dirty);
    return {
      visible: list.length > 0, count: list.length, one: list.length === 1, unsaved,
      /* The desk lifts the button above the dim while editors show. */
      above: list.length > 0 && !st.rest && !st.show,
      dots: st.wins.filter((r) => r.dirty).map((r) => r.key),
    };
  }

  /* ---- The showcase: every open editor side by side, the last used of those away ringed. */
  function openShow(st) {
    const list = editors(st), away = minimised(st);
    if (away.length < 2) return false;
    st.showAt = list.indexOf(last(st.hist.filter((r) => away.indexOf(r) >= 0)));
    st.show = true;
    return true;
  }
  function endShow(st) {
    if (!st.show) return false;
    st.show = false;
    return true;
  }
  /* The one in hand chosen: the showcase closes, and nothing else changes. */
  function pick(st, key) {
    endShow(st);
    return bringUp(st, key);
  }
  /* The keys the editors take, the desk's edKeys. {key, repeat}: the answer is {taken, act}, act one of "close-all" (Esc held,
     wherever the editors are), "leave" (a short Esc in the showcase), "pick" (with key and kind), "move" (the ring) or "" (taken and
     nothing more). A short Esc with no showcase is not theirs: the keyboard's X closes the editor in hand. */
  function keys(st, e) {
    if (!e || !st.wins.length) return { taken: false, act: "" };
    if (e.key === "Escape" && e.repeat) return { taken: true, act: "close-all" };
    if (!st.show) return { taken: false, act: "" };
    const list = editors(st);
    if (e.key === "Escape") { endShow(st); return { taken: true, act: "leave" }; }
    const d = /^[1-9]$/.test(e.key || "") ? Number(e.key) : 0;
    if (d && d <= list.length) { const r = list[d - 1]; pick(st, r.key); return { taken: true, act: "pick", key: r.key, kind: r.kind }; }
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      st.showAt = (st.showAt + (e.key === "ArrowRight" ? 1 : list.length - 1)) % list.length;
      return { taken: true, act: "move" };
    }
    if (e.key === "Enter" || e.key === " ") {
      const rec = list[st.showAt];
      if (rec) { pick(st, rec.key); return { taken: true, act: "pick", key: rec.key, kind: rec.kind }; }
      return { taken: true, act: "" };
    }
    return { taken: true, act: "" };
  }

  /* ---- Focus order. F6 goes through the windows standing or away for want of room in the order they were opened, then to the desk
     with every one minimised; from the desk it does what the button does. Not while the showcase is up. */
  function f6(st, view) {
    if (!st.active || st.show) return false;
    if (st.rest) return fabPress(st, view);
    const list = st.wins.filter((r) => !r.min || r.room).sort((a, b) => a.seq - b.seq), i = list.indexOf(st.active);
    if (i >= 0 && i < list.length - 1) return activate(st, list[i + 1]);
    return toDesk(st);
  }

  const api = Object.freeze({
    CARD_W, BAND, EDGE, GAP, SHOW_S, SHOW_GAP,
    create, kindOf, find, fits, settle, layout, open, alreadyOpen, drop, close, closeAll, setDirty, bringForward, bringUp, toDesk, toFront, minimise,
    fabPress, marks, openShow, endShow, pick, keys, f6, showing, editors, minimised,
  });
  if (typeof module === "object" && module && module.exports) module.exports = api;
  else root.STUDIO_EDITOR_STACK = api;
})(typeof window !== "undefined" ? window : this);
