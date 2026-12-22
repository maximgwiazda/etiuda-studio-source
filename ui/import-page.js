"use strict";
/* THE IMPORT PAGE: a chosen file or a written paste is at once the replies it becomes, read by the shell (src/reading.mjs) with the
   person's choices, and nothing is written until they are sent. One function of the names of ui/app.js it reads, called once by
   ui/app.js before boot; the names it returns are bound there under their own, and IM_ACTS joins the act table. */
(window.STUDIO_SCREENS = window.STUDIO_SCREENS || {}).importing = function (core) {
  const {
    $, ACTS, API, I, S, T, aiJobHtml, aiSet, cards, edsClear, editHtml, errOf, esc, flush, label, landOn, langName, langSaid, langs,
    loadProjects, onDir, onScreen, paint, paintDiscs, paintUndo, saidText, sayOnly, searchFold, seg, shelves, stkLoad, tookBulk,
    typingSoon, replyCardHtml
  } = core;

  /* One import for each catalog, by its folder, and one under "" for a file that becomes a new catalog from the list. */
  S.imps = {};
  const IM_SEC = "import", IM_FEW = 12, TYPE_PAUSE = 250;
  const imNew = (key, from) => ({ key, from: from || "cards", text: "", html: "", plain: "", file: "", base: "", pasteFile: "",
    R: null, going: "", bad: "", badFile: "", ch: {}, past: {}, memo: {}, to: key ? "into" : "new", name: "", open: null, show: "",
    all: false, err: "", reading: false, stale: false, busy: false, timer: 0, pending: false, named: false });
  const imKey = () => (S.screen === "project" && S.open ? S.open.dir : "");
  const imHere = () => (S.screen === "project" && S.open ? S.imps[S.open.dir] : S.screen === "projects" ? S.imps[""] : null) || null;
  const imOn = () => !!imHere() && (S.screen === "project" ? S.section === IM_SEC : S.home === IM_SEC);
  const imLive = (im) => !!im && (!!im.file || !!im.going || !!im.text.trim());
  const imEmpty = () => ({ replies: [], out: [], same: [], foreign: [], take: [], shelves: [], columns: [], doubled: [], notes: [],
    sheets: null, encodings: null, changed: {}, primary: "", unsure: "", matched: 0, byId: false, paste: true, fingerprint: "" });
  /* Where nothing is in the catalog yet, or the replies become a new one, they go to the draft at once. */
  const imBare = (im) => im.to === "new" || !cards().length;
  /* The categories the send would make, the one for rows that name none left out. */
  const imNewShelves = (R) => Array.from(new Set(R.replies.filter((r) => r.shelfNew && !r.noCategory).map((r) => r.shelfNew)));
  const imInto = (im) => (im.to === "new" ? "" : im.key);
  const imWords = (r) => (r && r.said ? saidText(r.said) : String((r && (r.error || r.refusal)) || ""));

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

  /** Asked for again, since a choice or the text changed; one asking at a time, and the last one holds. */
  async function imRead(im) {
    im.stale = true;
    if (im.reading) return;
    im.reading = true;
    try {
      while (im.stale) { im.stale = false; await imReadOnce(im); }
    } finally { im.reading = false; }
  }
  async function imReadOnce(im) {
    let file = im.file;
    im.err = "";
    if (!file) {
      const words = im.text;
      if (!words.trim()) { im.R = null; im.memo = {}; return; }
      const w = await API.importPaste(words, im.plain === words ? im.html : "", im.pasteFile);
      if (!w || w.error || !w.file) { if (!im.stale) { im.err = imWords(w); im.R = imEmpty(); } return; }
      file = im.pasteFile = w.file;
    }
    if (im.key && onDir(im.key)) await flush();
    const r = await API.importRead(file, im.ch, imInto(im));
    if (im.stale) return;
    if (!r || r.error) { im.err = imWords(r); im.R = im.file ? im.R : null; return; }
    imTook(im, r);
  }
  /* What Studio could not tell is remembered while the source stands, so that a choice made of it can be made again. */
  function imTook(im, r) {
    const m = im.memo;
    if (r.encodings && r.encodings.length > 1) m.encodings = r.encodings;
    if (r.unsure) m.lang = true;
    if (r.matched && !r.byId) m.titles = r.matched;
    if (r.doubled && r.doubled.length && !m.two) m.two = r.doubled;
    r.replies.forEach((x) => { x.find = null; });
    im.R = r;
  }
  /** The page read again for what it shows now, painted while its source and the screen are as asked. */
  async function imAgain(im) {
    await imRead(im);
    if (imHere() === im && imOn()) { imPaint(true); paintDiscs(); }
  }
  const headed = (R) => R.columns.length > 0 && R.columns.some((c) => c.header);
  /* A file is offered its columns only where its name says it holds rows. */
  const tabled = (name) => /\.(csv|tsv|txt|md|json|xlsx|xlsm|xls)$/i.test(name);

  /** A file taken: shown as being read, then as its replies. One nothing can be made of leaves the page as it was, with the reason. */
  async function imTake(im, file) {
    const prev = { file: im.file, base: im.base, R: im.R, ch: im.ch, open: im.open, memo: im.memo };
    if (im.file) im.past[im.base] = im.ch;
    const base = String(file).split(/[\\/]/).pop();
    Object.assign(im, { file, base, going: base, bad: "", badFile: "", err: "", R: null, show: "", all: false, open: null, memo: {},
      ch: Object.assign({}, im.past[base] || {}) });
    if (S.undo && S.undo.im) S.undo = null;
    imRepaint(im);
    await imRead(im);
    im.going = "";
    const R = im.R;
    if (!R || (R.refused && !(tabled(base) && headed(R)))) {
      const why = R && R.refused ? R.refused.said : null;
      /* A file of a kind that holds no rows is said plainly; the reading's own reason is about rows. */
      Object.assign(im, prev, { bad: base, badWhy: tabled(base) ? (why ? saidText(why) : im.err) : "", err: "",
        badFile: /\.(txt|md)$/i.test(base) ? file : "" });
    } else if (im.to === "new" && !im.named) im.name = imName(base.replace(/\.[^.]+$/, ""));
    imRepaint(im);
  }
  const imRepaint = (im) => { if (imHere() === im && imOn()) paint(); else paintDiscs(); };
  /** A name no catalog holds yet. */
  const imName = (n) => {
    const has = (x) => (S.projects || []).some((p) => String(p.name).toLowerCase() === x.toLowerCase());
    let k = 2, x = n;
    while (has(x)) x = n + " " + k++;
    return x;
  };

  /* ---- THE SENTENCE ----------------------------------------------------------------------------------------------- */

  const imPart = (im, k, words) => '<button type="button" class="rvw-part im-k-' + k + (im.show === k ? " on" : "")
    + '" aria-pressed="' + (im.show === k) + '" data-act="im-show" data-v="' + k + '">' + words + "</button>";
  function imLede(im) {
    const R = im.R;
    if (im.going) return '<span class="im-spin" aria-hidden="true"></span>' + mix("Reading {FILE}…", { FILE: fileSpan(im.going) });
    if (!R) return esc(T("Paste the replies, or choose their file. They are shown here before the catalog changes."));
    if (im.file && R.refused && !R.columns.some((c) => c.field === "body")) return esc(T("No column is chosen as the text of the replies."));
    const n = R.replies.length, fresh = R.replies.filter((r) => r.op === "new").length, chg = n - fresh, straight = imBare(im), s = [];
    const from = im.file ? mix("from {FILE}", { FILE: fileSpan(im.base) }) : esc(T("from the pasted text"));
    let head;
    if (!n) {
      const same = R.same.length;
      if (same) head = mix(same === 1 ? "Nothing {FROM} is new: {N} reply is the same as in the catalog."
        : "Nothing {FROM} is new: {N} replies are the same as in the catalog.", { FROM: from, N: num(same) });
      else head = im.file ? mix("No replies were found in {FILE}.", { FILE: fileSpan(im.base) }) : esc(T("No replies were found in the pasted text."));
    } else {
      const shelved = new Set(R.replies.map((r) => r.shelf || r.shelfNew)).size, plain = straight || !chg;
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
    if (out) s.push(imPart(im, "out", mix(out === 1 ? "{N} row is left out" : "{N} rows are left out", { N: num(out) })) + ".");
    return head.replace(/: (?=<b>)/g, ":\u00a0") + (s.length || im.show ? '<span class="im-parts">' + s.join(" ")
      + (im.show ? ' <button type="button" class="rvw-link" data-act="im-show" data-v="">' + esc(T("Show all")) + "</button>" : "") + "</span>" : "");
  }
  const imBadHtml = (im) => (im.bad ? '<p class="im-bad" role="alert"><b>' + mix("{FILE} could not be read.", { FILE: esc(im.bad) }) + "</b> "
    + esc(im.badWhy || T("Studio reads Excel, CSV, text and JSON files. The replies can be copied from it and pasted.")) + "</p>" : "")
    + (im.badFile && imModel(im) ? '<div class="im-ai-file">' + aiJobHtml("import", { card: im.badFile, lang: "" }) + "</div>" : "")
    + (im.err ? '<p class="im-bad" role="alert">' + esc(im.err) + "</p>" : "");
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
    keys: "Keywords", id: "Identifier" }[field]) + (lang ? " (" + langSaid(lang) + ")" : "");
  const imLangList = (codes) => {
    const w = codes.map((l) => esc(langSaid(l)));
    return w.length < 2 ? w.join("") : mix("{LIST} and {LAST}", { LIST: w.slice(0, -1).join(", "), LAST: w[w.length - 1] });
  };
  function imAsks(im) {
    const R = im.R, m = im.memo, q = [];
    const ask = (p, c, cls) => q.push('<div class="im-q' + (cls ? " " + cls : "") + '"><p>' + p + "</p>" + c + "</div>");
    if (m.encodings) {
      const now = im.ch.encoding || R.encoding;
      ask(esc(T("Which of these reads correctly?")), '<div class="im-os" role="radiogroup">' + m.encodings.map((e) =>
        '<button type="button" role="radio" aria-checked="' + (e.encoding === now) + '" class="im-o" data-act="im-enc" data-v="'
        + esc(e.encoding) + '"><span>' + esc(e.sample) + "</span></button>").join("") + "</div>", "wide");
    }
    if (m.lang) ask(esc(T("Which language are these replies in?")), seg("im-lang", langs().map((l) => [l, langName(l)]), R.primary));
    if ((R.paste || R.textual) && R.replies.length === 1 && !R.out.length && Object.values(R.replies[0].body).some((v) => v.indexOf("\n") >= 0))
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
      ask(mix("More than one column holds {WHAT}. Which one should be used?", { WHAT: esc(imWhat(d.field, d.lang)) }),
        seg("im-two-" + i, heads.map((h) => [h, h]), now));
    });
    const nocat = R.replies.filter((r) => r.noCategory).length;
    if (nocat && !R.paste) ask(mix(nocat === 1 ? "{N} has no category in the file." : "{N} have no category in the file.", { N: num(nocat) }),
      imCat(im, R));
    return q.length ? '<section class="im-asks">' + imHead(esc(T("To decide"))) + q.join("") + "</section>" : "";
  }

  /* ---- THE REPLIES ------------------------------------------------------------------------------------------------ */

  const imShelf = (r) => (r.shelf ? label(shelves().find((t) => t.id === r.shelf) || {}) : r.shelfNew || imNone());
  const imShown = (map, R) => (map[S.lang] ? S.lang : map[R.primary] ? R.primary : Object.keys(map)[0]);
  const imTitle = (R, r) => r.title[imShown(r.title, R)] || "";
  function imWhy(c) {
    if (c.kind === "token") return T("Etiuda does not fill in {TOKEN}, so the customer would see it as written.", { TOKEN: c.value });
    if (c.kind === "joined") return T("A line standing alone was taken as the end of this reply.");
    if (c.kind === "error") return T("The text is a spreadsheet error: {VALUE}.", { VALUE: c.value });
    if (c.kind === "title") return T("The catalog already has a reply with this title.");
    return T("Some letters could not be read.");
  }
  function imChips(im, r) {
    return (r.op === "change" && !imBare(im) ? '<span class="chip im-c change">' + esc(T("Changed")) + "</span>" : "")
      + (r.checks.length ? '<span class="chip im-c check">' + esc(T("Check first ##card")) + "</span>" : "");
  }
  function imRow(im, r) {
    const R = im.R, open = im.open === r.id, title = imTitle(R, r);
    const fresh = r.shelfNew && !r.noCategory && !imBare(im);
    const cat = '<span class="im-cat">' + esc(imShelf(r)) + (fresh ? esc(T(", new ##category")) : "") + "</span>";
    const name = '<button type="button" class="im-tb" data-act="im-open" data-v="' + esc(r.id) + '" aria-expanded="false">';
    const lang = imShown(r.body, R);
    if (!open) return '<article class="im-r" data-r="' + esc(r.id) + '"><div class="im-h" data-act="im-open" data-v="' + esc(r.id) + '"><span class="im-tt">'
      + name + esc(title) + "</button>" + imChips(im, r) + '</span><span class="im-t">' + esc(r.body[lang]) + "</span>" + cat + "</div></article>";
    /* The reply in hand is Review's card: its words in the first language, the others beside them. */
    const was = r.was || null, before = (part, x) => (was ? (was[part] || {})[x] || "" : "");
    const said = (x) => { const now = r.body[x], old = before("body", x); return now ? (was && old && now !== old ? editHtml(old, now) : esc(now))
      : old ? esc(old) : '<span class="im-dim">' + esc(T("No text")) + "</span>"; };
    const side = R.take.filter((x) => x !== lang && (r.body[x] || R.take.length < 4 || before("body", x))).map((x) => ({
      head: (langName(x).length < 3 ? langSaid(x) : langName(x)) + (was && r.body[x] && r.body[x] === before("body", x) ? T(", unchanged") : ""),
      html: "<p>" + said(x) + "</p>" }));
    const old = before("title", imShown(r.title, R));
    const at = R.paste ? "" : T("Row {ROW}", { ROW: r.row }) + (r.sheet ? ", " + r.sheet : "");
    const meta = [at, r.untitled ? T("The title is its first words") : ""].filter(Boolean).join(" · ");
    return '<article class="im-r open ba-card" data-r="' + esc(r.id) + '">' + replyCardHtml({ title,
      titleHtml: name.replace('="false"', '="true"') + (old && old !== title ? editHtml(old, title) : esc(title)) + "</button>",
      chips: imChips(im, r), where: imShelf(r) + (fresh ? T(", new ##category") : ""), side,
      words: "<p>" + said(lang) + "</p>" + r.checks.map((c) => '<p class="im-w">' + esc(imWhy(c)) + "</p>").join("")
        + (meta ? '<p class="im-m">' + esc(meta) + "</p>" : "") }) + "</article>";
  }
  const imWhyOut = (o) => (o.why === "text" ? T("No text in this row") : o.why === "twice" ? T("The same reply as in row {ROW}", { ROW: o.of.row })
    : T("The text is only in a language left out."));
  const imOutRow = (im, o) => '<div class="im-out"><span class="im-n">' + esc(T("Row {ROW}", { ROW: o.row }) + (o.sheet ? ", " + o.sheet : ""))
    + '</span><b class="im-ob">' + esc(o.title || "") + "</b><span>" + esc(imWhyOut(o)) + "</span></div>";

  /* The list draws only what is in view: closed rows stand at one height, the open one at its own, and the rest is room. */
  const vl = { rows: [], draw: null, at: -1, h: 0, openH: 0, from: 0, to: -1 };
  function imList(im) {
    const R = im.R, w = searchFold(S.q || "");
    const head = (words) => '<section class="im-list">' + imHead(esc(words));
    vl.rows = []; vl.draw = null; vl.at = -1; vl.to = -1;
    if (im.show === "out") {
      vl.rows = R.out.filter((o) => !w || searchFold(o.title).indexOf(w) >= 0);
      vl.draw = (o) => imOutRow(im, o);
      return head(T("Left out")) + '<div class="im-vl" id="imVl"></div></section>';
    }
    const hit = (r) => {
      if (!w) return true;
      if (r.find == null) r.find = searchFold(Object.values(r.title).concat(Object.values(r.body), imShelf(r)).join(" "));
      return r.find.indexOf(w) >= 0;
    };
    const all = R.replies.filter((r) => (!im.show || (im.show === "check" ? r.checks.length : im.show === "bare" ? r.bare : r.op === im.show)) && hit(r));
    if (!all.length) return R.replies.length ? head(T("Replies")) + '<p class="im-m im-void">' + esc(T("No reply matches this search.")) + "</p></section>" : "";
    if (im.open === null) im.open = all[0].id;
    vl.rows = im.all || all.length <= IM_FEW + 3 ? all : all.slice(0, IM_FEW);
    vl.draw = (r) => imRow(im, r);
    vl.at = vl.rows.findIndex((r) => r.id === im.open);
    return head(T("Replies")) + '<div class="im-vl" id="imVl"></div>' + (vl.rows.length < all.length
      ? '<button type="button" class="im-more" data-act="im-all">' + mix("Show all: {N}", { N: window.STUDIO_T.N(all.length) }) + "</button>" : "") + "</section>";
  }
  /** The rows in view, drawn where the scroll has left the ones drawn (or `force`). */
  function vlDraw(force) {
    const box = $("#imVl"), main = $("#main");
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
    box.innerHTML = vl.rows.slice(vl.from, vl.to + 1).map(vl.draw).join("");
    if (held) { const b = box.querySelector('button[data-v="' + CSS.escape(held) + '"]'); if (b) b.focus({ preventScroll: true }); }
    const shut = box.querySelector(".im-r:not(.open), .im-out"), open = box.querySelector(".im-r.open");
    const was = [vl.h, vl.openH];
    if (shut && shut.offsetHeight) vl.h = shut.offsetHeight;
    if (open && open.offsetHeight) { const cs = getComputedStyle(open); vl.openH = open.offsetHeight + parseFloat(cs.marginTop) + parseFloat(cs.marginBottom); }
    if (was[0] !== vl.h || was[1] !== vl.openH) { vl.to = -1; vlDraw(true); }
  }

  /* ---- WHAT WAS BROUGHT IN ---------------------------------------------------------------------------------------- */

  const imClip = (s) => String(s || "").replace(/<[^>]+>|&nbsp;/g, " ").trim().slice(0, 70);
  const NOTED = /^(hidden rows read|the sheet "\{SHEET\}" is hidden)/;
  function imFile(im) {
    const R = im.R;
    const again = '<div class="im-again"><button class="btn sm" data-act="im-pick">' + esc(T("Another file…")) + '</button><button class="btn sm" data-act="im-text">'
      + esc(T("Paste text instead")) + "</button></div>";
    if (!R) return imHead(esc(T("The file"))) + again;
    if (R.textual) return imHead(esc(T("The file"))) + again + '<div class="im-foot">' + imChoices(im) + "</div>";
    const codes = langs().slice();
    R.columns.forEach((c) => { if (c.lang && codes.indexOf(c.lang) < 0) codes.push(c.lang); });
    const opts = [["", T("Do not import")]];
    ["title", "body", "note"].forEach((f) => codes.forEach((l) => opts.push([f + "." + l, imWhat(f, l)])));
    ["shelf", "requests", "role", "keys", "id"].forEach((f) => opts.push([f, imWhat(f, "")]));
    const col = (c) => {
      const lang = c.lang || (["title", "body", "note"].includes(c.field) ? R.primary : "");
      const now = c.field ? c.field + (lang ? "." + lang : "") : "";
      return '<div class="im-col' + (now ? "" : " no") + '"><div><b>' + esc(c.header || T("no heading")) + "</b><small>" + esc(imClip(c.first))
        + '</small></div><select class="field" data-im="col" data-h="' + esc(c.header) + '" aria-label="' + esc(c.header) + '">'
        + opts.map((o) => '<option value="' + esc(o[0]) + '"' + (o[0] === now ? " selected" : "") + ">" + esc(o[1]) + "</option>").join("") + "</select></div>";
    };
    const sheets = R.sheets && R.sheets.length > 1 ? "<h4>" + esc(T("Sheets")) + "</h4>" + R.sheets.map((s) =>
      '<label class="im-sh' + (s.has ? "" : " no") + '"><input type="checkbox" data-im="sheet" data-h="' + esc(s.name) + '"' + (s.on ? " checked" : "")
      + (s.has ? "" : " disabled") + "><b>" + esc(s.name) + "</b><small>"
      + esc(!s.has ? T("no replies in it") : s.rows === 1 ? T("{N} row ##sheet", { N: s.rows }) : T("{N} rows ##sheet", { N: s.rows })) + "</small></label>").join("") : "";
    const cleaned = (R.changed.html || []).length;
    const notes = R.notes.filter((f) => f.said && ((f.loss && f.loss !== "column") || NOTED.test(f.said.frame)) && !/Sheets not read/.test(f.said.frame))
      .map((f) => '<p class="im-m">' + esc(saidText(f.said)) + "</p>").join("");
    return imHead(esc(T("The file"))) + again + sheets + "<h4>" + esc(T("Columns")) + "</h4>"
      + (R.guessed ? '<p class="im-m">' + esc(T("The headings are unfamiliar, so the columns were recognised by what they hold.")) + "</p>" : "")
      + R.columns.filter((c) => c.field).concat(R.columns.filter((c) => !c.field)).map(col).join("")
      + (cleaned ? '<p class="im-m im-cl">' + mix("Replies cleaned of HTML tags: {N}.", { N: window.STUDIO_T.N(cleaned) }) + "</p>" : "") + notes;
  }
  /* The language and the category of replies that name none: a paste, or a text file. */
  function imChoices(im) {
    const R = im.R, into = im.to === "into" && im.key;
    const codes = langs().slice();
    if (R.primary && codes.indexOf(R.primary) < 0) codes.push(R.primary);
    return (into && codes.length > 1 ? '<label class="im-kv"><span>' + esc(T("Language")) + '</span><select class="field" data-im="lang">'
      + codes.map((l) => '<option value="' + esc(l) + '"' + (l === R.primary ? " selected" : "") + ">" + esc(langSaid(l)) + "</option>").join("") + "</select></label>" : "")
      + (into && shelves().length ? '<label class="im-kv"><span>' + esc(T("Category")) + "</span>" + imCat(im, R) + "</label>" : "");
  }
  const imModel = (im) => aiSet() && !!im.key && im.to === "into";
  function imFoot(im) {
    if (!im.R) return '<span class="im-m">' + esc(T("A heading or a blank line starts a new reply. The first line of each is its title.")) + "</span>";
    return imChoices(im) + (imModel(im) ? aiJobHtml("import", { card: "", lang: "" }) : "")
      + '<button class="btn sm" data-act="im-pick">' + esc(T("Choose a file instead…")) + "</button>";
  }
  const imDoor = () => '<section class="im-door"><div class="im-ic">' + I("import") + "</div><h3>" + esc(T("A file")) + "</h3><p>"
    + esc(T("Excel, CSV, text or JSON. It can also be dropped anywhere on this window.")) + '</p><button class="btn" data-act="im-pick">'
    + esc(T("Choose a file…")) + "</button></section>";
  const imWait = () => '<section class="im-list im-ghost" aria-hidden="true">' + imHead(esc(T("Replies"))) + "<div><i></i><i></i></div>".repeat(6) + "</section>";
  function imTo(im) {
    const name = im.to === "new" ? '<input class="field" id="imName" aria-label="' + esc(T("Name of the new catalog")) + '" placeholder="'
      + esc(T("Name of the new catalog")) + '" value="' + esc(im.name) + '" autocomplete="off">' : "";
    if (!im.key) return name;
    return seg("im-to", [["into", T("Into {CATALOG}", { CATALOG: S.open.name })], ["new", T("As a new catalog")]], im.to, "",
      T("Where the replies are added")) + name;
  }
  const imKind = (im) => (im.going ? "going" : im.file ? "file" : im.R ? "paste" : "door");
  const imResHtml = (im, kind) => (kind === "door" ? imDoor() : kind === "going" || !im.R ? imWait() : imAsks(im) + imList(im));

  /** The page. `keep` leaves the text field as it is under the hand and draws the rest anew. */
  function imPaint(keep) {
    onScreen("import");
    const im = imHere();
    if (!im) return;
    const kind = imKind(im), main = $("#main"), box = keep && $("#im"), top = main.scrollTop;
    const at = document.activeElement, atId = at && main.contains(at) ? at.id : "";
    const pick = at && main.contains(at) && at.getAttribute("data-im") ? [at.getAttribute("data-im"), at.getAttribute("data-h")] : null;
    const caret = atId ? [at.selectionStart, at.selectionEnd] : null;
    if (box && $("#imText") && (kind === "paste" || kind === "door")) {
      box.querySelector(".im-grid").className = "im-grid " + kind;
      $("#imSay").innerHTML = imSayHtml(im);
      $("#imRes").innerHTML = imResHtml(im, kind);
      $("#imFoot").innerHTML = imFoot(im);
    } else {
      const src = kind === "file" ? imFile(im) : kind === "going" ? imHead(esc(T("The file")))
        : imHead('<label for="imText">' + esc(T("Pasted text")) + "</label>") + '<textarea class="ta" id="imText" spellcheck="false" placeholder="'
          + esc(T("Paste replies here")) + '">' + esc(im.text) + '</textarea><div class="im-foot" id="imFoot">' + imFoot(im) + "</div>";
      main.innerHTML = '<div class="pad im" id="im"><div class="im-head"><h1>' + esc(T("Import")) + '</h1><div class="im-to">' + imTo(im)
        + '</div></div><section class="im-say" id="imSay">' + imSayHtml(im) + '</section><div class="im-grid ' + kind
        + '"><section class="im-src">' + src + '</section><div class="im-res" id="imRes">' + imResHtml(im, kind) + "</div></div></div>";
      const again = atId ? $("#" + atId) : pick ? Array.from(main.querySelectorAll('[data-im="' + pick[0] + '"]')).find((x) => x.getAttribute("data-h") === pick[1]) : null;
      if (again) { again.focus({ preventScroll: true }); if (caret && caret[0] != null) again.setSelectionRange(caret[0], caret[1]); }
    }
    const t = $("#imText");
    if (t) t.readOnly = !!(S.aiJob["import||"] && S.aiJob["import||"].state === "drafting");
    main.scrollTop = top;
    vlDraw(true);
    /* Words given back after a restart, or a source not yet read, are read as the page first shows them. */
    if (!im.R && !im.reading && !im.going && (im.file || im.text.trim()) && !im.err) imAgain(im);
  }
  /* The replies and what is asked of them, drawn again alone. */
  function imRes(im) {
    const res = $("#imRes");
    if (!res) return;
    res.innerHTML = imResHtml(im, imKind(im));
    vlDraw(true);
  }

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
    if (t) t.focus();
  }
  /** A file picked or dropped, on the catalog in front, or from the list of catalogs as a new one. */
  async function imFrom(file) {
    const key = imKey();
    const im = S.imps[key] || (S.imps[key] = imNew(key, key ? S.section : "overview"));
    if (!key) S.home = IM_SEC;
    imShow();
    await imTake(im, file);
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
      d.title = T("Back to the import: {FILE}", { FILE: im.file ? im.base : T("pasted text") });
      d.setAttribute("aria-label", d.title);
    }
  }

  /* ---- SENDING, CLOSING AND UNDOING ------------------------------------------------------------------------------- */

  async function imSend() {
    const im = imHere();
    if (!im || im.busy || im.going) return;
    if (im.pending) { clearTimeout(im.timer); im.pending = false; await imRead(im); }
    const R = im.R;
    if (im.reading || !R || R.refused || !R.replies.length || (im.to === "new" && !im.name.trim())) return;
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
    const said = r.straight ? T("Replies saved to the draft: {N}", { N: n }) + (check ? T(". To check first: {N}", { N: check }) : "")
      : T("Sent to Review: {N}", { N: n }) + (r.rejected ? T(". Rejected before: {N}", { N: r.rejected }) : "")
        + (r.accepted ? T(". Accepted before: {N}", { N: r.accepted }) : "");
    if (!onDir(key)) { paintDiscs(); return; }
    if (r.straight) {
      tookBulk(r);
      S.undo = { dir: key, bulk: true, im, said };
      S.section = "cards"; S.lang = langs()[0]; S.err = null;
      paint();
      sayOnly(said);
      return;
    }
    S.undo = { dir: key, bulk: true, im, sent: r.file, said };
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
    S.undo = live ? { dir: im.key, bulk: true, im, left: true, said: T("Import closed: {FILE}", { FILE: im.file ? im.base : T("pasted text") }) } : null;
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
    Object.assign(im, { busy: false, err: "", pasteFile: "" });
    S.imps[dir] = im;
    typingSoon();
    if (dir) { S.section = IM_SEC; S.q = ""; } else S.home = IM_SEC;
    paint();
    await imAgain(im);
    sayOnly(T("Undone: {SAID}", { SAID: u.said }));
  }

  /* ---- WHAT IS KEPT ------------------------------------------------------------------------------------------------ */

  /** Pasted text is typing: kept with the editors' while Studio runs, and given back at the next start. A file stays where it is. */
  const imKept = () => Object.keys(S.imps).map((k) => S.imps[k]).filter((im) => im.text.trim()).map((im) => ({ dir: im.key,
    im: { text: im.text, html: im.plain === im.text ? im.html : "", to: im.to, name: im.name, ch: im.ch } }));
  function imGiveBack(x) {
    if (!S.imps[x.dir]) S.imps[x.dir] = Object.assign(imNew(x.dir, "cards"), x.im, { plain: x.im.text, named: !!x.im.name });
    return true;
  }
  /* A catalog renamed or removed takes its import with it; a sign-out the person confirmed leaves none. */
  function imMoved(from, to) {
    const im = S.imps[from];
    if (!im) return;
    delete S.imps[from];
    im.key = to;
    S.imps[to] = im;
  }
  const imForget = (dir) => { delete S.imps[dir]; typingSoon(); };
  const imClear = () => { S.imps = {}; typingSoon(); };

  /* ---- ACTS AND KEYS ---------------------------------------------------------------------------------------------- */

  /* A choice changed: the reading is asked for again. */
  function imChoose(change) {
    const im = imHere();
    if (!im) return;
    change(im.ch, im);
    im.err = ""; im.bad = ""; im.badFile = "";
    imAgain(im);
    imPaint(true);
  }
  const IM_ACTS = {
    import: () => imOpen(),
    "im-show": (el) => {
      const im = imHere(), v = el.getAttribute("data-v");
      im.show = im.show === v ? "" : v; im.open = null; im.all = false;
      $("#imSay").innerHTML = imSayHtml(im);
      imRes(im);
    },
    "im-open": (el) => {
      const im = imHere(), v = el.getAttribute("data-v");
      im.open = im.open === v ? "" : v;
      const top = $("#main").scrollTop;
      imRes(im);
      $("#main").scrollTop = top;
      vlDraw(false);
      const b = $('#imRes button[data-act="im-open"][data-v="' + CSS.escape(v) + '"]');
      if (b) b.focus({ preventScroll: true });
    },
    "im-all": () => { const im = imHere(); im.all = true; imRes(im); },
    "im-pick": async () => {
      const key = imKey(), im = imHere();
      const r = await API.importPick(T("Import a file"), { files: T("Spreadsheets, text and exports"), all: T("All files") });
      if (imHere() !== im || imKey() !== key) return;
      if (r && r.file) await imTake(im, r.file);
      else if (r && r.error) { im.err = imWords(r); paint(); }
    },
    "im-text": () => {
      const im = imHere();
      im.past[im.base] = im.ch;
      Object.assign(im, { file: "", base: "", ch: {}, memo: {}, R: null, show: "", open: null, err: "", bad: "", badFile: "" });
      paint();
      const t = $("#imText");
      if (t) t.focus();
    },
    "im-to": (el) => imChoose((ch, im) => {
      im.to = el.getAttribute("data-v");
      /* A category of this catalog, and a match against it, mean nothing in a new one. */
      if (ch.shelf && ch.shelf.charAt(0) !== "=") delete ch.shelf;
      delete ch.match;
      if (im.to === "new" && !im.name) im.name = imName(im.file ? im.base.replace(/\.[^.]+$/, "") : T("Pasted replies"));
      im.show = ""; im.open = null;
      paint();
    }),
    "im-enc": (el) => imChoose((ch) => { ch.encoding = el.getAttribute("data-v"); }),
    "im-lang": (el) => imChoose((ch) => { ch.lang = el.getAttribute("data-v"); }),
    "im-match": (el) => imChoose((ch, im) => { ch.match = el.getAttribute("data-v"); im.show = ""; }),
    "im-add": (el) => imChoose((ch, im) => {
      ch.add = Object.assign({}, ch.add);
      im.R.foreign.forEach((f) => { ch.add[f.lang] = el.getAttribute("data-v") === "1"; });
    }),
    "im-send": () => imSend(),
    "im-cancel": () => imCancel(),
  };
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
    /* What is typed or pasted now is the import in hand: the offer to bring the sent or closed one back ends. */
    if ((t.id === "imText" || t.id === "imName") && S.undo && S.undo.im && S.undo.dir === im.key) { S.undo = null; paintUndo(); }
    if (t.id === "imName") { im.name = t.value; im.named = true; $("#imSay .im-acts").innerHTML = imActs(im); typingSoon(); return; }
    if (t.id !== "imText") return;
    im.text = t.value;
    Object.assign(im, { open: null, show: "", bad: "", badFile: "", err: "", memo: {}, pending: true });
    typingSoon();
    clearTimeout(im.timer);
    im.timer = setTimeout(() => { im.pending = false; imAgain(im).then(() => paint()); }, TYPE_PAUSE);
  });
  /* The headings of what is pasted, where its program put them on the clipboard, while the field holds that paste alone. */
  document.addEventListener("paste", (e) => {
    const t = e.target, im = t && t.id === "imText" && imOn() ? imHere() : null;
    if (!im || !e.clipboardData) return;
    const whole = !t.value.trim() || (t.selectionStart === 0 && t.selectionEnd === t.value.length);
    im.html = whole ? e.clipboardData.getData("text/html") || "" : "";
    im.plain = whole ? String(e.clipboardData.getData("text/plain") || "").replace(/\r\n?/g, "\n") : "";
  });
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" || e.shiftKey || e.ctrlKey || e.altKey || e.metaKey || e.defaultPrevented || !imOn() || S.cover || S.tour != null || S.menu) return;
    if (e.target.closest && e.target.closest("input, textarea, select, button, a, [data-act], [role=radio], summary")) return;
    e.preventDefault();
    imSend();
  });
  let vlWait = 0;
  const vlSoon = () => { if (!vlWait) vlWait = requestAnimationFrame(() => { vlWait = 0; if (imOn()) vlDraw(false); }); };
  if ($("#main")) $("#main").addEventListener("scroll", vlSoon, { passive: true });
  addEventListener("resize", () => { if (imOn()) { vl.h = 0; vl.to = -1; vlDraw(true); } });

  return { IM_ACTS, imBack, imCancel, imClear, imDisc, imForget, imFrom, imGiveBack, imHere, imKept, imLive, imMoved, imOn, imPaint,
    imUndo, imWhy };
};
