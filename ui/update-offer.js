"use strict";
/* THE UPDATE, AS STUDIO'S PAGE SHOWS IT: one bubble, a mark on the Menu's button and on its About row, About's version row, the
   questions before a Restart, and the cover while the new version is prepared. The Desk's page (src/modules/update-offer.js at the
   pin) is the pattern. The shell judges and acts (shell/preload.js updateState); the page shows what it answered, and names no
   address, path or version of its own. One function of the names of ui/app.js it reads, called once before boot. */
(function () {
  /* What the shell's state is called while a release stands on offer, in whatever part of its way. */
  const OFFERED = ["out", "downloading", "stopped", "ready", "preparing", "refused", "downloaded", "admin"];
  /* The steps that bring the bubble by itself, and those that leave the dot. */
  const ARRIVES = ["out", "stopped", "ready", "refused", "withdrawn", "downloaded"];
  const WAITS = ["out", "stopped", "ready", "preparing", "refused", "downloaded"];
  const VERSION_RE = /^[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}(-test\.[0-9]{1,3})?$/;
  const TICK_MS = 600;
  /* How long after the last key the bubble may come by itself, and after a fold how long before it comes again. */
  const IDLE_MS = 20000, AGAIN_MS = 600000;
  /* A field that finds something holds no words of the person's that could be lost. */
  const SEARCH = "#q, [id$=Find], [type=search], [role=combobox], [role=searchbox]";

  let K = null;           // the names of ui/app.js
  let now = { is: "unchecked", version: "" };
  let standing = null;    // {by:"self"|"press"} while the bubble is to stand
  let folded = null;      // {key, at}: the step and version of a bubble that folded or was closed, and until when it stays away
  let question = null;    // {about, held}: Restart asked about, or refused while something is being sent
  let pressed = null;     // {cover} while a Restart pressed here has not ended
  let bub = null, cover = null, held = [], timer = 0, told = false, started = false;
  let lastKey = 0, typedIn = null;

  const live = () => !!(K && K.API && typeof K.API.updateState === "function");
  const q = (sel) => document.querySelector(sel);

  /** The shell's answer as the page keeps it; one not shaped as a state is a look that could not be made. */
  function read(v) {
    const o = v && typeof v === "object" ? v : {}, is = typeof o.is === "string" ? o.is : "";
    const ver = (x) => (typeof x === "string" && VERSION_RE.test(x) ? x : "");
    const num = (x) => (Number.isSafeInteger(x) && x > 0 ? x : 0);
    const word = (x) => (typeof x === "string" && /^[a-z-]{1,20}$/.test(x) ? x : "");
    const version = ver(o.version);
    if ((OFFERED.indexOf(is) >= 0 || is === "withdrawn" || is === "installed") && !version) return { is: "unchecked", version: "" };
    return { is: is || "unchecked", version, old: ver(o.old), released: /^\d{4}-\d{2}-\d{2}$/.test(String(o.released)) ? String(o.released) : "",
      size: num(o.size), got: num(o.got), need: num(o.need), cause: word(o.cause), act: word(o.act), allUsers: o.allUsers === true,
      closed: word(o.closed), loses: o.loses === true };
  }
  /** One act by its name, with Restart's yes or the step closed and nothing else. */
  function act(name, arg) {
    if (!live() || typeof K.API.updateAct !== "function") return Promise.resolve("no");
    try { return Promise.resolve(K.API.updateAct(name, arg)).catch(() => "no"); } catch (_) { return Promise.resolve("no"); }
  }
  const openPage = () => { if (K.API && typeof K.API.updateOpen === "function") K.API.updateOpen(); };

  /* ---- the words ---------------------------------------------------------------------------------------------------- */
  const T = (s, v) => K.T(s, v);
  /* MB of 1,048,576 bytes, as Windows shows a file's size. */
  const mbOf = (b) => Math.floor((b || 0) / 1048576);
  const sizeMb = (s) => Math.round((s.size || 0) / 1048576);
  /* GB of 1,000,000,000 bytes, one decimal where there is one, a comma in Polish. */
  const gbOf = (b) => { const n = String(Math.round((b || 0) / 1e8) / 10); return K.lang() === "pl" ? n.replace(".", ",") : n; };
  const dayOf = (iso) => (iso ? window.STUDIO_T.D(iso) : "");
  /* Where the program is installed by running the installer on Windows, or by someone else, About alone says it: no mark, and no
     bubble but the one that says a setup refused the folder. */
  const refusedFolder = (s) => s.is === "refused" && s.cause === "folder";
  const byHand = (s) => s.act === "folder" && K.platform() === "win32";
  const quiet = (s) => s.is === "admin" || byHand(s) || refusedFolder(s);
  /* One step for the shell's Close: a download that stopped is closed as the offer it was. */
  const stepOf = (s) => (s.is === "stopped" ? "out" : s.is);
  const keyOf = (s) => stepOf(s) + "|" + s.version;
  /* A file gone when Restart wanted it: nothing was installed, and it is downloaded again. */
  const goneAtRestart = (s) => s.is === "stopped" && s.cause === "gone";

  function stoppedWords(s) {
    if (goneAtRestart(s)) return T("The downloaded file is gone; an antivirus may have removed it. Nothing was changed.");
    if (s.cause === "space") return T("About {GB} GB of free space is needed.", { GB: gbOf(s.need) });
    if (s.cause === "check") return T("The file failed its check and was not used.");
    return T("The download did not finish.");
  }
  function refusedWords(s) {
    switch (s.cause) {
      case "space": return T("About {GB} GB of free space is needed. Nothing was changed.", { GB: gbOf(s.need) });
      case "permission": return T("Windows did not give permission. Nothing was changed, and the new version is still ready.");
      case "other-person": return T("Another person signed in on this computer has Etiuda Studio open. The new version can be installed once they quit it.");
      case "blocked": return T("An antivirus or company settings stopped the installation. If trying again does not help, whoever manages this computer can allow it.");
      case "folder": return T("On this computer only an administrator can install it. Nothing was changed.");
      case "not-closed": return T("Etiuda Studio could not be closed just now. The new version is still ready.");
      case "held-files": return T("Another program was using Etiuda Studio's files, so version {OLD} opened again. The new version is still ready.", { OLD: s.old });
      default: return T("The installation could not be completed. Nothing was changed.");
    }
  }
  /** The title, the sentence and the acts of a state, the same in the bubble and About. An act is [name, word]. */
  function sayOf(s) {
    K.onScreen("chrome");
    const V = { VERSION: s.version };
    const get = () => ["download", T("Download")];
    switch (s.is) {
      case "out": return { title: T("Version {VERSION} is available", V),
        line: s.got ? T("{GOT} of {SIZE} MB downloaded", { GOT: mbOf(s.got), SIZE: sizeMb(s) }) : T("{DATE}, {SIZE} MB", { DATE: dayOf(s.released), SIZE: sizeMb(s) }),
        acts: [get()] };
      case "downloading": return { title: T("Downloading version {VERSION}", V), line: T("{GOT} of {SIZE} MB", { GOT: mbOf(s.got), SIZE: sizeMb(s) }),
        acts: [["cancel", T("Cancel")]], bar: true };
      case "stopped": return goneAtRestart(s)
        ? { title: T("Version {VERSION} was not installed", V), line: stoppedWords(s), acts: [get()] }
        : { title: T("Version {VERSION} was not downloaded", V), line: stoppedWords(s), acts: [["download", T("Try again")]] };
      case "ready": return { title: T("Version {VERSION} is ready", V),
        line: s.allUsers ? T("Restart installs it.") + " " + T("Windows may ask for permission.") : T("Restart installs it."),
        about: s.allUsers ? T("Windows may ask for permission.") : "", acts: [["restart", T("Restart")]] };
      case "downloaded": return { title: T("Version {VERSION} is downloaded", V), line: T("The file is in Downloads."), acts: [["folder", T("Show in folder")]] };
      case "refused": return { title: T("Version {VERSION} was not installed", V), line: refusedWords(s),
        acts: s.act === "folder" ? [get()] : [["restart", T("Try again")]] };
      case "withdrawn": return { title: T("Version {VERSION} has been withdrawn", V),
        line: T("It was not installed. Etiuda Studio stays at version {OLD}.", { OLD: s.old }), acts: [] };
      case "preparing": return { title: T("Preparing version {VERSION}", V), line: T("Etiuda Studio then closes and opens again."), acts: [] };
      default: return null;
    }
  }
  const sentence = (x) => (x && !/[.!?]$/.test(x) ? x + "." : x);
  /* The title and the sentence where something is being sent, in the order of window.STUDIO_HOLD.busy(). */
  const HELD = {
    publish: () => T("Publishing is still under way"),
    import: () => T("An import is still under way"),
    answers: () => T("Answers in Review are still being saved"),
    invitations: () => T("Invitations are still being sent"),
  };

  /* ---- About's version row ------------------------------------------------------------------------------------------ */
  /** The line under the version and the buttons at the row's end, null where the shell says nothing; `key` moves only when a button does. */
  function about() {
    if (!live()) return null;
    const s = now, say = sayOf(s);
    /* A folder the setup refused is spoken of as if that had been known from the start. */
    const known = refusedFolder(s); /* plant:up-about-folder */
    let line, acts = [];
    if (s.is === "admin" || (known && s.act !== "folder")) line = T("Newest available: {VERSION}. An administrator installs it on this computer.", { VERSION: s.version });
    else if (known || (byHand(s) && s.is === "out" && !s.got)) {
      line = T("Newest available: {VERSION}. On this computer it is installed by running its installer.", { VERSION: s.version });
      acts = say.acts;
    } else if (say) {
      line = sentence(say.title) + " " + sentence(say.about || say.line);
      acts = say.acts;
    } else line = s.is === "newest" || s.is === "installed" ? T("This is the newest version.")
      : s.is === "none" ? T("No version newer than this build has been published.")
      : T("Whether a newer version exists could not be checked just now.");
    const see = OFFERED.indexOf(s.is) >= 0 || s.is === "installed" || s.is === "newest";
    const buttons = acts.map((a) => '<button type="button" class="btn sm" data-up="' + a[0] + '">' + K.esc(a[1]) + "</button>").join("")
      + (see ? '<button type="button" class="btn sm ab-see" data-up="see" title="' + K.esc(T("Opens the page of this release")) + '">'
        + K.esc(T("See what's new")) + "</button>" : "");
    return { line, buttons, key: K.lang() + "|" + acts.map((a) => a[0] + a[1]).join() + (see ? "|see" : "") };
  }
  /** The standing page follows the state: the line is rewritten, and the buttons only when they change, so one under the pointer or
   *  the keyboard stays the same node while the numbers move. */
  function paintAbout() {
    if (!live()) return;
    const row = q(".ab-ver");
    if (!row) return;
    const up = about(), line = row.querySelector(".ab-up"), box = row.querySelector(".up-ab");
    if (line && line.textContent !== up.line) line.textContent = up.line;
    if (box && box.getAttribute("data-k") !== up.key) {
      const had = box.contains(document.activeElement);
      box.setAttribute("data-k", up.key);
      box.innerHTML = up.buttons;
      if (had) { const b = box.querySelector("button"); if (b) b.focus({ preventScroll: true }); }
    }
  }
  function aboutFront() {
    const v = q(".ab-ver");
    return !!v && !!v.getClientRects && v.getClientRects().length > 0;
  }
  const aboutButton = (what) => q('.ab-ver [data-up="' + what + '"]');

  /* ---- the mark: a dot while something waits, a ring that fills while it downloads ---------------------------------- */
  const markKind = () => (!live() || quiet(now) ? "" : now.is === "downloading" ? "ring" : WAITS.indexOf(now.is) >= 0 ? "dot" : "");
  const part = () => (now.size ? (now.got / now.size).toFixed(3) : "0");
  /** The About row's mark, for the Menu's list as it is written. */
  function rowMark() {
    const kind = markKind(), say = kind ? sayOf(now) : null;
    return '<span class="up-m in-row' + (kind === "ring" ? " ring" : "") + '" id="updRow" role="img"'
      + (say ? ' aria-label="' + K.esc(say.title) + '" title="' + K.esc(say.title) + '" style="--got:' + part() + '"' : " hidden") + "></span>";
  }
  function marks() {
    if (!K) return;
    const kind = markKind(), say = kind ? sayOf(now) : null, btn = K.$("#btnMenu");
    if (btn && !K.$("#updDot") && btn.appendChild) {
      const d = document.createElement("span");
      d.className = "up-m";
      d.id = "updDot";
      d.setAttribute("role", "img");
      d.hidden = true;
      btn.appendChild(d);
    }
    ["#updDot", "#updRow"].forEach((sel) => {
      const d = K.$(sel);
      if (!d) return;
      d.hidden = !kind;
      if (d.classList) d.classList.toggle("ring", kind === "ring");
      if (!say) return;
      d.setAttribute("aria-label", say.title);
      d.title = say.title;
      if (d.style && d.style.setProperty) d.style.setProperty("--got", part());
    });
    if (btn && typeof btn.removeAttribute === "function") { if (kind) btn.setAttribute("aria-describedby", "updDot"); else btn.removeAttribute("aria-describedby"); }
  }

  /* ---- the bubble --------------------------------------------------------------------------------------------------- */
  /* Whether the state says something a bubble may hold. */
  const shows = (s) => refusedFolder(s) || ((ARRIVES.indexOf(s.is) >= 0 || s.is === "downloading") && !quiet(s));
  function closedStep(s) {
    return !!s.closed && s.closed === stepOf(s); /* plant:up-closed-step */
  }
  const arrives = (s) => ARRIVES.indexOf(s.is) >= 0 && shows(s) && !closedStep(s);

  function bubbleWords() {
    if (question) {
      K.onScreen("chrome");
      if (question.held) return { title: HELD[question.held](), line: T("Nothing was interrupted. Restart works once it has finished."),
        ask: true, quiet: null, main: ["unask", T("Close")] };
      return { title: T("Restart Etiuda Studio?"), line: T("The AI answer still being prepared will be lost."),
        ask: true, quiet: ["sure", T("Restart")], main: ["unask", T("Cancel")] };
    }
    const s = now, say = sayOf(s);
    const last = refusedFolder(s) || !say.acts.length ? ["close", T("Close")] : say.acts[0];
    return { title: say.title, line: say.line, see: s.is !== "withdrawn", bar: !!say.bar, soft: s.is === "downloading", main: last,
      quiet: last[0] === "close" ? null : ["close", T("Close")] };
  }
  /* A name of the program stays on one line, and so does the Polish of "nothing was changed". */
  const nb = (x) => K.esc(x).replace(/(Etiud\S*) Studio/g, "$1\u00a0Studio").replace("się nie zmieniło", "się\u00a0nie\u00a0zmieniło");
  function bubbleHtml(w) {
    const b = (a, cls) => '<button type="button" class="upq' + cls + '" data-up="' + a[0] + '">' + K.esc(a[1]) + "</button>";
    return '<h3 id="eUpdTitle">' + K.esc(w.title) + '</h3><p class="upb-p">' + nb(w.line) + '</p><i class="upb-bar"' + (w.bar ? "" : " data-off") + "><i></i></i>"
      + '<div class="upq-a">' + (w.see ? '<button type="button" class="upq-see" data-up="see">' + K.esc(T("See what's new")) + "</button>" : "")
      + (w.quiet ? b(w.quiet, "") : "") + b(w.main, w.soft ? "" : " main") + "</div>";
  }
  /* Under the Menu's button while the Menu is shut, beside its About row while it is open; a question asked in About at its Restart. */
  const hang = { width: 344 };
  function anchor() {
    if (question && question.about) {
      const b = aboutButton("restart");
      if (b && b.getClientRects().length) { hang.prefer = "below"; hang.gap = 12; return b; }
    }
    const menu = q("#menuList"), row = menu && !menu.hidden ? menu.querySelector('[data-act="about"]') : null;
    if (row) {
      hang.prefer = "left";
      hang.gap = 10 + Math.max(0, row.getBoundingClientRect().left - menu.getBoundingClientRect().left);
      return row;
    }
    hang.prefer = "below";
    hang.gap = 12;
    return q("#btnMenu");
  }
  function removeBubble() {
    if (!bub) return;
    const gone = bub;
    bub = null;
    gone.removeAttribute("id");
    gone.classList.add("e-gone");
    setTimeout(() => gone.remove(), 90);
  }
  /* Placed by the pinned engine's own placer, and unseen until it has been. */
  function place(el, focus) {
    K.bubbleModule().then((m) => {
      if (el !== bub || !el.isConnected) return;
      el.style.visibility = "";
      m.hangBubble(el, anchor, hang);
      if (focus) { const last = el.querySelector(".upq-a>button:last-child"); if (last) last.focus({ preventScroll: true }); }
    }, () => { el.style.visibility = ""; });
  }
  /* Rebuilt only when a word or a button moves, so while a download's numbers change its buttons stay the same nodes. */
  function draw() {
    if (!live() || !document.body) return;
    if (!question && standing) {
      if (!shows(now)) standing = null;
      else if (standing.by === "self" && (closedStep(now) || blocked())) standing = null;
    }
    const behind = !question && aboutFront(); /* plant:up-not-under-about */
    if (cover || !(question || standing) || behind) { removeBubble(); return; }
    const w = bubbleWords();
    const key = JSON.stringify([w.title, !!w.ask, !!w.see, w.quiet, w.main, !!w.bar, w.bar ? "" : w.line, !!(question && question.about)]);
    const fresh = !bub || !bub.isConnected;
    if (fresh) {
      bub = document.createElement("div");
      bub.id = "eUpdBub";
      bub.className = "bub up-bub";
      bub.setAttribute("data-side", "none");
      bub.setAttribute("aria-labelledby", "eUpdTitle");
      bub.style.visibility = "hidden";
      wireBubble(bub);
    }
    if (bub.getAttribute("data-k") !== key) {
      const had = !fresh && bub.contains(document.activeElement);
      bub.setAttribute("data-k", key);
      bub.setAttribute("role", w.ask ? "alertdialog" : "status");
      bub.innerHTML = bubbleHtml(w);
      if (fresh) document.body.appendChild(bub);
      place(bub, w.ask || had);
    } else {
      const p = bub.querySelector(".upb-p");
      if (p && p.getAttribute("data-line") !== w.line) { p.setAttribute("data-line", w.line); p.innerHTML = nb(w.line); }
    }
    const fill = bub.querySelector(".upb-bar>i");
    if (fill && w.bar) fill.style.width = (now.size ? 100 * now.got / now.size : 0).toFixed(1) + "%";
  }
  /* A double click's second press would land on the button the first one put there; a key's press has detail 0. */
  const twice = (e) => e.detail > 1; /* plant:up-twice */
  function wireBubble(el) {
    /* A press inside is no press outside the Menu or a question, or the Menu would shut and the bubble leave from under the pointer. */
    el.addEventListener("pointerdown", (e) => e.stopPropagation()); /* plant:up-bubble-press */
    el.addEventListener("mousedown", (e) => e.preventDefault());
    el.addEventListener("click", (e) => {
      e.stopPropagation(); /* plant:up-bubble-click */
      const b = e.target.closest ? e.target.closest("[data-up]") : null;
      if (b && !twice(e)) bubblePress(b.getAttribute("data-up"));
    });
    /* Keys on its buttons are its own, not the list's or the tabs'. */
    el.addEventListener("keydown", (e) => { if (/^(Tab|Enter| |Arrow|Home|End|Page)/.test(e.key)) e.stopPropagation(); });
  }
  function bubblePress(what) {
    if (what === "close") return closeBubble();
    if (what === "unask") return unask();
    if (what === "sure") return restartNow(true);
    if (standing) standing.by = "press";
    if (what === "see") openPage();
    else if (what === "restart") restartPressed(false);
    else act(what);
  }
  /* Close is for one step: the shell keeps it, and until it has said so the bubble stays away here. */
  function closeBubble() {
    folded = { key: keyOf(now), at: Infinity };
    standing = null;
    if (now.is !== "downloading") act("closed", now.is);
    draw();
  }
  function aboutPress(what) {
    if (what === "see") return openPage();
    if (what === "restart") return restartPressed(true);
    standing = null; // a download begun in About brings no bubble before it is ready
    draw();
    act(what);
  }

  /* ---- Restart: what is being sent refuses it, what would be lost is asked first ------------------------------------ */
  function restartPressed(fromAbout) {
    if (now.is !== "ready" && now.is !== "refused") return;
    const sending = K.sending();
    if (sending) { ask(fromAbout, sending); return; } /* plant:up-held */
    if (K.drafting() || now.loses) { ask(fromAbout, ""); return; } /* plant:up-question */
    restartNow(false, fromAbout);
  }
  function ask(about_, held_) {
    question = { about: about_, held: held_ };
    draw();
  }
  function unask() {
    const about_ = question && question.about;
    question = null;
    draw();
    if (about_) { const b = aboutButton("restart"); if (b) b.focus({ preventScroll: true }); }
  }
  function restartNow(yes, fromAbout) {
    const about_ = question ? question.about : !!fromAbout;
    question = null;
    if (about_) standing = null;
    else if (standing) standing.by = "press";
    const mine = pressed = { cover: false };
    draw();
    act("restart", yes ? true : undefined).then((r) => {
      if (r === "asks") { pressed = null; ask(about_, ""); }
      else if (r === "busy") { pressed = null; const why = K.sending(); if (why) ask(about_, why); }
      else if (r === "no" && pressed === mine) pressed = null;
    });
  }

  /* ---- the cover: from the press on Restart until the program closes ------------------------------------------------ */
  /* Everything but the path to the minimise button goes inert, what is added meanwhile included. */
  function holdBeneath(on) {
    if (!on) { held.forEach((n) => { n.inert = false; }); held = []; return; }
    const min = q("#winMin");
    for (let n = min; n && n !== document.body && n.parentNode; n = n.parentNode)
      Array.prototype.forEach.call(n.parentNode.children, (s) => { if (s !== n) holdOne(s); });
    if (!min) Array.prototype.forEach.call(document.body.children, holdOne);
  }
  function holdOne(n) {
    if (n === cover || n.inert || n.tagName === "SCRIPT" || n.tagName === "STYLE") return;
    n.inert = true; /* plant:up-inert */
    held.push(n);
  }
  function placeCover() {
    const min = q("#winMin"), bar = min && min.closest ? min.closest(".band") : null;
    cover.style.top = (bar ? Math.round(bar.getBoundingClientRect().bottom) : 0) + "px";
  }
  function paintCover() {
    if (!live() || !document.body) return;
    if (now.is !== "preparing") {
      if (!cover) return;
      holdBeneath(false);
      removeEventListener("resize", placeCover);
      cover.remove();
      cover = null;
      return;
    }
    const say = sayOf(now);
    if (!cover) {
      K.menuShow(false);
      cover = document.createElement("div");
      cover.id = "eUpdCover";
      cover.className = "up-cover";
      cover.setAttribute("role", "status");
      document.body.appendChild(cover);
      placeCover();
      addEventListener("resize", placeCover);
      if (document.activeElement && document.activeElement !== document.body && document.activeElement.blur) document.activeElement.blur();
      holdBeneath(true);
    }
    const html = "<div><b>" + K.esc(say.title) + "</b><p>" + nb(say.line) + "</p><i><i></i></i></div>";
    if (cover.getAttribute("data-h") !== html) { cover.setAttribute("data-h", html); cover.innerHTML = html; }
  }

  /* ---- the keys ----------------------------------------------------------------------------------------------------- */
  /* While the cover stands no key and no shortcut acts, but Tab and the minimise button's own press; Escape in the bubble is its own. */
  function keys(e) {
    if (e.type === "keydown") lastKey = Date.now();
    if (cover) {
      const min = q("#winMin");
      if (e.key === "Tab") { e.preventDefault(); if (min && e.type === "keydown") min.focus({ preventScroll: true }); }
      else if (!(e.target === min && (e.key === "Enter" || e.key === " "))) e.preventDefault();
      e.stopImmediatePropagation(); /* plant:up-keys */
      return;
    }
    if (e.type !== "keydown" || e.key !== "Escape" || !bub || !bub.contains(e.target)) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (question) unask(); else closeBubble();
  }
  function noDrop(e) { if (cover) { e.preventDefault(); e.stopImmediatePropagation(); } }
  /* Taken as this file loads, ahead of every other listener, so that under the cover nothing else hears a key. */
  if (typeof window !== "undefined" && window.addEventListener) {
    ["keydown", "keyup", "keypress"].forEach((n) => window.addEventListener(n, keys, true));
    ["dragenter", "dragover", "drop"].forEach((n) => window.addEventListener(n, noDrop, true));
  }

  /* ---- when it comes by itself, and when it folds ------------------------------------------------------------------- */
  /* A field holding the keyboard with words of the person's in it that were not there when it was drawn, or typed since. */
  function unsaved() {
    const a = document.activeElement;
    if (!a || a === document.body || !a.matches || a.matches(SEARCH) || a.readOnly) return false;
    if (a.isContentEditable) return a === typedIn;
    if (a.tagName !== "TEXTAREA" && !(a.tagName === "INPUT" && /^(text|email|url|number|tel|password)$/.test(a.type))) return false;
    return a === typedIn || a.value !== a.defaultValue;
  }
  const seen = (x) => (x.checkVisibility ? x.checkVisibility({ visibilityProperty: true, opacityProperty: true }) : x.getClientRects().length > 0);
  /* A window of Studio's over the page, the tour, or another question or bubble. */
  function blocked() {
    return K.windowOpen() || K.tourOn()
      || Array.prototype.some.call(document.querySelectorAll(".bub, #sProxyAsk, .e-launch-veil"), (x) => x !== bub && !x.classList.contains("e-gone") && seen(x));
  }
  const quietHands = () => Date.now() - lastKey >= IDLE_MS && !unsaved(); /* plant:up-typing */
  const clear = () => started && quietHands() && !blocked() && !aboutFront();
  function tick() {
    clearTimeout(timer); timer = 0;
    if (!live() || !document.body) return;
    if (standing && standing.by === "self" && blocked()) { standing = null; draw(); }
    const away = folded && folded.key === keyOf(now) && Date.now() - folded.at < (folded.at === Infinity ? Infinity : AGAIN_MS);
    if (!standing && !question && !cover && arrives(now) && !away && clear()) { standing = { by: "self" }; folded = null; draw(); }
    if (standing || arrives(now)) later();
  }
  function later() { clearTimeout(timer); timer = setTimeout(tick, TICK_MS); if (timer && timer.unref) timer.unref(); }
  /* A key or a press elsewhere folds a bubble that came by itself; one opened by an act of the person's folds only as they go on typing.
     Folding is not closing, and the shell is not told. */
  function fold(e) {
    if (e.type === "input") typedIn = e.target;
    if (!bub || !standing || question || !e.isTrusted) return;
    const at = e.target && e.target.closest ? e.target : null;
    if (at && at.closest("#eUpdBub, .up-ab, #btnMenu, #menuList [data-act=about]")) return;
    if (e.type === "keydown" && (/^(Shift|Control|Alt|Meta|Tab)$/.test(e.key) || (at && at.closest("#menuList")))) return;
    if (standing.by === "press" && !(e.type === "input" || (e.type === "keydown" && !e.ctrlKey && !e.metaKey && !e.altKey && /^(.|Backspace|Delete)$/.test(e.key)))) return;
    folded = { key: keyOf(now), at: Date.now() };
    standing = null;
    draw();
  }

  /* ---- the new version's first start -------------------------------------------------------------------------------- */
  function toast(said) {
    const x = document.createElement("div");
    x.className = "up-toast";
    x.setAttribute("role", "status");
    x.textContent = said;
    document.body.appendChild(x);
    setTimeout(() => x.classList.add("off"), 3600);
    setTimeout(() => x.remove(), 4200);
  }
  function sayInstalled(version) {
    if (told) return;
    told = true;
    /* Said once the page stands, past the opening. */
    const when = () => {
      if (!started || q(".e-launch-veil")) { setTimeout(when, 200); return; }
      K.onScreen("chrome");
      toast(T("Version {VERSION} is installed", { VERSION: version }));
    };
    when();
    act("closed", "installed");
  }

  /* ---- the state ---------------------------------------------------------------------------------------------------- */
  function sync() {
    marks();
    paintAbout();
    paintCover();
    draw();
  }
  function take(v) {
    now = read(v);
    if (folded && folded.key !== keyOf(now)) folded = null; // a new step is news
    if (question && now.is !== "ready" && now.is !== "refused") question = null;
    if (standing && standing.by === "self" && now.is === "downloading") standing = null;
    /* A Restart pressed here that ended with nothing changed is answered at once; in About, About says it. */
    if (pressed) {
      if (now.is === "preparing") pressed.cover = true;
      else if (now.is === "refused" || now.is === "stopped" || now.is === "withdrawn") {
        pressed = null;
        if (!aboutFront() && shows(now)) { standing = { by: "press" }; folded = null; } /* plant:up-answers-press */
      } else if (pressed.cover) pressed = null;
    }
    if (now.is === "installed") sayInstalled(now.version);
    sync();
    tick();
  }
  /* About opening or leaving, the Menu, a window coming over the page, and what is added while the cover stands. */
  function watch() {
    if (typeof MutationObserver !== "function" || !document.body) return;
    let due = 0;
    const mine = (n) => (bub && bub.contains(n)) || (cover && cover.contains(n));
    new MutationObserver((list) => {
      if (cover) list.forEach((m) => Array.prototype.forEach.call(m.addedNodes, (n) => { if (n.nodeType === 1 && m.target.contains(q("#winMin"))) holdOne(n); }));
      if (due || list.every((m) => mine(m.target))) return;
      due = requestAnimationFrame(() => { due = 0; paintAbout(); draw(); });
    }).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["hidden", "class"] });
  }
  function wireDocument() {
    ["input", "pointerdown", "keydown"].forEach((n) => document.addEventListener(n, fold, true));
    document.addEventListener("focusout", (e) => { if (e.target === typedIn) typedIn = null; });
    document.addEventListener("click", (e) => {
      const b = e.target && e.target.closest ? e.target.closest(".up-ab [data-up]") : null;
      if (b && !twice(e)) aboutPress(b.getAttribute("data-up"));
    });
    watch();
  }
  /** The shell's answer at boot, then each one it sends; a change sent while the first answer travels is the newer. */
  async function load() {
    if (!live()) return;
    wireDocument();
    let heard = false;
    if (typeof K.API.onUpdate === "function") K.API.onUpdate((s) => { heard = true; take(s); });
    let v = null;
    try { v = await K.API.updateState(); } catch (_) { v = null; }
    if (!heard) take(v);
  }
  /** The page stands: the bubble may come by itself from here on. */
  function start() { started = true; tick(); }

  (window.STUDIO_SCREENS = window.STUDIO_SCREENS || {}).update = function (core) {
    K = core;
    return { updateAbout: about, updateLoad: load, updateMarks: marks, updateRowMark: rowMark, updateStart: start };
  };
})();
