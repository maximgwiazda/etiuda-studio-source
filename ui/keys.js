/* THE KEYBOARD SHORTCUTS REGISTRY FOR STUDIO.
 *
 * Every Studio shortcut is registered here with its default chord and metadata.
 * Handlers ask this registry, keeping it the single place a key is looked up.
 * Rebinding matches the desk: press to record, one owner per chord, Reset shortcuts restores.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.StudioKeys = factory();
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  /* Every registered shortcut in Studio. */
  const SHORTCUTS = [
    {
      id: "rename",
      glyph: "edit",
      label: "Rename",
      hint: "Rename what is focused, where it stands",
      def: { code: "F2", key: "F2", ctrl: 0, alt: 0, shift: 0, meta: 0 },
      display: "F2"
    },
    {
      id: "maintenance",
      glyph: "settings",
      label: "Maintenance panel",
      hint: "Open the Maintenance tab: readings about this computer, and its recovery tools",
      def: { code: "KeyM", key: "m", ctrl: 1, alt: 0, shift: 1, meta: 0 },
      display: "Ctrl+Shift+M"
    },
    {
      id: "administration",
      glyph: "administration",
      label: "Administration",
      hint: "Open the Administration tab: the licence, its teams and its seats",
      def: { code: "KeyA", key: "a", ctrl: 1, alt: 0, shift: 1, meta: 0 },
      display: "Ctrl+Shift+A"
    },
    {
      id: "places",
      glyph: "places",
      label: "Overview",
      hint: "Go to the Overview: this Studio at a glance",
      def: { code: "ArrowUp", key: "ArrowUp", ctrl: 1, alt: 0, shift: 0, meta: 0 },
      display: "Ctrl+Up"
    },
    {
      id: "find",
      glyph: "search",
      label: "Find and replace",
      hint: "Find and replace text across the catalog",
      def: { code: "KeyH", key: "h", ctrl: 1, alt: 0, shift: 0, meta: 0 },
      display: "Ctrl+H"
    },
    {
      id: "undo",
      glyph: "undo",
      label: "Undo",
      hint: "Take back what was just done, while its Undo button is on screen",
      def: { code: "KeyZ", key: "z", ctrl: 1, alt: 0, shift: 0, meta: 0 },
      display: "Ctrl+Z"
    },
    {
      id: "tabNext",
      glyph: "tab",
      label: "Next tab",
      hint: "Switch to the next tab, round to the first after the last",
      def: { code: "Tab", key: "Tab", ctrl: 1, alt: 0, shift: 0, meta: 0 },
      display: "Ctrl+Tab"
    },
    {
      id: "tabPrev",
      glyph: "tab",
      label: "Previous tab",
      hint: "Switch to the previous tab, round to the last after the first",
      def: { code: "Tab", key: "Tab", ctrl: 1, alt: 0, shift: 1, meta: 0 },
      display: "Ctrl+Shift+Tab"
    },
    {
      id: "tabClose",
      glyph: "close",
      label: "Close tab",
      hint: "Close the tab in front",
      def: { code: "KeyW", key: "w", ctrl: 1, alt: 0, shift: 0, meta: 0 },
      display: "Ctrl+W"
    },
    {
      id: "findings",
      glyph: "lint",
      label: "Next finding",
      hint: "Go to the next finding in the catalog",
      def: { code: "F8", key: "F8", ctrl: 0, alt: 0, shift: 0, meta: 0 },
      display: "F8"
    },
    {
      id: "explainToken",
      scope: "editor",
      glyph: "info",
      label: "Explain a variable",
      hint: "Show what the variable at the caret fills, with an example",
      def: { code: "F1", key: "F1", ctrl: 0, alt: 0, shift: 0, meta: 0 },
      display: "F1"
    },
    {
      id: "nextMoveUp",
      scope: "next",
      glyph: "move-up",
      label: "Move next reply up",
      hint: "Move the focused one of Next replies up the list",
      def: { code: "ArrowUp", key: "ArrowUp", ctrl: 0, alt: 1, shift: 0, meta: 0 },
      display: "Alt+Up"
    },
    {
      id: "nextMoveDown",
      scope: "next",
      glyph: "move-down",
      label: "Move next reply down",
      hint: "Move the focused one of Next replies down the list",
      def: { code: "ArrowDown", key: "ArrowDown", ctrl: 0, alt: 1, shift: 0, meta: 0 },
      display: "Alt+Down"
    },
    {
      id: "nextRemove",
      glyph: "remove",
      label: "Remove next reply",
      hint: "Take the focused reply off Next replies; the reply itself stays",
      def: { code: "Delete", key: "Delete", ctrl: 0, alt: 0, shift: 0, meta: 0 },
      display: "Delete"
    },
    {
      id: "nextAfter",
      scope: "next",
      glyph: "add",
      label: "Add a reply after the selected one",
      hint: "In Next replies: find the reply that comes after the selected one",
      def: { code: "Insert", key: "Insert", ctrl: 0, alt: 0, shift: 0, meta: 0 },
      display: "Insert"
    },
    {
      id: "nextBefore",
      scope: "next",
      glyph: "add",
      label: "Add a reply before the selected one",
      hint: "In Next replies: find the reply that comes before the selected one",
      def: { code: "Insert", key: "Insert", ctrl: 0, alt: 0, shift: 1, meta: 0 },
      display: "Shift+Insert"
    },
    {
      id: "nextLift",
      scope: "next",
      fixed: true,
      glyph: "cut",
      label: "Move the selected reply",
      hint: "In Next replies: pick up the selected reply, with what follows it",
      def: { code: "KeyX", key: "x", ctrl: 1, alt: 0, shift: 0, meta: 0 },
      display: "Ctrl+X"
    },
    {
      id: "nextDrop",
      scope: "next",
      fixed: true,
      glyph: "paste",
      label: "Place the reply being moved",
      hint: "In Next replies: place it after the selected reply",
      def: { code: "KeyV", key: "v", ctrl: 1, alt: 0, shift: 0, meta: 0 },
      display: "Ctrl+V"
    },
    {
      id: "nextFit",
      scope: "next",
      fixed: true,
      glyph: "zoom-reset",
      label: "Whole diagram or full size",
      hint: "In Next replies: show the whole diagram, and again to return to full size",
      def: { code: "Digit0", key: "0", ctrl: 0, alt: 0, shift: 0, meta: 0 },
      display: "0"
    },
    {
      id: "nextNearer",
      scope: "next",
      fixed: true,
      glyph: "zoom-in",
      label: "Zoom in on the diagram",
      hint: "In Next replies: make the diagram larger",
      def: { code: "Equal", key: "=", ctrl: 0, alt: 0, shift: 0, meta: 0 },
      display: "+"
    },
    {
      id: "nextFurther",
      scope: "next",
      fixed: true,
      glyph: "zoom-out",
      label: "Zoom out of the diagram",
      hint: "In Next replies: make the diagram smaller",
      def: { code: "Minus", key: "-", ctrl: 0, alt: 0, shift: 0, meta: 0 },
      display: "-"
    },
    {
      id: "zoomIn",
      glyph: "zoom-in",
      label: "Zoom in",
      hint: "Ctrl with the mouse wheel also changes the size.",
      def: { code: "Equal", key: "=", ctrl: 1, alt: 0, shift: 0, meta: 0 },
      display: "Ctrl++"
    },
    {
      id: "zoomOut",
      glyph: "zoom-out",
      label: "Zoom out",
      hint: "Ctrl with the mouse wheel also changes the size.",
      def: { code: "Minus", key: "-", ctrl: 1, alt: 0, shift: 0, meta: 0 },
      display: "Ctrl+-"
    },
    {
      id: "zoomReset",
      glyph: "zoom-reset",
      label: "Default size",
      hint: "Returns everything to the default size.",
      def: { code: "Digit0", key: "0", ctrl: 1, alt: 0, shift: 0, meta: 0 },
      display: "Ctrl+0"
    },
    {
      id: "edPrevEntry",
      glyph: "move-up",
      scope: "editor",
      label: "Editor: previous",
      hint: "In an editor: open the one before it",
      def: { code: "ArrowUp", key: "ArrowUp", ctrl: 0, alt: 1, shift: 0, meta: 0 },
      display: "Alt+Up"
    },
    {
      id: "edNextEntry",
      glyph: "move-down",
      scope: "editor",
      label: "Editor: next",
      hint: "In an editor: open the one after it",
      def: { code: "ArrowDown", key: "ArrowDown", ctrl: 0, alt: 1, shift: 0, meta: 0 },
      display: "Alt+Down"
    },
    {
      id: "edPrevLang",
      glyph: "back",
      scope: "editor",
      label: "Editor: previous language",
      hint: "In an editor: the language tab before this one",
      def: { code: "ArrowLeft", key: "ArrowLeft", ctrl: 0, alt: 1, shift: 0, meta: 0 },
      display: "Alt+Left"
    },
    {
      id: "edNextLang",
      glyph: "forward",
      scope: "editor",
      label: "Editor: next language",
      hint: "In an editor: the language tab after this one",
      def: { code: "ArrowRight", key: "ArrowRight", ctrl: 0, alt: 1, shift: 0, meta: 0 },
      display: "Alt+Right"
    },
    {
      id: "edSave",
      scope: "editor",
      fixed: true,
      glyph: "accept",
      label: "Editor: save",
      hint: "In an editor: press Save or Create",
      def: { code: "Enter", key: "Enter", ctrl: 1, alt: 0, shift: 0, meta: 0 },
      display: "Ctrl+Enter"
    }
  ];

  function emptyChord() {
    return { code: "", key: "", ctrl: 0, alt: 0, shift: 0, meta: 0 };
  }

  function cloneChord(c) {
    return Object.assign(emptyChord(), c || {});
  }

  function chordFromEvent(e) {
    if (!e) return null;
    let key = e.key, code = e.code || "";
    if (key && key.length === 1) key = key.toLowerCase();
    if (key === "Control" || key === "Alt" || key === "Shift" || key === "Meta") return null;
    /* The number pad's plus types "+" where the main row's key types "=": one key to a person, so one combination. */
    if (code === "NumpadAdd") { code = "Equal"; key = "="; }
    return {
      code: code,
      key: key,
      ctrl: e.ctrlKey ? 1 : 0,
      alt: e.altKey ? 1 : 0,
      shift: e.shiftKey ? 1 : 0,
      meta: e.metaKey ? 1 : 0
    };
  }

  function chordsEqual(a, b) {
    if (!a || !b) return false;
    if ((a.ctrl ? 1 : 0) !== (b.ctrl ? 1 : 0)) return false;
    if ((a.alt ? 1 : 0) !== (b.alt ? 1 : 0)) return false;
    if ((a.shift ? 1 : 0) !== (b.shift ? 1 : 0)) return false;
    if ((a.meta ? 1 : 0) !== (b.meta ? 1 : 0)) return false;
    if (a.code && b.code && a.code === b.code) return true;
    return String(a.key || "").toLowerCase() === String(b.key || "").toLowerCase();
  }

  function isPrintableKey(c) {
    if (!c) return false;
    var code = c.code || "";
    var key = c.key || "";
    if (code.indexOf("Key") === 0 || code.indexOf("Digit") === 0) return true;
    if (key.length === 1 && key !== " ") return true;
    return false;
  }

  function isRefusedChord(c) {
    if (!c) return false;
    var ctrl = c.ctrl ? 1 : 0;
    var alt = c.alt ? 1 : 0;
    var shift = c.shift ? 1 : 0;
    var meta = c.meta ? 1 : 0;

    // Ctrl with A, C, V, X, Y or Z: text-editing chords
    if (ctrl === 1 && alt === 0 && meta === 0 && shift === 0) {
      var k = (c.key || "").toLowerCase();
      var code = c.code || "";
      if (["a", "c", "v", "x", "y", "z"].indexOf(k) >= 0 || /^Key[ACVXYZ]$/i.test(code)) {
        return true;
      }
    }

    // Ctrl+Enter is every editor's Save
    if (ctrl === 1 && alt === 0 && meta === 0 && shift === 0 && (c.key === "Enter" || c.code === "Enter")) return true;

    // Space, Enter, Tab, Backspace or Delete with no modifier
    if (ctrl === 0 && alt === 0 && meta === 0 && shift === 0) {
      var key = c.key || "";
      var code = c.code || "";
      if (key === "Space" || code === "Space" || key === " " ||
          key === "Enter" || code === "Enter" ||
          key === "Tab" || code === "Tab" ||
          key === "Backspace" || code === "Backspace" ||
          key === "Delete" || code === "Delete") {
        return true;
      }
    }

    // Printable key with no modifier, or Shift with a printable key (counts as printable)
    if (ctrl === 0 && alt === 0 && meta === 0) {
      if (isPrintableKey(c)) {
        return true;
      }
    }

    // AltGr is Ctrl+Alt: on a Polish layout Ctrl+Alt with A, C, E, L, N, O, S, X or Z types a letter, so Ctrl+Alt with a
    // printable key, with or without Shift, is typing too
    if (ctrl === 1 && alt === 1 && meta === 0 && isPrintableKey(c)) {
      return true;
    }

    return false;
  }

  var scMap = {};

  function initMaps() {
    scMap = {};
    SHORTCUTS.forEach(function (d) {
      scMap[d.id] = cloneChord(d.def);
    });
  }
  initMaps();

  function loadShortcuts(raw) {
    initMaps();
    if (raw && typeof raw === "object") {
      Object.keys(raw).forEach(function (id) {
        if (!scMap[id]) return;
        var def = SHORTCUTS.find(function (d) { return d.id === id; });
        if (def && def.fixed) return;
        var c = raw[id];
        if (c && typeof c === "object") scMap[id] = (c.code || c.key) ? cloneChord(c) : emptyChord();
      });
    }
  }

  function getStoredOverrides() {
    var out = {};
    SHORTCUTS.forEach(function (d) {
      if (d.fixed) return;
      var c = scMap[d.id];
      if (!chordsEqual(c, d.def)) out[d.id] = cloneChord(c);
    });
    return out;
  }

  function scChord(id) {
    if (scMap && scMap[id]) return scMap[id];
    var d = SHORTCUTS.find(function (x) { return x.id === id; });
    return d ? cloneChord(d.def) : emptyChord();
  }

  /* A chord has one owner on the ground it works on: a shortcut that names a scope (the editor's windows, Next replies)
     shares its chord with another scope's, and clashes only with its own scope's and with those that work everywhere. */
  function sameGround(a, b) {
    return !a.scope || !b.scope || a.scope === b.scope; /* plant:ech-ground */
  }

  function scTake(id, chord) {
    var mine = SHORTCUTS.find(function (d) { return d.id === id; }) || {};
    if (isRefusedChord(chord)) return null;
    var clash = null;
    var back = [];
    SHORTCUTS.forEach(function (d) {
      if (d.fixed) return;
      if (!sameGround(d, mine)) return;
      if (d.id !== id && chordsEqual(scMap[d.id], chord)) {
        clash = d;
        scMap[d.id] = cloneChord(d.def);
        back.push(d.id);
      }
    });
    scMap[id] = cloneChord(chord);
    back.forEach(function (b) {
      var c = scMap[b];
      if (SHORTCUTS.some(function (d) {
        return !d.fixed && d.id !== b && sameGround(d, SHORTCUTS.find(function (x) { return x.id === b; })) &&
          chordsEqual(scMap[d.id], c);
      })) {
        scMap[b] = emptyChord();
      }
    });
    return clash;
  }

  function resetShortcuts() {
    initMaps();
  }

  function getShortcut(id) {
    return SHORTCUTS.find(function (d) { return d.id === id; }) || null;
  }

  function matchKey(e, id) {
    var c = chordFromEvent(e);
    if (!c) return false;
    var c1 = scChord(id);
    return !!(c1 && (c1.code || c1.key) && chordsEqual(c, c1));
  }

  function lookupKey(e) {
    var c = chordFromEvent(e);
    if (!c) return null;
    for (var i = 0; i < SHORTCUTS.length; i++) {
      var d = SHORTCUTS[i];
      var c1 = scChord(d.id);
      if (c1 && (c1.code || c1.key) && chordsEqual(c, c1)) return d.id;
    }
    return null;
  }

  function formatChord(c, def) {
    /* The default's own text stands for the default chord. */
    if (def && def.display && (!c || chordsEqual(c, def.def))) return def.display;
    if (!c || (!c.code && !c.key)) return "-";
    var parts = [];
    if (c.ctrl) parts.push("Ctrl");
    if (c.alt) parts.push("Alt");
    if (c.shift) parts.push("Shift");
    if (c.meta) parts.push("Meta");
    var lab = c.code || c.key || "";
    if (lab.indexOf("Key") === 0) lab = lab.slice(3);
    else if (lab.indexOf("Digit") === 0) lab = lab.slice(5);
    else if (lab === "ArrowUp") lab = "Up";
    else if (lab === "ArrowDown") lab = "Down";
    else if (lab === "ArrowLeft") lab = "Left";
    else if (lab === "ArrowRight") lab = "Right";
    else if (lab === "Escape") lab = "Esc";
    else if (lab === "Equal") lab = "+";
    else if (lab === "Minus") lab = "-";
    else if (lab.indexOf("Numpad") === 0) {
      /* A number pad's key names the number pad. */
      var pad = lab.slice(6);
      var padNames = { Add: "+", Subtract: "-", Multiply: "*", Divide: "/", Decimal: ".", Equal: "=" };
      lab = "Num " + (Object.prototype.hasOwnProperty.call(padNames, pad) ? padNames[pad] : pad);
    }
    else if (lab.length === 1) lab = lab.toUpperCase();
    parts.push(lab);
    return parts.join("+");
  }

  var scCaptureId = null;

  function startCapture(id) {
    scCaptureId = id;
  }

  function stopCapture() {
    scCaptureId = null;
  }

  function captureState() {
    return { id: scCaptureId };
  }

  return {
    SHORTCUTS: SHORTCUTS,
    getShortcut: getShortcut,
    matchKey: matchKey,
    lookupKey: lookupKey,
    chordFromEvent: chordFromEvent,
    chordsEqual: chordsEqual,
    formatChord: formatChord,
    emptyChord: emptyChord,
    cloneChord: cloneChord,
    loadShortcuts: loadShortcuts,
    getStoredOverrides: getStoredOverrides,
    scChord: scChord,
    scTake: scTake,
    resetShortcuts: resetShortcuts,
    startCapture: startCapture,
    stopCapture: stopCapture,
    captureState: captureState,
    isRefusedChord: isRefusedChord,
    isFieldKey: isRefusedChord
  };
});
