"use strict";
/* WHERE A TEXT IS CUT INTO REPLIES: the reading's guess, the marks made by hand, and the one history of marks and typing. No page and
 * no clock: the Import page (ui/import-text.js) shows it, and the reading (src/reading.mjs) cuts the text with the same pieces().
 *
 * A line is its number from 0. A mark is kept in `hand`: 1 a reply begins at the line, 2 it begins there under a heading, -1 a person
 * unmarked it. Hand always wins over the guess. Every line with words stands in exactly one piece: from the first such line on, each
 * piece runs to the line before the next. */
(function (root) {
  const fold = (s) => String(s).toLowerCase().replace(/\s+/g, " ").trim();
  const middle = (list) => (list.length ? list.slice().sort((a, b) => a - b)[list.length >> 1] : 0);
  /* Titles are short and end as no sentence or greeting does. */
  const TITLE_MOST = 60, NAME_MOST = 80, TITLE_WORDS = 5, LONG_FROM = 600, STEPS_MOST = 200, RUN_MS = 1200;
  const short = (s) => s.length <= TITLE_MOST && !/[.,;!]$/.test(s);

  /** What a text looks like, read from the text alone: its lines, the lines after a blank one (starts), those among them that read as
   *  titles (like), whether its replies can be told (`ask` where not), and the guess: "tidy", "lines" (at the titles) or "blank". */
  function look(text) {
    const lines = String(text).split("\n"), words = lines.map((l) => l.trim()), worded = [], blocks = [], count = new Map(), next = new Map();
    let cur = null;
    words.forEach((w, i) => {
      if (!w) { cur = null; return; }
      if (worded.length) next.set(worded[worded.length - 1], i);
      worded.push(i);
      count.set(fold(w), (count.get(fold(w)) || 0) + 1);
      if (!cur) blocks.push(cur = { at: i, n: 0 });
      cur.n++;
    });
    /* A title has a longer line under it; a greeting between the two is stepped over. */
    const under = (i) => {
      let j = next.get(i);
      if (j != null && /,$/.test(words[j]) && words[j].length <= TITLE_MOST) j = next.get(j);
      return j != null && words[j].length > words[i].length;
    };
    const titled = (i) => short(words[i]) && count.get(fold(words[i])) < 2 && under(i);
    const starts = blocks.map((b) => b.at), like = starts.filter(titled), full = blocks.filter((b) => b.n > 1);
    const plain = full.filter((b) => short(words[b.at])).length;
    const inner = worded.filter((i) => i && words[i - 1] && words[i].length <= 40 && titled(i)).length;
    const tidy = blocks.length > 0 && plain >= blocks.length * 0.6 && inner < 2 && (blocks.length > 1 || worded.length <= 6);
    const v = { lines, words, worded, first: worded.length ? worded[0] : -1, starts, like, next, count, ask: !tidy && worded.length > 3 };
    v.guess = !v.ask ? "tidy" : like.length > 2 && like[0] === v.first
      && longOnes(sizes(v, like)).filter(Boolean).length <= like.length / 5 ? "lines" : "blank";
    /* In a tidy text a line standing alone between fuller pieces ends the reply above it. */
    v.lone = full.length * 2 >= blocks.length ? blocks.filter((b, k) => k && b.n === 1).map((b) => b.at) : [];
    return v;
  }
  /** The characters of each piece begun at `starts`. */
  const sizes = (v, starts) => starts.map((s, k) => {
    let n = 0;
    for (let i = s, e = k + 1 < starts.length ? starts[k + 1] : v.lines.length; i < e; i++) if (v.words[i]) n += v.words[i].length + 1;
    return n;
  });
  /** Much longer than the others: over three times the middle length, and over LONG_FROM characters. */
  const longOnes = (list) => { const m = middle(list); return list.map((n) => list.length > 2 && n > LONG_FROM && n > 3 * m); };

  /** The lines the replies begin at under `rule`, the hand's marks laid over it. The first line with words always begins one. */
  function startsOf(v, rule, hand) {
    if (v.first < 0) return [];
    const on = new Set(rule === "lines" ? v.like : rule === "marks" ? [] : v.starts);
    if (rule === "tidy") v.lone.forEach((i) => on.delete(i));
    Object.keys(hand).map(Number).forEach((i) => { if (v.words[i]) { if (hand[i] > 0) on.add(i); else on.delete(i); } });
    on.add(v.first);
    return Array.from(on).sort((a, b) => a - b);
  }

  /** The lone lines each piece took in by the tidy rule alone, as the starts of those pieces. */
  const joinedAt = (v, starts, rule, hand) => (rule !== "tidy" ? [] : starts.filter((s, k) => {
    const e = k + 1 < starts.length ? starts[k + 1] : v.lines.length;
    return v.lone.some((i) => i > s && i < e && !hand[i]);
  }));

  /** The replies of `text`: `cut` is {starts, joined, heads}, lines; a start that is no line with words is passed over. Each is {at, end,
   *  title, body, named, joined, long}, `at` and `end` its first and last line counted from 1. A first line that reads as a title, or stood as
   *  a heading, is the title; any other stays in the body, and the title is the first words. */
  function pieces(text, cut) {
    return piecesOf(typeof text === "string" ? look(text) : text, cut);
  }
  function piecesOf(v, cut) {
    if (v.first < 0) return [];
    const list = (x) => (Array.isArray(x) ? x : []);
    const starts = Array.from(new Set([v.first].concat(list(cut && cut.starts).filter((i) => Number.isInteger(i) && i > v.first && !!v.words[i]))))
      .sort((a, b) => a - b);
    const joined = new Set(list(cut && cut.joined)), heads = new Set(list(cut && cut.heads)), far = longOnes(sizes(v, starts));
    return starts.map((s, k) => {
      const end = k + 1 < starts.length ? starts[k + 1] : v.lines.length, own = v.lines.slice(s, end), top = v.words[s];
      const rest = own.slice(1).join("\n").trim(), named = !!rest && (heads.has(s) || (top.length <= NAME_MOST && !/[.,;]$/.test(top)));
      const from = /,$/.test(top) && rest ? rest : top;
      return { at: s + 1, end, named, title: named ? top : from.split(/\s+/).slice(0, TITLE_WORDS).join(" ").replace(/[.,:;!?]+$/, "") || top,
        body: named ? rest : own.join("\n").trim(), joined: joined.has(s), long: far[k] };
    });
  }

  /** The lines similar to those marked by hand. A line is similar where it begins and ends as every marked one does, stands after a blank
   *  line, above a longer one or with a comma in it where they all do, is not much longer than the longest of them, and is no repeated
   *  line unless one of them is. Never one a person has marked or unmarked; a heading's own mark is no hand's. */
  function similar(v, starts, hand) {
    const made = Object.keys(hand).map(Number).filter((i) => hand[i] === 1 && v.words[i]);
    if (made.length < 2) return [];
    const kind = (i) => {
      const w = v.words[i], a = Array.from(w)[0], z = w[w.length - 1], n = v.next.get(i);
      return { head: /\d/.test(a) ? "1" : /\p{L}/u.test(a) ? (a === a.toLowerCase() ? "a" : "A") : a, end: /[.,:;!?]/.test(z) ? z : "",
        caps: /\p{L}/u.test(w) && w === w.toUpperCase(), gap: !v.words[i - 1], under: n != null && v.words[n].length > w.length, comma: /,/.test(w) };
    };
    const kinds = made.map(kind), first = kinds[0];
    const shared = Object.keys(first).filter((k) => (!["gap", "under", "comma"].includes(k) || first[k]) && kinds.every((x) => x[k] === first[k]));
    const most = Math.max(...made.map((i) => v.words[i].length)) * 1.6 + 8, on = new Set(starts), twice = (i) => v.count.get(fold(v.words[i])) > 1;
    const twin = made.some(twice);
    return v.worded.filter((i) => {
      if (on.has(i) || hand[i] || (!twin && twice(i)) || v.words[i].length > most) return false;
      const x = kind(i);
      return shared.every((k) => x[k] === first[k]);
    });
  }

  /** Where each line of a text begins. */
  function headsOf(text) {
    const out = [0];
    for (let i = text.indexOf("\n"); i >= 0; i = text.indexOf("\n", i + 1)) out.push(i + 1);
    return out;
  }
  /** The line that holds the place `at`. */
  function lineAt(heads, at) {
    let a = 0, b = heads.length - 1;
    while (a < b) { const m = (a + b + 1) >> 1; if (heads[m] <= at) a = m; else b = m - 1; }
    return a;
  }

  /** The one stretch an edit replaced, [from, to, its new end]: by the caret before and after where they account for the edit, which tells
   *  two equal lines apart, else by what the two texts share. */
  function stretch(was, now, sel, caret) {
    if (sel && caret != null) {
      const a = Math.min(sel[0], caret), b = was.length - (now.length - caret);
      if (a >= 0 && b >= a && caret >= a && was.slice(0, a) === now.slice(0, a) && was.slice(b) === now.slice(caret)) return [a, b, caret];
    }
    const n = Math.min(was.length, now.length);
    let a = 0, b = was.length, c = now.length;
    while (a < n && was.charCodeAt(a) === now.charCodeAt(a)) a++;
    while (b > a && c > a && was.charCodeAt(b - 1) === now.charCodeAt(c - 1)) { b--; c--; }
    return [a, b, c];
  }
  /** Where a line of the old text stands in the new one, or -1 where it is gone: a line goes with its beginning. */
  function follow(was, now, [a, b, c]) {
    const old = headsOf(was), at = new Map(headsOf(now).map((p, i) => [p, i]));
    /* Whole lines put in at a line's beginning push it down; whole lines taken out there take it along. */
    const down = b === a && c > a && now[c - 1] === "\n", gone = b > a && c === a && was[b - 1] === "\n";
    return (line) => {
      const s = old[line];
      if (s == null) return -1;
      const to = s < a || (s === a && !down && !gone) ? s : s >= b && !(s === a && gone) ? s + c - b : null;
      return to != null && at.has(to) ? at.get(to) : -1;
    };
  }

  /* ---- A TEXT WITH ITS MARKS AND ITS HISTORY ---------------------------------------------------------------------------------------
   * `rule` is the answer to where a new reply begins, "" while the guess stands; `quiet` that the text's own headings answered; `tag` what
   * the page keeps with the text; `at` the line in hand. past and next hold whole states, so a step back is what stood before, exactly. */

  /** A new one. `kept` is what kept() gave. */
  function doc(text, kept) {
    const k = kept || {}, hand = {};
    Object.keys(k.hand || {}).forEach((i) => { if (/^\d+$/.test(i) && [1, 2, -1].includes(k.hand[i])) hand[i] = k.hand[i]; });
    return { text: String(text == null ? "" : text).replace(/\r\n?/g, "\n"), hand, rule: ["lines", "blank", "marks"].includes(k.rule) ? k.rule : "",
      quiet: !!k.quiet, tag: k.tag || "", sel: [0, 0], at: 0, past: [], next: [], run: null, v: 0, seen: null };
  }
  const kept = (d) => ({ hand: d.hand, rule: d.rule, quiet: d.quiet, tag: d.tag });

  /** Whether a person typed or marked anything in it, `from` the text as it was opened. A heading's own mark is no hand's. */
  const touched = (d, from) => d.text !== String(from || "").replace(/\r\n?/g, "\n") || Object.keys(d.hand).some((i) => d.hand[i] !== 2)
    || (!!d.rule && !Object.keys(d.hand).length);

  /** The text as it is cut now, worked out again only where the text, a mark or the answer changed. */
  function view(d) {
    const was = d.seen;
    if (was && was.text === d.text && was.v === d.v) return was;
    const same = was && was.text === d.text, v = same ? was.look : look(d.text), rule = d.rule || v.guess, starts = startsOf(v, rule, d.hand);
    const cut = { starts, joined: joinedAt(v, starts, rule, d.hand), heads: starts.filter((i) => d.hand[i] === 2) };
    return (d.seen = { text: d.text, v: d.v, look: v, rule, ask: !d.quiet && (v.ask || !!d.rule), first: v.first, starts, cut,
      pieces: piecesOf(v, cut), heads: same ? was.heads : headsOf(d.text) });
  }
  /** The piece that holds a line; the first for a line above them all; null where there is none. */
  function pieceAt(w, line) {
    let p = w.pieces[0] || null;
    for (const x of w.pieces) { if (x.at - 1 > line) break; p = x; }
    return p;
  }

  const state = (d, line) => ({ text: d.text, hand: d.hand, rule: d.rule, quiet: d.quiet, tag: d.tag, sel: d.sel, line });
  /** What stands now, kept as a step before it changes; `line` is the line a mark is about. */
  function keep(d, line) {
    d.past.push(state(d, line));
    if (d.past.length > STEPS_MOST) d.past.shift();
    d.next = [];
    d.run = null;
  }
  /** What a press beside `line` is about: {line, on}, or null for none. A line without words stands for the next that has them, and there a
   *  reply can only begin; the first line's mark stays. */
  function aim(d, line) {
    const w = view(d), words = w.look.words;
    let i = line;
    while (i < words.length && !words[i]) i++;
    if (!(i >= 0 && i < words.length) || i === w.first) return null;
    const on = w.starts.includes(i);
    return i !== line && on ? null : { line: i, on };
  }
  /** Every line given begins a reply from now on, as one step. */
  function mark(d, lines) { return lines.length ? set(d, lines, 1) : null; }
  /** A reply begins at the line pressed, or no longer does: the line it was about and what it is now, or null. */
  function press(d, line) {
    const a = aim(d, line);
    return a && set(d, [a.line], a.on ? -1 : 1);
  }
  function set(d, lines, to) {
    const w = view(d);
    keep(d, lines[0]);
    /* A mark is made over what is seen, so the guess stays from here on. */
    if (w.ask && !d.rule) d.rule = w.rule;
    d.hand = Object.assign({}, d.hand);
    lines.forEach((i) => { d.hand[i] = to; });
    d.v++;
    d.at = lines[0];
    return { line: lines[0], on: to > 0 };
  }
  /** The answer to where a new reply begins. */
  function choose(d, rule) { if (rule !== view(d).rule) { keep(d, null); d.rule = rule; d.v++; } }

  /** The text as the field now has it. `o` is {kind, now, sel, heads}: the browser's name for the edit, the time, the selection after it,
   *  and the lines of the text pasted that were headings. A run of typing is one step. Marks go with their lines; a text replaced as a
   *  whole starts with none. */
  function typed(d, text, o) {
    const now = String(text).replace(/\r\n?/g, "\n"), sel = o.sel || [now.length, now.length], was = d.text, run = d.run;
    if (now === was) { d.sel = sel; return; }
    const kind = /^insert(Composition)?Text$/.test(o.kind) ? "type" : o.kind || "";
    const same = !!run && run.kind === kind && o.now - run.now < RUN_MS && run.at === d.sel[0] && d.sel[0] === d.sel[1]
      && /^(type|deleteContent(Backward|Forward))$/.test(kind);
    /* Words dragged to another place are taken out and put in, which is one act. */
    const dragged = !!run && run.kind === "deleteByDrag" && kind === "insertFromDrop" && o.now - run.now < 100;
    if (!same && !dragged) keep(d, null);
    const span = stretch(was, now, d.sel, sel[1]);
    const whole = !was.trim() || !now.trim() || (d.sel[0] === 0 && d.sel[1] === was.length) || span[0] + was.length - span[1] < was.length * 0.1;
    const go = follow(was, now, span);
    if (whole) Object.assign(d, { hand: {}, rule: "", quiet: false, at: 0 });
    else {
      const hand = {};
      Object.keys(d.hand).forEach((i) => { const to = go(+i); if (to >= 0) hand[to] = d.hand[i]; });
      d.hand = hand;
      d.at = Math.max(0, go(d.at));
    }
    Object.assign(d, { text: now, sel, run: { kind, now: o.now, at: sel[0] } });
    d.v++;
    if (whole && o.heads && o.heads.length) headed(d, o.heads);
  }
  /* The headings of a paste are its marks, each heading taken once for each time it stood in the paste. One alone may be the title of them
     all, so where a reply begins is still asked. */
  function headed(d, heads) {
    const left = new Map(), hand = {};
    heads.forEach((h) => left.set(fold(h), (left.get(fold(h)) || 0) + 1));
    d.text.split("\n").forEach((l, i) => { const k = fold(l), n = k ? left.get(k) || 0 : 0; if (n) { hand[i] = 2; left.set(k, n - 1); } });
    if (Object.keys(hand).length) { Object.assign(d, { hand, rule: "marks", quiet: Object.keys(hand).length > 1 }); d.v++; }
  }
  /** Another reading of the same source in the text's place, as one step. */
  function reread(d, text, tag) {
    keep(d, null);
    Object.assign(d, { text: String(text).replace(/\r\n?/g, "\n"), tag, hand: {}, rule: "", quiet: false, sel: [0, 0], at: 0 });
    d.v++;
  }

  /** One step back, or forward: {line, typed}, the line it was about and whether the text moved, or null where there is none. */
  function back(d, from, to) {
    const s = d[from].pop();
    if (!s) return null;
    d[to].push(state(d, s.line));
    const moved = s.text !== d.text;
    Object.assign(d, { text: s.text, hand: s.hand, rule: s.rule, quiet: s.quiet, tag: s.tag, run: null });
    if (moved) d.sel = s.sel;
    d.v++;
    d.at = s.line != null ? s.line : moved ? lineAt(view(d).heads, d.sel[0]) : d.at;
    return { line: s.line, typed: moved };
  }
  const undo = (d) => back(d, "past", "next"), redo = (d) => back(d, "next", "past");
  /** Another text was opened in its place: what was typed and marked stays, the way back ends. */
  const settle = (d) => { d.past = []; d.next = []; d.run = null; };

  const api = Object.freeze({ look, pieces, similar, lineAt, doc, kept, touched, view, pieceAt, aim, press, mark, choose, typed, reread, undo, redo, settle });
  if (typeof module === "object" && module && module.exports) module.exports = api;
  else root.STUDIO_CUTTING = api;
})(typeof window !== "undefined" ? window : this);
