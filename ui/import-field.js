"use strict";
/* THE TEXT FIELD OF THE IMPORT PAGE: an ordinary field over an unseen copy of its text, line for line, which carries the marks where
   the replies begin. The two stand in one box that scrolls, so they never part. The cuts and the history are ui/cutting.js's; the page
   (ui/import-page.js) gives `core` its own hooks: changed, held and hand. */
(window.STUDIO_SCREENS = window.STUDIO_SCREENS || {}).importField = function (core) {
  const { $, S, T, esc, imHere, imOn, mix, sayOnly, seg, hooks } = core;
  const Cut = window.STUDIO_CUTTING;
  const view = (im) => Cut.view(im.doc);

  const html = () => '<div class="ta tf" id="tf"><div class="tf-in"><div class="tf-m" id="tfM" aria-hidden="true" data-dg-skip></div>'
    + '<textarea id="imText" aria-describedby="tfSay" spellcheck="false" placeholder="' + esc(T("Paste replies here")) + '"></textarea></div></div>';

  /** The field of a page drawn anew: its text, the caret and where it was scrolled to. */
  function mount(im) {
    const t = $("#imText"), f = $("#tf"), d = im.doc, top = im.top || 0;
    t.value = d.text;
    if (t.setSelectionRange) t.setSelectionRange(d.sel[0], d.sel[1]);
    marks(im);
    f.scrollTop = top;
    f.addEventListener("scroll", () => { if (imHere() === im) im.top = f.scrollTop; }, { passive: true });
  }

  /** The copy under the text, written again only where lines differ, and on it the marks and the edge of the reply in hand. */
  function marks(im) {
    const m = $("#tfM");
    if (!m) return;
    const w = view(im), lines = w.look.lines, was = m.tfLines || [], kids = m.children;
    let a = 0, b = was.length, c = lines.length;
    while (a < b && a < c && was[a] === lines[a]) a++;
    while (b > a && c > a && was[b - 1] === lines[c - 1]) { b--; c--; }
    if (b > a || c > a) {
      const row = (l) => "<div>" + (esc(l) || "\u200b") + "</div>", fresh = lines.slice(a, c).map(row).join("");
      for (let i = b - 1; i >= a && kids[i]; i--) kids[i].remove();
      if (kids[a]) kids[a].insertAdjacentHTML("beforebegin", fresh); else m.insertAdjacentHTML("beforeend", fresh);
      m.tfLines = lines;
    }
    if (kids.length !== lines.length) return;
    const p = im.open === "" ? null : Cut.pieceAt(w, im.doc.at), on = new Set(w.starts), last = p ? lastLine(w, p) : -1;
    for (let i = 0, n = m.firstElementChild; n; i++, n = n.nextElementSibling) {
      const k = "tf-l" + (on.has(i) ? " starts" : "") + (i === w.first ? " first" : "") + (p && i >= p.at - 1 && i <= last ? " hand" : "");
      if (n.className !== k) n.className = k;
    }
  }
  /** The last line with words of a piece. */
  function lastLine(w, p) {
    let i = p.end - 1;
    while (i > p.at - 1 && !w.look.words[i]) i--;
    return i;
  }

  /** Lines `a` to `b` brought into view, the text moved only where they are not. */
  function show(a, b) {
    const f = $("#tf"), m = $("#tfM"), x = m && m.children[a], y = m && (m.children[b] || x);
    if (!x) return;
    const top = x.offsetTop, end = y.offsetTop + y.offsetHeight, h = f.clientHeight;
    if (top >= f.scrollTop && (end <= f.scrollTop + h || (top < f.scrollTop + h * 0.5 && end - top > h))) return;
    f.scrollTop = Math.max(0, top - (a === b ? h * 0.35 : 24));
  }
  /** The piece in hand brought into view. */
  function showHand(im) {
    const w = view(im), p = Cut.pieceAt(w, im.doc.at);
    if (p) show(p.at - 1, lastLine(w, p));
  }
  /** The caret kept in view, as a field that scrolls by itself keeps it. */
  function showCaret(im) {
    const f = $("#tf"), m = $("#tfM"), w = view(im), at = im.doc.sel[1], i = Cut.lineAt(w.heads, at), l = m && m.children[i], x = l && l.firstChild;
    if (!x) return;
    const r = document.createRange(), k = Math.min(at - w.heads[i], x.length);
    r.setStart(x, k);
    r.collapse(true);
    const q = r.getClientRects()[0] || l.getBoundingClientRect(), top = q.top - f.getBoundingClientRect().top + f.scrollTop, h = Math.min(q.height || 23, 30);
    $("#imText").scrollTop = 0;
    if (top < f.scrollTop + 4) f.scrollTop = top - 10;
    else if (top + h > f.scrollTop + f.clientHeight - 6) f.scrollTop = top + h + 12 - f.clientHeight;
  }

  /* ---- WHAT IS ASKED AND OFFERED ---------------------------------------------------------------------------------- */

  /** Where a new reply begins, asked only where the text does not say it itself; the guess stands chosen. */
  function askHtml(im, ask) {
    const w = view(im);
    if (!w.ask) return;
    const said = T("Where does a new reply begin?"), like = w.look.like, items = [["blank", T("After every blank line")]];
    if (like.length > 1) items.push(["lines", T("At lines like “{LINE}”", { LINE: w.look.words[like[0]] })]);
    items.push(["marks", T("Only at the marks")]);
    ask(esc(said), seg("cut-rule", items, w.rule, "", said), "tf-q");
  }
  const similar = (im) => { const w = view(im); return w.rule === "marks" && w.ask ? Cut.similar(w.look, w.starts, im.doc.hand) : []; };
  function footHtml(im) {
    const like = similar(im).length;
    return (like ? '<p class="tf-like" role="status">' + mix("Similar lines: {N}.", { N: "<b>" + window.STUDIO_T.N(like) + "</b>" })
      + ' <button type="button" class="btn sm" data-act="cut-like">' + esc(T("Mark them too")) + "</button></p>" : "")
      + '<p class="im-m tf-say" id="tfSay">' + esc(T("Pressing beside a line begins a reply there, or joins it to the one above."))
      + ' <span class="tf-key">Ctrl+Enter</span></p>';
  }

  /* ---- MARKING ---------------------------------------------------------------------------------------------------- */

  const sayMark = (on) => sayOnly(on ? T("A reply begins on this line.") : T("This line belongs to the reply above."));
  /** A reply begins at this line, or no longer does; `lines` marks them all. */
  function mark(im, line, lines) {
    if (hooks.held(im)) return false;
    const did = lines ? Cut.mark(im.doc, lines) : Cut.press(im.doc, line);
    if (!did) return false;
    hooks.changed(im);
    if (!lines) { show(did.line, did.line); sayMark(did.on); }
    return true;
  }
  /** One step back in the order things were done, or forward. */
  function step(im, how) {
    if (hooks.held(im)) return false;
    const did = Cut[how](im.doc);
    if (!did) return false;
    const t = $("#imText"), d = im.doc;
    if (did.typed) { t.value = d.text; t.setSelectionRange(d.sel[0], d.sel[1]); }
    hooks.changed(im);
    if (did.line != null) { show(did.line, did.line); sayMark(view(im).starts.includes(did.line)); } else if (did.typed) showCaret(im);
    return true;
  }
  /** The text as the field now has it. */
  function took(im, t, e) {
    const d = im.doc, was = d.text, whole = !was.trim() || (d.sel[0] === 0 && d.sel[1] >= was.length), kind = e.inputType || "", heads = im.pasted;
    im.pasted = null;
    Cut.typed(d, t.value, { kind, now: performance.now(), sel: t.selectionStart == null ? null : [t.selectionStart, t.selectionEnd], heads });
    /* A text put in the place of the whole one begins at its first line, wherever the caret is left. */
    const top = whole && /Paste|Drop/.test(kind);
    d.at = top ? 0 : Cut.lineAt(view(im).heads, d.sel[1]);
    marks(im);
    if (!top) showCaret(im);
    else { im.top = 0; $("#tf").scrollTop = 0; requestAnimationFrame(() => { if (imHere() === im && $("#tf")) $("#tf").scrollTop = 0; }); }
  }
  /** The headings of what is pasted, where its program put them on the clipboard. */
  function headingsIn(data) {
    const words = (data && data.getData("text/html")) || "";
    if (!words || typeof DOMParser !== "function") return null;
    const page = new DOMParser().parseFromString(words, "text/html");
    return Array.from(page.querySelectorAll("h1,h2,h3,h4,h5,h6,[role=heading],p[class*=MsoHeading]")).map((h) => h.textContent.trim()).filter(Boolean);
  }

  const CUT_ACTS = {
    "cut-rule": (el) => { const im = imHere(); if (!hooks.held(im)) { Cut.choose(im.doc, el.getAttribute("data-v")); im.show = ""; hooks.changed(im); } },
    "cut-like": () => {
      const im = imHere();
      if (mark(im, 0, similar(im)) && document.activeElement === document.body) $("#imText").focus({ preventScroll: true });
    },
  };

  /** The import whose text is on the page, with the field, or null. */
  function here(e) {
    const im = imOn() && !S.cover && S.tour == null && !S.menu ? imHere() : null, t = $("#imText");
    return im && !im.file && !im.going && t ? { im, t, inside: !!e && e.target === t } : null;
  }
  /* The caret brings its reply to the hand, and says so where that line begins one. */
  let byKey = false;
  document.addEventListener("selectionchange", () => {
    const h = here(), t = h && h.t;
    if (!h || document.activeElement !== t || t.value !== h.im.doc.text) return;
    const d = h.im.doc, now = [t.selectionStart, t.selectionEnd];
    if (now[0] === d.sel[0] && now[1] === d.sel[1]) return;
    const w = view(h.im), was = Cut.lineAt(w.heads, d.sel[1]);
    d.sel = now;
    if (now[0] !== now[1] || !w.pieces.length) return;
    const line = Cut.lineAt(w.heads, now[1]), moved = h.im.open === "" || Cut.pieceAt(w, line) !== Cut.pieceAt(w, d.at);
    d.at = line;
    if (byKey && line !== was && w.starts.includes(line)) sayMark(true);
    if (moved) hooks.hand(h.im);
  });
  document.addEventListener("beforeinput", (e) => {
    const h = e.target && e.target.id === "imText" ? here(e) : null;
    if (!h) return;
    h.im.doc.sel = [h.t.selectionStart, h.t.selectionEnd];
    if (/^history/.test(e.inputType || "")) { e.preventDefault(); step(h.im, e.inputType === "historyUndo" ? "undo" : "redo"); }
  }, true);
  document.addEventListener("paste", (e) => {
    const h = e.target && e.target.id === "imText" ? here(e) : null;
    if (h) h.im.pasted = headingsIn(e.clipboardData);
  });
  document.addEventListener("keydown", (e) => {
    byKey = true;
    if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
    const h = here(e), k = String(e.key).toLowerCase(), stop = () => { e.preventDefault(); e.stopImmediatePropagation(); };
    if (!h) return;
    if (k === "enter" && !e.shiftKey && h.inside) { stop(); mark(h.im, Cut.lineAt(view(h.im).heads, h.t.selectionEnd)); return; }
    const how = k === "z" && !e.shiftKey ? "undo" : k === "y" || k === "z" ? "redo" : "";
    /* Another field keeps its own undo; a press anywhere else is this text's while it has a step to take. */
    if (!how || (!h.inside && e.target.closest && e.target.closest("input, textarea, select, [contenteditable]"))) return;
    if (step(h.im, how) || h.inside) stop();
  }, true);

  /* The margin shows under a resting pointer what a press would do, and not again on the line just pressed. */
  let rest = -1;
  const lineOf = (e) => { const l = e.target && e.target.closest && e.target.closest(".tf-l"); return l ? Array.prototype.indexOf.call(l.parentNode.children, l) : -1; };
  const clear = () => document.querySelectorAll("#tfM .would,#tfM .gone").forEach((n) => n.classList.remove("would", "gone"));
  document.addEventListener("mousedown", (e) => { byKey = false; if (e.target.closest && e.target.closest("#tfM")) e.preventDefault(); });
  document.addEventListener("mouseover", (e) => {
    const m = $("#tfM"), i = m ? lineOf(e) : -1;
    if (!m || i === rest) return;
    rest = -1;
    clear();
    const h = i >= 0 ? here(e) : null, a = h && !hooks.held(h.im) ? Cut.aim(h.im.doc, i) : null;
    if (a) m.children[a.line].classList.add(a.on ? "gone" : "would");
  });
  document.addEventListener("click", (e) => {
    const i = lineOf(e), h = i >= 0 ? here(e) : null;
    if (!h) return;
    clear();
    rest = i;
    mark(h.im, i);
  });

  return { CUT_ACTS, askHtml, footHtml, headingsIn, html, marks, mark, mount, show, showHand, took, view };
};
