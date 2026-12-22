"use strict";
/* ONE WAY A LIST ANSWERS THE KEYS AND THE POINTER, for every list that asks for it (window.StudioRows).
 *
 *   StudioRows.wire(list, spec) after each paint of the list, where spec is
 *     name     the list's name, kept across paints so the row walked last is walked again
 *     rows     the selector of its rows, inside `list`
 *     key(row)        what tells a row from the next paint's same row
 *     menu(row)       {head, copy: [[label, text]], place, acts: [{label, run, danger, main, glyph, checked, off}], rename} for the right-click
 *                     list, or null; `head`, where given, heads the list (the count of several rows); `place`, the file or folder to show;
 *                     `rename`, where given, is what F2 does on the row; `checked` (a boolean) makes an act a switch, shown as a checkable
 *                     item; `off`, a reason, greys the act and says why. Left out, the rows keep the object menu they already carry
 *                     (data-ctx) and Delete is theirs
 *     main(row)       the row's one harmless main act, a function, or null: a double click and Enter both run it
 *     opens(row)      true where one click on the row already opens a bubble: a double click then adds nothing
 *     choose(row, why, from) walking ("walk") and a right click ("menu") choose the row, where a row can be chosen (it may paint the list
 *                     again; `from` is the row the hand left); a list that holds several rows chosen keeps them on "menu" when the row is one of them. With `many`,
 *                     Shift and an arrow asks for the rows from the last one chosen to here ("range") and Space adds the row or takes
 *                     it out ("toggle"), while Ctrl and an arrow walks and chooses nothing
 *     many     true where the list holds several rows chosen
 *     ranges(row)  false where Shift and an arrow passes over the row: a row of another kind that a range never holds
 *     walks    false where walking alone chooses nothing (a list whose rows open in place)
 *     edge(key, row)  where a key leads out of the list (an element to focus), or what it does at the list's end
 *     axis     "y" (Up and Down, the default) or "x" (Left and Right)
 *     arrows   false where the list keeps its own keys for the arrows (Review's stack): Enter, the menu and the double click are still the helper's
 *     stop(rows)  the row that stands as the list's one Tab stop when none has the hand or was walked last
 *
 * The list is one stop for Tab: one row carries tabindex 0, the others and the controls of rows not walked -1, so Tab goes on into the
 * walked row's buttons. A right click, the Menu key and Shift+F10 open Studio's own object menu (ui/app.js CTX_KINDS.row): the everyday acts in
 * their order, the main act first, a line, the copies, and an act marked `danger` last under its own line. StudioRows.buttons(row, danger) offers a row's
 * own buttons as those acts, in their own words. NOTHING THAT REMOVES, RELEASES OR SIGNS OUT
 * EVER RUNS ON A DOUBLE CLICK OR ON ENTER: `main` alone does, and an act marked `danger` is refused as a main act. The second press of a
 * double click that began on a row lands nowhere but on that row's own body, so it never presses a button that the first press showed or
 * a Confirm in the bubble it opened.
 */
(function () {
  const SPECS = new Map();
  const WALKED = new Map();
  const CONTROL = 'button, input, select, textarea, a[href], [tabindex], [role="button"], [role="radio"]';
  const ROW_MARK = "data-rw";
  /* The double-click interval the second press is guarded for. */
  const SECOND_MS = 600;

  const specOf = (list) => (list && list.getAttribute ? SPECS.get(list.getAttribute("data-rows")) || null : null);
  const listOf = (el) => (el && el.closest ? el.closest("[data-rows]") : null);
  const rowsOf = (list, spec) => Array.from(list.querySelectorAll(spec.rows)).filter((r) => listOf(r) === list);
  function rowOf(el) {
    const list = listOf(el), spec = specOf(list);
    if (!spec) return null;
    const row = el.closest(spec.rows);
    return row && listOf(row) === list ? { list, spec, row } : null;
  }
  const keyOf = (spec, row) => { try { return String(spec.key(row)); } catch (_) { return ""; } };

  /** Gives `at` the list's one Tab stop, and the controls of every other row none. */
  function rove(list, spec, at) {
    const rows = rowsOf(list, spec);
    if (!rows.length) return;
    const want = WALKED.get(spec.name), on = document.activeElement;
    const to = at && rows.indexOf(at) >= 0 ? at : rows.indexOf(on) >= 0 ? on : (spec.stop && spec.stop(rows))
      || rows.find((r) => keyOf(spec, r) === want) || rows[0];
    rows.forEach((r) => {
      r.setAttribute("tabindex", r === to ? "0" : "-1");
      r.querySelectorAll(CONTROL).forEach((c) => {
        if (rowOf(c) && rowOf(c).row !== r) return;
        if (!c.hasAttribute("data-rw-tab")) c.setAttribute("data-rw-tab", c.getAttribute("tabindex") || "");
        if (r === to) { const was = c.getAttribute("data-rw-tab"); if (was) c.setAttribute("tabindex", was); else c.removeAttribute("tabindex"); }
        else c.setAttribute("tabindex", "-1");
      });
    });
    WALKED.set(spec.name, keyOf(spec, to));
  }

  function wire(list, spec) {
    if (!list || !spec || !spec.name || !spec.rows) return;
    SPECS.set(spec.name, spec);
    list.setAttribute("data-rows", spec.name);
    rowsOf(list, spec).forEach((r) => { r.setAttribute(ROW_MARK, ""); if (spec.menu) r.setAttribute("data-ctx", "row"); });
    rove(list, spec, null);
  }

  /** The row of `spec` named `key`, in the list as now painted. */
  function findRow(name, key) {
    const list = document.querySelector('[data-rows="' + (window.CSS && CSS.escape ? CSS.escape(name) : name) + '"]'), spec = SPECS.get(name);
    if (!list || !spec) return null;
    return rowsOf(list, spec).find((r) => keyOf(spec, r) === key) || null;
  }
  /** Walks to `row`: chosen where the list chooses, which may paint it again, then the same row in the new paint takes the focus. */
  function walkTo(list, spec, row, how, from) {
    const key = keyOf(spec, row), why = how || "walk";
    WALKED.set(spec.name, key);
    if (spec.choose && why !== "move" && !(why === "walk" && spec.walks === false)) spec.choose(row, why, from);
    const now = row.isConnected ? row : findRow(spec.name, key);
    if (!now) return;
    const l = listOf(now);
    rove(l, spec, now);
    now.focus();
    if (now.scrollIntoView) now.scrollIntoView({ block: "nearest", inline: "nearest" });
  }
  /** The main act, never one that takes something away. */
  function mainOf(spec, row) {
    const go = spec.main ? spec.main(row) : null;
    return typeof go === "function" && !go.danger ? go : null;
  }

  document.addEventListener("focusin", (e) => {
    const at = rowOf(e.target);
    if (at && at.row === e.target) rove(at.list, at.spec, at.row);
  });

  document.addEventListener("keydown", (e) => {
    const at = rowOf(e.target);
    if (!at || e.target !== at.row || e.altKey || e.metaKey || e.isComposing) return;
    const { list, spec, row } = at;
    if (e.ctrlKey && (!spec.many || e.shiftKey || e.key === "Enter" || e.key === "Delete")) return;
    if (e.key === " " && spec.many && !e.shiftKey) {
      e.preventDefault(); e.stopImmediatePropagation();
      spec.choose(row, "toggle");
      const now = row.isConnected ? row : findRow(spec.name, keyOf(spec, row));
      if (now) now.focus();
      return;
    }
    if (e.key === "Enter" && !e.shiftKey) {
      const go = mainOf(spec, row);
      e.preventDefault(); e.stopImmediatePropagation();
      if (go) go();
      return;
    }
    if (e.key === "Delete" && !e.shiftKey) { if (spec.menu) { e.preventDefault(); e.stopImmediatePropagation(); } return; }
    if (spec.arrows === false) return;
    const x = spec.axis === "x";
    const back = x ? "ArrowLeft" : "ArrowUp", fwd = x ? "ArrowRight" : "ArrowDown";
    if ((e.shiftKey && !spec.many) || [back, fwd, "Home", "End", "ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].indexOf(e.key) < 0) return;
    const rows = rowsOf(list, spec), n = rows.length, i = rows.indexOf(row);
    let to = null;
    if (e.key === "Home") to = rows[0];
    else if (e.key === "End") to = rows[n - 1];
    else if (e.key === back || e.key === fwd) {
      const d = e.key === back ? -1 : 1;
      let j = i + d;
      if (e.shiftKey && spec.ranges) while (j >= 0 && j < n && spec.ranges(rows[j]) === false) j += d;
      to = j >= 0 && j < n ? rows[j] : null;
    }
    /* At an end, or on the other axis, the list may lead elsewhere: another list's row, or more rows read. */
    if (!to || to === row) {
      const out = spec.edge ? spec.edge(e.key, row) : null;
      if (out === undefined || out === null || out === false) { if (e.key === back || e.key === fwd || e.key === "Home" || e.key === "End") e.preventDefault(); return; }
      e.preventDefault(); e.stopImmediatePropagation();
      if (out && out.focus) { const o = rowOf(out); if (o) walkTo(o.list, o.spec, o.row); else out.focus(); }
      return;
    }
    e.preventDefault(); e.stopImmediatePropagation();
    walkTo(list, spec, to, e.ctrlKey ? "move" : e.shiftKey ? "range" : "walk", row);
  });

  /* THE SECOND PRESS OF A DOUBLE CLICK. The first press on a row is noted; a press within the interval that counts two or more lands
     only on that same row's own body. Anywhere else (a button the first press showed, the bubble it opened, its Confirm) it is taken
     here, before any of the page's own listeners. */
  let first = null;
  const onBody = (t, f) => {
    const at = rowOf(t);
    if (!at || at.spec.name !== f.name || keyOf(at.spec, at.row) !== f.key) return false;
    const c = t.closest(CONTROL);
    return !c || c === at.row;
  };
  function guard(e) {
    if (e.button !== undefined && e.button !== 0) return;
    const d = e.detail | 0;
    if (d <= 1) {
      /* The mouse's own events count the presses; a pointer event's count is not relied on. */
      if (e.type === "mousedown") {
        const at = rowOf(e.target);
        first = at ? { name: at.spec.name, key: keyOf(at.spec, at.row), at: e.timeStamp, opens: !!(at.spec.opens && at.spec.opens(at.row)) } : null;
      }
      return;
    }
    if (!first || e.timeStamp - first.at > SECOND_MS) return;
    /* A row whose one click opens a bubble: the second press does nothing at all, so it cannot shut the bubble or reach into it. */
    if (!first.opens && onBody(e.target, first)) return;
    e.preventDefault(); e.stopImmediatePropagation();
  }
  ["pointerdown", "mousedown", "pointerup", "mouseup", "click"].forEach((k) => window.addEventListener(k, guard, true));

  window.addEventListener("dblclick", (e) => {
    const at = rowOf(e.target);
    if (!at) return;
    e.stopImmediatePropagation();
    /* Only a double click both of whose presses were on this row: one whose first press opened another page lands on nothing. */
    if (!first || first.name !== at.spec.name || first.key !== keyOf(at.spec, at.row)) return;
    const c = e.target.closest(CONTROL);
    if ((c && c !== at.row) || (at.spec.opens && at.spec.opens(at.row))) return;
    const go = mainOf(at.spec, at.row);
    if (go) go();
  }, true);

  /* A right click chooses the row too. The object menu opens on the row as it stands, and the choosing, which may paint the list
     again, follows it, so the menu is never asked of a row already painted over. */
  window.addEventListener("contextmenu", (e) => {
    const at = rowOf(e.target);
    if (!at || !at.spec.choose) return;
    const key = keyOf(at.spec, at.row), spec = at.spec;
    WALKED.set(spec.name, key);
    setTimeout(() => { const row = findRow(spec.name, key); if (row) spec.choose(row, "menu"); }, 0);
  }, true);

  /** The object menu's parts for a row: {copy, acts}; each act marked `danger` is set last, under a line, by the menu (ui/app.js ctxItems). */
  function menu(el) {
    const at = el && el.closest ? rowOf(el) : null;
    return at && at.spec.menu ? shape(at.spec.menu(at.row)) : null;
  }
  /** Acts given as groups, one list: a line stands before each group but the first that has any. */
  const groups = (all) => all.map((g) => g.filter(Boolean)).filter((g) => g.length).flatMap((g) => g.map((a, i) => (i ? a : Object.assign(a, { line: true }))));
  function shape(m) {
    if (!m) return null;
    const copy = (m.copy || []).filter((c) => c && String(c[1] || "").trim());
    const acts = (m.acts || []).filter(Boolean).map((a) => ({ label: a.label, run: a.run, key: a.main ? "Enter" : a.key || "", glyph: a.glyph || "",
      checked: typeof a.checked === "boolean" ? a.checked : undefined, danger: !!a.danger, off: a.off || "", line: !!a.line, copies: !!a.copies }));
    return copy.length || acts.length ? { head: m.head || "", copy, place: m.place || "", acts, rename: typeof m.rename === "function" ? m.rename : null } : null;
  }

  /** A row's own buttons as its acts, each in its own words (label, else title, else text), in the order they stand; a button the
   *  selector `danger` names is marked as one that removes, and goes last under its line. A hidden or disabled button is left out. */
  function buttons(row, danger) {
    const out = [];
    row.querySelectorAll("button, [data-act]").forEach((b) => {
      if (b === row || b.disabled || b.closest("[hidden]") || b.closest("[data-rw]") !== row) return;
      /* a key cap inside the button (<kbd>) is the act's key, not part of its words */
      const kbd = b.querySelector ? b.querySelector("kbd") : null;
      const words = Array.from(b.childNodes).filter((n) => n !== kbd).map((n) => n.textContent).join("");
      const label = String(b.getAttribute("aria-label") || b.getAttribute("title") || words || "").replace(/\s+/g, " ").trim();
      if (!label || out.some((o) => o.label === label)) return;
      const g = b.querySelector ? b.querySelector("svg.ic") : null;
      out.push({ label, glyph: g && g.outerHTML ? g.outerHTML : "", run: () => b.click(), danger: !!(danger && b.matches(danger)),
        key: kbd ? kbd.textContent.trim() : "", el: b });
    });
    return out;
  }

  /* LISTS WIRED AS THEY ARE PAINTED. `entries` name rows by a selector and the list they stand in; each paint that brings rows not yet
     wired wires their list, so a screen's own paint need not know of this file. */
  function auto(entries) {
    let queued = false;
    const sweep = () => {
      queued = false;
      entries.forEach((en) => {
        const lists = new Set();
        document.querySelectorAll(en.rows).forEach((r) => { const l = en.box(r); if (l && !r.hasAttribute(ROW_MARK)) lists.add(l); });
        lists.forEach((l) => wire(l, en.spec));
      });
    };
    const ask = () => { if (!queued) { queued = true; Promise.resolve().then(sweep); } };
    new MutationObserver(ask).observe(document.body, { childList: true, subtree: true });
    ask();
  }

  /** The hand's row becomes the list's one Tab stop, where the list moves the hand by keys of its own. */
  function stop(row) {
    const at = rowOf(row);
    if (at) { WALKED.set(at.spec.name, keyOf(at.spec, at.row)); rove(at.list, at.spec, at.row); }
  }

  /** Rows of a wired list whose controls were drawn since: the one Tab stop holds over them too. */
  function again(list) {
    const spec = specOf(list);
    if (spec) rove(list, spec, null);
  }

  window.StudioRows = { wire, menu, groups, findRow, buttons, auto, stop, again };
})();
