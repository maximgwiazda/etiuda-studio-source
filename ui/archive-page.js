"use strict";
/* THE ARCHIVE, in the form of Replies (ui/page-table.js). Its first view lists the revisions, each a group's row with what it changed
   under it, one a row; its second lists the replies, each with every wording it has had. Two revisions, or one and the draft, are
   compared in the same table. Both views are made of what each revision changed (src/revision-story.mjs), which the shell reads one
   revision at a time where it is not kept yet, so the list stands at once and fills in.
   One function of the names of ui/app.js it reads, called once by ui/app.js before boot; the names it returns are bound there under
   their own, and AR_ACTS joins the act table. */
(window.STUDIO_SCREENS = window.STUDIO_SCREENS || {}).archive = function (core) {
  const {
    $, ACTS, API, I, S, SELECTS, T, actedIds, bubbleModule, cardById, cardEditMany, cards, commitSaid, chosenDrop, chosenOf, chosenPaint, chosenPrune, ctxStub, cutHtml,
    diffField, diffPhrase, dotOf, edDay, edHoldsReply, edsClear, errOf, errText, esc, flush, flushFacts, flushProject, flushTag, hasRev, hitHtml, hueName, iconName, label,
    langs, langSaid, namedHtml, onDir, onlyOf, onScreen, pageErrHtml, paint, paintCover, paintMain, paintUndo, pathObject, plBound, rowWalked, run, savedCard,
    searchFold, seg, shelves, shown, tags, tell, text, tickCell, tkTokens, tookBulk, undoAway,
    PT_N, ptAct, ptChip, ptChipFact, ptCols, ptFolding, ptFoot, ptGroup, ptHandTo, ptHead, ptLine, ptMark, ptNoneHtml, ptOf, ptPaint, ptRow, ptTurn, ptWire
  } = core;
  const C = window.STUDIO_T.C, NB = String.fromCharCode(160), LIST = "archive", DRAFT = "draft", BUB_WIDTH = 560, FILL_PAINT_MS = 250;

  /* ---- what the page holds: one catalog's, kept while its tab is in front ----------------------------------------------------- */

  /** `story` is what each revision changed, `left` the revisions still to be read, newest first, `bad` those whose file does not read, and
   *  `names` what the categories, scenarios and replies those name are called. `fold` and `foldQ` hold what was opened or shut by hand,
   *  the second while something narrows the list. */
  const fresh = (dir) => ({ dir, view: "revs", only: "", pair: null, was: 0, sort: { revs: null, reps: null }, fold: new Map(), foldQ: new Map(), q: "", at: "", bub: null,
    diffs: new Map(), ready: false, failed: null, sent: null, want: null, story: {}, names: {}, left: null, bad: new Set(), fillBad: null, seen: 0, made: null,
    gs: new Map(), rows: new Map(), reading: 0 });
  function state() {
    const dir = S.open ? S.open.dir : "";
    if (!S.ar || S.ar.dir !== dir) S.ar = fresh(dir);
    return S.ar;
  }
  const newestFirst = () => ((S.arch && S.arch.editions) || []).slice().reverse(); /* plant:cr-archive-rows */
  const revOf = (e) => ((S.arch && S.arch.editions) || []).find((x) => x.edition === e) || null;
  const isLost = (x) => !!x.lost || state().bad.has(x.edition);
  /** What a sentence calls a revision after "rev": its number, or its day where the archive holds no number. */
  const num = (x) => (x && hasRev(x.rev) ? String(+x.rev) : edDay(x ? x.edition : ""));
  const named = (x) => bound(T("Rev {REV}", { REV: num(x) }));
  /** A number never parts from the word before it. */
  const bound = (s) => String(s).replace(/ (?=\d)/g, NB);
  /** The nearest earlier revision whose file is there: what a revision is compared with. */
  const before = (e) => { const xs = newestFirst(), i = xs.findIndex((x) => x.edition === e); return i < 0 ? null : xs.slice(i + 1).find((x) => !isLost(x)) || null; };
  /** The revision whose content the draft was last restored to, since the last publish, or "". */
  const inDraft = () => { const l = S.chg && S.chg.dir === state().dir ? S.chg.list : [], e = l.find((x) => x.did && x.did.kind === "rollback"); return e ? e.did.edition : ""; };
  const whole = (p) => !!p.left && !p.left.length;
  /** Whether the bar has nothing to search here: nothing was ever published, or the archive did not read. */
  const arBare = () => state().ready && !!S.arch && !S.arch.editions.length;

  /* ---- reading ---------------------------------------------------------------------------------------------------------------- */

  /** The list read again on the way in, and painted; what each revision changed is filled in after. */
  async function archLoad() {
    const p = state(), dir = p.dir, turn = ++p.reading;
    const r = await API.archive(dir);
    if (!onDir(dir) || S.ar !== p || turn !== p.reading) return false;
    p.ready = true; p.sent = null; S.err = null;
    if (!r || r.error) { S.arch = { editions: [] }; p.failed = errOf(r); paint(); return true; }
    /* the revisions are not the ones a reply's history was read from, so the editor reads its own again */
    const listed = (a) => a && (a.editions || []).map((e) => e.edition + (e.lost ? " lost" : "")).join();
    if (listed(S.arch) !== listed(r)) S.hist = null;
    S.arch = r; p.failed = null;
    if (p.pair && p.pair.some((e) => e !== DRAFT && !revOf(e))) p.pair = null;
    chosenPrune(LIST, (e) => !!revOf(e));
    paint();
    fill(p, turn);
    return true;
  }
  /** What each revision changed: what is kept beside them first, then the rest one revision a call, so that a save waits for one at most. */
  async function fill(p, turn) {
    const mine = () => S.ar === p && onDir(p.dir) && turn === p.reading;
    if (!newestFirst().length) { p.left = []; return; }
    p.fillBad = null;
    /* the changes since the last publish say which revision the draft was restored to */
    chgAgain(p);
    let r = await API.archiveStory(p.dir);
    if (!mine()) return;
    if (!r || r.error) { p.fillBad = errOf(r); again(p); return; }
    p.story = {}; p.names = {}; p.bad = new Set();
    took(p, r); p.left = r.left || [];
    if (p.pair && p.pair[1] === DRAFT) p.diffs.delete(p.pair.join("|"));
    again(p);
    if (p.pair) compared(p);
    let painted = Date.now();
    while (p.left.length) {
      const key = p.left[0];
      r = await API.archiveStory(p.dir, key);
      if (!mine()) return;
      if (!r || r.error) { p.fillBad = errOf(r); again(p); return; }
      p.left = p.left.slice(1); took(p, r);
      if (!p.left.length || Date.now() - painted >= FILL_PAINT_MS) { again(p); painted = Date.now(); }
    }
    wanted(p);
  }
  function took(p, r) {
    Object.assign(p.story, r.story || {});
    /* the newest name stands: what is read comes newest first */
    newestFirst().forEach((e) => { const st = (r.story || {})[e.edition]; if (st) Object.keys(st.names).forEach((id) => { if (!p.names[id]) p.names[id] = st.names[id]; }); });
    (r.lost || []).forEach((e) => p.bad.add(e));
    p.seen++;
  }
  async function chgAgain(p) {
    const r = await API.changesSince(p.dir);
    if (S.ar !== p || !r || r.error || !Array.isArray(r.list)) return;
    S.chg = Object.assign(r, { dir: p.dir });
    again(p);
  }
  /** The page painted by itself, while nobody acts: the bar and the heading are left where they stand. */
  function again(p) { if (S.ar === p && onDir(p.dir) && S.section === "archive") paintArchive(); }
  /** After the draft moved by a restore or its Undo. */
  function draftMoved() {
    const p = state();
    Array.from(p.diffs.keys()).filter((k) => k.endsWith("|" + DRAFT)).forEach((k) => p.diffs.delete(k));
    p.seen++;
    if (p.pair) compared(p);
    if (S.arch) chgAgain(p);
  }

  /* ---- every wording a reply has had ------------------------------------------------------------------------------------------- */

  /** The replies and their wordings, made once of what each revision changed: a wording holds from the revision that brought it to the last
   *  before another took its place, or before the reply was retired or taken out; one that comes back begins again. Words written while the
   *  reply is retired are a wording too, `off`, as its editor's History names them. A revision whose file is missing is passed over. */
  function made(p) {
    if (p.made && p.made.seen === p.seen) return p.made;
    const eds = (S.arch && S.arch.editions) || [], by = new Map(), at = new Map();
    let last = -1;
    eds.forEach((e, i) => {
      at.set(e.edition, i);
      const st = p.story[e.edition];
      if (!st) return;
      st.items.forEach((it) => {
        if (it.kind !== "reply") return;
        let r = by.get(it.id);
        if (!r) by.set(it.id, r = { id: it.id, title: {}, shelf: "", words: [], open: null });
        r.title = it.title; r.shelf = it.shelf;
        const ends = it.how === "gone" || it.how === "out", starts = it.how === "back" || it.how === "new" || (it.how !== "out" && !!it.was);
        r.off = it.how === "gone" || (it.how === "new" ? !!it.retired : it.how === "changed" && !!r.off);
        if (r.open && (ends || starts)) { r.open.toI = last; r.open = null; }
        if (starts) r.words.push(r.open = { edition: e.edition, title: it.title, body: it.body, fromI: i, toI: -1, off: r.off });
      });
      last = i;
    });
    by.forEach((r) => { if (r.open) r.open.toI = last; r.words.forEach((w) => { w.from = num(eds[w.fromI]); w.to = num(eds[w.toI]); w.toE = eds[w.toI].edition; }); });
    const drawn = new Map(cards().map((c, i) => [c.id, i])), order = new Map(shelves().map((t, i) => [t.id, i]));
    const place = (r) => { const c = drawn.has(r.id) ? cards()[drawn.get(r.id)] : null; return c ? [order.has(c.shelf) ? order.get(c.shelf) : 1e6, drawn.get(r.id)] : [2e6, 0]; };
    const list = Array.from(by.values()).filter((r) => r.words.length).map((r) => [place(r), r]).sort((a, b) => a[0][0] - b[0][0] || a[0][1] - b[0][1]).map((x) => x[1]);
    return p.made = { seen: p.seen, by, at, list };
  }
  /** The wording of reply `id` a row speaks of: the one in use in revision `e`, or the last before it. */
  function wordingAt(id, e) {
    const p = state(), m = whole(p) ? made(p) : null, r = m && m.by.get(id), i = r ? m.at.get(e) : undefined;
    if (!r || !r.words.length || i === undefined) return null;
    let k = r.words.findIndex((w) => w.fromI <= i && i <= w.toI);
    if (k < 0) k = r.words.reduce((n, w, j) => (w.fromI <= i ? j : n), 0);
    return { r, i: k };
  }
  const sameWords = (a, b) => ["title", "body"].every((f) => Object.keys(Object.assign({}, a[f], b[f])).every((l) => text(a[f], l) === text(b[f], l)));
  /** Whether the draft holds this wording now. */
  const isNow = (id, w) => { const c = savedCard(id); return !!c && sameWords(c, w); };

  /* ---- words, and what changed in them ------------------------------------------------------------------------------------------ */

  /** The language a text is shown in: the one on screen, else the first it has words in. */
  const langOf = (m) => { const l = shown()[0]; return text(m, l).trim() ? l : langs().concat(Object.keys(m || {})).find((x) => text(m, x).trim()) || l; };
  const inWords = (m) => text(m, langOf(m));
  const nameOf = (id) => {
    const t = tags().find((x) => x.id === id), c = t ? null : savedCard(id), was = state().names[id];
    return t ? label(t, shown().concat(langs())) : c ? inWords(c.title) : was ? inWords(was) : String(id || "");
  };
  const capital = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  /** The words of a text with the space before each; what a desk fills in is one word, whatever stands inside it. */
  function wordsOf(s) {
    const str = String(s || ""), out = [];
    let at = 0;
    for (const m of str.matchAll(/(?:\{[^{}\n]*\}|\S)+/g)) { out.push({ w: m[0], gap: str.slice(at, m.index) }); at = m.index + m[0].length; }
    return out;
  }
  const DEEP = 4e6;   /* past this many pairs of words two texts are shown one after the other, not word by word */
  /** What makes `b` of `a`, as runs: [{k: "=" | "-" | "+", a, b}]. One or two words left standing between two changes belong to them. */
  function moves(a, b) {
    let i = 0, x = a.length, y = b.length;
    while (i < x && i < y && a[i].w === b[i].w) i++;
    while (x > i && y > i && a[x - 1].w === b[y - 1].w) { x--; y--; }
    const ops = [], put = (k, u, v) => { let l = ops[ops.length - 1]; if (!l || l.k !== k) ops.push(l = { k, a: [], b: [] }); if (u) l.a.push(u); if (v) l.b.push(v); };
    for (let j = 0; j < i; j++) put("=", a[j], b[j]);
    const n = x - i, m = y - i;
    if (n * m > DEEP || !n || !m) { for (let j = i; j < x; j++) put("-", a[j]); for (let j = i; j < y; j++) put("+", null, b[j]); }
    else {
      const t = Array.from({ length: n + 1 }, () => new Uint32Array(m + 1));
      for (let u = n - 1; u >= 0; u--) for (let v = m - 1; v >= 0; v--) t[u][v] = a[i + u].w === b[i + v].w ? t[u + 1][v + 1] + 1 : Math.max(t[u + 1][v], t[u][v + 1]);
      for (let u = 0, v = 0; u < n || v < m;) {
        if (u < n && v < m && a[i + u].w === b[i + v].w) put("=", a[i + u++], b[i + v++]);
        else if (u < n && (v >= m || t[u + 1][v] >= t[u][v + 1])) put("-", a[i + u++]);
        else put("+", null, b[i + v++]);
      }
    }
    for (let j = x, k = y; j < a.length; j++, k++) put("=", a[j], b[k]);
    const out = [];
    let del = [], ins = [];
    const done = () => { if (del.length) out.push({ k: "-", a: del, b: [] }); if (ins.length) out.push({ k: "+", a: [], b: ins }); del = []; ins = []; };
    ops.forEach((o, j) => {
      if (o.k === "=" && (o.a.length > 2 || j === 0 || j === ops.length - 1)) { done(); out.push(o); }
      else { del = del.concat(o.a); ins = ins.concat(o.b); }
    });
    done();
    return out;
  }
  const plainWords = (ws) => ws.map((x) => x.w).join(" ");
  /* Choices that differ are said on both sides: the variable's name alone would read the same. */
  const choicesDiffer = (a, b) => { const own = (s) => JSON.stringify(tkTokens(String(s || "")).filter((x) => x.inner.indexOf(":") >= 0).map((x) => x.raw)); return own(a) !== own(b); };
  /** A few words of a run, the end where more follows fading: never dots. */
  function few(ws, l, r, q, long) {
    if (ws.length < 2) return namedHtml(plainWords(ws), q, long);
    const end = (w, a, b) => (tkTokens(w.w).length ? namedHtml(w.w, q, long) : cutHtml(w.w, a, b));
    const mid = ws.slice(l ? 1 : 0, r ? -1 : ws.length);
    return (l ? end(ws[0], true, false) + " " : "") + namedHtml(plainWords(mid), q, long) + (r ? " " + end(ws[ws.length - 1], false, true) : "");
  }
  /** `now` beside `was`, on one line: the words that moved and a few on each side; `only` leaves out what went. */
  function lineOf(was, now, q, only) {
    const ops = moves(wordsOf(was), wordsOf(now)), last = ops.length - 1, long = choicesDiffer(was, now);
    return ops.map((o, i) => {
      if (o.k === "-") return only ? "" : "<del>" + namedHtml(plainWords(o.a), q, long) + "</del>";
      if (o.k === "+") return "<ins>" + namedHtml(plainWords(o.b), q, long) + "</ins>";
      const ws = o.b;
      /* the words before the first change: a narrow row keeps only the nearest (.ar-far, .ar-near) */
      if (!i && last && ws.length > 5) return '<span class="ar-far">' + few(ws.slice(-4, -1), true, false, q, long) + ' </span><span class="ar-near">' + namedHtml(plainWords(ws.slice(-1)), q, long) + "</span>";
      if (i === last && last && ws.length > 5) return few(ws.slice(0, 4), false, true, q, long);
      if (i && i < last && ws.length > 9) return few(ws.slice(0, 4), false, true, q, long) + " " + few(ws.slice(-4), true, false, q, long);
      return namedHtml(plainWords(ws), q, long);
    }).filter(Boolean).join(" ");
  }
  /** `now` whole, its own lines kept, with what moved since `was` marked. */
  function wholeOf(was, now) {
    if (!was || was === now) return namedHtml(String(now || ""), "");
    let first = true;
    const long = choicesDiffer(was, now);
    return moves(wordsOf(was), wordsOf(now)).map((o) => {
      const ws = o.k === "-" ? o.a : o.b, gap = first ? "" : ws[0].gap || " ", said = ws.map((x, i) => (i ? x.gap : "") + x.w).join("");
      first = false;
      return esc(gap) + (o.k === "-" ? "<del>" + namedHtml(said, "", long) + "</del>" : o.k === "+" ? "<ins>" + namedHtml(said, "", long) + "</ins>" : namedHtml(said, "", long));
    }).join("");
  }
  const lead = (s) => '<i class="ar-l">' + esc(s) + "</i>";
  const DOT = '<i class="ar-l"> · </i>';

  /** One field that moved, by name: what it was and what it is. */
  function fieldMovedHtml(f, q) {
    const said = diffField({ verb: "changed", field: f.field }), lang = f.rest && /^[a-z]{2,3}$/.test(f.rest) && langs().length > 1 ? " (" + langSaid(f.rest) + ")" : "";
    const moved = (a, b) => lead(said + lang + ": ") + (a ? "<del>" + a + "</del>" : "") + (a && b ? " " : "") + (b ? "<ins>" + b + "</ins>" : "");
    if (f.field === "commits") return lead(commitSaid(f.to));
    if (f.field === "requests" || f.field === "next") {
      const gone = f.from.filter((x) => f.to.indexOf(x) < 0), come = f.to.filter((x) => f.from.indexOf(x) < 0), all = (l) => esc(l.map(nameOf).join(", "));
      return gone.length || come.length ? moved(all(gone), all(come)) : lead(T("changed: {WHAT}", { WHAT: said }));
    }
    const one = (v) => (v == null || v === "" ? "" : typeof v === "boolean" || v === "true" || v === "false" ? T(String(v) === "true" ? "yes" : "no")
      : f.field === "lockLang" ? langSaid(v) : f.field === "bodyShape" ? shapeSaid(v)
      : f.field === "shelf" ? nameOf(v) : f.field === "icon" ? iconName(String(v)) : f.field === "hue" ? hueSaid(v)
        : f.field === "langs" ? v.map(langSaid).join(", ") : Array.isArray(v) ? v.join(", ") : String(v));
    if (f.deep) return lead(T("changed: {WHAT}", { WHAT: said }));
    const a = one(f.from), b = one(f.to), words = typeof f.from === "string" && typeof f.to === "string" && !/^(shelf|icon|hue|lockLang|bodyShape)$/.test(f.field);
    return words ? lead(said + lang + ": ") + lineOf(f.from, f.to, q) : !a && !b ? lead(T("changed: {WHAT}", { WHAT: said })) : moved(esc(a), esc(b));
  }
  const shapeSaid = (v) => (v === "steps" ? T("Steps") : v === "alts" ? T("Alternatives") : T("One text"));
  function hueSaid(v) {
    const h = (((S.open && S.open.offered) || {}).hues || []).find((x) => x.slot === +v);
    return h ? hueName(h.name) : "";
  }
  /** A reply's change in one line: its words in the language on screen, else in the first that moved, the others by name. */
  function changeHtml(it, q) {
    const body = namedHtml(inWords(it.body).replace(/\s+/g, " "), q);
    if (it.how === "new" || (it.how === "back" && !it.was)) return body;
    if (it.how === "gone" || it.how === "out") return '<span class="ar-l">' + body + "</span>";
    const L = shown()[0], out = [], was = it.was || {};
    ["title", "body"].forEach((f) => {
      if (!was[f]) return;
      const ls = Array.from(new Set(langs().concat(Object.keys(was[f]), Object.keys(it[f])))).filter((l) => text(was[f], l) !== text(it[f], l));
      if (!ls.length) return;
      const l = ls.indexOf(L) >= 0 ? L : ls[0], away = l !== L, rest = ls.filter((x) => x !== l);
      const says = f === "title" ? (away ? T("title ({LANGUAGE}):", { LANGUAGE: langSaid(l) }) + " " : T("title:") + " ") : away ? capital(langSaid(l)) + ": " : "";
      out.push((says ? lead(says) : "") + lineOf(text(was[f], l), text(it[f], l), q) + (f === "body" && rest.length ? " " + lead(T("also in {LANGUAGES}", { LANGUAGES: rest.map(langSaid).join(", ") })) : ""));
    });
    (it.f || []).forEach((f) => out.push(fieldMovedHtml(f, q)));
    return out.join(DOT);
  }
  /* what a comparison calls each way a thing changed (diffPhrase) */
  const VERB = { new: "added", out: "removed", changed: "changed", order: "order" };
  function besideHtml(it, q) {
    const said = diffPhrase({ kind: it.kind, verb: VERB[it.how] || "changed" });
    if (it.how === "order") return lead(said + ": ") + esc((it.f[0].to || []).map(nameOf).join(", "));
    return it.kind === "header" ? (it.f || []).map((f) => fieldMovedHtml(f, q)).join(DOT) : [lead(said)].concat((it.f || []).map((f) => fieldMovedHtml(f, q))).join(DOT);
  }
  const besideName = (it) => (it.kind === "header" ? T("Catalog details") : it.how === "order" ? T("Scenarios") : nameOf(it.id));

  /* ---- the rows of each view ----------------------------------------------------------------------------------------------------- */

  /* the replies that changed, then the new, the restored, the retired and the deleted, and what changed beside them */
  const RANK = { changed: 0, new: 1, back: 2, gone: 3, out: 4 };
  const SPLIT = new WeakMap();
  /** A story's or a comparison's items in the order they are shown, counted: read once. */
  function split(st) {
    let x = SPLIT.get(st);
    if (x) return x;
    const reply = st.items.filter((i) => i.kind === "reply"), n = (how) => reply.filter((i) => i.how === how).length;
    x = { items: reply.slice().sort((a, b) => RANK[a.how] - RANK[b.how]).concat(st.items.filter((i) => i.kind !== "reply")), n, beside: st.items.length - reply.length };
    SPLIT.set(st, x);
    return x;
  }
  const allWords = (m) => Object.values(m || {}).join(" ");
  const HAY = new WeakMap();
  const hay = (o, of) => { let h = HAY.get(o); if (h === undefined) HAY.set(o, h = searchFold(of())); return h; };
  /** The words in the bar, folded and apart: a row is found where it holds every one. */
  const asked = () => searchFold(S.q).split(/\s+/).filter(Boolean);
  const holds = (h, ws) => ws.every((w) => h.indexOf(w) >= 0);
  const itemHay = (it) => hay(it, () => (it.kind === "reply" ? [it.title, it.body].concat(Object.values(it.was || {})).map(allWords).join(" ") : besideName(it)) + " "
    + (it.f || []).map((f) => [f.from, f.to].map((v) => (Array.isArray(v) ? v.map(nameOf).join(" ") : typeof v === "string" ? nameOf(v) : "")).join(" ")).join(" "));
  /** Everything a revision's own row answers to: its number, its day in figures and in words, its note, and who published it. */
  function revHay(x) {
    const d = /^(\d{4})-(\d{2})-(\d{2})/.exec(x.edition), day = d ? new Date(+d[1], +d[2] - 1, +d[3]) : null, l = window.STUDIO_T.lang();
    const said = day ? [{ day: "numeric", month: "long", year: "numeric" }, { month: "long" }].map((o) => new Intl.DateTimeFormat(l === "pl" ? "pl" : "en-GB", o).format(day)) : [];
    return searchFold([T("Rev {REV}", { REV: num(x) }), T("rev {REV}", { REV: num(x) }), edDay(x.edition), x.edition, x.notes || "", x.override || "", x.by || ""].concat(said).join(" ").replace(/\u00a0/g, " "));
  }
  const narrowed = (p) => !!(S.q.trim() || p.only || p.pair || onlyOf(LIST));
  const foldsOf = (p) => (narrowed(p) ? p.foldQ : p.fold);
  const isOpen = (p, id, first) => { const m = foldsOf(p), k = p.view + "|" + id; return m.has(k) ? m.get(k) : first; };
  const rowId = (a, b) => a + "|" + b;

  /** The groups the page shows, each with its rows where it stands open; `all`, how many there are. */
  function groups(p) {
    const ws = asked();
    if (p.view === "reps") {
      if (!whole(p)) return { gs: [], all: 0 };
      const all = made(p).list, s = p.sort.reps;
      let gs = all.map((r) => ({ id: r.id, r, name: inWords((savedCard(r.id) || r).title) || inWords(r.title), last: (r.words.filter((w) => !w.off).pop() || r.words[r.words.length - 1]).edition, words: r.words.slice().reverse(), own: false }));
      if (ws.length) gs = gs.filter((g) => {
        if (holds(searchFold(allWords(g.r.title) + " " + allWords((savedCard(g.id) || {}).title)), ws)) return g.own = true;
        g.words = g.words.filter((w) => holds(hay(w, () => allWords(w.title) + " " + allWords(w.body)), ws));
        return g.words.length > 0;
      });
      if (s) {
        const by = (a, b) => a.localeCompare(b, window.STUDIO_T.lang(), { sensitivity: "base", numeric: true });
        const val = { title: (a, b) => by(a.name, b.name), cat: (a, b) => by(shelfOf(a.r), shelfOf(b.r)), last: (a, b) => (a.last < b.last ? -1 : a.last > b.last ? 1 : 0) }[s.key];
        gs.sort((a, b) => val(a, b) * s.dir);
      }
      gs.forEach((g) => { g.open = isOpen(p, g.id, ws.length > 0 && !g.own); });
      return { gs, all: all.length };
    }
    if (p.pair) {
      const d = p.diffs.get(p.pair.join("|")), x = d && d.items ? split(d) : null;
      return { gs: [{ id: "pair", pair: true, d, x, items: x ? (ws.length ? x.items.filter((i) => holds(itemHay(i), ws)) : x.items) : [], open: isOpen(p, "pair", true) }], all: 1 };
    }
    const only = onlyOf(LIST), eds = newestFirst(), top = (eds.find((x) => !isLost(x)) || {}).edition;
    let gs = eds.filter((x) => (only ? only.has(x.edition) : !p.only || (p.only === "unsent" ? !!x.unsent : p.only === "lost" ? !!x.lost : !x.lost && isLost(x)))).map((x) => {
      const st = p.story[x.edition] || null, s = st && !st.first ? split(st) : null;
      return { id: x.edition, x, st, s, items: s ? s.items : [], own: false };
    });
    if (ws.length && !only) gs = gs.filter((g) => {
      if (holds(revHay(g.x), ws)) return g.own = true;
      g.items = g.items.filter((i) => holds(itemHay(i), ws));
      return g.items.length > 0;
    });
    gs.forEach((g) => { g.open = isOpen(p, g.id, ws.length ? !g.own : g.id === top); });
    if (p.sort.revs) gs.reverse();
    return { gs, all: eds.length };
  }
  const shelfOf = (r) => { const c = savedCard(r.id), id = (c && c.shelf) || r.shelf; return id ? nameOf(id) : ""; };

  /** How many replies changed and how, in words: a frame for each form a number takes. */
  function countSaid(x) {
    const say = (n, one, some, many) => (n ? (n === 1 ? one : window.STUDIO_T.form(n) === "few" ? some : many)(n) : "");
    return [say(x.n("changed"), (N) => T("{N} changed ##one", { N }), (N) => T("{N} changed ##few", { N }), (N) => T("{N} changed ##many", { N })),
      say(x.n("new"), (N) => T("{N} new ##one", { N }), (N) => T("{N} new ##few", { N }), (N) => T("{N} new ##many", { N })),
      say(x.n("back"), (N) => T("{N} restored ##one", { N }), (N) => T("{N} restored ##few", { N }), (N) => T("{N} restored ##many", { N })),
      say(x.n("gone"), (N) => T("{N} retired ##one", { N }), (N) => T("{N} retired ##few", { N }), (N) => T("{N} retired ##many", { N })),
      say(x.n("out"), (N) => T("{N} deleted ##one", { N }), (N) => T("{N} deleted ##few", { N }), (N) => T("{N} deleted ##many", { N })),
      x.beside ? C(x.beside, "{N} other change", "{N} other changes") : ""].filter(Boolean).join(", ") || T("No changes");
  }
  const tipped = (said, tip) => (said ? "<span" + (tip ? ' title="' + esc(tip) + '"' : "") + ">" + esc(said) + "</span>" : "");
  const noteOf = (x) => (x.noNote || !x.notes ? "" : String(x.notes));

  /** One revision's row and, where it is open, what stands under it. */
  function revRows(p, g, q, rows) {
    const x = g.x, on = chosenOf(LIST).ids.has(g.id), lost = isLost(x), note = noteOf(x), tip = x.by ? T("Published by {NAME}", { NAME: x.by }) : "", name = named(x);
    const other = x.elsewhere || x.fromOther;
    rows.push(ptGroup({ id: g.id, name: name + ", " + edDay(x.edition), nameHtml: hitHtml(name, q), open: g.open, on, act: "row-pick", foldAct: "ar-fold", attrs: ' data-list="' + LIST + '"',
      lead: tickCell(on, name + ", " + edDay(x.edition), "tick", ' data-of="' + LIST + '" data-id="' + esc(g.id) + '"'),
      after: note && !g.open ? '<span class="ar-n">' + hitHtml(note.split("\n")[0], q) + "</span>" : "",
      count: lost ? "" : g.st && g.st.first ? T("First revision, {REPLIES}", { REPLIES: C((x.counts || {}).cards || 0, "{N} reply", "{N} replies") }) : g.s ? countSaid(g.s) : p.fillBad ? "" : T("Being read"),
      facts: [inDraft() === g.id ? ptChipFact("wait", T("In the draft"), { dot: true }) : "", x.lost ? ptChipFact("miss", T("File missing")) : lost ? ptChipFact("miss", T("File damaged")) : "",
        x.unsent ? ptChipFact("miss", T("Not sent to the team"), { short: [T("Not sent ##revision")], n: "" }) : "",
        x.override ? ptChipFact("", T("Published with errors"), { short: [T("With errors")], n: "" }) : "",
        other ? ptChipFact("", T("Published from another computer"), { short: [T("Other computer")], n: "" }) : ""].filter(Boolean),
      side: tipped(x.by || "", tip), end: tipped(edDay(x.edition), tip), acts: lost ? "" : ptAct("ar-restore", g.id, "restore", T("Restore to the draft")) }));
    if (!g.open) return;
    const line = (key, html, cls) => rows.push(ptLine(key + "\n" + g.id, "rw-none" + (cls || ""), g.id, html));
    const full = plBound(() => [note, x.override ? T("Published with errors: {NOTE}", { NOTE: x.override }) : ""].filter(Boolean).map(esc).join(" "));
    if (full) line("note", full, " ar-note");
    if (p.sent && p.sent.e === g.id) line("sent", esc(T("Exported:")) + " " + pathObject(p.sent.file), " ar-note");
    if (lost) line("lost", esc(plBound(() => (x.lost ? T("The file of this revision is missing from the archive.") : T("The file of this revision is damaged and cannot be read.")))));
    else if (g.st && g.st.first) line("first", esc(plBound(() => T("The first revision has nothing to be compared with. Its texts are under Replies."))));
    else if (g.s && !g.items.length) line("same", esc(plBound(() => T("No changes since the revision before."))));
    g.items.forEach((it, i) => rows.push(itemRow(p, g.id, it, i, q)));
  }
  /** One change, under its revision or in a comparison: a reply, or something beside the replies. */
  function itemRow(p, group, it, i, q) {
    const reply = it.kind === "reply", id = rowId(group, reply ? it.id : i), key = "r:" + id;
    p.rows.set(id, { id, group, it });
    return ptRow({ id, on: p.at === key, said: true, cls: it.how === "gone" || it.how === "out" ? "ret" : "", group, attrs: ' data-act="ar-pick"', cells: () => {
      if (!reply) return { title: hitHtml(besideName(it), q), words: besideHtml(it, q) };
      const mark = { new: ["new", T("new")], back: ["", T("restored")], gone: ["", T("retired")], out: ["", T("deleted ##reply")] }[it.how];
      return { box: dotOf(it.shelf), title: hitHtml(inWords(it.title), q), words: changeHtml(it, q), marks: mark ? ptMark(mark[0], mark[1]) : "", acts: seeBtn(p, id, "history", T("Show the wordings")) };
    } });
  }
  const seeBtn = (p, id, glyph, said) => {
    const off = seeOff(p, id);
    return off === null ? "" : off ? '<button class="btn sm" disabled title="' + esc(off) + '" aria-label="' + esc(said) + '">' + I(glyph) + "</button>"
      : '<button class="btn sm" data-act="ar-see" data-id="' + esc(id) + '" title="' + esc(said) + '" aria-label="' + esc(said) + '" aria-haspopup="dialog">' + I(glyph) + "</button>";
  };
  /** Why a row's wordings cannot be shown yet, "" where they can, null where it has none. */
  const seeOff = (p, id) => (!whole(p) ? T("The revisions are still being read.") : wordingsOf(id) ? "" : null);
  /** The span of revisions a wording was in use. */
  const spanSaid = (w) => bound(w.from === w.to ? T("Rev {REV}", { REV: w.from }) : T("Revs {A} to {B}", { A: w.from, B: w.to }));

  function repRows(p, g, q, rows) {
    const c = savedCard(g.id), n = g.r.words.length;
    rows.push(ptGroup({ id: g.id, many: true, name: g.name, nameHtml: hitHtml(g.name, q), open: g.open, on: p.at === "c:" + g.id, act: "ar-pick", foldAct: "ar-fold", lead: dotOf((c && c.shelf) || g.r.shelf),
      count: C(n, "{N} wording", "{N} wordings"), facts: [!c ? ptChipFact("", T("Not in the draft")) : c.retired ? ptChipFact("", T("retired")) : ""].filter(Boolean),
      side: "<span>" + esc(shelfOf(g.r)) + "</span>", end: esc(edDay(g.last)) }));
    if (!g.open) return;
    g.words.forEach((w) => {
      const id = rowId(g.id, w.edition), key = "r:" + id, older = g.r.words[g.r.words.indexOf(w) - 1];
      p.rows.set(id, { id, group: g.id, r: g.r, w });
      rows.push(ptRow({ id, on: p.at === key, said: true, group: g.id, attrs: ' data-act="ar-pick"', cells: () => {
        const L = langOf(w.body), now = isNow(g.id, w), was = older ? text(older.body, L) : "", body = text(w.body, L);
        return { title: esc(spanSaid(w)), words: (older && text(older.title, L) !== text(w.title, L) ? lead(T("title:") + " ") + hitHtml(text(w.title, L), q) + DOT : "")
          + (was && was !== body ? lineOf(was, body, q, true) : namedHtml(body.replace(/\s+/g, " "), q)),
        marks: (w.off ? ptMark("", T("retired")) : "") + (now ? ptMark("", T("in the draft")) : ""), end: esc(edDay(w.edition)),
        acts: (now ? "" : ptAct("ar-text", id, "restore", T("Restore this text"))) + seeBtn(p, id, "preview", T("Read the whole text")) };
      } }));
    });
  }

  /* ---- the page ------------------------------------------------------------------------------------------------------------------- */

  const pairSaid = ([a, b]) => bound(b === DRAFT ? T("Rev {A} to the draft", { A: num(revOf(a)) }) : T("Rev {A} to rev {B}", { A: num(revOf(a)), B: num(revOf(b)) }));
  function colsOf(p) {
    const side = ' class="c-sc"', first = ' class="h-w" colspan="2"';
    if (p.view === "reps") return ptCols({ act: "ar-sort", sort: p.sort.reps, tip: (last) => (last ? T("Press again for the catalog's order") : T("Sort the replies")),
      order: { act: "ar-sort-off", said: T("Catalog's order") }, cols: [{ k: "title", said: T("Reply"), attrs: first }, { k: "cat", said: T("Category"), attrs: side }, { k: "last", said: T("In use since") }] });
    return ptCols({ act: "ar-sort", sort: { key: "date", dir: p.sort.revs ? 1 : -1 }, tip: (down) => (down ? T("The oldest first") : T("The newest first")),
      cols: [{ said: T("Revision ##archive"), attrs: first }, { said: T("Published by"), attrs: side }, { k: p.pair || !newestFirst().length ? undefined : "date", said: T("Published ##revision") }] });
  }
  function paintArchive() {
    onScreen("archive");
    const p = state(), name = T("Archive"), rows = [], q = S.q.trim().toLowerCase(), eds = newestFirst();
    if (p.q !== q) { p.q = q; p.foldQ = new Map(); }
    p.rows = new Map(); p.gs = new Map();
    /* let go of since it was read (a publish): read again */
    if (p.ready && !S.arch) { p.ready = false; archLoad(); }
    if (!p.ready || !eds.length) {
      if (p.failed) rows.push(ptLine("none", "rw-empty", "", ptNoneHtml({ said: T("The archive cannot be read"), more: errSaid(p.failed), acts: '<button class="btn" data-act="ar-again">' + esc(T("Try again")) + "</button>" })));
      else if (p.ready) rows.push(ptLine("none", "rw-empty", "", '<div class="dashed empty rc-empty">' + I("archive").replace('class="ic"', 'class="empty-ic"') + '<span class="empty-t">' + esc(T("Nothing published yet"))
        + '</span><span class="empty-s">' + esc(plBound(() => T("Every published revision is kept here, to compare, search and restore."))) + "</span></div>"));
      ptPaint(LIST, { label: name, head: ptHead({ name }), cols: colsOf(Object.assign({}, p, { view: "revs" })), rows, still: true });
      return;
    }
    const n = { unsent: eds.filter((x) => x.unsent).length, lost: eds.filter((x) => x.lost).length, bad: eds.filter((x) => !x.lost && isLost(x)).length }, reps = p.view === "reps";
    if (p.only && !n[p.only]) p.only = "";
    const { gs, all } = groups(p), chip = (v, full, short) => (n[v] && !reps && !p.pair ? ptChip({ act: "ar-only", v, on: p.only === v, dot: "m", full, short, n: n[v] }) : "");
    gs.forEach((g) => { p.gs.set(g.id, g); if (g.pair) pairRows(p, g, q, rows); else if (g.r) repRows(p, g, q, rows); else revRows(p, g, q, rows); });
    const reading = p.left === null ? eds.length : p.left.length, isRead = eds.length - reading, unread = !p.fillBad && reading && (reps || q)
      ? T("The revisions are being read: {N} of {TOTAL}.", { N: isRead, TOTAL: eds.length }) : "";
    if (unread) rows.push(ptLine("reading", "rw-none", "", esc(plBound(() => unread))));
    else if (!gs.length && !p.fillBad) rows.push(ptLine("none", "rw-empty", "", noneHtml(p)));
    else if (!p.pair && gs.length) rows.push(ptFoot(plBound(() => footSaid(p, eds, all))));
    const table = ptPaint(LIST, { label: name, rows, cols: colsOf(p), still: true, foot: bubHtml(p),
      under: pageErrHtml() + (p.fillBad ? '<div class="dashed pt-err rf" role="alert"><span>' + esc(errSaid(p.fillBad)) + '</span><button class="btn sm" data-act="ar-fill">' + esc(T("Try again")) + "</button></div>" : ""),
      head: ptHead({ name, lead: '<span class="viewbar">' + seg("ar-view", [["revs", T("Revisions {N}", { N: eds.length })], ["reps", whole(p) ? T("Replies {N}", { N: made(p).list.length }) : T("Replies")]], p.view, "", name) + "</span>",
        chips: [p.pair && !reps ? ptChip({ act: "ar-unpair", on: true, full: pairSaid(p.pair), tip: T("Back to every revision") }) : "",
          chip("unsent", T("Not sent to the team {N}", { N: PT_N }), T("Not sent {N}", { N: PT_N })), chip("lost", T("File missing {N}", { N: PT_N })), chip("bad", T("File damaged {N}", { N: PT_N }))],
        shown: (q && !p.pair) || p.only || onlyOf(LIST) ? { n: gs.length, of: all } : null, fold: gs.length ? { act: "ar-fold-all", folded: gs.every((g) => !g.open) } : null }) });
    ptWire(table, LIST, { groupRanges: true, open: (id) => !!(p.gs.get(id) || {}).open, fold, main: (id, isG) => (isG ? fold(id) : see(id)), choose, menu: (id, isG) => (isG ? groupMenu(id) : rowMenu(id)) });
    bubHang(p);
  }
  const errSaid = (e) => { const was = S.err; S.err = e; try { return errText(); } finally { S.err = was; } };
  function pairRows(p, g, q, rows) {
    rows.push(ptGroup({ id: "pair", name: pairSaid(p.pair), open: g.open, on: p.at === "c:pair", act: "ar-pick", foldAct: "ar-fold", count: g.x ? countSaid(g.x) : g.d ? "" : T("Being read") }));
    if (!g.open) return;
    if (g.d && !g.items.length) rows.push(ptLine("same", "rw-none", "pair", g.d.failed ? esc(errSaid(g.d.failed)) + ' <button class="btn sm" data-act="ar-pair-again">' + esc(T("Try again")) + "</button>"
      : esc(plBound(() => (g.x.items.length ? T("No change here holds “{WORDS}”.", { WORDS: S.q.trim() }) : T("The two are the same."))))));
    g.items.forEach((it, i) => rows.push(itemRow(p, "pair", it, i, q)));
  }
  function noneHtml(p) {
    const said = S.q.trim(), reps = p.view === "reps", other = Object.assign({}, p, { view: reps ? "revs" : "reps", only: "", pair: null }), n = said && whole(p) ? groups(other).gs.length : 0;
    return ptNoneHtml({ said: !said ? T("No revision is shown") : reps ? T("No reply has ever held “{WORDS}”", { WORDS: said }) : T("No revision matches “{WORDS}”", { WORDS: said }),
      acts: (n ? '<button class="btn" data-act="ar-view" data-v="' + other.view + '">' + esc(reps ? T("Revisions that match: {N}", { N: n }) : T("Replies that match: {N}", { N: n })) + "</button>" : "")
        + (said ? '<button class="btn" data-act="bar-clear">' + esc(T("Clear the search")) + "</button>" : "") });
  }
  function footSaid(p, eds, all) {
    const since = edDay(eds[eds.length - 1].edition);
    return p.view === "reps" ? T("{REPLIES} published since {DATE}.", { REPLIES: C(all, "{N} reply", "{N} replies"), DATE: since })
      : T("{REVISIONS} since {DATE}.", { REVISIONS: C(all, "{N} revision", "{N} revisions"), DATE: since });
  }

  /* ---- the row in hand, the revisions selected, and folding ------------------------------------------------------------------------- */

  /** The one row held for the acts that take one: a change, a wording or a reply. A revision is selected instead (chosenOf). */
  function hold(key) {
    const p = state(), L = ptOf(LIST);
    p.at = key;
    document.querySelectorAll("#main .pt-archive tr[data-k][data-id]:not([data-list])").forEach((r) => {
      const on = r.getAttribute("data-k") + ":" + r.getAttribute("data-id") === key;
      if (r.classList.contains("sel") === on) return;
      r.classList.toggle("sel", on); r.setAttribute("aria-selected", on ? "true" : "false");
      if (L) L.dirty(r);
    });
  }
  function choose(row, why, from) {
    if (row.getAttribute("data-list")) { rowWalked(LIST)(row, why, from); return; }
    if (chosenOf(LIST).ids.size) { chosenDrop(LIST); chosenPaint(LIST); }
    const p = state(), id = row.getAttribute("data-id"), isRow = row.getAttribute("data-k") === "r";
    hold(row.getAttribute("data-k") + ":" + id);
    /* an open bubble follows the hand from row to row */
    if (p.bub && p.bub.id !== id) { p.bub = isRow && wordingsOf(id) ? { id, i: null } : null; bubPaint(); }
  }
  SELECTS[LIST] = { said: (n) => C(n, "{N} revision selected", "{N} revisions selected"), head: (n) => C(n, "{N} revision", "{N} revisions"), acts: (ids) => revActs(ids),
    press: () => { hold(""); shut(true); } };
  /** The list whose selection the bar at the foot speaks of here, or "". */
  const arSelects = () => { const p = state(); return p.view === "revs" && !p.pair ? LIST : ""; };
  /** What can be done to the revisions selected: two, or the ends of more, are compared; one is compared with the draft, audited, exported or
   *  restored. One whose file is missing takes no act. */
  function revActs(ids) {
    const xs = ids.map(revOf).filter((x) => x && !isLost(x)), all = ((S.arch && S.arch.editions) || []), by = xs.slice().sort((a, b) => all.indexOf(a) - all.indexOf(b)), bar = "sel-act";
    if (!by.length) return [];
    if (by.length > 1) {
      const a = by[0], b = by[by.length - 1];
      return [{ label: by.length === 2 ? T("Compare") : bound(T("Compare rev {A} with rev {B}", { A: num(a), B: num(b) })), glyph: I("diff"), main: true, bar, run: () => compare(a.edition, b.edition) }];
    }
    const x = by[0], acts = [{ label: T("Compare with the draft"), glyph: I("diff"), bar, run: () => compare(x.edition, DRAFT) }];
    /* an audit accounts for how each reply was accepted here, which another computer's revision has no record of */
    if (!x.elsewhere) acts.push({ label: T("Audit"), glyph: I("verified"), bar, run: () => run(ctxStub({ "data-act": "arch-audit", "data-e": x.edition })) });
    return acts.concat({ label: T("Export"), glyph: I("export"), bar, run: () => exported(x.edition) }, { label: T("Restore to the draft"), glyph: I("restore"), bar, run: () => restoreRevision(x.edition) });
  }
  function fold(id, open) {
    const p = state(), g = p.gs.get(id);
    if (!g) return;
    const to = open == null ? !g.open : !!open;
    if (to === g.open) return;
    foldsOf(p).set(p.view + "|" + id, to);
    p.bub = null;
    ptFolding(id, paintMain);
  }
  const top = (at) => { const pane = $("#main .rc-pane"); if (pane) pane.scrollTop = at || 0; };
  /** The page turned to another list: from its top, nothing in hand. */
  function turned(p) { p.at = ""; p.bub = null; p.foldQ = new Map(); S.err = null; chosenDrop(LIST); paintMain(); top(0); }

  async function compare(a, b) {
    const p = state();
    if (b === DRAFT) { for (const f of [flush, flushFacts, flushTag]) if (!(await f())) return; p.diffs.delete(a + "|" + b); }
    if (S.ar !== p || !onDir(p.dir)) return;
    p.was = ($("#main .rc-pane") || {}).scrollTop || 0;
    p.pair = [a, b]; p.view = "revs"; p.only = "";
    turned(p);
    ptHandTo("c", "pair");
    await compared(p);
  }
  async function compared(p) {
    const pair = p.pair, k = pair.join("|");
    if (p.diffs.has(k)) return;
    const r = await API.diffEditions(p.dir, pair[0], pair[1]);
    p.diffs.set(k, r && !r.error ? r : { failed: errOf(r) });
    if (r && r.names) Object.keys(r.names).forEach((id) => { if (!p.names[id]) p.names[id] = r.names[id]; });
    again(p);
  }
  /** Back from a comparison to the list, where it was left. */
  function unpair() {
    const p = state(), e = p.pair && (p.pair[1] === DRAFT ? p.pair[0] : p.pair[1]), was = p.was;
    p.pair = null; turned(p); top(was);
    if (e) ptHandTo("c", e);
  }
  /** Escape here: the bubble first, then the comparison. True where it took the press. */
  function arEscape() {
    const p = S.ar;
    if (!p || S.section !== "archive" || !onDir(p.dir)) return false;
    if (p.bub) { shut(); return true; }
    if (p.pair && p.view === "revs") { unpair(); return true; }
    return false;
  }

  /* ---- menus ----------------------------------------------------------------------------------------------------------------------- */

  function groupMenu(id) {
    const p = state(), g = p.gs.get(id), turn = { label: g && g.open ? T("Collapse") : T("Expand"), run: () => fold(id), main: true };
    if (!g) return null;
    if (g.pair) return { copy: [], acts: [turn] };
    if (g.r) return { copy: [[T("Copy the title"), g.name]], acts: [turn, editAct(id)] };
    const sel = chosenOf(LIST).ids;
    if (sel.has(id) && sel.size > 1) { const ids = actedIds(LIST); return { head: SELECTS[LIST].head(ids.length), copy: [], acts: revActs(ids) }; }
    const was = isLost(g.x) ? null : before(id), file = g.x.lost ? "" : g.x.file || "";
    return { copy: [[T("Copy the name"), id], [T("Copy the path"), file]], place: file,
      acts: [turn].concat(was ? { label: bound(T("Compare with rev {N}", { N: num(was) })), glyph: I("diff"), run: () => compare(was.edition, id) } : [], revActs([id])) };
  }
  const editAct = (id) => ({ label: T("Edit"), glyph: I("edit"), run: () => cardEditMany([id]), off: cardById(id) ? "" : T("Not in the draft") });
  function rowMenu(id) {
    const p = state(), r = p.rows.get(id);
    if (!r) return null;
    const card = r.r ? r.r.id : r.it.kind === "reply" ? r.it.id : "", name = r.r ? inWords(r.r.title) : card ? inWords(r.it.title) : besideName(r.it);
    if (!card) return { copy: [[T("Copy the title"), name]], acts: [] };
    const w = wordingsOf(id), x = w && w.r.words[w.i], older = r.it && r.it.how === "changed" && w ? w.r.words[w.i - 1] : null, off = seeOff(p, id), acts = [];
    const back = (said, y) => ({ label: said, glyph: I("restore"), run: () => restoreWording(card, y.toE), off: isNow(card, y) ? T("The draft holds this text") : "" });
    if (off !== null) acts.push({ label: T("Show the wordings"), glyph: I("history"), run: () => see(id), main: true, off });
    if (x) acts.push(back(T("Restore this text"), x));
    if (older) acts.push(back(T("Restore the text of rev {N}", { N: older.to }), older));
    if (r.it && off !== null) acts.push({ label: T("Find it under Replies"), glyph: I("cards"), run: () => toReply(card), off });
    acts.push(editAct(card));
    return { copy: [[T("Copy the title"), name], [T("Copy the text"), x ? inWords(x.body) : inWords((r.it || {}).body)]], acts };
  }
  /** The reply on the other view, open, with nothing narrowing the list. */
  function toReply(id) {
    const p = state(), box = $("#q");
    S.q = ""; if (box) box.value = "";
    p.view = "reps"; p.pair = null; p.only = ""; p.fold.set("reps|" + id, true);
    turned(p); ptHandTo("c", id); hold("c:" + id);
  }

  /* ---- one wording read whole: a bubble at its row, so that the list stands still ----------------------------------------------------- */

  /** The wordings of the reply a row speaks of and which of them it shows, or null. */
  function wordingsOf(id) {
    const p = state(), r = p.rows.get(id);
    if (!r || !whole(p)) return null;
    if (r.w) return { r: r.r, i: r.r.words.indexOf(r.w) };
    if (r.it.kind !== "reply") return null;
    return wordingAt(r.it.id, r.group !== "pair" ? r.group : p.pair[1] === DRAFT ? p.pair[0] : p.pair[1]);
  }
  function bubHtml(p) {
    const at = p.bub && wordingsOf(p.bub.id);
    if (!at) { p.bub = null; return ""; }
    const i = p.bub.i == null ? at.i : p.bub.i, ws = at.r.words, w = ws[i], old = ws[i - 1], L = langOf(w.body), more = Object.keys(w.body).filter((l) => l !== L && text(w.body, l).trim());
    const days = w.edition === w.toE ? edDay(w.edition) : T("{A} to {B} ##dates", { A: edDay(w.edition), B: edDay(w.toE) }), name = inWords((savedCard(at.r.id) || at.r).title);
    const step = (d, glyph, said, off) => '<button type="button" class="ar-st" data-act="ar-step" data-d="' + d + '"' + (off ? " disabled" : "") + ' title="' + esc(said) + '" aria-label="' + esc(said) + '">' + I(glyph) + "</button>";
    const say = (l) => "<p>" + wholeOf(old ? text(old.body, l) : "", text(w.body, l)) + "</p>";
    return plBound(() => '<div class="bub ar-bub" id="arBub" role="dialog" aria-label="' + esc(name) + '"><span class="bub-tip"></span><div class="ar-bh"><p><b>' + esc(name) + "</b><span>" + esc(spanSaid(w) + ", " + days) + "</span></p>"
      + (ws.length > 1 ? '<span class="ar-steps">' + step(-1, "back", T("The wording before"), i === 0) + "<span>" + esc(T("{N} of {TOTAL}", { N: i + 1, TOTAL: ws.length })) + "</span>"
        + step(1, "chevron-right", T("The wording after"), i === ws.length - 1) + "</span>" : "")
      + '</div><div class="ar-bt" tabindex="0">' + (old && text(old.title, L) !== text(w.title, L) ? "<p>" + wholeOf(text(old.title, L), text(w.title, L)) + "</p>" : "") + say(L)
      + more.map((l) => "<h4>" + esc(capital(langSaid(l))) + "</h4>" + say(l)).join("") + '</div><div class="ar-bacts">'
      + (isNow(at.r.id, w) ? '<span class="ar-now">' + esc(T("The draft holds this text.")) + "</span>" : '<button type="button" class="btn sm" data-act="ar-bub-text">' + esc(T("Restore this text")) + "</button>")
      + '<button type="button" class="btn sm solid" data-act="ar-bub-close">' + esc(T("Close")) + "</button></div></div>");
  }
  const rowEl = (id) => document.querySelector('#main .pt-archive tr.pick[data-id="' + CSS.escape(id) + '"]');
  /** The bubble drawn in place, or put away, the list and the heading left alone. */
  function bubPaint() {
    const p = state(), b = $("#arBub"), pad = $("#main .pad.rc");
    if (b) b.remove();
    if (!pad || !p.bub) return;
    pad.insertAdjacentHTML("beforeend", bubHtml(p));
    bubHang(p);
  }
  let hung = null;
  /** Hung from its row's name; while the row is scrolled out of the list it is out of sight, and comes back with it. */
  function bubHang(p) {
    const b = $("#arBub");
    if (!b || hung === b) return;
    hung = b;
    let wide = BUB_WIDTH; /* no wider than the list it lies in */
    const from = () => {
      const row = p.bub && rowEl(p.bub.id), pane = row && row.closest(".rc-pane"), t = row && row.querySelector(".t-title");
      if (!t) return null;
      const a = row.getBoundingClientRect(), v = pane.getBoundingClientRect();
      b.style.visibility = a.bottom < v.top + 35 || a.top > v.bottom ? "hidden" : "";
      wide = Math.min(BUB_WIDTH, v.width);
      /* the hanger centres on what it is given, before it has set the width: held inside the list, so the bubble never lies over the left panel */
      return { isConnected: true, closest: (q) => row.closest(q), getBoundingClientRect: () => {
        const n = t.getBoundingClientRect(), half = wide / 2, x = Math.max(v.left + half, Math.min(v.right - half, n.left + n.width / 2));
        return { left: x - 1, right: x + 1, width: 2, top: n.top, bottom: n.bottom, height: n.height };
      } };
    };
    bubbleModule().then((m) => { if (b.isConnected) m.hangBubble(b, from, { get width() { return wide; } }); }, () => {});
  }
  /** The bubble of a row shown, or put away where it is that row's already. */
  function see(id) {
    const p = state(), same = !!p.bub && p.bub.id === id;
    if (!wordingsOf(id)) return;
    if (chosenOf(LIST).ids.size) { chosenDrop(LIST); chosenPaint(LIST); }
    p.bub = same ? null : { id, i: null };
    hold("r:" + id);
    ptHandTo("r", id);
    bubPaint();
  }
  /** The bubble put away, the hand back on its row; `quiet` leaves the hand where it is. */
  function shut(quiet) {
    const p = state(), id = p.bub && p.bub.id;
    if (!id) return;
    p.bub = null; bubPaint();
    if (!quiet) ptHandTo("r", id);
  }
  function step(d) {
    const p = state(), at = p.bub && wordingsOf(p.bub.id);
    if (!at) return;
    const i = (p.bub.i == null ? at.i : p.bub.i) + d;
    if (i < 0 || i >= at.r.words.length) return;
    p.bub.i = i; bubPaint();
    const s = document.querySelector('#arBub [data-act="ar-step"][data-d="' + d + '"]'), to = s && !s.disabled ? s : $('#arBub [data-act="ar-bub-close"]');
    if (to) to.focus({ preventScroll: true });
  }
  /* a press outside it puts it away, but for a row, which it follows */
  document.addEventListener("pointerdown", (e) => {
    if (!S.ar || !S.ar.bub || S.section !== "archive" || !e.target.closest || e.target.closest('#arBub, [data-act="ar-see"], #main .pt-archive tr.pick')) return;
    shut(true);
  }, true);

  /** The editor's Compare: this reply under Replies, the wording that stood in revision `e` read whole. */
  function arReply(id, e) {
    const p = state();
    p.want = { id, e };
    p.view = "reps"; p.pair = null; p.only = ""; p.bub = null; p.fold.set("reps|" + id, true);
    if (S.section === "archive") wanted(p);
  }
  function wanted(p) {
    const w = p.want;
    if (!w || !whole(p) || S.section !== "archive") return;
    p.want = null;
    const at = wordingAt(w.id, w.e);
    if (!at) return;
    toReply(w.id);
    see(rowId(w.id, at.r.words[at.i].edition));
  }

  /* ---- the acts ------------------------------------------------------------------------------------------------------------------------ */

  let busy = false;
  const once = (go) => async (...a) => { if (busy) return; busy = true; try { return await go(...a); } finally { busy = false; } };
  /** A refusal said over the list, the page painted. */
  const refused = (said) => { S.err = said; paint(); };
  /* what the draft is now, taken from an answer that wrote nothing because another Studio had written first */
  const tookTheirs = (r) => tookBulk(Object.assign({}, r, { undone: true }));

  /** A whole revision into the draft, at once, with one Undo. An editor holding what nobody saved is shown first. What waits to be saved goes
   *  before it, so the draft its Undo brings back is the one the person had; a draft another Studio changed since is not replaced. */
  const restoreRevision = once(async (e) => {
    const p = state(), dir = p.dir, x = revOf(e);
    if (!(await edsClear(dir))) return;
    for (const f of [flush, flushFacts, flushTag, flushProject]) if (!(await f())) return;
    if (!onDir(dir)) return;
    const r = await API.restoreEdition(dir, e, S.open.draft);
    if (!onDir(dir)) return;
    if (!r || r.error) { refused(errOf(r)); return; }
    if (r.refused === "changed") { tookTheirs(r); draftMoved(); refused(T("Nothing was restored, because the catalog was changed in another Studio. The draft is now shown as it stands. Restore again to put the revision in its place.")); return; }
    if (r.refused) { refused(T("The draft already holds rev {N}.", { N: num(x) })); return; }
    S.err = null;
    tookBulk(r); draftMoved(); paint(); paintUndo();
    if (S.undo) tell(S.undo.said);
  });
  /** One reply's text as revision `e` held it, at once, with one Undo. An editor of that reply holding what nobody saved is shown first. */
  const restoreWording = once(async (id, e) => {
    const dir = S.open.dir;
    if (await edHoldsReply(dir, id)) return;
    if (!(await flush()) || !onDir(dir)) return;
    const r = await API.restoreText(dir, id, e, savedCard(id));
    if (!onDir(dir)) return;
    if (!r || r.error) { refused(errOf(r)); return; }
    if (r.refused === "changed") { tookTheirs(r); draftMoved(); refused(T("Nothing was restored, because this reply was changed in another Studio. It is now shown as it stands.")); return; }
    if (r.refused) { refused(T("The draft holds this text.")); return; }
    S.err = null;
    tookBulk(r); draftMoved(); paint(); paintUndo();
    if (S.undo) tell(S.undo.said);
  });

  /** A restore taken back from the offer at the foot, by its number on the list of changes. Where changes made after a whole revision's
   *  restore would go with it, it asks first, and `sure` {later, unlisted} is the yes to what was counted. True where the offer is over. */
  async function undoRestore(u, sure) {
    const dir = u.dir;
    if (u.whole ? !(await edsClear(dir)) : await edHoldsReply(dir, u.reply)) return false;
    for (const f of u.whole ? [flush, flushFacts, flushTag, flushProject] : [flush]) if (!(await f())) return false;
    if (!onDir(dir)) return false;
    const r = await API.undoChange(dir, u.n, null, sure || null);
    /* another catalog's tab is in front: the offer kept on this one's goes, unless nothing was undone */
    if (!onDir(dir)) { if (!r || !r.refused) undoAway(dir, u, r); return false; }
    if (!r || r.error) { refused(errOf(r)); return !u.whole && !!r && !r.disk; }
    if (r.refused === "later") { S.undoAsk = { u, later: r.later | 0, unlisted: !!r.unlisted }; S.cover = "undo-restore"; paintCover(); return false; }
    S.err = null; S.undo = null;
    tookBulk(Object.assign({}, r, { undone: true }));
    draftMoved(); paint(); paintUndo();
    tell(T("Undone"));
    return true;
  }
  function undoAskHtml() {
    const a = S.undoAsk || {};
    return "<h2>" + esc(T("Undo this restore?")) + '</h2><div class="body"><p class="lede">' + esc(a.unlisted ? T("The draft goes back to how it was before the restore, and every later change is dropped.")
      : T("The changes made after it are dropped too: {N}.", { N: a.later | 0 })) + '</p></div><div class="foot"><span class="spacer"></span><button class="btn solid" data-act="cover-close">' + esc(T("Cancel"))
      + '</button><button class="btn" data-act="undo-ask-go">' + esc(T("Confirm")) + "</button></div>";
  }
  /** The revision as a file, where the person puts it; its path stands under its row. */
  async function exported(e) {
    const p = state(), file = await ACTS["arch-export"](ctxStub({ "data-e": e }));
    if (!file || S.ar !== p) return;
    p.sent = { e, file }; foldsOf(p).set("revs|" + e, true); S.sent = "";
    paintMain();
  }

  const AR_ACTS = {
    "ar-pick": (el) => { const row = el.closest("tr"); choose(row, "one"); },
    "ar-fold": (el) => fold(el.getAttribute("data-id")),
    "ar-fold-all": () => { const p = state(), gs = Array.from(p.gs.values()), open = gs.every((g) => !g.open); gs.forEach((g) => foldsOf(p).set(p.view + "|" + g.id, open)); p.bub = null; paintMain(); },
    "ar-view": (el) => {
      const p = state(), v = el.getAttribute("data-v");
      if (v === p.view && !p.pair) return;
      p.view = v; p.pair = null; p.only = ""; turned(p);
    },
    "ar-only": (el) => { const p = state(), v = el.getAttribute("data-v"); p.only = p.only === v ? "" : v; p.foldQ = new Map(); p.bub = null; paintMain(); top(0); },
    "ar-unpair": () => unpair(),
    "ar-pair-again": () => { const p = state(); if (!p.pair) return; p.diffs.delete(p.pair.join("|")); paintMain(); return compared(p); },
    "ar-sort": (el) => { const p = state(), k = el.getAttribute("data-v"); if (k === "date") p.sort.revs = !p.sort.revs; else p.sort.reps = ptTurn(p.sort.reps, k); paintMain(); },
    "ar-sort-off": () => { state().sort.reps = null; paintMain(); },
    "ar-again": () => archLoad(),
    "ar-fill": () => { const p = state(); p.fillBad = null; paintMain(); return fill(p, p.reading); },
    "ar-restore": (el) => restoreRevision(el.getAttribute("data-id")),
    "ar-see": (el) => see(el.getAttribute("data-id")),
    "ar-text": (el) => { const at = wordingsOf(el.getAttribute("data-id")); if (at) return restoreWording(at.r.id, at.r.words[at.i].toE); },
    "ar-step": (el) => step(+el.getAttribute("data-d")),
    "ar-bub-close": () => shut(),
    "ar-bub-text": () => { const p = state(), at = p.bub && wordingsOf(p.bub.id), w = at && at.r.words[p.bub.i == null ? at.i : p.bub.i]; shut(); if (w) return restoreWording(at.r.id, w.toE); },
    "undo-ask-go": async () => {
      const a = S.undoAsk;
      S.undoAsk = null; S.cover = null; paintCover();
      if (a && onDir(a.u.dir)) await undoRestore(a.u, { later: a.later, unlisted: a.unlisted });
    },
  };

  return { AR_ACTS, arBare, arEscape, archLoad, arReply, arSelects, paintArchive, restoreWording, tookTheirs, undoAskHtml, undoRestore };
};
