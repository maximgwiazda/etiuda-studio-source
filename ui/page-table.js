"use strict";
/* THE TABLE OF STUDIO'S CATALOG PAGES (Replies, Scenarios, Variables, the Archive), one part that takes its rows, columns, groups, filters, acts,
   keys and menu from the page. One function of the names of ui/app.js it reads, called once by ui/app.js before boot; its styles are
   .rc-head, .fchip and table.reg in ui/index.html.

     ptPaint(name, o)   puts a page on the screen, or brings the one standing level: its rows kept by key, the scroll and the hand kept
       o.label          the table's name to a screen reader
       o.head           the heading line, ptHead({ name, lead, chips, shown, fold, acts })
       o.cols           the column names, ptCols({ act, sort, cols, order }), each a sort where it has a key
       o.rows           in their order: ptGroup(...), ptRow(...), ptLine(...), ptFoot(...), ptNone(...), or any {key, html}
       o.under, o.foot  html between the heading and the list, and beneath the list (a page's own bar)
       o.still          true where the page paints itself while nobody acts: what is around the list is left alone where its html is the same
     ptWire(table, name, o)  the presses and the keys (ui/row-walk.js): main, choose, menu, and open/fold where groups fold
     ptMoves(name, o)   Alt and an arrow, and the row carried by the pointer: step, lift, aim, drop

   A row is drawn when it comes near the pane's view: until then it stands with its height and its marks, and no cells. */
(window.STUDIO_SCREENS = window.STUDIO_SCREENS || {}).pageTable = function (core) {
  const { $, CUT_EPS, I, S, T, cutSoon, esc, tickCell } = core;

  const COLGROUP = '<colgroup><col class="k-tk"><col class="k-tw"><col class="k-t"><col class="k-b"><col class="k-sc"><col class="k-ed"><col class="k-act"></colgroup>';
  /* where a number goes in a chip's words, so the frame binds it to its word as it binds a number */
  const N1 = "\u0001";

  /* ---- THE HEADING LINE ---------------------------------------------------------------------------------------------- */

  /** A filter chip: `full`, its whole label, and `short`, the one shown where the line runs out of room, each holding N1 for the number `n`.
   *  `dot`, where given, is its colour. */
  function ptChip(o) {
    const num = (said) => esc(said).split(N1).join("<b>" + o.n + "</b>");
    return '<button type="button" class="fchip" data-act="' + o.act + '"' + (o.v ? ' data-v="' + esc(o.v) + '"' : "") + ' aria-pressed="' + !!o.on + '"'
      + ' data-full="' + esc(o.full.replace(N1, o.n)) + '"' + (o.tip ? ' data-tip="' + esc(o.tip) + '" title="' + esc(o.tip) + '"' : "") + ">" + (o.dot ? '<i class="dot ' + o.dot + '"></i>' : "")
      + '<span class="fl">' + num(o.full) + "</span>" + (o.short ? '<span class="fs">' + num(o.short) + "</span>" : "") + "</button>";
  }
  /** The heading: the page's name, `lead` (its views), `chips`, `shown` {n, of} while the list is narrowed, `fold` {act, folded}, and `acts`. */
  function ptHead(o) {
    const said = o.fold ? (o.fold.folded ? T("Unfold all") : T("Fold all")) : "";
    return '<div class="rc-head"><h1>' + esc(o.name) + "</h1>" + (o.lead || "") + (o.chips || []).join("") + '<span class="rc-acts">'
      + (o.shown ? '<span class="rc-shown">' + esc(T("{N} of {TOTAL}", { N: o.shown.n, TOTAL: o.shown.of })) + "</span>" : "")
      + (o.fold ? '<button type="button" class="btn sm rc-fold" data-act="' + o.fold.act + '" aria-label="' + esc(said) + '">'
        + I(o.fold.folded ? "expand" : "collapse") + '<span class="lb">' + esc(said) + "</span></button>" : "")
      + (o.acts || "") + "</span></div>";
  }
  /** The heading's one button. */
  const ptMake = (act, said) => '<button type="button" class="btn sm" data-act="' + act + '">' + I("add") + esc(said) + "</button>";

  /** THE HEADING IS ONE LINE AT EVERY WIDTH. Where it runs out of room the filter chips take their short labels, the whole one on the
   *  pointer's rest, then Fold all its glyph alone, named by its tooltip, and last the chips their dot and number; the page's own button
   *  always keeps its words. */
  function ptHeadFit() {
    const h = $("#main .rc-head");
    if (!h) return;
    const over = () => h.scrollWidth > h.clientWidth + 1;
    h.classList.remove("short", "tight", "least");
    if (over() && h.querySelector(".fchip .fs")) h.classList.add("short");
    if (over()) h.classList.add("tight");
    if (over()) h.classList.add("least");
    const short = h.classList.contains("short"), least = h.classList.contains("least");
    h.querySelectorAll(".fchip[data-full]").forEach((b) => {
      const cut = least || (short && !!b.querySelector(".fs")), tip = b.getAttribute("data-tip");
      if (cut) { b.title = b.getAttribute("data-full"); b.setAttribute("aria-label", b.getAttribute("data-full")); }
      else { if (tip) b.title = tip; else b.removeAttribute("title"); b.removeAttribute("aria-label"); }
    });
    const f = h.querySelector(".rc-fold");
    if (f) { if (h.classList.contains("tight")) f.title = f.getAttribute("aria-label"); else f.removeAttribute("title"); }
  }

  /* ---- THE COLUMNS ---------------------------------------------------------------------------------------------------- */

  /** The column names. `cols` are {k, said, attrs, tip}: the first spans the name and the words beside it; `k` left out is no sort. The
   *  cell, not its button, says which way it is sorted: a screen reader takes aria-sort from a column's header alone. `order` {act, said,
   *  tip} is the way back to the list's own order, beside the first name while a sort holds. `box` is the heading's own cell, a tick or "". */
  function ptCols(o) {
    const s = o.sort || { key: "", dir: 1 };
    const th = (c, first) => {
      const on = !!c.k && s.key === c.k, order = first ? (s.key && o.order ? '<button type="button" class="h-order" data-act="' + o.order.act + '"'
        + (o.order.tip ? ' title="' + esc(o.order.tip) + '"' : "") + ">" + esc(o.order.said) + "</button>" : "") : null;
      return "<th" + (c.attrs || "") + (on ? ' aria-sort="' + (s.dir > 0 ? "ascending" : "descending") + '"' : "") + ">" + (order == null ? "" : '<span class="h-in">')
        + (!c.k ? (c.said ? '<span class="th still">' + esc(c.said) + "</span>" : "") : '<button type="button" class="th' + (on ? " on" + (s.dir < 0 ? " desc" : "") : "")
          + '" data-act="' + o.act + '" data-v="' + c.k + '"' + (o.tip ? ' title="' + esc(o.tip(on && s.dir < 0)) + '"' : "")
          + ">" + esc(c.said) + '<svg class="ar" viewBox="0 0 8 8" aria-hidden="true"><path d="M4 1.2L7.2 6.4H.8z" fill="currentColor"/></svg></button>')
        + (order == null ? "" : order + "</span>") + "</th>";
    };
    return COLGROUP + '<thead><tr class="reg-h"><th class="tk">' + (o.box || "") + "</th><th></th>" + o.cols.map((c, i) => th(c, i === 0)).join("") + "<th></th></tr></thead>";
  }
  /** A press on a column's name: up, down, and the third press the list's own order. */
  const ptTurn = (s, k) => (!s || s.key !== k ? { key: k, dir: 1 } : s.dir > 0 ? { key: k, dir: -1 } : null);

  /* ---- THE ROWS ------------------------------------------------------------------------------------------------------- */

  /** What waits to be published, a dot beside the name. */
  const ptDot = (said) => '<i class="pd" role="img" aria-label="' + esc(said) + '" title="' + esc(said) + '"></i>';
  /** A row's mark: "miss" amber, "new" and "wait" violet, "" plain. */
  const ptMark = (kind, said, tip) => '<span class="st' + (kind ? " " + kind : "") + '"' + (tip ? ' title="' + esc(tip) + '"' : "") + ">" + esc(said) + "</span>";
  /** A group's fact as a chip, whole on the pointer's rest and to a reader of the screen. Where the slot is too narrow for the whole
   *  sentence its short forms stand in, the first that fits (ptFit), each holding N1 where its number stands, never cut. */
  function ptChipFact(kind, said, o) {
    const forms = (o && o.short ? [].concat(o.short) : []).map((f) => f.split(N1));
    return '<span class="st ' + kind + '" title="' + esc(said) + '"' + (forms.length ? " data-sh" : "") + ">" + (o && o.dot ? '<i class="pd"></i>' : "")
      + '<span class="tx">' + esc(said) + "</span>"
      + forms.map((sh, i) => '<span class="sh f' + (i + 1) + '" aria-hidden="true"><span class="p">' + esc(sh[0]) + "</span><b>" + esc(o.n) + '</b><span class="p">'
        + esc(sh.slice(1).join("")) + "</span></span>").join("")
      + "</span>";
  }
  /** A button at a row's right end. */
  const ptAct = (act, id, glyph, said) => '<button class="btn sm" data-act="' + act + '" data-id="' + esc(id) + '" title="' + esc(said)
    + '" aria-label="' + esc(said) + '">' + I(glyph) + "</button>";

  /** A row's cells as html: `box` (a tick), `dot`, `title`, `words`, `marks`, `side`, `end` and `acts`. `endCell` stands for the whole last fact. */
  const cellsHtml = (c) => '<td class="tk">' + (c.box || "") + '</td><td class="c-tw">' + (c.dot || "") + '</td><td class="t-title">' + c.title
    + '</td><td class="c-wb"><div class="wb"><span class="w-b">' + (c.words || "") + '</span><span class="w-c">' + (c.marks || "") + "</span></div></td>"
    + '<td class="c-sc"><span>' + (c.side || "") + "</span></td>" + (c.endCell || '<td class="c-ed">' + (c.end || "") + "</td>") + '<td class="r-acts">' + (c.acts || "") + "</td>";
  const rowTag = (o) => '<tr class="pick' + (o.on ? " sel" : "") + (o.cls ? " " + o.cls : "") + '" data-ctx="row"' + (o.attrs || "") + ' data-id="' + esc(o.id) + '" data-k="r" data-cat="'
    + esc(o.group || "") + '"' + (o.level === 0 ? "" : ' aria-level="2"') + (o.said ? ' aria-selected="' + !!o.on + '"' : "") + ' tabindex="-1">';
  /** One row as html. `attrs` begins with a space; `cells` is an object, or a function that answers one. */
  const ptRowHtml = (o) => rowTag(o) + cellsHtml(typeof o.cells === "function" ? o.cells() : o.cells) + "</tr>";
  /** One row for ptPaint: {id, on, cls, attrs, group, cells}, its cells asked for when it comes near the view. */
  const ptRow = (o) => ({ key: o.key || o.id, html: () => ptRowHtml(o), bare: rowTag(o) + '<td colspan="7" class="rw-bare"></td></tr>' });

  /** A group's row, the parent: `act` a press on it, `foldAct` its chevron, its name with `lead` before it and `after` behind it, its facts in
   *  its rows' own columns (`count`, `facts`, `side`, `end`) and its buttons. `attrs` begins with a space. */
  const groupTag = (o) => '<tr class="cat' + (o.open ? "" : " folded") + (o.on ? " sel" : "") + '" aria-level="1" aria-expanded="' + (o.open ? "true" : "false")
      + '" aria-selected="' + (o.on ? "true" : "false") + '" data-ctx="row" data-act="' + o.act + '" data-k="c" data-id="' + esc(o.id) + '"' + (o.attrs || "") + ' tabindex="-1">';
  function ptGroupHtml(o) {
    return groupTag(o)
      + '<td class="tk"><button type="button" class="tw-b" data-act="' + o.foldAct + '" data-id="' + esc(o.id) + '" title="' + esc(o.open ? T("Collapse") : T("Expand"))
      + '" aria-label="' + esc((o.open ? T("Collapse") : T("Expand")) + " " + o.name) + '"><span class="tw-chev" aria-hidden="true"></span></button></td>'
      + '<td class="cn-c" colspan="2"><span class="cn">' + (o.lead || "") + '<span class="cat-n">' + (o.nameHtml || esc(o.name)) + "</span>"
      + (o.num == null ? "" : '<span class="cat-num" aria-hidden="true">' + esc(o.num) + "</span>") + (o.after || "") + "</span></td>"
      + '<td class="c-wb"><span class="cfx"><span class="cf-n"' + (o.countTip ? ' title="' + esc(o.countTip) + '"' : "") + ">" + esc(o.count || "") + "</span>"
      + (o.facts || []).map((f) => '<span class="cf-s">' + (f || "") + "</span>").join("") + "</span></td>"
      + '<td class="c-sc cf">' + (o.side || "") + '</td><td class="c-ed cf">' + (o.end || "") + '</td><td class="r-acts">' + (o.acts || "") + "</td></tr>";
  }
  /** One group for ptPaint; `many` where a list may hold thousands of them, each then drawn as it comes near the view. */
  const ptGroup = (o) => Object.assign({ key: N1 + "c\n" + o.id, html: o.many ? () => ptGroupHtml(o) : ptGroupHtml(o) },
    o.many ? { bare: groupTag(o) + '<td colspan="7" class="rw-bare"></td></tr>' } : {});
  /** A line across every column, under a group (`group`) or for the whole list. */
  const ptLineHtml = (cls, group, inner) => '<tr class="' + cls + '"' + (group ? ' data-cat="' + esc(group) + '"' : "") + '><td colspan="7">' + inner + "</td></tr>";
  const ptLine = (key, cls, group, inner) => ({ key: N1 + key, html: ptLineHtml(cls, group, inner) });
  /** A refused act, under its row: the sentence, `acts`, and the cross that puts it away. */
  const ptRefusedHtml = (o) => '<div class="rf" role="alert"><div class="dashed">' + esc(o.said) + "</div>" + (o.acts || "")
    + '<button class="btn sm undo-x" data-act="' + o.close + '" title="' + esc(T("Close")) + '" aria-label="' + esc(T("Close")) + '">' + I("close") + "</button></div>";
  /** Where no row stands: what the search and the filters leave out, with the way back. */
  const ptNoneHtml = (o) => '<div class="rc-none"><h2>' + esc(o.said) + "</h2>" + (o.more ? "<p>" + esc(o.more) + "</p>" : "")
    + (o.acts ? '<div class="acts">' + o.acts + "</div>" : "") + "</div>";
  /** The quiet line at the list's foot. */
  const ptFoot = (said) => ptLine("lede", "rw-lede", "", '<p class="lede rc-lede">' + esc(said) + "</p>");

  /* ---- THE LIST OUTLIVES THE PAINT ---------------------------------------------------------------------------------------
     Its rows are kept by key and put back in the order the list asks for, and a row is parsed again only where the markup it is given now
     differs from the markup it was built from: that string is the check, so a kept row cannot show what a rebuilt one would not. A row
     changed anywhere else is marked by dirty(). */
  const DRAWN_FIRST = 60;   /* rows drawn at once: more than any pane shows, so the first view never waits */
  function rowNode(html) {
    const t = document.createElement("template");
    t.innerHTML = html;
    return t.content.firstElementChild;
  }
  /** A kept row given a fresh row's attributes and insides, the walk's own marks kept. */
  function rowSync(el, fresh) {
    const keep = (n) => n === "data-rw" || n === "data-rw-tab" || n === "tabindex";
    Array.from(el.attributes).forEach((a) => { if (!keep(a.name) && !fresh.hasAttribute(a.name)) el.removeAttribute(a.name); });
    Array.from(fresh.attributes).forEach((a) => { if (!keep(a.name) && el.getAttribute(a.name) !== a.value) el.setAttribute(a.name, a.value); });
    el.innerHTML = fresh.innerHTML;
  }
  /** One kept list. `cols` is the column names it was drawn with: a list drawn with others is built whole. */
  function ptList() {
    const L = { table: null, cols: "", around: "", rows: new Map(), of: new WeakMap(), seen: null };
    const drawn = (p, i) => (p.bare == null || i < DRAWN_FIRST || typeof IntersectionObserver !== "function" ? { html: typeof p.html === "function" ? p.html() : p.html, full: true } : { html: p.bare, full: false });
    const keep = (r) => { L.rows.set(r.key, r); L.of.set(r.tr, r); return r; };
    let mem = null;
    L.whole = (cls, label, cols, rows) => {
      mem = rows.map(drawn);
      return '<table class="reg' + (cls ? " " + cls : "") + '" role="treegrid" aria-label="' + esc(label) + '">' + cols + "<tbody>" + mem.map((d) => d.html).join("") + "</tbody></table>";
    };
    L.take = (table, cols, rows) => {
      const body = table && table.tBodies ? table.tBodies[0] : null;
      L.table = table; L.cols = cols; L.rows = new Map(); L.of = new WeakMap(); L.seen = null;
      if (body) rows.forEach((p, i) => keep({ key: p.key, tr: body.rows[i], html: mem[i].html, full: mem[i].full, make: p.html }));
      mem = null;
    };
    L.patch = (rows) => {
      const body = L.table.tBodies[0];
      let at = null;
      rows.forEach((p, i) => {
        let r = L.rows.get(p.key);
        /* a row once drawn stays drawn */
        const d = drawn(p, r && r.full ? 0 : i);
        if (!r) r = keep({ key: p.key, tr: rowNode(d.html), html: d.html });
        else if (r.html !== d.html) { rowSync(r.tr, rowNode(d.html)); r.html = d.html; }
        r.full = d.full; r.make = p.html;
        const next = at ? at.nextSibling : body.firstChild;
        if (next !== r.tr) body.insertBefore(r.tr, next);
        at = r.tr;
      });
      if (at) while (at.nextSibling) at.nextSibling.remove();
      const live = new Set(rows.map((r) => r.key));
      L.rows.forEach((r, key) => { if (!live.has(key)) L.rows.delete(key); });
    };
    L.dirty = (tr) => { const r = L.of.get(tr); if (r) r.html = null; };
    /** Draws the rows given that stand without their cells; true where it drew any. */
    L.draw = (trs) => {
      let any = false;
      trs.forEach((tr) => {
        const r = L.of.get(tr);
        if (!r || r.full) return;
        r.html = r.make(); r.full = true; any = true;
        rowSync(tr, rowNode(r.html));
        if (L.seen) L.seen.unobserve(tr);
      });
      if (any && window.StudioRows) window.StudioRows.again(L.table);
      return any;
    };
    /** The rows not yet drawn are watched, and drawn as they come within a pane's height of the view. */
    L.watch = () => {
      const pane = L.table && L.table.parentNode, bare = Array.from(L.rows.values()).filter((r) => !r.full);
      if (L.seen) { L.seen.disconnect(); L.seen = null; }
      if (!bare.length || !pane) return;
      L.seen = new IntersectionObserver((es) => L.draw(es.filter((e) => e.isIntersecting).map((e) => e.target)), { root: pane, rootMargin: "100% 0px" });
      bare.forEach((r) => L.seen.observe(r.tr));
    };
    return L;
  }

  /** The list put in the page beneath `head`, or, where it stands there, only what is around it written again: a list taken out and put
   *  back is styled and laid out whole, which is the cost this is for. */
  function ptMount(table, head, tail) {
    const pad = $("#main .pad"), pane = table.parentNode;
    if (table.isConnected && pad && pane && pane.parentNode === pad && !pane.hasAttribute("style")) {
      while (pane.previousSibling) pane.previousSibling.remove();
      while (pane.nextSibling) pane.nextSibling.remove();
      pad.insertAdjacentHTML("afterbegin", head);
      pad.insertAdjacentHTML("beforeend", tail);
      return;
    }
    $("#main").innerHTML = '<div class="pad rc">' + head + '<div class="pane rc-pane"></div>' + tail + "</div>";
    $("#main .pad > .pane").appendChild(table);
  }

  const LISTS = new Map();
  function ptPaint(name, o) {
    const main = $("#main"), a = document.activeElement, row = a && a.closest ? a.closest("#main tr[data-k][data-id]") : null;
    const hand = row && a === row ? row.getAttribute("data-k") + ":" + row.getAttribute("data-id") : "";
    const around = o.head + (o.under || "") + N1 + (o.foot || "");
    let L = LISTS.get(name);
    /* The class first: a pane read without it does not scroll, so its place would be lost. */
    if (main && main.classList) main.classList.add("rc-on");
    const at = (($("#main .rc-pane") || {}).scrollTop) || 0, stands = !!L && !!L.table && L.table.isConnected;
    if (stands && L.cols === o.cols) {
      L.patch(o.rows);
      if (!o.still || L.around !== around) ptMount(L.table, o.head + (o.under || ""), o.foot || "");
    } else {
      LISTS.set(name, L = ptList());
      main.innerHTML = '<div class="pad rc">' + o.head + (o.under || "") + '<div class="pane rc-pane">' + L.whole("pt-" + name, o.label, o.cols, o.rows) + "</div>" + (o.foot || "") + "</div>";
      L.take($("#main .reg"), o.cols, o.rows);
      if (stands) $("#main .rc-pane").scrollTop = at;
    }
    L.around = around;
    ptSettle(L.table);
    L.watch();
    if (hand && document.activeElement !== a) {
      const now = Array.from(L.table.querySelectorAll("tr[data-k][data-id]")).find((r) => r.getAttribute("data-k") + ":" + r.getAttribute("data-id") === hand);
      if (now) now.focus({ preventScroll: true });
    }
    return L.table;
  }
  /* A row the hand lands on is drawn before anything reads it. */
  document.addEventListener("focusin", (e) => {
    const row = e.target && e.target.closest ? e.target.closest("#main tr[data-k][data-id]") : null;
    if (row) LISTS.forEach((L) => { if (L.of.has(row)) L.draw([row]); });
  });
  /** The list `name` as it stands on the screen, or null. */
  const ptOf = (name) => { const L = LISTS.get(name); return L && L.table && L.table.isConnected ? L : null; };

  /** Each chip with a short form shows it while its whole sentence is cut, read again as the list's width changes. */
  function ptFit(table) {
    if (typeof document.createRange !== "function") return;   /* a page with no layout to measure */
    /* cut as the cut pass reads it (ink past the box by any amount), so a word is never faded where a shorter form would fit whole */
    const rg = document.createRange();
    const cut = (e) => { rg.selectNodeContents(e); return rg.getBoundingClientRect().right - e.getBoundingClientRect().right > CUT_EPS; };
    /* one chip at the first of its forms that fits, no earlier than `from`: 0 its sentence, else the form's number, -1 where
       none has room */
    const fit = (c, from) => {
      const row = c.closest(".cfx"), forms = c.querySelectorAll(".sh");
      c.removeAttribute("data-at"); if (row.hasAttribute("data-give")) row.setAttribute("data-give", "0"); /* still named to the cut pass, which takes its fade off */
      if (!(from && forms.length) && !cut(c.querySelector(".tx"))) return 0;
      for (let i = 0; i < forms.length; i++) {
        c.setAttribute("data-at", String(i + 1));
        if (!Array.from(forms[i].querySelectorAll(".p")).some(cut)) return i + 1;
      }
      row.setAttribute("data-give", "1"); /* the shortest form has no room either: the count beside it fades instead */
      return -1;
    };
    Array.from(table.querySelectorAll(".cfx")).forEach((row) => {
      const tr = row.closest("tr"), chips = Array.from(row.querySelectorAll(".cf-s .st[data-sh]")), counted = tr && tr.querySelector(".cat-num");
      if (counted) tr.removeAttribute("data-num");
      /* a category's count gives way first, by losing its word, so that its chips keep their words */
      if (chips.map((c) => fit(c)).every((at) => at === 0 || at === 1) || !counted) return;
      tr.setAttribute("data-num", "1");
      chips.forEach((c) => fit(c, 1));
    });
    /* the Archive's count beside a chip is shown whole or not at all, so the chip is never the one cut */
    if (table.classList.contains("pt-archive")) Array.from(table.querySelectorAll(".cfx .cf-n")).forEach((n) => {
      const row = n.parentNode;
      if (!row.querySelector(".cf-s .st")) return;
      if (!row.querySelector(".cf-s .st[data-sh]")) row.removeAttribute("data-give"); /* measured with the count showing */
      if (row.getAttribute("data-give") !== "1" && cut(n)) row.setAttribute("data-give", "1");
    });
    if (table.querySelector(".cfx[data-give]")) cutSoon(); /* a resize runs the cut pass before this one */
  }
  let fitWatch = null;
  /** The heading and the chips fitted to the width, now and as it changes. */
  function ptSettle(table) {
    ptFit(table);
    ptHeadFit();
    if (!fitWatch && typeof ResizeObserver === "function") fitWatch = new ResizeObserver(() => { const t = $("#main .reg"); if (t) ptFit(t); ptHeadFit(); });
    if (fitWatch) { fitWatch.disconnect(); fitWatch.observe(table); }
  }

  /* ---- THE PRESSES AND THE KEYS: two kinds of row in one walk ------------------------------------------------------------ */

  const isGroup = (r) => r.getAttribute("data-k") === "c", idOf = (r) => r.getAttribute("data-id");
  const groupRow = (id) => document.querySelector('#main tr.cat[data-id="' + CSS.escape(id) + '"]');
  /** Left and Right: a group folds and unfolds, and leads into its rows; a row leads up to its group. */
  function edgeOf(o) {
    return (key, r) => {
      if (!o.fold) return null;
      if (key === "ArrowRight" && isGroup(r)) {
        if (!o.open(idOf(r))) { o.fold(idOf(r), true); return null; }
        const first = r.nextElementSibling;
        return first && first.getAttribute("data-k") === "r" ? first : null;
      }
      if (key !== "ArrowLeft") return null;
      if (isGroup(r)) { o.fold(idOf(r), false); return null; }
      return groupRow(r.getAttribute("data-cat") || "");
    };
  }
  /** The list wired (ui/row-walk.js). main(id, isGroup, row) opens it, choose(row, why, from, isGroup) and
   *  menu(id, isGroup, row) are the walk's own; `several` false where one row is
   *  chosen at a time, `groupRanges` where a range holds groups too; `open(id)` and `fold(id, to)` where groups fold. */
  function ptWire(table, name, o) {
    ptSettle(table);
    const R = window.StudioRows;
    if (!R || !table) return;
    const spec = { name: "rows-" + name, rows: "[data-k][data-id]", key: (r) => r.getAttribute("data-k") + ":" + idOf(r),
      main: (r) => () => o.main(idOf(r), isGroup(r), r), choose: (r, why, from) => o.choose(r, why, from, isGroup(r)),
      menu: (r) => o.menu(idOf(r), isGroup(r), r), ranges: (r) => !!o.groupRanges || !isGroup(r), edge: edgeOf(o) };
    if (o.several !== false) spec.many = true;
    R.wire(table, spec);
  }
  /** Runs `turn` (a group folded or opened and the page painted), the hand staying on the group's row where it was on it or in it. */
  function ptFolding(id, turn) {
    const held = document.activeElement, on = held && held.closest
      ? held.closest('#main tr.pick[data-cat="' + CSS.escape(id) + '"], #main tr.cat[data-id="' + CSS.escape(id) + '"]') : null;
    turn();
    const row = on ? groupRow(id) : null;
    if (row) { if (window.StudioRows) window.StudioRows.stop(row); row.focus({ preventScroll: true }); }
  }
  /** The hand put on a row just moved or made, brought into view. */
  function ptHandTo(kind, id) {
    const row = document.querySelector("#main .reg tr." + (kind === "c" ? "cat" : "pick") + '[data-id="' + CSS.escape(id) + '"]');
    if (!row) return;
    if (window.StudioRows) window.StudioRows.stop(row);
    row.focus({ preventScroll: true });
    if (row.scrollIntoView) row.scrollIntoView({ block: "nearest" });
  }

  /* ---- A ROW'S PLACE: Alt and an arrow, or carried ----------------------------------------------------------------------------
     A page names what its rows may do: ptMoves(name, {
       step(kind, id, delta)      one place up or down, by the keys
       lift(kind, id)             what is carried: {ids, html} (the chip that follows the hand), or null where the row stays
       aim({d, y, hit, upper, rows, head, parts, mark})  where it would land, or null; mark(row, "above" | "below" | "in") shows it
       drop(d)                    d.k, d.id, d.ids and d.to, what aim answered }) */
  const MOVES = new Map();
  const ptMoves = (name, o) => { MOVES.set("rows-" + name, o); };
  const movesOf = (row) => { const t = row.closest("[data-rows]"); return (t && MOVES.get(t.getAttribute("data-rows"))) || null; };
  const listRow = (t) => (t && t.closest ? t.closest("#main .reg [data-k][data-id]") : null);

  function ptKey(e) {
    const isUp = typeof StudioKeys !== "undefined" && StudioKeys.matchKey ? StudioKeys.matchKey(e, "nextMoveUp") : (e.altKey && e.key === "ArrowUp");
    const isDown = typeof StudioKeys !== "undefined" && StudioKeys.matchKey ? StudioKeys.matchKey(e, "nextMoveDown") : (e.altKey && e.key === "ArrowDown");
    const row = listRow(e.target);
    if (!row || e.target !== row || (!isUp && !isDown) || S.cover || S.tour != null) return;
    const m = movesOf(row);
    if (!m) return;
    e.preventDefault();
    m.step(row.getAttribute("data-k"), idOf(row), isUp ? -1 : 1);
  }

  /* Past six pixels a row lifts and a chip follows the hand. Escape puts it back. */
  let carry = null;
  const MARKS = ["drop-in", "drop-above", "drop-below"];
  const unmark = () => Array.from(document.querySelectorAll("#main .drop-in, #main .drop-above, #main .drop-below")).forEach((r) => r.classList.remove(...MARKS));
  function ptDown(e) {
    if (e.button !== 0 || S.naming || S.cover || S.tour != null) return;
    const t = e.target, row = listRow(t), m = row && movesOf(row);
    if (!m || t.closest("button, .cbx, input, select, textarea, a, [data-naming]")) return;
    carry = { k: row.getAttribute("data-k"), id: idOf(row), m, x0: e.clientX, y0: e.clientY, live: false, to: null, ids: null };
  }
  function lift() {
    const d = carry, up = d.m.lift(d.k, d.id);
    if (!up) { carry = null; return false; }
    d.live = true; d.ids = up.ids;
    const ghost = d.ghost = document.createElement("div");
    ghost.id = "regGhost";
    ghost.innerHTML = up.html;
    document.body.appendChild(ghost);
    document.documentElement.classList.add("carrying");
    Array.from(document.querySelectorAll("#main .reg [data-k][data-id]")).forEach((r) => {
      if (r.getAttribute("data-k") === d.k && d.ids.indexOf(idOf(r)) >= 0) r.classList.add("lifted");
    });
    return true;
  }
  function aim(x, y) {
    const d = carry;
    unmark();
    d.to = null;
    const pane = document.querySelector("#main .rc-pane"), b = pane ? pane.getBoundingClientRect() : null;
    if (!b || x < b.left || x > b.right || y < b.top || y > b.bottom) return;
    const rows = Array.from(document.querySelectorAll("#main .reg > tbody > tr.cat, #main .reg > tbody > tr.pick, #main .reg > tbody > tr.rw-none"));
    if (!rows.length) return;
    const over = (r) => { const q = r.getBoundingClientRect(); return y >= q.top && y < q.bottom; };
    /* a group's row stands at the top while its rows pass under it: what the hand is over is the row seen */
    const hit = rows.filter((r) => r.classList.contains("cat") && over(r)).pop() || rows.find(over) || rows[rows.length - 1];
    const q = hit.getBoundingClientRect();
    d.to = d.m.aim({ d, y, hit, upper: y < q.top + q.height / 2, rows, head: groupRow,
      parts: (id) => rows.filter((r) => !r.classList.contains("cat") && r.getAttribute("data-cat") === id),
      mark: (r, how) => r.classList.add("drop-" + how) }) || null;
  }
  function ptMove(e) {
    const d = carry;
    if (!d) return;
    if (!d.live) { if (Math.abs(e.clientX - d.x0) + Math.abs(e.clientY - d.y0) < 6 || !lift()) return; }
    d.ghost.style.left = e.clientX + 14 + "px"; d.ghost.style.top = e.clientY + 12 + "px";
    d.x = e.clientX; d.y = e.clientY;
    const pane = document.querySelector("#main .rc-pane"), b = pane ? pane.getBoundingClientRect() : null;
    clearInterval(d.timer); d.timer = null;
    const edge = !b ? 0 : e.clientY < b.top + 56 ? -1 : e.clientY > b.bottom - 90 ? 1 : 0;
    if (edge) d.timer = setInterval(() => { pane.scrollTop += edge * 14; if (carry === d) aim(d.x, d.y); }, 16);
    aim(e.clientX, e.clientY);
  }
  function ptUp(e, keep) {
    const d = carry;
    carry = null;
    if (!d) return;
    clearInterval(d.timer);
    if (!d.live) return;
    /* the click this release makes is the carry's, not a pick */
    const eat = (ev) => { ev.stopPropagation(); ev.preventDefault(); };
    addEventListener("click", eat, true);
    setTimeout(() => removeEventListener("click", eat, true), 0);
    if (d.ghost) d.ghost.remove();
    document.documentElement.classList.remove("carrying");
    Array.from(document.querySelectorAll("#main .lifted")).forEach((r) => r.classList.remove("lifted"));
    unmark();
    if (keep === false || (e && e.type === "pointercancel") || !d.to) return;
    d.m.drop(d);
  }
  const ptCarrying = () => !!carry;
  /** Where a row carried among rows with no groups lands, in places from where it stands: an `aim` for a page whose list is one order. */
  const ptAmong = (ids) => ({ d, hit, upper, mark }) => {
    const from = ids.indexOf(d.id), over = ids.indexOf(idOf(hit));
    if (from < 0 || over < 0) return null;
    const to = over + (upper ? 0 : 1);
    if (to === from || to === from + 1) return null;
    mark(hit, upper ? "above" : "below");
    return { delta: to > from ? to - from - 1 : to - from };
  };

  return { ptAct, ptAmong, ptCarrying, ptChip, ptChipFact, ptCols, ptDot, ptDown, ptFit, ptFolding, ptFoot, ptGroup, ptGroupHtml, ptHandTo, ptHead, ptHeadFit, ptKey,
    ptLine, ptLineHtml, ptList, ptMake, ptMark, ptMount, ptMove, ptMoves, ptNoneHtml, ptOf, ptPaint, ptRefusedHtml, ptRow, ptRowHtml, ptSettle, ptTurn, ptUp, ptWire, PT_N: N1 };
};
