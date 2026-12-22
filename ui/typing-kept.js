"use strict";
/* WHEN THE EDITORS' TYPING IS WRITTEN TO THE DISK, with no DOM and no look: ui/app.js says that something changed, reads what its editors
 * hold as plain entries, and sends them to the shell (src/typing-kept.cjs).
 *
 *   keeper({ read, send })   read() the entries now, or null where they cannot be read; send(entries) true once the disk has them
 *
 * A change is written after a pause, or once MOST has passed in typing that never pauses, and never on each key; the same entries are
 * not written twice. A write the disk refuses is tried again, at the next pause or after MOST, whichever is first. */
(function (root) {
  const PAUSE = 1000, MOST = 5000;

  function keeper(o) {
    const later = o.later || ((fn, ms) => setTimeout(fn, ms)), stop = o.stop || ((t) => clearTimeout(t)), clock = o.clock || (() => Date.now());
    let told = "[]", timer = null, since = 0, held = false;
    function arm(ms) { if (timer !== null) stop(timer); timer = later(now, ms); }
    /** Something changed: written after a pause. */
    function soon() {
      if (held) return;
      const t = clock();
      if (timer === null) since = t;
      arm(Math.max(0, Math.min(PAUSE, since + MOST - t)));
    }
    /** What the editors hold, written now. */
    async function now() {
      if (timer !== null) stop(timer);
      timer = null;
      if (held) return;
      const list = o.read(), text = list ? JSON.stringify(list) : told;
      if (text === told) return;
      told = text;
      let ok = false;
      try { ok = (await o.send(list)) === true; } catch { ok = false; }
      if (ok || told !== text) return;
      told = null;
      if (timer === null && !held) { since = clock(); arm(MOST); }
    }
    /** Nothing is written until `go`: the editors are being given back, or are closing with the program. */
    function hold() { held = true; if (timer !== null) stop(timer); timer = null; }
    /** Written again from here; `list` is what the disk holds now, none where that is not known. */
    function go(list) { held = false; told = list ? JSON.stringify(list) : null; soon(); }
    return { soon, now, hold, go };
  }

  const api = Object.freeze({ PAUSE, MOST, keeper });
  if (typeof module === "object" && module && module.exports) module.exports = api;
  else root.STUDIO_TYPING_KEPT = api;
})(typeof window !== "undefined" ? window : this);
