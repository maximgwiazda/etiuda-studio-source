"use strict";
/* THE IMPORT PAGE: a chosen file or a text is at once the replies it becomes, read by the shell (src/reading.mjs) with the person's
   choices, and nothing is written until they are sent. A text stands in a field where a person marks its replies (ui/import-field.js). One function of the names of ui/app.js it reads, called once by
   ui/app.js before boot; the names it returns are bound there under their own, and IM_ACTS joins the act table. */
(window.STUDIO_SCREENS = window.STUDIO_SCREENS || {}).importing = function (core) {
  const {
    $, ACTS, API, I, S, T, aiJobHtml, aiSet, cards, edsClear, editHtml, errOf, esc, flush, label, landOn, langName, langSaid, langs,
    loadProjects, onDir, onScreen, paint, paintDiscs, paintUndo, saidOn, saidText, sayOnly, searchFold, seg, shelves, stkLoad, tookBulk,
    typingSoon, replyCardHtml, namedHtml, namedIn, handLetGo, worded
  } = core;

  const Cut = window.STUDIO_CUTTING;
  /* One import for each catalog, by its folder, and one under "" for a file that becomes a new catalog from the list. `file` is a file
     read as a table; a text is `doc`, with its marks and its history (ui/cutting.js), from the text file `src`, or pasted where that is
     "". `texts` holds the texts not on show by the same names. `real` is the shell's last reading, of the text as `read` cuts it. */
  S.imps = {};
  const IM_SEC = "import", TYPE_PAUSE = 250;
  const imNew = (key, from) => ({ key, from: from || "cards", doc: Cut.doc(""), src: "", texts: {}, file: "", base: "", cells: false, pasteFile: "", wrote: null,
    R: null, real: null, read: null, known: null, tongue: null, running: null, turn: null, before: null, going: "", bad: "", badFile: "", ch: {}, past: {}, memo: {}, notes: [], anew: false, encodings: null,
    was: "", back: 0,
    to: key ? "into" : "new", name: "", open: null, pin: null, show: "", err: "", reading: null, stale: false, busy: false, timer: 0,
    pending: false, named: false, top: 0, listTop: 0, get text() { return this.doc.text; } });
  const imKey = () => (S.screen === "project" && S.open ? S.open.dir : "");
  const imHere = () => (S.screen === "project" && S.open ? S.imps[S.open.dir] : S.screen === "projects" ? S.imps[""] : null) || null;
  const imOn = () => !!imHere() && (S.screen === "project" ? S.section === IM_SEC : S.home === IM_SEC);
  const imLive = (im) => !!im && (!!im.file || !!im.going || !!im.text.trim());
  const imEmpty = () => ({ replies: [], out: [], same: [], retired: [], foreign: [], take: [], shelves: [], columns: [], doubled: [], notes: [],
    sheets: null, encodings: null, changed: {}, primary: "", unsure: "", matched: 0, byId: false, paste: true, fingerprint: "" });
  /* Where nothing is in the catalog yet, or the replies become a new one, they go to the draft at once. */
  const imBare = (im) => im.to === "new" || !cards().length;
  /* The categories the send would make, the one for rows that name none left out. */
  const imNewShelves = (R) => Array.from(new Set(R.replies.filter((r) => r.shelfNew && !r.noCategory).map((r) => r.shelfNew)));
  const imInto = (im) => (im.to === "new" ? "" : im.key);
  /* A reader words its reason as a clause; here it stands as a sentence. One that opens on a file's name keeps its first letter. */
  const sentence = (words) => {
    const s = String(words).trim();
    if (!s) return "";
    return (/^\S+\.\p{L}/u.test(s) ? s[0] : s[0].toLocaleUpperCase()) + s.slice(1) + (/[.!?]$/.test(s) ? "" : ".");
  };
  const imWords = (r) => sentence(r && r.said ? saidText(r.said) : (r && (r.error || r.refusal)) || "");

  const num = (n) => "<b>" + window.STUDIO_T.N(n) + "</b>";
  /** A sentence of T() with markup in the places its names hold. */
  function mix(key, vars) {
    const names = Object.keys(vars), marks = {};
    names.forEach((k, i) => { marks[k] = String.fromCharCode(0xe100 + i); });
    let h = esc(T(key, marks));
    names.forEach((k) => { h = h.split(marks[k]).join(vars[k]); });
    /* A number never stands apart from its word, the markup it wears notwithstanding. */
    return h.replace(/(\d<\/b>(?:<\/[^>]*>)*) (?=(?:<[^>]*>)*\p{L})/gu, "$1\u00a0").replace(/([\p{L}:]) (?=(?:<[^>]*>)*<b>\d)/gu, "$1\u00a0");
  }
  const fileSpan = (name) => '<span class="im-f">' + esc(name) + "</span>";

  /* ---- THE READING ------------------------------------------------------------------------------------------------ */

  /** Asked for again, since a choice or the text changed; one asking at a time, and the last one holds. Every asker waits for that one. */
  function imRead(im) {
    im.stale = true;
    return im.reading || (im.reading = (async () => {
      try {
        while (im.stale) { im.stale = false; await imReadOnce(im); }
      } finally { im.reading = null; }
    })());
  }
  async function imReadOnce(im) {
    let file = im.file, w = null;
    im.err = "";
    /* Pasted cells are written as their table before each reading: a send takes the file away, and a restart sweeps it. */
    if (file && im.cells) {
      const made = await API.importPaste(im.text, { table: true }, "", "");
      if (!made || made.error || !made.file) { if (!im.stale) { im.err = imWords(made); im.R = imEmpty(); } return; }
      file = im.file = made.file;
    }
    if (!file) {
      if (!im.text.trim()) { Object.assign(im, { R: null, real: null, read: null, known: null, memo: {} }); return; }
      w = Cut.view(im.doc);
      if (im.wrote !== w) {
        const made = await API.importPaste(w.text, Object.assign({ from: im.src }, w.cut), im.base, im.pasteFile);
        if (!made || made.error || !made.file) { if (!im.stale) { im.err = imWords(made); im.R = imCut(im) || imEmpty(); } return; }
        im.pasteFile = made.file;
        im.wrote = w;
      }
      file = im.pasteFile;
    }
    if (im.key && onDir(im.key)) await flush();
    const r = await API.importRead(file, im.ch, imInto(im));
    if (im.stale) return;
    if (!r || r.error) { im.err = imWords(r); im.R = im.file ? im.R : null; return; }
    const holds = r.text == null ? String(r.fingerprint || "").split(".")[0] : textMark(r.text);
    if (im.was && file === im.file && holds !== im.was) { imAnew(im, r); return; }
    im.was = "";
    if (r.text == null) imTook(im, r, w); else im.running = r;
  }
  /* What choices were made of: a table by the shell's mark of its bytes, a text by one of its own; "" for a paste or a file not read. */
  const textMark = (s) => { let h = 0; for (let i = 0; i < s.length; i++) h = (Math.imul(h, 31) + s.charCodeAt(i)) | 0; return s.length + ":" + h; };
  const imMark = (im) => (im.file ? (im.R && im.R.fingerprint ? im.R.fingerprint.split(".")[0] : im.was) : im.src ? textMark(im.from0) : "");
  const imRemember = (im) => { im.past[im.base] = { ch: im.ch, mark: imMark(im) }; };
  /** A file that holds something else than the choices were made of: nothing chosen of it is laid over what it holds, and it is read again. */
  function imAnew(im, r) {
    const chose = Object.keys(im.ch).length > 0;
    Object.assign(im, { was: "", ch: {}, memo: {}, show: "", open: null, back: 0, listTop: 0, stale: true });
    imRemember(im);
    /* One kept as rows that is running text now stands in the field; a file being picked is put there by its taking. */
    if (r.text != null && !im.going) { imText(im, im.file, r); im.file = ""; }
    typingSoon();
    /* Said on the page until the next choice; with none made there is nothing to say. */
    if (chose) im.changed = true;
  }
  /** Whether the shell's last reading is not of the text as it stands: a letter, a mark or an answer since, or a writing refused. */
  const imBehind = (im) => { const w = im.file ? null : Cut.view(im.doc); return !!w && (im.read !== w || im.wrote !== w); };
  /* What Studio could not tell is remembered while the source stands, so that a choice made of it can be made again. */
  function imTook(im, r, w) {
    const m = im.memo;
    if (r.encodings && r.encodings.length > 1) m.encodings = r.encodings;
    if (r.unsure) m.lang = true;
    if (r.matched && !r.byId) m.titles = r.matched;
    if (r.doubled && r.doubled.length && !m.two) m.two = r.doubled;
    r.replies.forEach((x) => { x.find = null; });
    im.R = im.real = r;
    if (!w) return;
    im.read = w;
    im.known = new Map();
    im.tongue = new Map();
    const at = new Map(w.pieces.map((p) => [p.at, p])), lines = w.look.lines;
    r.replies.forEach((x) => {
      const p = at.get(x.row), l = Object.keys(x.body)[0];
      if (p && l) for (let i = p.at - 1; i < p.end; i++) if (lines[i].trim() && !im.tongue.has(lines[i])) im.tongue.set(lines[i], l);
    });
    [["replies", r.replies], ["same", r.same], ["out", r.out]].forEach(([list, xs]) => xs.forEach((x) => {
      const p = at.get(x.row), k = p && pieceKey(p);
      if (p && !im.known.has(k)) im.known.set(k, { list, x });
      if (p && x.op === "change" && !im.known.has("\n" + p.title)) im.known.set("\n" + p.title, { list, x });
    }));
    im.R = imCut(im);
  }
  const pieceKey = (p) => p.title + "\n" + p.body;
  /** The replies of the text as it is cut this moment. The shell's reading holds where the text is still as it was read; until it reads
   *  again, a piece it knows keeps what was read of it, any other is a new reply, and nothing of this is ever sent (imSend). */
  function imCut(im) {
    const r = im.real, w = Cut.view(im.doc);
    if (!r || !w.pieces.length) return null;
    if (im.read === w) return r;
    const R = Object.assign({}, r, { replies: [], same: [], out: [], fingerprint: "" }), seen = new Map(), used = new Set();
    const like = r.replies.find((x) => x.op === "new") || {}, lines = w.look.lines;
    /* A reply cut this moment is in the language its first line was read in; which it plainly reads as is the shell's to say. */
    let lang = r.primary;
    w.pieces.forEach((p) => {
      const key = pieceKey(p), first = seen.get(key), row = p.at;
      lang = im.tongue.get(lines[row - 1]) || lang;
      if (first) { R.out.push({ row, sheet: "", title: p.title, why: "twice", of: { row: first, sheet: "" } }); return; }
      seen.set(key, row);
      const own = ["joined", "long"].filter((kind) => p[kind]).map((kind) => ({ kind }));
      const k = im.known.get(key), titled = !k && p.named ? im.known.get("\n" + p.title) : null, was = (k || titled || {}).x;
      if (k && k.list !== "replies" && k.x.why !== "twice") { R[k.list].push(Object.assign({}, was, { row })); return; }
      if (was && was.id && !used.has(was.id)) {
        used.add(was.id);
        R.replies.push(Object.assign({}, was, { row, find: null, checks: own.concat(was.checks.filter((c) => c.kind !== "joined" && c.kind !== "long")) },
          titled ? { body: Object.assign({}, was.body, { [lang]: p.body }) } : null));
        return;
      }
      R.replies.push({ id: "~" + row, op: "new", row, sheet: "", title: { [lang]: p.title }, body: { [lang]: p.body }, untitled: !p.named,
        checks: own, shelf: like.shelf || "", shelfNew: like.shelfNew || "", noCategory: true, bare: lang !== r.primary && !imBare(im), find: null });
    });
    return R;
  }
  /** The page read again for what it shows now, painted while its source and the screen are as asked. */
  async function imAgain(im) {
    await imRead(im);
    if (imHere() === im && imOn()) { imPaint(true); paintDiscs(); }
  }
  /** The text, a mark or the answer changed: the page shows it at once, and the shell reads it behind. */
  function imChanged(im) {
    const had = imHas(im);
    Object.assign(im, { open: null, pin: S.q || "", bad: "", badFile: "", err: "", changed: false, R: imCut(im), pending: true });
    imOverUndo(im);
    typingSoon();
    clearTimeout(im.timer);
    im.timer = setTimeout(() => { im.pending = false; imAgain(im); }, TYPE_PAUSE);
    imPaint(true);
    follow();
    if (had !== imHas(im)) paint();
  }
  const imHas = (im) => !!(im.R && im.R.replies.length);
  const imHeld = (im) => im.busy || !!(S.aiJob["import||"] && S.aiJob["import||"].state === "drafting");
  /* What is typed or marked now is the import in hand: the offer to bring the sent or closed one back ends. */
  function imOverUndo(im) { if (S.undo && S.undo.im && S.undo.dir === im.key) { S.undo = null; paintUndo(); } }
  const headed = (R) => R.columns.length > 0 && R.columns.some((c) => c.header);
  /* A file is offered its columns only where its name says it holds rows. */
  const tabled = (name) => /\.(csv|tsv|txt|md|json|xlsx|xlsm|xls|docx|docm|dotx|dotm|doc|rtf|odt)$/i.test(name);
  /* The name an import's source goes by; pasted cells have none. */
  const imSaid = (im) => (im.cells ? "" : im.base);
  /** Cells pasted from a spreadsheet go the file's road, a table with its columns, never one long reply. */
  async function imCells(im) {
    const text = im.text, made = await API.importPaste(text, { table: true }, "", "");
    if (!made || made.error || !made.file || im.text !== text || im.file || imHere() !== im) return;
    await imTake(im, made.file, true);
  }

  /** A file taken: shown as being read, then as its replies. One nothing can be made of leaves the page as it was, with the reason. */
  async function imTake(im, file, cells) {
    clearTimeout(im.timer);
    im.pending = false;
    /* A second file dropped while the first is read takes its place: what stood before the first is what a refusal brings back. */
    const turn = im.turn = {};
    if (!im.going) { im.before = { file: im.file, base: im.base, cells: im.cells, R: im.R, real: im.real, ch: im.ch, open: im.open, memo: im.memo, was: im.was }; imRemember(im); }
    const prev = im.before;
    const base = String(file).split(/[\\/]/).pop();
    const past = im.past[base] || { ch: {}, mark: "" };
    Object.assign(im, { file, base, cells: !!cells, going: base, bad: "", badFile: "", err: "", R: null, show: "", open: null, memo: {}, was: past.mark, back: 0, changed: false,
      ch: Object.assign({}, past.ch) });
    if (S.undo && S.undo.im) S.undo = null;
    imRepaint(im);
    im.running = null;
    await imRead(im);
    if (im.turn !== turn) return;
    const R = im.R, running = im.running;
    if (!running && (!R || (R.refused && !(tabled(base) && headed(R))))) {
      const why = R && R.refused && R.refused.said ? R.refused : null;
      /* A file of a kind that holds no rows is said plainly; the reading's own reason is about rows. */
      Object.assign(im, prev, { going: "", changed: false, bad: base, badWhy: tabled(base) ? (why ? imWords(why) : im.err) : "", err: "",
        badFile: /\.(txt|md)$/i.test(base) ? file : "" });
      /* A letter or a mark made just before the file was dropped was still waiting for its reading. */
      if (im.text.trim() && imBehind(im)) { im.R = imCut(im); imAgain(im); }
    } else {
      if (im.to === "new" && !im.named && !im.cells) {
        const name = await imFree(imTidy(base) || T("Team replies"));
        if (im.turn !== turn) return;
        if (!im.named) im.name = name;
      }
      imText(im, running ? file : "", running);
      if (running) { im.file = ""; await imRead(im); if (im.turn !== turn) return; } else Object.assign(im, { R, real: R });
      im.going = "";
    }
    imRepaint(im);
    if (!im.changed && im.anew && !im.file && im.src === file && imHere() === im && imOn()) sayOnly(T("The file has changed and was read again. Anything typed or marked here was removed."));
    typingSoon();
  }
  /** The text shown changes to that of the file `src`, or to the pasted one: each keeps its marks while the import stands, and the steps
   *  back end where another is opened. A file read again as it was comes back as it was left; one changed since comes in anew (`anew`). */
  function imText(im, src, r) {
    if (im.text.trim()) im.texts[im.src] = { doc: im.doc, from: im.from0, notes: im.notes, encodings: im.encodings };
    const was = im.texts[src], same = was && (!r || was.from === r.text), kept = r && r.head >= 0 ? { hand: { [r.head]: 2 }, rule: "marks" } : {};
    delete im.texts[src];
    im.anew = !!was && !same && Cut.touched(was.doc, was.from);
    const now = same ? was : { doc: Cut.doc(r ? r.text : "", Object.assign(kept, { tag: r ? r.encoding : "" })), from: r ? r.text : "",
      notes: r ? r.notes : [], encodings: r && r.encodings && r.encodings.length > 1 ? r.encodings : null };
    Cut.settle(now.doc);
    Object.assign(im, { src, doc: now.doc, from0: now.from, notes: now.notes, encodings: now.encodings, R: null, real: null, read: null, known: null,
      wrote: null, open: null, pin: null, top: 0, listTop: 0 });
  }
  const imRepaint = (im) => { if (imHere() === im && imOn()) paint(); else paintDiscs(); };
  /** A file's name as a catalog's: no extension, its joins read as spaces, the first letter a capital. */
  const imTidy = (file) => {
    const w = String(file || "").replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").replace(/\s+/g, " ").trim();
    return w ? w[0].toLocaleUpperCase() + w.slice(1) : "";
  };
  /** A name no catalog is listed under and no folder holds: `n`, or `n 2` and on. A name typed is never numbered. */
  const imFree = async (n) => {
    const listed = (x) => (S.projects || []).some((p) => String(p.name).toLowerCase() === x.toLowerCase());
    const held = async (x) => { if (!API.newFolder) return false; const r = await API.newFolder(x); return !!(r && r.exists); };
    let x = n;
    for (let k = 2; k < 100 && (listed(x) || await held(x)); k++) x = n + " " + k;
    return x;
  };

  /* ---- THE SENTENCE ----------------------------------------------------------------------------------------------- */

  const imPart = (im, k, words) => '<button type="button"' + saidOn("filter", im.show === k, "rvw-part im-k-" + k)
    + ' data-act="im-show" data-v="' + k + '">' + words + "</button>";
  function imLede(im) {
    const R = im.R;
    if (im.going) return '<span class="im-spin" aria-hidden="true"></span>' + mix("Reading {FILE}…", { FILE: fileSpan(im.cells ? T("pasted text") : im.going) });
    if (!R) return esc(im.key ? T("Paste the replies, or choose their file. They are shown here before the catalog changes.")
      : T("Paste the replies, or choose their file. They are shown here before anything is saved."));
    if (im.file && R.refused && !R.columns.some((c) => c.field === "body")) return esc(T("No column is chosen as the text of the replies."));
    const n = R.replies.length, fresh = R.replies.filter((r) => r.op === "new").length, chg = n - fresh, straight = imBare(im), s = [];
    const from = imSaid(im) ? mix("from {FILE}", { FILE: fileSpan(im.base) }) : esc(T("from the pasted text")), text = !im.file;
    let head;
    if (!n) {
      const same = R.same.length;
      if (same) head = mix(same === 1 ? "Nothing {FROM} is new: {N} reply is the same as in the catalog."
        : "Nothing {FROM} is new: {N} replies are the same as in the catalog.", { FROM: from, N: num(same) });
      else if (R.retired.length) head = R.out.length ? mix("There is nothing to add {FROM}.", { FROM: from }) : mix("Every reply {FROM} is already in the catalog.", { FROM: from });
      else head = imSaid(im) ? mix("No replies were found in {FILE}.", { FILE: fileSpan(im.base) }) : esc(T("No replies were found in the pasted text."));
    } else {
      /* A row that names no category counts only where one has been chosen for such rows. */
      const shelved = new Set(R.replies.filter((r) => !r.noCategory || im.ch.shelf).map((r) => r.shelf || r.shelfNew)).size, plain = straight || !chg;
      const vars = { N: num(n), FROM: from, C: num(shelved) };
      if (plain && !straight && !chg) head = mix(n === 1 ? "{N} new reply {FROM}." : shelved > 1 ? "{N} new replies {FROM}, in {C} categories."
        : "{N} new replies {FROM}.", vars);
      else head = mix(n === 1 ? "{N} reply {FROM}." : plain && shelved > 1 ? "{N} replies {FROM}, in {C} categories."
        : "{N} replies {FROM}.", vars);
      if (!plain) {
        const changes = fresh ? imPart(im, "change", mix(chg === 1 ? "{N} that changes a reply in the catalog"
          : "{N} that change replies in the catalog", { N: num(chg) }))
          : imPart(im, "change", esc(n === 1 ? T("It changes one in the catalog") : T("They change those in the catalog")));
        s.push(fresh ? mix("{NEW} and {CHANGE}.", { NEW: imPart(im, "new", mix("{N} new", { N: num(fresh) })), CHANGE: changes }) : changes + ".");
      }
    }
    const same = R.same.length;
    if (n && same) s.push(mix(same === 1 ? "The other {N} is the same as in the catalog." : "The other {N} are the same as in the catalog.",
      { N: num(same) }));
    const retired = (R.retired || []).length;
    if (retired) s.push(mix("Retired in the catalog: {N}.", { N: num(retired) }));
    const made = imNewShelves(R);
    if (n && !straight && made.length) s.push(made.length < 4
      ? mix(made.length > 1 ? "New categories: {NAMES}." : "New category: {NAMES}.", { NAMES: esc(made.join(", ")) })
      : mix("New categories: {N}.", { N: num(made.length) }));
    const bare = im.to === "into" && !imBare(im) ? R.replies.filter((r) => r.bare).length : 0;
    if (bare) s.push(imPart(im, "bare", mix(bare === 1 ? "{N} has no text in {LANGUAGE}" : "{N} have no text in {LANGUAGE}",
      { N: num(bare), LANGUAGE: esc(langSaid(R.primary)) })) + ".");
    const check = R.replies.filter((r) => r.checks.length).length;
    if (check) s.push(imPart(im, "check", mix("{N} to check first", { N: num(check) })) + ".");
    const out = R.out.length;
    /* A document or a text has no rows to number: what it leaves out is a reply. */
    if (out) s.push(imPart(im, "out", mix(R.word || text ? (out === 1 ? "{N} reply is left out" : "{N} replies are left out")
      : out === 1 ? "{N} row is left out" : "{N} rows are left out", { N: num(out) })) + ".");
    return head.replace(/: (?=<b>)/g, ":\u00a0") + (s.length || im.show ? '<span class="im-parts">' + s.join(" ")
      + (im.show ? ' <button type="button" class="rvw-link" data-act="im-show" data-v="">' + esc(T("Show all")) + "</button>" : "") + "</span>" : "");
  }
  /* A refusal's reason is written as the tail of a sentence; standing alone here it opens with a capital. */
  const capital = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const imBadHtml = (im) => (im.bad ? '<p class="im-bad" role="alert"><b>' + mix("{FILE} could not be read.", { FILE: esc(im.bad) }) + "</b> "
    + esc(capital(im.badWhy || "") || T("Studio reads Word, Excel, CSV, text and JSON files. The replies can be copied from it and pasted.")) + "</p>" : "")
    + (im.badFile && imModel(im) ? '<div class="im-ai-file">' + aiJobHtml("import", { card: im.badFile, lang: "" }) + "</div>" : "")
    + (im.err ? '<p class="im-bad" role="alert">' + esc(im.err) + "</p>" : "")
    + (im.changed ? '<p class="im-bad" role="alert">' + esc(T("The file has changed and was read again. Anything typed or marked here was removed.")) + "</p>" : "");
  const imSendWord = (im) => (im.to === "new" ? T("Create the catalog") : imBare(im) ? T("Add to the draft") : T("Send to Review"));
  function imActs(im) {
    const n = im.R && !im.R.refused ? im.R.replies.length : 0;
    const off = !n || im.busy || !!im.going || (im.to === "new" && !im.name.trim());
    return '<button class="btn" data-act="im-cancel"' + (im.busy ? " disabled" : "") + ">" + esc(T("Cancel"))
      + '</button><button class="btn solid" data-act="im-send"'
      + (off ? " disabled" : "") + ">" + esc(imSendWord(im)) + '<span class="key">Enter</span></button>';
  }
  const imSayHtml = (im) => '<p class="im-lede" id="imLede" aria-live="polite">' + imLede(im) + "</p>" + imBadHtml(im)
    + '<div class="im-acts">' + imActs(im) + "</div>";

  /* ---- WHAT STUDIO ASKS ------------------------------------------------------------------------------------------- */

  const imHead = (words) => '<header class="im-hd"><h2>' + words + "</h2></header>";
  const imNone = () => T("No category");
  function imCat(im, R) {
    const chosen = im.ch.shelf || "";
    return '<select class="field" data-im="shelf" aria-label="' + esc(T("Category")) + '"><option value="">' + esc(imNone()) + "</option>"
      + (im.to === "new" ? [] : shelves()).map((t) => '<option value="' + esc(t.id) + '"' + (t.id === chosen ? " selected" : "") + ">"
        + esc(label(t)) + "</option>").join("")
      + imNewShelves(R).map((w) => '<option value="=' + esc(w) + '"' + ("=" + w === chosen ? " selected" : "") + ">"
        + esc(w) + "</option>").join("") + "</select>";
  }
  const imWhat = (field, lang) => T({ title: "Title", body: "Text", shelf: "Category", requests: "Scenarios", role: "Who", note: "Note",
    keys: "Keywords", id: "Identifier", lang: "Language" }[field]) + (lang ? " (" + langSaid(lang) + ")" : "");
  const imLangList = (codes) => {
    const w = codes.map((l) => esc(langSaid(l)));
    return w.length < 2 ? w.join("") : mix("{LIST} and {LAST}", { LIST: w.slice(0, -1).join(", "), LAST: w[w.length - 1] });
  };
  /* The language most of the replies were filed under, which the question, the column list and the footer name. */
  const imFiled = (R) => {
    const n = {};
    R.replies.forEach((r) => Object.keys(r.body).forEach((l) => { n[l] = (n[l] || 0) + 1; }));
    return Object.keys(n).sort((a, b) => n[b] - n[a])[0] || R.primary;
  };
  function imAsks(im) {
    const R = im.R, m = im.memo, q = [];
    const ask = (p, c, cls) => q.push('<div class="im-q' + (cls ? " " + cls : "") + '"><p>' + p + "</p>" + c + "</div>");
    const codes = im.file ? m.encodings : im.encodings;
    if (codes) {
      const now = im.file ? im.ch.encoding || R.encoding : im.doc.tag;
      ask(esc(T("Which of these reads correctly?")), '<div class="im-os" role="radiogroup">' + codes.map((e) =>
        '<button type="button" role="radio" aria-checked="' + (e.encoding === now) + '" class="im-o" data-act="im-enc" data-v="'
        + esc(e.encoding) + '"><span>' + esc(e.sample) + "</span></button>").join("") + "</div>", "wide");
    }
    if (m.lang) ask(esc(T("Which language are these replies in?")), seg("im-lang", langs().map((l) => [l, langName(l)]), im.ch.lang || imFiled(R)));
    if (!im.file) Field.askHtml(im, ask);
    if (!im.file && !Field.view(im).ask && Field.view(im).pieces.length === 1 && im.text.length > 220)
      ask(esc(T("This was read as one reply. If there are several, a blank line between them separates them.")), "");
    if (R.foreign.length) {
      const f = R.foreign;
      ask(mix(f.length > 1 ? "There is also text in {LANGUAGES}. The catalog does not have these languages."
        : "There is also text in {LANGUAGES}. The catalog does not have this language.", { LANGUAGES: imLangList(f.map((x) => x.lang)) }),
      seg("im-add", [["1", T("Add to the catalog")], ["0", T("Leave out")]], f[0].on ? "1" : "0"));
    }
    if (m.titles && im.to === "into" && (R.matched || im.ch.match === "new")) {
      const n = R.matched || m.titles;
      ask(mix(n === 1 ? "{N} has the title of a reply already in the catalog." : "{N} have the titles of replies already in the catalog.",
        { N: num(n) }), seg("im-match", [["", T("Change those")], ["new", T("Add as new")]], im.ch.match || ""));
    }
    (m.two || []).forEach((d, i) => {
      const heads = [d.chosen].concat(d.others);
      const now = (R.columns.find((c) => c.field === d.field && (c.lang || "") === d.lang) || {}).header;
      ask(mix("{WHAT} is in more than one column. Which one should be used?", { WHAT: esc(imWhat(d.field, d.lang)) }),
        seg("im-two-" + i, heads.map((h) => [h, h]), now));
    });
    const nocat = R.replies.filter((r) => r.noCategory).length;
    if (nocat && im.file) ask(mix(nocat === 1 ? "{N} has no category in the file." : "{N} have no category in the file.", { N: num(nocat) }),
      imCat(im, R));
    return q.length ? '<section class="im-asks">' + imHead(esc(T("To decide"))) + q.join("") + "</section>" : "";
  }

  /* ---- THE REPLIES ------------------------------------------------------------------------------------------------ */

  /* A row with no category of its own is read under Studio's default name in the catalog's main language (src/reading.mjs):
     the page says that name in the interface's own. A name the person chose is shown as typed. */
  const imShelf = (r) => (r.shelf ? label(shelves().find((t) => t.id === r.shelf) || {})
    : !r.shelfNew || (r.noCategory && /^(No category|Bez kategorii)$/.test(r.shelfNew)) ? imNone() : r.shelfNew);
  const imShown = (map, R) => (map[S.lang] ? S.lang : map[R.primary] ? R.primary : Object.keys(map)[0]);
  const imTitle = (R, r) => r.title[imShown(r.title, R)] || "";
  function imWhy(c) {
    if (c.kind === "token") return T("Etiuda does not fill in {TOKEN}, so the customer would see it as written.", { TOKEN: c.value });
    if (c.kind === "long") return T("Much longer than the others. It may hold several replies.");
    if (c.kind === "joined") return T("A line standing alone was taken as the end of this reply.");
    if (c.kind === "error") return T("The text is a spreadsheet error: {VALUE}.", { VALUE: c.value });
    if (c.kind === "title") return T("The catalog already has a reply with this title.");
    if (c.kind === "lang") return T("It is not clear which language this reply is in.");
    if (c.kind === "retired") return T("This reply is retired in the catalog and stays retired.");
    if (c.kind === "copy") return T("This text is already in the catalog, under “{TITLE}”.", { TITLE: c.value });
    if (c.kind === "samerow") return T("The same text as in row {ROW}.", { ROW: c.value });
    return T("Some letters could not be read.");
  }
  function imChips(im, r) {
    /* A reply with no text in the first language says which it is in. */
    return (r.body[im.R.primary] ? "" : '<span class="chip im-c">' + esc(langSaid(Object.keys(r.body)[0])) + "</span>")
      + (r.op === "change" && !imBare(im) ? '<span class="chip im-c change">' + esc(T("Changed")) + "</span>" : "")
      + (r.checks.length ? '<span class="chip im-c check">' + esc(T("Check first ##card")) + "</span>" : "");
  }
  /* A row's own key: a text's reply is named by its line, so the reading that lands behind a mark leaves its row as it stands. */
  const imRowKey = (im, r) => (im.file ? r.id : "~" + r.row);
  function imRow(im, r) {
    const R = im.R, open = im.open === r.id, title = imTitle(R, r), v = esc(imRowKey(im, r));
    const fresh = r.shelfNew && !r.noCategory && !imBare(im);
    const cat = '<span class="im-cat">' + esc(imShelf(r)) + (fresh ? esc(T(", new ##category")) : "") + "</span>";
    const name = '<button type="button" class="im-tb" data-act="im-open" data-v="' + v + '" aria-expanded="false">';
    const lang = imShown(r.body, R);
    if (!open) return '<article class="im-r" data-r="' + v + '"><div class="im-h" data-act="im-open" data-v="' + v + '"><span class="im-tt">'
      + name + namedHtml(title) + "</button>" + imChips(im, r) + '</span><span class="im-t">' + namedHtml(r.body[lang]) + "</span>" + cat + "</div></article>";
    /* The reply in hand is Review's card: its words in the first language, the others beside them. */
    const was = r.was || null, before = (part, x) => (was ? (was[part] || {})[x] || "" : "");
    const said = (x) => { const now = r.body[x], old = before("body", x); return now ? (was && old && now !== old ? namedIn(editHtml(old, now)) : namedHtml(now))
      : old ? namedHtml(old) : '<span class="im-dim">' + esc(T("No text")) + "</span>"; };
    const side = R.take.filter((x) => x !== lang && (r.body[x] || R.take.length < 4 || before("body", x))).map((x) => ({
      head: (langName(x).length < 3 ? langSaid(x) : langName(x)) + (was && r.body[x] && r.body[x] === before("body", x) ? T(", unchanged") : ""),
      html: "<p>" + said(x) + "</p>" }));
    const old = before("title", imShown(r.title, R));
    const at = !im.file || R.word ? "" : T("Row {ROW}", { ROW: r.row }) + (r.sheet ? ", " + r.sheet : "");
    const whys = (long) => r.checks.filter((c) => (c.kind === "long") === long).map((c) => '<p class="im-w' + (long ? " top" : "") + '">' + esc(imWhy(c)) + "</p>").join("");
    const meta = [at, r.untitled ? T("The title is its first words") : ""].filter(Boolean).join(" · ");
    return '<article class="im-r open ba-card" data-r="' + v + '">' + replyCardHtml({ title,
      titleHtml: name.replace('="false"', '="true"') + (old && old !== title ? namedIn(editHtml(old, title)) : namedHtml(title)) + "</button>",
      chips: imChips(im, r), where: imShelf(r) + (fresh ? T(", new ##category") : ""), side,
      words: whys(true) + "<p>" + said(lang) + "</p>" + whys(false) + (meta ? '<p class="im-m">' + esc(meta) + "</p>" : "")
        + (!im.file && r.row - 1 !== Field.view(im).first ? '<p class="tf-j"><button type="button" class="btn sm" data-act="cut-join" data-v="' + r.row + '">'
          + esc(T("Join to the one above")) + "</button></p>" : "") }) + "</article>";
  }
  const imWhyOut = (im, o) => (o.why === "text" ? (im.R.word ? T("No text") : T("No text in this row")) : o.why === "twice"
    ? (!im.file ? T("The same as an earlier reply in the text") : im.R.word ? T("The same as an earlier reply in the document")
      : T("The same as the reply in row {ROW}", { ROW: o.of.row }))
    : T("The text is only in a language left out."));
  /* A text's own row is a button that shows its lines in the field. A row with no number to show keeps no room for one. */
  const imOutRow = (im, o) => '<div class="im-out' + (im.file && !im.R.word ? "" : " of") + '"><span class="im-n">' + esc(im.R.word || !im.file ? "" : T("Row {ROW}", { ROW: o.row }) + (o.sheet ? ", " + o.sheet : ""))
    + "</span>" + (im.file ? '<b class="im-ob">' + esc(o.title || "") + "</b>" : '<b><button type="button" class="im-tb" data-act="cut-see" data-v="' + o.row + '">'
      + namedHtml(o.title || "") + "</button></b>") + "<span>" + esc(imWhyOut(im, o)) + "</span></div>";

  /* The list draws only what is in view: closed rows stand at one height, the open one at its own, and the rest is room. A text's list
     scrolls in a box of its own beside the field; a file's goes with the page. */
  const vl = { rows: [], draw: null, at: -1, h: 0, openH: 0, from: 0, to: -1 };
  function imList(im) {
    const R = im.R, w = searchFold(S.q || "");
    const head = (words) => '<section class="im-list">' + imHead(esc(words));
    const rows = '<div class="im-vl" id="imVl"></div>', place = im.file ? rows : '<div class="im-rows" id="imRows">' + rows + "</div>";
    vl.rows = []; vl.draw = null; vl.at = -1; vl.to = -1;
    if (im.show === "out") {
      vl.rows = R.out.filter((o) => !w || searchFold(o.title).indexOf(w) >= 0);
      vl.draw = (o) => imOutRow(im, o);
      return head(T("Left out")) + place + "</section>";
    }
    const hit = (r) => {
      if (!w) return true;
      if (r.find == null) r.find = searchFold(Object.values(r.title).concat(Object.values(r.body), imShelf(r)).join(" "));
      return r.find.indexOf(w) >= 0;
    };
    imHand(im);
    const pinned = !im.file && im.pin === (S.q || "");
    const all = R.replies.filter((r) => (imFits(im, r) && hit(r)) || (pinned && r.id === im.open));
    if (!all.length) return R.replies.length ? head(T("Replies")) + '<p class="im-m im-void">' + esc(T("No reply matches this search.")) + "</p></section>" : "";
    if (im.open === null) im.open = all[0].id;
    vl.rows = all;
    vl.draw = (r) => imRow(im, r);
    vl.at = vl.rows.findIndex((r) => r.id === im.open);
    return head(T("Replies")) + place + "</section>";
  }
  const imFits = (im, r) => !im.show || (im.show === "check" ? r.checks.length > 0 : im.show === "bare" ? !!r.bare : r.op === im.show);
  /** The reply in hand of a text is the one its line in hand stands in; of two that are the same, the one that is kept. A part of the
   *  sentence that shows nothing any more shows all. */
  function imHand(im) {
    const R = im.R;
    if (im.file || !R) return;
    if (im.show && im.show !== "out" && !R.replies.some((r) => imFits(im, r))) { im.show = ""; im.open = null; }
    if (im.open === "") return;
    if (im.show && im.show !== "out" && im.open === null && im.pin == null) im.doc.at = R.replies.find((r) => imFits(im, r)).row - 1;
    const p = Cut.pieceAt(Field.view(im), im.doc.at), out = p && R.out.find((o) => o.row === p.at && o.of), row = out ? out.of.row : p ? p.at : 0;
    im.open = (R.replies.find((r) => r.row === row) || { id: "none" }).id;
  }
  const vlOwn = () => { const im = imHere(); return im && !im.file ? $("#imRows") : null; };
  const vlOff = (i) => { const h = vl.h || 40; return i * h + (vl.at >= 0 && i > vl.at ? (vl.openH || h * 5) - h : 0); };
  /** The reply in hand brought into view in a text's own list; the round buttons stand over the last of it. */
  function follow() {
    const box = vlOwn();
    if (!box || vl.at < 0) return;
    const top = vlOff(vl.at), h = vl.openH || 0, room = box.clientHeight - (box.scrollHeight > box.clientHeight ? 84 : 0);
    if (top < box.scrollTop + 6 || h + 16 > room) box.scrollTop = Math.max(0, top - 10);
    else if (top + h + 14 > box.scrollTop + room) box.scrollTop = top + h + 14 - room;
    vlDraw(false);
  }
  /** The rows in view, drawn where the scroll has left the ones drawn (or `force`). */
  function vlDraw(force) {
    const box = $("#imVl"), main = vlOwn() || $("#main");
    if (!box || !vl.draw) return;
    const n = vl.rows.length, h = vl.h || 40, extra = vl.at >= 0 ? (vl.openH || h * 5) - h : 0;
    const top = main.getBoundingClientRect().top - box.getBoundingClientRect().top;
    const at = (y) => {
      if (vl.at < 0 || y < vl.at * h) return Math.floor(y / h);
      return y < vl.at * h + h + extra ? vl.at : Math.floor((y - extra) / h);
    };
    const first = Math.max(0, Math.min(n - 1, at(top))), last = Math.max(0, Math.min(n - 1, at(top + (main.clientHeight || 800))));
    if (!force && first >= vl.from && last <= vl.to) return;
    vl.from = Math.max(0, first - 8); vl.to = Math.min(n - 1, last + 8);
    const off = (i) => i * h + (vl.at >= 0 && i > vl.at ? extra : 0);
    const held = box.contains(document.activeElement) ? document.activeElement.getAttribute("data-v") : null;
    box.style.paddingTop = off(vl.from) + "px";
    box.style.paddingBottom = Math.max(0, off(n) - off(vl.to + 1)) + "px";
    /* Only a row that changed is written again: a press or the keyboard on another one is not lost with its button. */
    const rows = vl.rows.slice(vl.from, vl.to + 1).map(vl.draw), had = box.imRows;
    if (had && box.imFrom === vl.from && box.children && box.children.length === had.length) {
      rows.slice(0, had.length).forEach((html, i) => { if (html !== had[i]) box.children[i].outerHTML = html; });
      while (box.children.length > rows.length) box.lastElementChild.remove();
      box.insertAdjacentHTML("beforeend", rows.slice(had.length).join(""));
    } else box.innerHTML = rows.join("");
    box.imRows = rows; box.imFrom = vl.from;
    if (held && !box.contains(document.activeElement)) { const b = box.querySelector('button[data-v="' + CSS.escape(held) + '"]'); if (b) b.focus({ preventScroll: true }); }
    const shut = box.querySelector(".im-r:not(.open), .im-out"), open = box.querySelector(".im-r.open");
    const was = [vl.h, vl.openH];
    if (shut && shut.offsetHeight) vl.h = shut.offsetHeight;
    if (open && open.offsetHeight) { const cs = getComputedStyle(open); vl.openH = open.offsetHeight + parseFloat(cs.marginTop) + parseFloat(cs.marginBottom); }
    if (was[0] !== vl.h || was[1] !== vl.openH) { vl.to = -1; vlDraw(true); }
  }

  /* ---- WHAT WAS BROUGHT IN ---------------------------------------------------------------------------------------- */

  const imClip = (s) => String(s || "").replace(/<[^>]+>|&nbsp;/g, " ").trim().slice(0, 70);
  const NOTED = /^(hidden rows read|the sheet "\{SHEET\}" is hidden|Read as one column)/;
  const imLost = (notes) => notes.filter((f) => f.said && ((f.loss && f.loss !== "column") || NOTED.test(f.said.frame)) && !/Sheets not read/.test(f.said.frame))
    .map((f) => '<p class="im-m">' + esc(saidText(f.said)) + "</p>").join("");
  const imOther = () => '<div class="im-again"><button class="btn sm" data-act="im-pick">' + esc(T("Another file…")) + '</button><button class="btn sm" data-act="im-text">'
    + esc(T("Paste text instead")) + "</button></div>";
  function imFile(im) {
    const R = im.R, again = imOther(), head = T(im.cells ? "Pasted text" : "The file");
    if (!R) return imHead(esc(head)) + again;
    /* What the file holds and the reading left out. */
    const notes = imLost(R.notes);
    /* Every language the reading holds is offered, so that the choice shown is one of the options. */
    const langOf = (c) => c.lang || (["title", "body", "note"].includes(c.field) ? imFiled(R) : "");
    const codes = langs().slice();
    R.take.concat(R.columns.map(langOf)).forEach((l) => { if (l && codes.indexOf(l) < 0) codes.push(l); });
    const opts = [["", T("Do not import")]];
    ["title", "body", "note"].forEach((f) => codes.forEach((l) => opts.push([f + "." + l, imWhat(f, l)])));
    ["shelf", "requests", "role", "keys", "id", "lang"].forEach((f) => opts.push([f, imWhat(f, "")]));
    const col = (c) => {
      const lang = langOf(c);
      const now = c.field ? c.field + (lang ? "." + lang : "") : "";
      const name = c.label ? T(c.label) : c.header;
      return '<div class="im-col' + (now ? "" : " no") + '"><div><b>' + esc(name || T("no heading")) + "</b><small>" + esc(imClip(c.first))
        + '</small></div><select class="field" data-im="col" data-h="' + esc(c.header) + '" aria-label="' + esc(name) + '">'
        + opts.map((o) => '<option value="' + esc(o[0]) + '"' + (o[0] === now ? " selected" : "") + ">" + esc(o[0] === now && c.mixed ? imWhat("body", "") : o[1]) + "</option>").join("") + "</select></div>";
    };
    const sheets = R.sheets && R.sheets.length > 1 ? "<h4>" + esc(T("Sheets")) + "</h4>" + R.sheets.map((s) =>
      '<label class="im-sh' + (s.has ? "" : " no") + '"><input type="checkbox" data-im="sheet" data-h="' + esc(s.name) + '"' + (s.on ? " checked" : "")
      + (s.has ? "" : " disabled") + "><b>" + esc(s.name) + "</b><small>"
      + esc(!s.has ? T("no replies in it") : s.rows === 1 ? T("{N} row ##sheet", { N: s.rows }) : T("{N} rows ##sheet", { N: s.rows })) + "</small></label>").join("") : "";
    const cleaned = (R.changed.html || []).length;
    return imHead(esc(head)) + again + sheets + "<h4>" + esc(T("Columns")) + "</h4>"
      + (R.guessed ? '<p class="im-m">' + esc(T("The headings are unfamiliar, so the columns were recognised by what they hold.")) + "</p>" : "")
      + (R.guessedTitle ? '<p class="im-m">' + esc(T("The column “{NAME}” was read as titles, judging by its contents.", { NAME: R.guessedTitle })) + "</p>" : "")
      + R.columns.filter((c) => c.field).concat(R.columns.filter((c) => !c.field)).map(col).join("")
      + (cleaned ? '<p class="im-m im-cl">' + mix("Replies cleaned of HTML tags: {N}.", { N: window.STUDIO_T.N(cleaned) }) + "</p>" : "") + notes;
  }
  /* The language and the category of a text's replies, which name none. */
  function imChoices(im) {
    const R = im.R, into = im.to === "into" && im.key;
    const codes = langs().slice();
    const now = im.ch.lang || imFiled(R);
    if (now && codes.indexOf(now) < 0) codes.push(now);
    return (into && codes.length > 1 ? '<label class="im-kv"><span>' + esc(T("Language")) + '</span><select class="field" data-im="lang">'
      + codes.map((l) => '<option value="' + esc(l) + '"' + (l === now ? " selected" : "") + ">" + esc(langSaid(l)) + "</option>").join("") + "</select></label>" : "")
      + (into && shelves().length ? '<label class="im-kv"><span>' + esc(T("Category")) + "</span>" + imCat(im, R) + "</label>" : "");
  }
  const imModel = (im) => aiSet() && !!im.key && im.to === "into";
  function imFoot(im) {
    if (!im.text.trim()) return '<span class="im-m" id="tfSay">' + esc(T("A heading or a blank line starts a new reply. The first line of each is its title.")) + "</span>";
    return Field.footHtml(im) + (im.R ? imChoices(im) : "") + (imModel(im) ? aiJobHtml("import", { card: "", lang: "" }) : "")
      + (im.src ? "" : '<button class="btn sm" data-act="im-pick">' + esc(T("Choose a file instead…")) + "</button>") 
      + (im.anew ? '<p class="im-m">' + esc(T("The file has changed and was read again. Anything typed or marked here was removed.")) + "</p>" : "") + imLost(im.notes);
  }
  const imDoor = () => '<section class="im-door"><div class="im-ic">' + I("import") + "</div><h3>" + esc(T("A file")) + "</h3><p>"
    + esc(T("Word, Excel, CSV, text or JSON. It can also be dropped anywhere on this window.")) + '</p><button class="btn" data-act="im-pick">'
    + esc(T("Choose a file…")) + "</button></section>";
  const imWait = () => '<section class="im-list im-ghost" aria-hidden="true">' + imHead(esc(T("Replies"))) + "<div><i></i><i></i></div>".repeat(6) + "</section>";
  function imTo(im) {
    if (!im.key) return '<label class="fh-name"><span>' + esc(T("Catalog name")) + '</span><input class="field" id="imName" value="'
      + esc(im.name) + '" autocomplete="off"></label>';
    const name = im.to === "new" ? '<input class="field" id="imName" aria-label="' + esc(T("Name of the new catalog")) + '" placeholder="'
      + esc(T("Name of the new catalog")) + '" value="' + esc(im.name) + '" autocomplete="off">' : "";
    return seg("im-to", [["into", T("Into {CATALOG}", { CATALOG: S.open.name })], ["new", T("As a new catalog")]], im.to, "",
      T("Where the replies are added")) + name;
  }
  const imKind = (im) => (im.going ? "going" : im.file ? "file" : im.text.trim() ? "paste" : "door");
  const imParts = (im, kind) => (kind === "door" ? ["", imDoor()] : kind === "going" || (!im.R && !im.err) ? ["", imWait()] : !im.R ? ["", ""] : [imAsks(im), imList(im)]);
  const imResHtml = (im, kind) => { const [ask, list] = imParts(im, kind); return '<div id="imAsk">' + ask + '</div><div id="imList">' + list + "</div>"; };

  /** Words written again only where they changed, so nothing loses the keyboard and nothing is read out twice. */
  function put(el, html, own) {
    if (!el || (el.imH === html && (own || el.imD === el.innerHTML))) return;
    const a = document.activeElement, on = a && el.contains(a) && a.getAttribute, at = on && ["data-act", "data-im", "data-v", "data-h"].map((k) => a.getAttribute(k));
    el.innerHTML = html;
    el.imH = html;
    el.imD = own ? "" : el.innerHTML;
    const again = at && (at[0] || at[1]) && Array.from(el.querySelectorAll("[data-act],[data-im]")).find((x) =>
      ["data-act", "data-im", "data-h"].every((k, i) => x.getAttribute(k) === at[i === 2 ? 3 : i]) && (at[1] || x.getAttribute("data-v") === at[2]));
    if (again) again.focus({ preventScroll: true });
  }
  /* The import and the language the field on the page was drawn for. */
  let mounted = null;
  /** The page. The text field is drawn once and never touched after, whatever is painted round it; `keep` leaves the head as it is too. */
  function imPaint(keep) {
    onScreen("import");
    const im = imHere();
    if (!im) return;
    const kind = imKind(im), main = $("#main"), top = main.scrollTop, text = kind === "paste" || kind === "door";
    const at = document.activeElement, atId = at && main.contains(at) ? at.id : "";
    const pick = at && main.contains(at) && at.getAttribute("data-im") ? [at.getAttribute("data-im"), at.getAttribute("data-h")] : null;
    const caret = atId && atId !== "imText" ? [at.selectionStart, at.selectionEnd] : null, as = im.src + "|" + document.documentElement.lang;
    if (text) imHand(im);
    /* Rows of what stood before are never drawn against a source not yet read. */
    if (!im.R) Object.assign(vl, { rows: [], draw: null, at: -1 });
    if (text && mounted && mounted.im === im && mounted.as === as && $("#im") && $("#imText")) {
      const grid = $("#im .im-grid");
      if (grid) grid.className = "im-grid " + kind;
      if (!keep) put($("#imTo"), imTo(im));
      put($("#imSay"), imSayHtml(im));
      put($("#imFoot"), imFoot(im));
      imRes(im);
      Field.marks(im);
    } else {
      const src = kind === "file" ? imFile(im) : kind === "going" ? imHead(esc(T("The file")))
        : imHead('<label for="imText"' + (im.src ? ' class="im-f"' : "") + ">" + esc(im.src ? im.base : T("Pasted text")) + "</label>") + (im.src ? imOther() : "")
          + Field.html() + '<div class="im-foot" id="imFoot">' + imFoot(im) + "</div>";
      main.innerHTML = '<div class="pad im" id="im"><div class="im-head"><h1>' + esc(T("Import")) + '</h1><div class="im-to" id="imTo">' + imTo(im)
        + '</div></div><section class="im-say" id="imSay">' + imSayHtml(im) + '</section><div class="im-grid ' + kind
        + '"><section class="im-src">' + src + '</section><div class="im-res" id="imRes">' + imResHtml(im, kind) + "</div></div></div>";
      mounted = text ? { im, as } : null;
      if (text) Field.mount(im);
      const again = atId ? $("#" + atId) : pick ? Array.from(main.querySelectorAll('[data-im="' + pick[0] + '"]')).find((x) => x.getAttribute("data-h") === pick[1]) : null;
      if (again) { again.focus({ preventScroll: true }); if (caret && caret[0] != null) again.setSelectionRange(caret[0], caret[1]); }
    }
    const t = $("#imText"), say = $("#imSay");
    if (t) t.readOnly = imHeld(im);
    if (say && say.classList) say.classList.toggle("two", kind === "paste" && Field.view(im).ask);
    main.scrollTop = top;
    imFit(im);
    vlDraw(true);
    /* The place an import was kept at is gone to once its replies are there to scroll. */
    if (im.back && im.R) { main.scrollTop = im.back; im.back = 0; vlDraw(true); }
    /* Words given back after a restart, or a source not yet read, are read as the page first shows them. */
    if (!im.R && !im.reading && !im.going && !im.pending && (im.file || im.text.trim()) && !im.err) imAgain(im);
  }
  /* A text's list is as tall as the page has room for, so the text beside it stays in view while the list goes to the reply in hand. */
  function imFit(im) {
    const box = vlOwn(), main = $("#main");
    if (!box) return;
    box.style.maxHeight = Math.max(340, Math.floor(main.getBoundingClientRect().bottom - box.getBoundingClientRect().top - main.scrollTop)) + "px";
    if (im.listTop && !box.scrollTop) box.scrollTop = im.listTop;
  }
  /* The replies and what is asked of them, drawn again alone. */
  function imRes(im) {
    const [ask, list] = imParts(im, imKind(im));
    put($("#imAsk"), ask);
    put($("#imList"), list, true);
    imFit(im);
    vlDraw(true);
  }
  /** The reply in hand changed: its row opened, its lines edged. */
  function imHandNow(im) {
    Object.assign(im, { open: null, pin: S.q || "" });
    imRes(im);
    Field.marks(im);
    follow();
  }
  const Field = window.STUDIO_SCREENS.importField(Object.assign({}, core, { imHere, imOn, mix, hooks: { changed: imChanged, held: imHeld, hand: imHandNow } }));

  /* ---- COMING AND GOING ------------------------------------------------------------------------------------------- */

  function imShow() {
    const im = imHere();
    if (!im) return;
    const came = S.screen === "project" && S.section !== IM_SEC;
    if (came) { im.from = S.section; S.section = IM_SEC; S.q = ""; }
    S.err = null;
    paint();
    if (came) { $("#main").scrollTop = 0; if (im.R) imAgain(im); }
  }
  /** The round Import button: the catalog's import, as it was left or new. */
  function imOpen() {
    if (imOn() || S.screen !== "project" || !S.open) return;
    if (!S.imps[S.open.dir]) S.imps[S.open.dir] = imNew(S.open.dir, S.section);
    imShow();
    const t = $("#imText");
    if (t) t.focus({ preventScroll: true });
  }
  /** The import of `key`, made where none waits; with no catalog behind it, under a name the new one can take. */
  async function imHeldFor(key) {
    if (S.imps[key]) return S.imps[key];
    const im = imNew(key, key ? S.section : "overview");
    if (!key) { const name = await imFree(T("Team replies")); if (S.imps[key]) return S.imps[key]; im.name = name; }
    return (S.imps[key] = im);
  }
  /** A file picked or dropped, on the catalog in front, or from the list of catalogs as a new one. */
  async function imFrom(file) {
    const key = imKey();
    const im = await imHeldFor(key);
    if (!key) S.home = IM_SEC;
    imShow();
    await imTake(im, file);
  }
  /** The page with no catalog behind it, its replies becoming a new one at the send; `words` are a paste made on the question. An
   *  import already waiting is shown as it was left, and nothing is put over it. */
  async function imStart(words, data) {
    if (imBack()) return;
    const im = await imHeldFor("");
    S.home = IM_SEC; S.q = ""; S.err = null;
    paint();
    const t = $("#imText");
    if (!t) return;
    t.focus({ preventScroll: true });
    if (!words) return;
    t.value = words;
    t.selectionStart = t.selectionEnd = words.length;
    im.pasted = Field.headingsIn(data);
    imTyped(im, t, { inputType: "insertFromPaste" });
  }
  /** The import kept from the list of catalogs, brought back; false where there is none. */
  function imBack() {
    if (!imLive(S.imps[""])) return false;
    S.home = IM_SEC; S.q = ""; S.err = null;
    paint();
    return true;
  }
  /** The round button carries an import that waits, and names it. */
  function imDisc() {
    const d = $("#discImport");
    if (!d) return;
    const im = S.screen === "project" && S.open ? S.imps[S.open.dir] : null, on = imOn(), held = !on && imLive(im);
    d.classList.toggle("live", on);
    d.classList.toggle("im-held", held);
    if (held) {
      d.title = T("Back to the import: {FILE}", { FILE: imSaid(im) || T("pasted text") });
      d.setAttribute("aria-label", d.title);
    }
  }

  /* ---- SENDING, CLOSING AND UNDOING ------------------------------------------------------------------------------- */

  async function imSend() {
    const im = imHere();
    if (!im || im.busy || im.going) return;
    /* What is sent is what the shell has read of the text as it stands, never the page's own cut of it. */
    if (im.pending || im.reading || imBehind(im)) {
      im.busy = true;
      imPaint(true);
      for (let asked = false; im.pending || im.reading || (imBehind(im) && !asked);) {
        const own = im.pending || !im.reading;
        clearTimeout(im.timer); im.pending = false;
        asked = asked || own;
        await (own ? imRead(im) : im.reading);
      }
      im.busy = false;
      if (imHere() !== im || !imOn()) return;
      imPaint(true);
      /* The text could not be read as it stands: the reason is on the page, and nothing older goes in its place. */
      if (imBehind(im)) return;
    }
    const R = im.R;
    if (!R || R !== im.real || R.refused || !R.replies.length || (im.to === "new" && !im.name.trim())) return;
    const key = im.key, into = imInto(im), file = im.file || im.pasteFile;
    im.busy = true; im.err = "";
    imPaint(true);
    if (into && onDir(into)) await flush();
    if (into && imBare(im) && !(await edsClear(into))) { im.busy = false; imRepaint(im); return; }
    const r = await API.importSend(file, im.ch, into, R.fingerprint, null, im.to === "new" ? im.name.trim() : "");
    im.busy = false;
    if (!r || r.error) {
      /* Refused with nothing written: read again, the choices kept, and the reason said. */
      await imRead(im);
      im.err = imWords(r);
      imRepaint(im);
      return;
    }
    const n = r.n, check = R.replies.filter((x) => x.checks.length).length;
    delete S.imps[key];
    typingSoon();
    /* A tab left on this import comes back to where its replies went, or where it came from. */
    const away = S.tabs.find((t) => t.dir === key);
    if (away && away.place && away.place.section === IM_SEC)
      Object.assign(away.place, { section: !into ? (im.from && im.from !== IM_SEC ? im.from : "cards") : r.straight ? "cards" : "proposals", rv: null });
    if (!into) {
      if (!key) S.home = "overview";
      await loadProjects();
      landOn(r);
      S.section = "cards"; S.err = null;
      paint();
      sayOnly(T("Catalog created: {NAME}", { NAME: im.name.trim() }));
      return;
    }
    const saySent = () => (r.straight ? T("Replies saved to the draft: {N}", { N: n }) + (check ? T(". To check first: {N}", { N: check }) : "")
      : T("Sent to Review: {N}", { N: n }) + (r.rejected ? T(". Already rejected: {N}", { N: r.rejected }) : "")
        + (r.accepted ? T(". Already accepted: {N}", { N: r.accepted }) : "")
        + (r.replacedEarlier ? T(". The earlier import of this file is replaced") : ""));
    const said = saySent();
    if (!onDir(key)) { paintDiscs(); return; }
    if (r.straight) {
      tookBulk(r);
      S.undo = worded({ dir: key, bulk: true, im }, saySent);
      S.section = "cards"; S.lang = langs()[0]; S.err = null;
      paint();
      sayOnly(said);
      return;
    }
    S.undo = worded({ dir: key, bulk: true, im, sent: r.file }, saySent);
    S.section = "proposals"; S.q = ""; S.err = null;
    S.stkWant = r.file;
    await stkLoad();
    paintUndo();
    sayOnly(said);
  }
  function imCancel() {
    const im = imHere();
    if (!im || im.busy) return;
    const live = imLive(im);
    delete S.imps[im.key];
    clearTimeout(im.timer);
    if (im.key) S.section = im.from && im.from !== IM_SEC ? im.from : "cards";
    else S.home = "overview";
    S.err = null;
    S.undo = live ? worded({ dir: im.key, bulk: true, im, left: true }, () => T("Import closed: {FILE}", { FILE: imSaid(im) || T("pasted text") })) : null;
    typingSoon();
    paint();
  }
  /** Undo of a send or of a close: the import back on its page as it was left. */
  async function imUndo() {
    const u = S.undo;
    if (!u || !u.im || u.out) return;
    const dir = u.dir, im = u.im;
    if (!u.left) {
      if (!onDir(dir)) return;
      /* Taking replies back out of the draft settles the open editors first, as the send did. */
      if (!u.sent && !(await edsClear(dir))) return;
      u.out = true;
      const r = u.sent ? await API.importUnsend(dir, u.sent) : await API.undoBulk(dir);
      delete u.out;
      if (!r || r.error) { S.undo = null; S.err = errOf(r); paint(); return; }
      if (u.sent) {
        S.stack = null; S.rv = null;
        const again = await API.open(dir);
        if (onDir(dir) && again && !again.error) S.open = again;
      } else tookBulk(r);
    }
    S.undo = null; S.err = null;
    Object.assign(im, { busy: false, err: "", pasteFile: "", wrote: null });
    S.imps[dir] = im;
    typingSoon();
    if (dir) { S.section = IM_SEC; S.q = ""; } else S.home = IM_SEC;
    paint();
    await imAgain(im);
    sayOnly(T("Undone: {SAID}", { SAID: u.said }));
  }

  /* ---- WHAT IS KEPT ------------------------------------------------------------------------------------------------ */

  /** A text and its marks are typing: kept with the editors' while Studio runs, and given back at the next start, each text file's too, on
   *  show or not, since the file on disk holds no mark. A table on show is kept too, by its file, its choices and what the file held then; a
   *  file never touched stays where it is. With each goes where the person stood on it. */
  function imKept() {
    const one = (x) => ({ text: x.doc.text, cut: Cut.kept(x.doc), from: x.from, notes: x.notes, encodings: x.encodings });
    return Object.keys(S.imps).map((k) => S.imps[k]).map((im) => {
      const texts = {}, on = !!im.text.trim(), text = on && !im.file;
      /* A file read as rows is kept by its path, its name and its choices. */
      const rows = !!im.file;
      Object.keys(im.texts).forEach((k) => { const x = im.texts[k]; if (!k || Cut.touched(x.doc, x.from)) texts[k] = one(x); });
      if (!on && !rows && !Object.keys(texts).length) return null;
      return { dir: im.key, im: Object.assign(one({ doc: im.doc, from: im.from0, notes: im.notes, encodings: im.encodings }), { src: im.src,
        base: text || rows ? im.base : "", file: rows ? im.file : "", ch: text || rows ? im.ch : (im.past[""] || {}).ch || {}, past: im.past, to: im.to,
        name: im.name, named: im.named, texts, memo: im.memo, stand: imStand(im), changed: !!im.changed, cells: !!im.cells,
        mark: rows ? imMark(im) : "" }) };
    }).filter(Boolean);
  }
  /** Where the person stands on an import: whether its page is the one its catalog shows, and what is open and scrolled there. */
  function imStand(im) {
    const tab = im.key ? S.tabs.find((t) => t.dir === im.key) : null, here = !!im.key && S.screen === "project" && !!S.open && S.open.dir === im.key;
    const place = here ? { section: S.section } : (tab && tab.place) || null;
    const on = im.key ? !!place && place.section === IM_SEC : S.home === IM_SEC;
    const main = !on ? 0 : im.back || (imOn() && imHere() === im ? $("#main").scrollTop : place && place.scroll ? place.scroll.main : 0) | 0;
    return { on, main, from: im.from, show: im.show, open: im.open, at: im.doc.at, sel: im.doc.sel, top: im.top, listTop: im.listTop };
  }
  function imGiveBack(x) {
    if (S.imps[x.dir]) return true;
    const k = x.im, st = k.stand || {}, im = imNew(x.dir, st.from || "cards");
    const one = (y) => ({ doc: Cut.doc(y.text, y.cut), from: y.from || "", notes: y.notes || [], encodings: y.encodings || null });
    const now = one(k);
    Object.assign(im, { doc: now.doc, from0: now.from, notes: now.notes, encodings: now.encodings, src: k.src || "", base: k.base || "",
      ch: k.ch || {}, past: k.past || {}, file: k.file || "", cells: !!k.cells, to: k.to || im.to, name: k.name || "", named: !!k.named, memo: k.memo || {}, changed: !!k.changed,
      was: k.mark || "", show: st.show || "", open: st.open == null ? null : st.open, top: st.top | 0, listTop: st.listTop | 0, back: st.main | 0 });
    if (st.sel) Object.assign(im.doc, { at: st.at | 0, sel: st.sel });
    Object.keys(k.texts || {}).forEach((src) => { im.texts[src] = one(k.texts[src]); });
    S.imps[x.dir] = im;
    if (!st.on) return true;
    if (!x.dir) S.home = IM_SEC;
    else if (onDir(x.dir)) { S.section = IM_SEC; S.q = ""; paint(); }
    return true;
  }
  /* A catalog renamed or removed takes its import with it. */
  function imMoved(from, to) {
    const im = S.imps[from];
    if (!im) return;
    delete S.imps[from];
    im.key = to;
    S.imps[to] = im;
  }
  const imForget = (dir) => { delete S.imps[dir]; typingSoon(); };

  /* ---- ACTS AND KEYS ---------------------------------------------------------------------------------------------- */

  /* A choice changed: the reading is asked for again. */
  function imChoose(change) {
    const im = imHere();
    if (!im) return;
    change(im.ch, im);
    im.err = ""; im.bad = ""; im.badFile = ""; im.changed = false;
    imAgain(im);
    imPaint(true);
    typingSoon();
  }
  /* The caret waits at the line, without taking the keyboard. */
  function handTo(im, line) {
    const at = Field.view(im).heads[line], t = $("#imText");
    Object.assign(im.doc, { at: line, sel: [at, at], run: null });
    if (t && t.setSelectionRange) t.setSelectionRange(at, at);
  }
  const IM_ACTS = {
    import: () => imOpen(),
    "im-show": (el) => {
      const im = imHere(), v = el.getAttribute("data-v");
      Object.assign(im, { show: im.show === v ? "" : v, open: null, pin: null });
      imHand(im);
      put($("#imSay"), imSayHtml(im));
      imRes(im);
      if (!im.file && im.show !== "out") { Field.marks(im); Field.showHand(im); follow(); }
    },
    "im-open": (el) => {
      const im = imHere(), v = el.getAttribute("data-v"), of = im.R.replies.find((x) => imRowKey(im, x) === v), id = of ? of.id : v;
      im.open = im.open === id ? "" : id;
      const top = $("#main").scrollTop, r = !im.file && im.open ? of : null;
      if (r) handTo(im, r.row - 1);
      imRes(im);
      if (!im.file) { Field.marks(im); if (r) { Field.showHand(im); follow(); } }
      $("#main").scrollTop = top;
      vlDraw(false);
      const b = $('#imRes button[data-act="im-open"][data-v="' + CSS.escape(v) + '"]');
      if (b) b.focus({ preventScroll: true });
    },
    "cut-join": (el) => {
      if (!Field.mark(imHere(), +el.getAttribute("data-v") - 1)) return;
      const b = $("#imRows .im-r.open .im-tb");
      if (b) b.focus({ preventScroll: true });
    },
    "cut-see": (el) => { const im = imHere(); im.open = null; handTo(im, +el.getAttribute("data-v") - 1); Field.marks(im); Field.showHand(im); },
    "im-pick": async () => {
      const key = imKey(), im = imHere();
      const r = await API.importPick(T("Import a file"), { files: T("Word, spreadsheets, text and exports"), all: T("All files") });
      if (imHere() !== im || imKey() !== key) return;
      /* a file chosen leaves Enter to the page's own act, never to the button that opens the file window again */
      if (r && r.file) { handLetGo("im-pick"); await imTake(im, r.file); }
      else if (r && r.error) { im.err = imWords(r); paint(); }
    },
    "im-text": () => {
      const im = imHere();
      clearTimeout(im.timer);
      imRemember(im);
      imText(im, "", null);
      Object.assign(im, { file: "", was: "", base: "", cells: false, ch: (im.past[""] || {}).ch || {}, memo: {}, pending: false, show: "", err: "", bad: "", badFile: "", changed: false });
      typingSoon();
      paint();
      const t = $("#imText");
      if (t) t.focus({ preventScroll: true });
    },
    "im-to": async (el) => {
      const to = el.getAttribute("data-v"), now = imHere();
      const name = to === "new" && now && !now.name ? await imFree(imTidy(imSaid(now)) || T("Pasted replies")) : "";
      imChoose((ch, im) => {
      im.to = to;
      /* A category of this catalog, and a match against it, mean nothing in a new one. */
      if (ch.shelf && ch.shelf.charAt(0) !== "=") delete ch.shelf;
      delete ch.match;
      if (name && !im.name) im.name = name;
      im.show = ""; im.open = null;
      paint();
      });
    },
    "im-enc": async (el) => {
      const im = imHere(), to = el.getAttribute("data-v");
      if (im.file) return imChoose((ch) => { ch.encoding = to; });
      if (imHeld(im) || to === im.doc.tag) return;
      /* The file's text read again takes the place of the one in the field, one step like any other. */
      const src = im.src, r = await API.importRead(src, { encoding: to }, "");
      if (imHere() !== im || im.src !== src) return;
      if (!r || r.error || r.text == null) { im.err = imWords(r); imPaint(true); return; }
      Cut.reread(im.doc, r.text, to);
      $("#imText").value = im.text;
      imChanged(im);
    },
    "im-lang": (el) => imChoose((ch) => { ch.lang = el.getAttribute("data-v"); }),
    "im-match": (el) => imChoose((ch, im) => { ch.match = el.getAttribute("data-v"); im.show = ""; }),
    "im-add": (el) => imChoose((ch, im) => {
      ch.add = Object.assign({}, ch.add);
      im.R.foreign.forEach((f) => { ch.add[f.lang] = el.getAttribute("data-v") === "1"; });
    }),
    "im-send": () => imSend(),
    "im-cancel": () => imCancel(),
  };
  Object.assign(IM_ACTS, Field.CUT_ACTS);
  /* The ask about two columns writes the one chosen over the other. */
  [0, 1, 2, 3, 4, 5].forEach((i) => {
    IM_ACTS["im-two-" + i] = (el) => imChoose((ch, im) => {
      const d = im.memo.two[i], pick = el.getAttribute("data-v");
      ch.columns = Object.assign({}, ch.columns);
      [d.chosen].concat(d.others).forEach((h) => { ch.columns[h] = h === pick ? d.field + (d.lang ? "." + d.lang : "") : ""; });
    });
  });

  document.addEventListener("change", (e) => {
    const t = e.target, k = t && t.getAttribute && t.getAttribute("data-im");
    if (!k || !imOn()) return;
    imChoose((ch, im) => {
      if (k === "col") ch.columns = Object.assign({}, ch.columns, { [t.getAttribute("data-h")]: t.value });
      else if (k === "sheet") {
        const on = Array.from($("#main").querySelectorAll('[data-im="sheet"]')).filter((x) => x.checked).map((x) => x.getAttribute("data-h"));
        if (on.length) ch.sheets = on; else t.checked = true;
      } else ch[k] = t.value;
      if (k === "col" || k === "sheet") { im.open = null; im.memo.two = null; }
    });
  });
  document.addEventListener("input", (e) => {
    const t = e.target, im = t && imOn() ? imHere() : null;
    if (!im) return;
    if (t.id === "imText" || t.id === "imName") imOverUndo(im);
    if (t.id === "imName") { im.name = t.value; im.named = true; $("#imSay .im-acts").innerHTML = imActs(im); typingSoon(); return; }
    if (t.id !== "imText" || im.file || im.going) return;
    imTyped(im, t, e);
  });
  /* The field answers each letter at once; the replies follow where the typing pauses. */
  function imTyped(im, t, e) {
    const all = !im.text.trim() || (im.doc.sel[0] === 0 && im.doc.sel[1] >= im.text.length);
    Field.took(im, t, e);
    Object.assign(im, { show: "", memo: {}, pending: true });
    typingSoon();
    clearTimeout(im.timer);
    im.timer = setTimeout(() => {
      const had = imHas(im);
      Object.assign(im, { pending: false, open: null, pin: S.q || "", bad: "", badFile: "", err: "", R: imCut(im) });
      if (imHere() === im && imOn()) { imPaint(true); follow(); }
      imAgain(im).then(() => { if (imHere() === im && imOn()) { follow(); if (had !== imHas(im)) paint(); } });
    }, TYPE_PAUSE);
    if (all && /^insertFrom(Paste|Drop)$/.test(e.inputType || "")) imCells(im); /* plant:paste-cells */
  }
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" || e.shiftKey || e.ctrlKey || e.altKey || e.metaKey || e.defaultPrevented || !imOn() || S.cover || S.tour != null || S.menu) return;
    if (e.target && e.target.id === "imName") { if (!e.isComposing) { e.preventDefault(); imSend(); } return; }
    if (e.target.closest && e.target.closest("input, textarea, select, button, a, [data-act], [role=radio], summary")) return;
    e.preventDefault();
    imSend();
  });
  let vlWait = 0;
  const vlSoon = () => { if (!vlWait) vlWait = requestAnimationFrame(() => { vlWait = 0; if (imOn()) vlDraw(false); }); };
  /* Heard as it comes down, so that a text's own list is heard too. */
  if ($("#main")) $("#main").addEventListener("scroll", (e) => {
    const im = e.target && e.target.id === "imRows" ? imHere() : null;
    if (im) im.listTop = e.target.scrollTop;
    vlSoon();
  }, { passive: true, capture: true });
  addEventListener("resize", () => { const im = imOn() ? imHere() : null; if (im) { vl.h = 0; vl.to = -1; imFit(im); vlDraw(true); } });

  /** Whether an import is being sent, of any catalog. */
  const imSending = () => Object.keys(S.imps).some((k) => S.imps[k].busy);

  return { IM_ACTS, imBack, imCancel, imDisc, imForget, imFrom, imGiveBack, imHere, imKept, imLive, imMoved, imOn, imPaint,
    imSending, imStart, imUndo, imWhy };
};
