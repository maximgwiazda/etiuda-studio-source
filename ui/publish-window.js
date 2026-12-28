"use strict";
/* PUBLISHING, a fifth kind of window in the editors' frame (the designer's values): what the next revision holds, its note, what the
   checks say of it and who gets it. One function of the names of ui/app.js it reads, as the other screens are. The editors' host places
   the window, puts it away and brings it back, and gives it its keys; this file draws it, reads its plan and presses. One a catalog, and always of the draft as
   it stands: after a publish it says that nothing is new, and the team loads the revision. */
(window.STUDIO_SCREENS = window.STUDIO_SCREENS || {}).publishing = function (core) {
  const { $, ACTS, API, EDP, EDS, I, PR_NOTELESS, S, T, aiDrafts, cardById, cardOpen, chgBrings, chgNoteHtml, chgRead, chgUndo, chooseTeams, ctAll, ctBeaten, ctMates, ctNameOf, ctStuck,
    ctWent, ctWhy, ctxStub, edCatalog, edDay, edEl, edFrame, edHeadHtml, edHeldIn, edJumpTag, edKeyOf, edMoved, edOpenTag, edRec, edsHere, errOf, errText, esc, faultCopyBtn,
    faultSeen, findingLine, firstText, flush, flushFacts, flushTag, focusFinding, fullNameOf, handHeld, hhmm, knownName, langCode, langName, langSaid, langs, listMissed, listedTook,
    loadProjects, namedIn, newerOut, newerShutSaid, notelessSaid, onDir, phraseHtml, onRelay, onScreen, openDir, paint, paintDiscs, paintEds, plBound, prInitials, prLater, prNothing, prOwedSaid, prRows, prStateOf,
    prSavedSaid, prTally, prUndoWords, publishQuiet, saidText, samePath, saveState, shown, signInBeside, statusEvent, teamName, teamTargetDir, tell, titleShown, typingSoon, undoRestoreHtml, unsentSaid,
    unsentTold, vnOpen } = core;
  const C = window.STUDIO_T.C, NB = String.fromCharCode(160);
  const KIND = "publish", SEE = 6, NAMES = 7, FACES = 60, WAIT = 1000;

  /* ---- the words, each in one place; what names no key of its own is Studio's already ---- */
  const rev = (n) => T("rev {REV} ##publish", { REV: n });
  /* A catalog that came in already published has no time of its own publishing here: its revision's edition is dated. */
  const dated = (p) => String(p.published || p.was || "").slice(0, 10);
  const REV = (said, n) => String(said).split(" {REV}").join(NB + n);
  const W = {
    changesN: (n) => C(n, "{N} change", "{N} changes"),
    repliesN: (n) => C(n, "{N} reply", "{N} replies"),
    computersN: (n) => C(n, "{N} computer ##publish", "{N} computers ##publish"),
    peopleN: (n) => C(n, "{N} person", "{N} people"),
    teamsN: (n) => C(n, "{N} team ##publish", "{N} teams ##publish"),
    since: (p) => !dated(p) ? "" : T("Since rev {REV}, published {DATE}.", { REV: p.rev, DATE: edDay(dated(p)) }),
    nothing: (p) => !dated(p) ? "" : T("Nothing has changed since rev {REV}, published {DATE}.", { REV: p.rev, DATE: edDay(dated(p)) }),
    out: (n) => C(n, "One editor has unsaved changes. They are not published.", "{N} editors have unsaved changes. They are not published."),
    stop: (n) => C(n, "{N} stops publishing", "{N} stop publishing"),
    waits: (l, n) => C(n, "{LANG} is still missing in {N} reply", "{LANG} is still missing in {N} replies").split("{LANG}").join(l),
    noGreeting: (l) => T("No greeting in {LANG}", { LANG: l }),
    led: (person) => T("led by {PERSON} ##publish", { PERSON: person }),
    sending: (n) => T("Sending rev {N}… ##publish", { N: n }),
    have: (a, b, n) => REV(C(b, "{A} of {N} computer has rev {REV}", "{A} of {N} computers have rev {REV}"), n).split("{A}").join(String(a)),
    haveAll: (b, n) => REV(C(b, "The team's computer has rev {REV}", "All {N} computers have rev {REV}"), n),
    done: (n) => T("Rev {N} is published", { N: n }),
    failed: () => T("Nothing was published"),
    changed: () => T("The catalog changed just now, so nothing was published. This is how it stands."),
    back: (said) => (said ? T("Back to publishing: {STATE}", { STATE: said }) : T("Back to publishing")),
  };
  const cap = (s) => s.charAt(0).toLocaleUpperCase() + s.slice(1);
  /** Names in a line: all of up to seven, else the first six and the count of the rest. */
  const nameList = (l) => (l.length > NAMES ? l.slice(0, NAMES - 1).join(", ") + " " + T("and {N} more", { N: l.length - NAMES + 1 }) : l.join(", "));

  /* ---- WHAT IS WRITTEN IN IT: the note and the reason for errors, by catalog (its folder and its id), so that neither goes out with another.
     Kept on the disk with the editors' typing until it is published. `out` is what a press took with it, {notes, over, press}: the boxes are
     empty from then on, and what is typed while the revision is on its way is the next one's. ---- */
  const kept = new Map();
  const keptKey = (dir, cat) => String(dir) + "\n" + String(cat || "");
  const blank = (k) => !k || (!k.out && !String(k.over || "").trim() && !Object.keys(k.notes).some((c) => String(k.notes[c] || "").trim()));
  function noteOf(dir, cat) {
    const at = keptKey(dir, cat);
    if (!kept.has(at)) kept.set(at, { dir, cat: cat || "", notes: {}, over: "", out: null });
    return kept.get(at);
  }
  const noteHere = () => noteOf(S.open.dir, edCatalog());
  /** What a press took, back in its boxes, before anything typed since. */
  function noteBack(k) {
    const o = k.out, both = (a, b) => [a, b].map((x) => String(x || "")).filter((x) => x.trim()).join("\n");
    if (!o) return;
    k.out = null;
    Object.keys(o.notes || {}).forEach((c) => { k.notes[c] = both(o.notes[c], k.notes[c]); });
    k.over = both(o.over, k.over);
    typingSoon();
  }
  /** The entries for the disk (ui/app.js editorsAsideNow), and one of them given back at the next start. */
  const pbKept = () => Array.from(kept.values()).filter((k) => !blank(k)).map((k) => ({ dir: k.dir, cat: k.cat, pb: { notes: k.notes, over: k.over, out: k.out } }));
  function pbGiveBack(x) {
    const k = noteOf(x.dir, x.cat), from = x.pb || {};
    if (blank(k)) Object.assign(k, { notes: Object.assign({}, from.notes), over: String(from.over || ""), out: from.out && typeof from.out === "object" ? from.out : null });
    return true;
  }
  const inDir = (dir) => Array.from(kept.keys()).filter((at) => kept.get(at).dir === dir);
  function pbForget(dir) { inDir(dir).forEach((at) => kept.delete(at)); runs.delete(dir); typingSoon(); }
  function pbMoved(from, to) {
    inDir(from).forEach((at) => { const k = kept.get(at); kept.delete(at); k.dir = to; kept.set(keptKey(to, k.cat), k); });
    if (runs.has(from)) { runs.set(to, runs.get(from)); runs.delete(from); }
    /* the window of every tab, not only of the one in front */
    [S].concat(S.tabs.map((t) => t.place)).forEach((h) => { const win = (h && h.eds && h.eds.win) || {}; Object.keys(win).forEach((k) => { if (win[k].kind === KIND && win[k].dir === from) win[k].dir = to; }); });
  }

  /* ---- THE SENDING, by catalog and not by window: put away, closed or opened again, a press on its way is the one press, and its end is
     said once. {busy, next, went, r, failed, err, sec}. ---- */
  const runs = new Map();
  const runOf = (dir) => { if (!runs.has(dir)) runs.set(dir, { busy: false, next: 0, went: 0, r: null, failed: false, err: null, sec: "" }); return runs.get(dir); };

  /** Whether a publish is being sent, of any catalog. */
  const pbSending = () => Array.from(runs.values()).some((r) => r.busy);

  /* ---- the window, and what it reads ---- */
  const pbKey = () => edKeyOf(KIND, KIND);
  const pbWin = () => { const e = edsHere(), k = pbKey(); return e && k ? e.win[k] : null; };
  /** Whether the window of the catalog at `dir` is on the screen, for a person to read. */
  function pbSeen(dir) {
    const e = edsHere(), w = pbWin(), r = w ? edRec(e, pbKey()) : null;
    return !!r && w.dir === dir && S.screen === "project" && !r.min && !e.st.rest && !e.st.show;
  }
  const hash = (s) => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return h; };
  /** The draft on screen as one mark: a plan read under another is out of date. */
  const draftMark = () => (S.open ? hash(JSON.stringify([S.open.draft, !!(S.open.lint && S.open.lint.damaged), (S.open.project || {}).rev, (S.open.project || {}).teams, (S.open.project || {}).others])) : 0);
  /** What a plan always has, over an answer that holds only that the file is damaged or that Studio is at fault. */
  function whole(r) {
    const p = S.open.project || {}, have = p.rev | 0;
    return Object.assign({ name: S.open.name || "", fileName: "", rev: have, next: have + 1, published: p.published || "", langs: [], awaiting: [], teams: p.teams || [], others: p.others || [],
      strip: { first: !have, groups: [] }, signing: {}, newer: null }, r, { lint: Object.assign({ rows: [] }, r.lint) });
  }
  async function desksOf(dir) { try { const d = await API.desks(dir); return d && !d.error ? d : null; } catch { return null; } }
  /** The plan read again, with the list of changes and the teams; false where it could not be, or a later reading overtook it. A plan
   *  other than the one shown starts the button's second again. */
  async function read(w) {
    const dir = w.dir, seen = draftMark(), mine = w.asked = (w.asked | 0) + 1;
    const [r, desks] = await Promise.all([API.publishPlan(dir), desksOf(dir), chgRead(dir), Promise.resolve(API.teams()).then((t) => { if (t && Array.isArray(t.teams)) S.teams = t.teams; }).catch(() => {})]);
    if (!onDir(dir) || w.asked !== mine) return false;
    w.n = (w.n | 0) + 1;
    if (!r || r.error) { w.err = saidText(errOf(r)) || W.failed(); return false; }
    const p = whole(r), was = w.plan;
    if (r.damaged) S.open.lint = Object.assign({}, S.open.lint || {}, { damaged: true });
    if (r.studioFault) faultSeen[dir] = r.studioFault;
    Object.assign(w, { plan: p, desks, seen, err: "" });
    if (!was || !same(was, p)) w.shownAt = performance.now(); /* plant:pb-wait-again */
    const k = noteOf(dir, edCatalog());
    /* a press Studio ended under: gone with its own revision, whatever number another computer has reached; kept while that one is on its way
       or the plan does not say; else its words are still to be sent */
    const went = k.out && !runOf(dir).busy && r.presses ? r.presses[k.out.press] || "no" : "";
    if (went === "sent") { k.out = null; typingSoon(); } else if (went === "no") noteBack(k); /* plant:pb-own-press */
    return true;
  }
  const same = (a, b) => a.print === b.print && a.rev === b.rev && a.next === b.next && !!a.damaged === !!b.damaged && !!a.studioFault === !!b.studioFault
    && (a.newer ? a.newer.rev : 0) === (b.newer ? b.newer.rev : 0) && a.place === b.place;
  /* The window follows the draft: a save, an undo or a change from another computer is read once it is on the disk. */
  let following = false;
  async function pbFollow() {
    const w = pbWin();
    if (!w || !w.plan || following || S.cover || document.hidden || !pbSeen(w.dir) || runOf(w.dir).busy) return;
    if (saveState() === "saving" || w.seen === draftMark()) return; /* plant:pb-follows */
    following = true;
    try { if (await read(w)) { runOf(w.dir).failed = false; paintEds(); paintDiscs(); } } finally { following = false; }
  }
  setInterval(pbFollow, 600);
  /** What the team's computers report, heard while the window stands. */
  async function pbHeard() {
    const w = pbWin();
    if (!w || !w.plan) return;
    let t = null;
    try { t = await API.teams(); } catch { return; }
    if (t && Array.isArray(t.teams)) { S.teams = t.teams; paintEds(); paintDiscs(); }
  }

  /* ---- what the plan says ---- */
  const rowsOf = (p, errors) => p.lint.rows.filter((r) => (r.severity === "error") === errors && r.severity !== "awaiting");
  const errsOf = (p) => rowsOf(p, true), lookOf = (p) => rowsOf(p, false);
  /** What no reason can carry: a press leads to the Checks, where each has its line. */
  function stopsOf(p) {
    const out = [], sg = p.signing || {};
    if (p.damaged) out.push("damaged");
    if (p.studioFault) out.push("fault");
    if (!sg.opens && p.signedBefore === true) out.push("sign"); /* plant:s1-cover */
    if (errsOf(p).some((r) => PR_NOTELESS.test(String(r.why || "")))) out.push("old");
    return out;
  }
  const deadOf = (p) => !!(p.damaged || p.studioFault);
  const has = (m, n) => !!(m.catalog && !m.catalog.foreign && Number(m.catalog.rev) >= Number(n));
  /** Where the last revision stands with a team: "held", on its way ("way"), or not sent and why ("late"). */
  function standsOf(run, p, t) {
    if (!t.owed || !p.rev) return "held";
    if (t.why) return "late";
    const r = run.went === p.rev ? run.r : null, x = r && ctWent(r).rows.find((y) => y.team === t.team);
    return (x && (x.state === "failed" || x.state === "kept")) || (r && r.syncFailed) ? "late" : "way";
  }
  /** Every team the catalog goes to: its admitted computers, how many hold the last revision, and where that revision stands. A folder's
   *  computers report nothing until one has, so till then the team is `mute` and no count is said that none of them gave. */
  const loadOf = (run, p) => ctAll(p).map((t) => { const m = t.other ? [] : ctMates(t.team); return { t, name: ctNameOf(t), m, has: m.filter((x) => has(x, p.rev)).length, at: standsOf(run, p, t), mute: !t.relay && !t.other && !m.some((x) => x.catalog) }; });
  const heardOf = (ts) => ts.filter((x) => !x.mute);
  const sum = (l, f) => l.reduce((n, x) => n + f(x), 0);
  const countOf = (p) => { const t = prTally(p); return t.n + t.c + t.r + t.o; };

  /* ---- the four sections ---- */
  const row = (cls, main, sub, side) => '<li class="pb-row' + (cls ? " " + cls : "") + '"><div class="pb-m"><b>' + main + "</b>" + (sub ? '<span class="pb-s">' + sub + "</span>" : "") + "</div>" + (side || "") + "</li>";
  const btn = (act, word, attrs, icon) => '<button type="button" class="btn sm" data-act="' + act + '"' + (attrs || "") + ">" + (icon ? I(icon) : "") + esc(word) + "</button>";
  const list = (rows) => '<ul class="pb-rows">' + rows + "</ul>";
  const head2 = (h, n) => '<h4 class="edp-sub pb-h">' + esc(h) + (n == null ? "" : " <span>" + n + "</span>") + "</h4>";
  const say = (said, side) => '<div class="pb-say">' + I("info") + "<span>" + esc(said) + "</span>" + (side || "") + "</div>";
  /** The words of a change with each variable by its plain name; one the cut left in two is dropped, the word beside it fading in its place. */
  const runOut = (h) => namedIn(h).replace(/^(<div class="fl">)(?:<span class="fo-l">[^<]*<\/span>)?[A-Z0-9_]{2,}\}[.,;:]?\s*([^\s<]*)/, '$1<span class="fo-l">$2</span>')
    .replace(/([^\s>]*)\s*\{?[A-Z][A-Z0-9_]{3,}(?:<span class="fo-r">[^<]*<\/span>)(<\/div>)$/, '<span class="fo-r">$1</span>$2');
  /** One changed thing: its name once, and under it each language's words before and after. A change of one line has its time and its Undo at
   *  the end of that line; one that touched several (`many`) has them beside the name. */
  function changeHtml(w, g, busy, many) {
    const off = busy ? " disabled" : "", done = new Set(), r0 = g[0], lone = (r) => r.spot == null && (r.alone || !many.has(r.e));
    const heads = g.filter((r) => !r.e.net && r.spot == null && !lone(r) && !done.has(r.e) && done.add(r.e)), several = heads.length + g.filter(lone).length > 1, timed = heads.length > 1;
    const at = (r) => (r.e.elsewhere ? "" : hhmm(r.e.at)), clock = (r) => '<span class="pb-t mono">' + esc(at(r)) + "</span>";
    const named = (r) => !!chgBrings(r.e); /* its words say what they bring back, so no time stands in for them */
    const back = (r, word) => btn("pr-undo", word, ' data-n="' + r.e.n + '"' + (r.e.print ? ' data-of="' + esc(r.e.print) + '"' : "") + (r.alone ? ' data-part="order"' : "") + (several ? ' aria-label="' + esc((named(r) ? word : T("Undo")) + ": " + [r0.t, at(r)].filter(Boolean).join(", ")) + '"' : "") + off, "undo");
    const lines = g.map((r) => {
      const side = r.e.net ? "" : r.spot == null ? (lone(r) ? clock(r) + back(r, r.alone ? T("Undo") : prUndoWords(r.e)) : "") : r.off ? '<span class="pb-t">' + esc(T("undone")) + "</span>" : btn("pr-spot", T("Undo here"), ' data-n="' + r.e.n + '" data-i="' + r.spot + '"' + off);
      return '<div class="pb-w' + (r.off ? " off" : "") + '">' + (r.what ? '<span class="pb-k">' + esc(r.what) + "</span>" : "") + '<div class="pb-x">' + runOut(r.run) + "</div>" + side + "</div>";
    }).join("");
    return '<li class="pb-c" data-ctx="change" data-n="' + r0.e.n + '"><div class="pb-ct"><b>' + esc(r0.t || (g[1] && g[1].t) || T("Other changes")) + '</b>'
      + (heads.length ? (timed ? "" : clock(heads[0])) + '<span class="pb-u">' + heads.map((r) => back(r, timed && at(r) && !named(r) ? at(r) : prUndoWords(r.e))).join("") + "</span>" : "") + "</div>" + lines + (w.roll && g.some((r) => r.e.n === w.roll.n) ? undoRestoreHtml(w.roll) : "") + "</li>";
  }
  /** The restore's own line above the rows of the comparison, with the one Undo that brings back what it replaced. */
  function restoredHtml(w, back, busy) {
    if (!back) return "";
    const e = back.e;
    return '<ul class="pb-cs"><li class="pb-c" data-ctx="change" data-n="' + e.n + '"><div class="pb-ct"><b>' + esc(back.line) + '</b><span class="pb-t mono">' + esc(hhmm(e.at)) + "</span>"
      + '<span class="pb-u">' + btn("pr-undo", prUndoWords(e), ' data-n="' + e.n + '"' + (busy ? " disabled" : ""), "undo") + "</span></div>"
      + (w.roll && e.n === w.roll.n ? undoRestoreHtml(w.roll) : "") + "</li></ul>";
  }
  function groupHtml(w, k, head, rows, busy, many) {
    const gs = [];
    rows.forEach((r) => { const l = gs[gs.length - 1]; if (l && l[0].key === r.key) l.push(r); else gs.push([r]); });
    if (!gs.length) return "";
    const all = w.all[k] || gs.length <= SEE + 1;
    return "<section>" + head2(head, gs.length) + '<ul class="pb-cs">' + (all ? gs : gs.slice(0, SEE)).map((g) => changeHtml(w, g, busy, many)).join("") + "</ul>"
      + (all ? "" : '<div class="pb-all">' + btn("pb-all", T("Show all: {N}", { N: gs.length }), ' data-k="' + k + '"') + "</div>") + "</section>";
  }
  function changesHtml(w, run) {
    const p = w.plan, n = edHeldIn(w.dir).length, R = prRows(), any = R.n.length || R.c.length || R.r.length || R.o.length;
    const left = n ? say(W.out(n), btn("pr-eds", n === 1 ? T("Show the editor") : T("Show the editors"))) : ""; /* plant:pb-left-out */
    const note = left + chgNoteHtml(S.chg && samePath(S.chg.dir, w.dir) ? S.chg : null) + restoredHtml(w, R.back, run.busy);
    const met = new Set(), many = new Set(); /* the changes that touched more than one line */
    R.n.concat(R.c, R.r, R.o).forEach((r) => { if (!r.alone) (met.has(r.e) ? many : met).add(r.e); });
    const groups = () => [["n", T("New ##publish")], ["c", T("Changed")], ["r", T("Retired ##publish")], ["o", T("Other changes")]].map(([k, h]) => groupHtml(w, k, h, R[k], run.busy, many)).join("");
    if (deadOf(p)) return edHeadHtml(T("Changes"), "") + note + groups();
    /* before a first revision the whole catalog is new, and a change of it can be undone here as after any other */
    if (!p.rev) return edHeadHtml(T("Changes"), T("The first revision holds the whole catalog.")) + note + list(p.strip.groups.filter((g) => g.cards.length)
      .map((g) => row("one", esc(firstText(g.label, shown().concat(langs())) || ""), "", '<span class="pb-t">' + esc(W.repliesN(g.cards.length)) + "</span>")).join("")) + groups();
    return edHeadHtml(T("Changes"), prNothing(p) && !any ? W.nothing(p) : W.since(p)) + note + groups();
  }
  function noteHtml(w) {
    const k = noteHere(), codes = w.plan.langs || [];
    return edHeadHtml(T("Note"), T("Each agent sees it when the revision loads. It is optional.")) + codes.map((c) => '<label class="pb-f">' + (codes.length > 1 ? "<b>" + esc(langName(c)) + "</b>" : "")
      + '<textarea class="ta" id="pbNote-' + esc(c) + '" data-pb-note="' + esc(c) + '" lang="' + esc(c) + '" rows="' + (codes.length > 2 ? 3 : 5) + '" placeholder="' + esc(T("What the agents should know")) + '"'
      + (codes.length > 1 ? "" : ' aria-label="' + esc(T("Note")) + '"') + ">" + esc(k.notes[c] || "") + "</textarea></label>").join("");
  }
  function findingHtml(r) {
    const c = r.card ? cardById(r.card) : null, l = r.lang && langs().length > 1 ? langName(r.lang) + ": " : "", go = r.go || {};
    /* a quoted clause the commitment rule cut fades at its cut and ends in no dots */
    const said = esc(l + (findingLine(r, false) || r.what || "")), cut = /\.\.\.$/.test(String(r.phrase || "")) ? said.split(esc(r.phrase)).join(phraseHtml(r.phrase)) : said;
    return row(r.severity === "error" ? "err" : "", esc(c ? titleShown(c) : String(r.where || "")), cut, !r.go && !r.card ? "" : btn("pb-open", T("Open"),
      ' data-sec="' + esc(go.section || "cards") + '" data-id="' + esc(go.id || r.card || "") + '" data-fld="' + esc(go.field || "") + '" data-l="' + esc(r.lang || "") + '"'));
  }
  function checksHtml(w, run) {
    const p = w.plan, st = stopsOf(p), errs = errsOf(p), look = lookOf(p), sg = p.signing || {}, on = (x) => st.indexOf(x) >= 0, big = [];
    const stop = (icon, h, sub, side) => big.push('<li class="pb-row err">' + I(icon) + '<div class="pb-m"><b>' + esc(h) + "</b>" + (sub ? '<span class="pb-s">' + sub + "</span>" : "") + "</div>" + (side || "") + "</li>");
    const archive = btn("dmg-archive", T("Archive"));
    if (on("damaged")) stop("warning", T("The catalog's file is damaged"), esc(T("Restore a revision from the Archive, or open the file again.")), archive + btn("dmg-reopen", T("Open again")));
    if (on("fault")) stop("warning", T("Studio made a mistake in this draft"), esc(T("Nothing was changed. Copy the details to report it, or restore a revision from the Archive.")), faultCopyBtn("btn sm", false) + archive);
    if (on("sign")) stop("key", T("This computer cannot sign the revision"), esc(T("Earlier revisions were signed, so an unsigned one is not published.") + " " + T("Sign in again to restore signing") + "."));
    const newer = !p.newer ? "" : list('<li class="pb-row warn">' + I("warning") + '<div class="pb-m"><b>' + esc(T("The team already has rev {REV} from another computer", { REV: p.newer.rev })) + '</b><span class="pb-s">'
      + esc((p.newer.unsent ? unsentSaid({ rev: p.newer.unsent, next: p.next, theirs: p.newer.rev, opens: p.newer.opens })
        : [T("Publishing this draft removes what changed there."), p.newer.opens ? T("To keep it, restore it from the Archive first.") : newerShutSaid(p.newer.rev)]).join(" ")) + "</span></div>" + archive + "</li>");
    const old = notelessSaid(errs), k = noteHere();
    const over = errs.length && !st.length && !prNothing(p) ? '<label class="pb-f pb-over"><b>' + esc(T("Reason for publishing with these errors")) + "</b><small>" + esc(T("Kept in the Archive with the revision."))
      + '</small><textarea class="ta" id="pbOver" data-pb-over rows="2"' + (w.miss === "over" ? ' data-missing="checks" aria-invalid="true"' : "") + ">" + esc(k.over) + "</textarea></label>" : "";
    const none = !sg.opens && !sg.keyId && !sg.unreadable, restore = none && /^[0-9a-f]{16}$/.test(String(sg.restore || ""));
    /* a language whose replies are counted is not said a second time without its number */
    const waits = (p.awaiting || []).filter((a, i, l) => a.cards != null || !l.some((b) => b.lang === a.lang && b.cards != null));
    const drafted = aiDrafts().length, one = (said, side) => row("one", esc(said), "", side == null ? "" : '<span class="pb-t' + (side.mono ? " mono" : "") + '">' + esc(side.said) + "</span>");
    const also = deadOf(p) ? "" : [one(T("Languages"), { said: (p.langs || []).map((c, i) => (i ? langSaid : langName)(c)).join(", ") })]
      .concat(waits.map((a) => one(a.cards == null ? T("Awaiting its {LANG} text.", { LANG: langName(a.lang) }) : W.waits(langSaid(a.lang), a.cards | 0))),
        (p.noGreeting || []).map((c) => row("one", esc(W.noGreeting(langSaid(c))), "", btn("pb-open", T("Open"), ' data-sec="variables" data-id="GREET" data-l="' + esc(c) + '"'))),
        drafted ? [one(T("Drafts waiting to be accepted, not in this revision: {N}", { N: drafted }))] : [],
        sg.opens || on("sign") ? [] : [row("one", esc(T("The revision goes out unsigned")), restore ? esc(T("Sign in again to restore signing")) : "")],
        [one(T("File name"), { said: p.fileName, mono: true })]).join("");
    const all = w.all.look || look.length <= SEE + 1, clean = !st.length && !errs.length && !look.length && !p.newer;
    return edHeadHtml(T("Checks"), clean ? T("Nothing to mend") + "." : deadOf(p) ? "" : T("Of the draft as it is now.")) + (big.length ? "<section>" + head2(T("Stops publishing")) + list(big.join("")) + "</section>" : "") + newer
      + (errs.length ? "<section>" + head2(T("Errors"), errs.length) + list(errs.map(findingHtml).join("")) + (old ? '<p class="pb-s pb-old">' + esc(old) + "</p>" : "") + over + "</section>" : "")
      + (look.length ? "<section>" + head2(T("Worth a look"), look.length) + list((all ? look : look.slice(0, SEE)).map(findingHtml).join(""))
        + (all ? "" : '<div class="pb-all">' + btn("pb-all", T("Show all: {N}", { N: look.length }), ' data-k="look"') + "</div>") + "</section>" : "")
      + (also ? "<section>" + head2(T("In this revision")) + list(also) + "</section>" : "");
  }
  /** Whose computers, as faces: the person's picture, else their initials, full once every computer of theirs holds the revision, dimmed in an outline until then, and nobody's from the press until the revision is out; and who is still without it. */
  function facesOf(x, p, run) {
    const by = new Map();
    x.m.forEach((m) => { const id = m.person || m.id; if (!by.has(id)) by.set(id, { person: m.person || "", name: knownName(m.name) || T("Name not known"), m: [] }); by.get(id).m.push(m); });
    const l = Array.from(by.values()), full = (q) => !run.busy && !!p.rev && q.m.every((m) => has(m, p.rev)); /* plant:faces-publish-busy */
    return { n: l.length, yet: l.filter((q) => !full(q)).map((q) => q.name).sort((a, b) => a.localeCompare(b)),
      html: '<div class="pb-faces" aria-hidden="true">' + l.slice(0, FACES).map((q) => '<i class="pf' + (full(q) ? "" : " yet") + '" title="' + esc(q.name) + '">' + window.STUDIO_FACES.in("team", q.person, esc(prInitials(q.name))) + "</i>").join("") /* plant:faces-publish-drawn */
        + (l.length > FACES ? '<i class="pf more">+' + (l.length - FACES) + "</i>" : "") + "</div>" };
  }
  const bar = (a, b) => '<div class="pb-bar" aria-hidden="true"><i style="width:' + (b ? (100 * a / b).toFixed(1) : 0) + '%"></i></div>';
  const bigLine = (said, icon) => '<p class="pb-big" aria-live="polite">' + (icon ? I(icon) : "") + esc(said) + "</p>";
  /** What the answer to the press said beside where the revision went. */
  function answerHtml(run, p) {
    const r = run.went && run.went === p.rev ? run.r : null;
    if (!r) return "";
    return [r.folderNewer ? T("The folder already held revision {N} of this catalog, newer than the one here, so this one was given a higher number.", { N: r.folderNewer }) : "", /* plant:r2-press */
      r.recordFault ? T("The catalog's own record could not be updated, so Studio still shows the previous revision and date. Desks receive this one as usual, nothing is lost, and the next publish puts the record right.") : "", /* plant:pl2-bubble */
      r.answersUnread ? T("The team leaders' answers could not be read, so this revision went out without them. They return with the next publish once {FILE} can be read again.", { FILE: r.answersUnread }) : ""]
      .filter(Boolean).map((s) => say(s)).join("");
  }
  /** Where the last revision is with the teams, in one line and its bar. */
  function loadHtml(run, p, ts) {
    const all = sum(heardOf(ts), (x) => x.m.length), n = sum(ts, (x) => x.has), late = ts.filter((x) => x.at === "late"), way = ts.some((x) => x.at === "way");
    if (run.busy) return bigLine(W.sending(run.next)) + bar(0, 1);
    if (!p.rev) return "";
    if (late.length === ts.length && ts.length === 1) return bigLine(prSavedSaid(p.rev)) + '<p class="pb-s">' + esc(ctBeaten(run.went === p.rev ? run.r : null) || (ctStuck(late[0].t) || late[0].t.other ? ctWhy(late[0].t) : prOwedSaid())) + "</p>"; /* plant:w2-sync-failed */
    if (late.length < ts.length && way) return bigLine(W.sending(p.rev)) + bar(0, 1);
    if (late.length === ts.length) return "";
    if (ts.every((x) => x.mute) && ts.some((x) => x.m.length)) return '<p class="pb-s" aria-live="polite">' + esc(REV(prLater(p)
      ? T("Revision {REV} is in the folder. Each computer loads it from there by itself, between conversations.") : T("Revision {REV} is in the folder. Each computer offers it, and its user decides."), p.rev)) + "</p>"; /* plant:pd-folder-quiet */
    if (!all) return "";
    return n >= all ? bigLine(W.haveAll(all, p.rev), "accept") : bigLine(W.have(n, all, p.rev)) + bar(n, all);
  }
  /** The teams as listed: as they are kept, and in a long list the ones the revision has not reached first. */
  const rowsFirst = (ts) => (ts.length > SEE + 1 ? ts.filter((x) => x.at === "late").concat(ts.filter((x) => x.at !== "late")) : ts);
  function teamHtml(w, run) {
    const p = w.plan, ts = loadOf(run, p), lead = fullNameOf(S.lic && S.lic.accountName), off = S.teamAddBusy ? " disabled" : "";
    if (!ts.length) {
      const mine = chooseTeams();
      return edHeadHtml(T("Not on a team yet"), mine.length ? T("Choose the team that gets this catalog.") : T("A catalog is published to a team, and there is no team yet."))
        + (mine.length ? list(mine.map((m) => row("one", esc(teamName(m)), "", '<span class="pb-t">' + esc(W.computersN((m.teammates || []).filter((x) => x && x.admitted).length)) + "</span>"
          + btn("pr-team-pick", T("Choose"), ' data-team="' + esc(m.id) + '" aria-label="' + esc(T("Choose") + ": " + teamName(m)) + '"' + off))).join("")) : "") + "<div>" + btn("pr-team-new", T("New team…"), off, "add") + "</div>";
    }
    const all = sum(ts, (x) => x.m.length), load = loadHtml(run, p, ts), answer = answerHtml(run, p);
    const how = prLater(p) ? T("Every computer loads the revision by itself, between conversations.") : ts.length > 1 && p.rev ? T("Computers that already use this catalog load this revision by themselves, between conversations. The others ask first.")
      : T("Each computer asks before it loads the revision.");
    if (ts.length === 1 && !ts[0].t.other) {
      const x = ts[0], f = facesOf(x, p, run), wait = (((w.desks || {}).team || {}).roster || []).filter((r) => r && !r.admitted).length;
      const named = wait ? '<p class="edp-hint">' + esc(C(wait, "{N} more is named and not admitted yet.", "{N} more are named and not admitted yet.")) + "</p>" : "";
      return edHeadHtml(x.name, (lead ? cap(W.led(lead)) + ". " : "") + (all ? W.peopleN(f.n) + (all === f.n ? "" : ", " + W.computersN(all)) + ". " + how : "")) + answer
        + (all ? f.html : '<p class="edp-none">' + esc(T("Nobody has joined this team yet. Etiuda Desk offers the revision to each person who does.")) + "</p><div>" + btn("pb-page", T("Open the Team page")) + "</div>") + named + load
        + (p.rev && !x.mute && f.yet.length && x.at === "held" && !run.busy ? '<div class="pb-yet"><b>' + esc(T("Without this revision: {WHO}", { WHO: W.peopleN(f.yet.length) })) + "</b><p>" + esc(w.all.yet ? f.yet.join(", ") : nameList(f.yet)) + "</p>"
          + (w.all.yet || f.yet.length <= NAMES ? "" : btn("pb-all", T("Show all: {N}", { N: f.yet.length }), ' data-k="yet"')) + "</div>" : "");
    }
    return edHeadHtml(ts.length === 1 ? ts[0].name : W.teamsN(ts.length), how) + answer + load + list(rowsFirst(ts).map((x) => {
      const full = x.at === "held" && !x.mute && (x.t.other || x.has >= x.m.length), away = !!p.rev && x.at !== "held" && !run.busy;
      const side = away ? (x.at === "way" ? W.sending(p.rev) : T("Not sent yet")) : x.t.other ? (p.rev && !run.busy ? T("sent") : "") : !p.rev || full || x.mute ? W.computersN(x.m.length) : T("{A} of {B}", { A: x.has, B: x.m.length });
      return row("one", esc(x.name) + (x.t.other && x.t.leader ? ' <span class="pb-by">' + esc(W.led(x.t.leader)) + "</span>" : ""), away && x.at === "late" ? esc(ctWhy(x.t.why ? x.t : Object.assign({}, x.t, { why: "server" }))) : "",
        '<span class="pb-t">' + esc(side) + "</span>" + (p.rev && full && !run.busy ? I("accept") : ""));
    }).join(""));
  }

  /* ---- the kind, for the editors' host (ui/app.js ED_KIND) ---- */
  /** All the window is drawn from, as one mark: the host draws it again where this changes and at no other time. */
  const pbMark = () => { const w = pbWin(), run = w && runOf(w.dir); return !w ? null : [w.n, window.STUDIO_FACES.ver, edHeldIn(w.dir).length, run.busy, run.went, S.teamAddBusy, aiDrafts().length, chooseTeams().length,
    (S.teams || []).map((t) => t.id + ":" + (t.teammates || []).map((m) => (m.admitted ? "a" : "") + ((m.catalog || {}).rev || "")).join()).join("|")].join("~"); };
  function pbSays(w) {
    const p = w.plan, run = runOf(w.dir), st = stopsOf(p), errs = errsOf(p).length, look = lookOf(p).length + (p.newer ? 1 : 0), n = countOf(p), k = noteHere(), ts = loadOf(run, p);
    const wrote = (p.langs || []).filter((c) => String(k.notes[c] || "").trim()), all = sum(heardOf(ts), (x) => x.m.length), have = sum(ts, (x) => x.has), late = ts.some((x) => x.at === "late");
    const stops = st.filter((x) => x !== "old").length + errs, reasoned = errs && !st.length && String(k.over || "").trim();
    return {
      changes: { text: deadOf(p) ? T("Not read") : !p.rev ? T("First revision") : n ? W.changesN(n) : T("Nothing new") },
      note: { text: wrote.length ? T("Written: {LANGS}", { LANGS: wrote.map(langCode).join(", ") }) : T("Not written") },
      checks: { text: stops && !reasoned ? W.stop(stops) : look + errs ? T("{N} worth a look", { N: look + errs }) : T("Nothing to mend"), warn: !!stops && !reasoned },
      team: { text: !ts.length ? T("Not on a team yet") : run.busy ? W.sending(run.next) : late ? T("Not sent yet") : ts.some((x) => x.at === "way") ? W.sending(p.rev) : p.rev && have < all ? T("{A} of {B} loaded", { A: have, B: all })
        : ts.length > 1 ? W.teamsN(ts.length) : ts[0].name, warn: !ts.length || (late && !run.busy) },
    };
  }
  /** Where the last revision stands once nothing is new, for the foot, the round button and the line at the foot of Studio. */
  function endSaid(run, p) {
    const ts = loadOf(run, p);
    return ts.some((x) => x.at === "late") && !ts.some((x) => x.at === "held") ? prSavedSaid(p.rev) : ts.some((x) => x.at === "way") ? W.sending(p.rev) : W.done(p.rev);
  }
  /** The same of a catalog another tab is in front of, from the answer alone: a folder has the file once it is written. */
  function awaySaid(r) {
    const went = ctWent(r), at = went.all > 1 || went.rows.some((t) => t.other) || onRelay(r.folder) ? prStateOf(r) : "held";
    return at === "offline" ? prSavedSaid(r.rev) : at === "way" ? W.sending(r.rev) : W.done(r.rev);
  }
  function pbStatus(w) {
    const p = w.plan, run = runOf(w.dir);
    return run.busy ? W.sending(run.next) : run.failed ? W.failed() : prNothing(p) && run.went === p.rev ? endSaid(run, p) : "";
  }
  /** Another section shown: what the last press could not do has been read. */
  function pbShown(w, sec) {
    const run = runOf(w.dir), el = edEl(pbKey());
    if (sec === "checks") { unsentTold(w.plan); newerShown(w); }
    if (!w.err && !run.err) return;
    w.err = ""; run.err = null;
    if (el) el.querySelectorAll("[data-err]").forEach((x) => x.remove());
  }
  /** The Checks on screen have shown another computer's revision: that one, and none after it, a press may go over. */
  function newerShown(w) {
    const n = w.plan && w.plan.newer ? w.plan.newer.rev : 0;
    if (w.sec !== "checks" || !n || w.newer === n || !pbSeen(w.dir)) return;
    w.newer = n; w.shownAt = performance.now();
  }
  function pbHtml(key, w) {
    onScreen("publish");
    newerShown(w);
    const p = w.plan, run = runOf(w.dir), still = prNothing(p) || deadOf(p), secs = [["changes", T("Changes"), "diff", changesHtml], ["note", T("Note"), "note", noteHtml], ["checks", T("Checks"), "verified", checksHtml],
      ["team", ctAll(p).length > 1 ? T("Teams") : T("Team"), "desks", teamHtml]];
    const err = (sec) => { const at = w.err ? w.sec : run.sec, said = w.err || (run.err ? saidText(run.err) : ""); return said && at === sec ? '<p class="edp-missing" role="alert" data-err>' + esc(said) + (w.err ? "" : signInBeside(run.err)) + "</p>" : ""; };
    let i = 0;
    return newerOut(plBound(() => {
      /* the panel draws the engine's icons; these four sections have Studio's own */
      const body = EDP().edPanelHtml({ sections: secs.map(([k, label, icon, html]) => ({ key: k, icon, label: esc(label), body: err(k) + html(w, run) })), open: w.sec, label: esc(T("Sections")) })
        .replace(/<svg class="edp-ic"[^]*?<\/svg>/g, (x) => (i < secs.length ? I(secs[i++][2]) : x));
      const from = !still && p.rev, at = from ? '<span class="was">' + esc(rev(p.rev)) + "</span>" + I("forward") + esc(rev(p.next)) : esc(rev(still ? p.rev : p.next));
      return edFrame(key, "publish", { title: T("Publish ##window"), name: p.name, note: "", body, min: T("Minimise"), shut: T("Close"),
        nav: '<span class="pb-rev" role="img" aria-label="' + esc(from ? T("rev {a} becomes rev {b}", { a: p.rev, b: p.next }) : rev(still ? p.rev : p.next)) + '">' + at + "</span>",
        foot: '<span class="edp-status" aria-live="polite"></span><span class="spacer"></span><button type="button" class="btn" data-act="ed-x" data-k="' + key + '">' + esc(T("Close")) + "</button>"
          + '<button type="button" class="btn solid" id="pbGo" data-act="do-publish"' + (run.busy ? ' disabled aria-busy="true"' : still ? " disabled" : "") + ">" + I("publish") + esc(T("Publish")) + "</button>" });
    }));
  }
  /** Shown at a section, drawn again; the keyboard stays where it was, goes to `sel` where one is named, and is never left outside. */
  function show(w, sec, sel) {
    const el = edEl(pbKey()), back = handHeld([el]);
    w.sec = sec; w.n = (w.n | 0) + 1;
    paintEds();
    if (!pbSeen(w.dir)) return;
    back();
    const f = sel && el.querySelector(sel + ":not(:disabled)"), at = document.activeElement;
    if (f) { f.scrollIntoView({ block: "nearest" }); f.focus({ preventScroll: true }); } else if (!at || at === document.body) el.focus({ preventScroll: true });
  }

  /* ---- THE ROUND BUTTON: put away, the window is a dot on it; amber where nothing went out, turning while a revision is on its way.
     A press that failed or is under way says so there with the window closed too. ---- */
  function pbDisc(d) {
    const here = S.screen === "project" && !!S.open, w = here ? pbWin() : null, r = w ? edRec(edsHere(), pbKey()) : null, run = here && runs.has(S.open.dir) ? runOf(S.open.dir) : null;
    const held = !!(r && r.min), busy = !!(run && run.busy && !(w && !held)), bad = !!(run && run.failed && !(w && !held));
    d.classList.toggle("pb-held", held || busy || bad);
    d.classList.toggle("pb-warn", bad && !busy);
    d.classList.toggle("pb-sends", busy);
    if (!held && !busy && !bad) return;
    const p = w && w.plan, ts = p ? loadOf(run || runOf(w.dir), p) : [], all = sum(heardOf(ts), (x) => x.m.length), n = sum(ts, (x) => x.has);
    d.title = W.back(busy ? W.sending(run.next) : bad ? W.failed() : !p || !run || run.went !== p.rev ? "" : ts.every((x) => x.at === "held") && all && n < all ? W.have(n, all, p.rev) : prNothing(p) ? endSaid(run, p) : "");
    d.setAttribute("aria-label", d.title);
  }

  /* ---- opening and pressing ---- */
  async function pbOpen() {
    if (S.screen === "projects" && S.home === "team") {
      const to = teamTargetDir();
      if (!to) return;
      if (!S.open || !samePath(S.open.dir, to)) { await openDir(to); if (!S.open || !samePath(S.open.dir, to)) return; }
    }
    /* Every waiting save lands first, so that the plan is of the draft as it is; one refused leaves the window shut and its refusal on the screen. */
    if (!S.open || !(await flush()) || !(await flushTag()) || !(await flushFacts())) return; /* plant:esv-publish-flush */
    const dir = S.open.dir, run = runOf(dir);
    let w = pbWin();
    window.STUDIO_FACES.load("team").then((changed) => { if (changed && pbWin()) paintEds(); }); /* plant:faces-publish-load */
    if (w) {
      w.roll = null;
      if (!run.busy) await read(w);
      const e = edsHere(), k = pbKey();
      if (!onDir(dir) || pbWin() !== w || !k) return;
      if (e.st.show) EDS.endShow(e.st);
      /* the reason a press failed is read where it stands; a revision that went out gives way to what is new since */
      if (run.err) w.sec = run.sec; else if (run.went && w.sec === "team" && !run.busy && !prNothing(w.plan)) w.sec = "changes";
      w.shownAt = performance.now();
      w.n = (w.n | 0) + 1;
      EDS.bringUp(e.st, k);
      edMoved(k);
      if (!run.busy) { run.failed = false; paintDiscs(); }
      return;
    }
    w = { kind: KIND, id: KIND, dir, sec: "changes", all: {}, n: 0, err: "", miss: "", roll: null, plan: null, desks: null, seen: null, shownAt: performance.now() };
    await read(w);
    if (!onDir(dir)) return;
    if (!w.plan) { S.err = w.err || errText(); paint(); return; }
    w.sec = run.err ? run.sec : run.busy ? "team" : deadOf(w.plan) ? "checks" : "changes";
    edOpenTag(w);
    if (!run.busy) { run.failed = false; paintDiscs(); }
  }
  /** Whether the press waits: the first second a plan stands, where the second click of a slow double click lands. */
  const pbSoon = () => { const w = pbWin(); return !!w && performance.now() - (w.shownAt || 0) < WAIT; };
  /** THE PRESS. It publishes the draft of the plan shown and no other: where the draft moved since, here or on the disk (the shell's own
   *  check), nothing is published, the plan is read again and the window says so. */
  async function press() {
    const w = pbWin(), p = w && w.plan, dir = w && w.dir;
    if (!p) return;
    const run = runOf(dir), k = noteHere();
    if (run.busy || prNothing(p) || deadOf(p)) return;
    w.miss = ""; w.err = ""; w.roll = null; run.err = null; run.failed = false;
    if (stopsOf(p).length) { await read(w); return pbWin() === w && show(w, "checks"); } /* a licence or a key may have come since */
    if (errsOf(p).length && !String(k.over || "").trim()) { w.miss = "over"; return show(w, "checks", "#pbOver"); }
    if (p.newer && w.newer !== p.newer.rev) return show(w, "checks");
    if (!ctAll(p).length) return show(w, "team", '[data-page="team"] .btn');
    run.busy = true; run.next = p.next; /* before anything is waited for, so that a second press finds it */
    try {
      if (saveState() !== "saved" || w.seen !== draftMark()) { /* plant:pb-stale-press */
        const sent = (await flush()) && (await flushTag()) && (await flushFacts());
        const got = sent && await read(w);
        if (!got || !same(p, w.plan)) return failed(w, run, got ? W.changed() : sent ? W.failed() : S.err || W.failed(), "changes");
      }
      const notes = {};
      (p.langs || []).forEach((c) => { const v = String(k.notes[c] || "").trim(); if (v) notes[c] = v; });
      k.out = { notes, over: String(k.over || "").trim(), press: Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 12) };
      k.notes = {}; k.over = "";
      typingSoon();
      show(w, "team"); paintDiscs();
      let r = null;
      try { r = await API.publish(dir, { override: errsOf(p).length ? k.out.over : null, leadNotes: Object.keys(notes).length ? notes : undefined, coverShowed: p.print || null, coverFolder: p.place || "", coverNewer: p.newer ? w.newer : 0, press: k.out.press }); }
      catch { r = null; }
      if (r && r.signing && S.host) S.host.signing = r.signing; /* a key the press made reaches every screen that shows it */
      if (!r || r.error || r.refused) {
        noteBack(k);
        if (r && r.error && onDir(w.dir)) await read(w); /* another computer's revision may be what refused it: the Checks say so */
        if (!r || r.refused !== "changed") return failed(w, run, !r ? W.failed() : r.error ? errOf(r) : r.said || r.message || W.failed(), "team");
        if (onDir(w.dir)) await read(w); else w.seen = null;
        return failed(w, run, W.changed(), "changes"); /* plant:pl1-cover-again */
      }
      k.out = null;
      typingSoon();
      await landed(w, run, p, r);
    } finally { if (run.busy) { run.busy = false; paintEds(); paintDiscs(); } }
  }
  /** What the end of a press says where its window is not in sight: once, at the foot of Studio, naming the catalog where another is in front. */
  function toldAway(w, said) {
    const line = (onDir(w.dir) ? "" : (w.plan.name || "") + " · ") + said;
    statusEvent(line);
    tell(line);
  }
  function failed(w, run, err, sec) {
    const seen = pbSeen(w.dir);
    Object.assign(run, { busy: false, failed: true, err, sec });
    w.sec = sec; w.n = (w.n | 0) + 1; w.shownAt = performance.now();
    if (seen) show(w, sec);
    else { const why = saidText(err); toldAway(w, why === W.failed() ? why : W.failed() + ". " + why); }
    paintDiscs();
  }
  /** The revision is out: what belonged to the one before ends, and the catalog and the window are read again, whatever tab is in front. */
  async function landed(w, run, p, r) {
    const dir = w.dir, here = onDir(dir), tab = S.tabs.find((t) => t.dir === dir);
    told.filter((v) => toldOf(v, dir, r)).forEach((v) => takes(r, v)); /* told before the answer was in */
    Object.assign(run, { went: r.rev, r });
    unsentTold(p);
    delete faultSeen[dir];
    if (r.unlisted !== true) delete listMissed[dir]; else if (here) listedTook(r); else listMissed[dir] = true;
    if (here) {
      S.hist = null; S.arch = null;           /* a new revision is a new row in every reply's history, and in the Archive */
      if (S.undo && S.undo.n) S.undo = null;  /* the list of changes begins again, and its numbers with it */
      /* what was typed while it went is written before the catalog is read again over it */
      await flush(); await flushTag(); await flushFacts();
      const o = onDir(dir) ? await API.open(dir) : null;
      if (o && !o.error && onDir(dir)) S.open = o;
    } else if (tab && tab.place && tab.place.undo && tab.place.undo.n) tab.place.undo = null;
    S.published = { dir, rev: r.rev, edition: r.edition || "", r };
    if (tab) tab.rev = onDir(dir) && S.open.project ? S.open.project.rev | 0 : r.rev | 0;
    await loadProjects();
    if (onDir(dir)) await read(w); else w.seen = null; /* its tab reads it on the way back */
    const seen = pbSeen(dir);
    run.busy = false; w.all = {};
    w.n = (w.n | 0) + 1;
    publishQuiet(dir);
    paint();
    if (seen) { const at = document.activeElement; if (!at || at === document.body) edEl(pbKey()).focus({ preventScroll: true }); } /* never Close: a second press of the key would shut it */
    else toldAway(w, onDir(dir) ? endSaid(run, w.plan) : awaySaid(r));
  }

  /* ---- a later sync's word on a revision that was on its way (studio:publish-sent): {dir, team, other, edition, sent, why}. ---- */
  let told = [];
  const toldOf = (v, dir, r) => !!(v && r && v.edition === r.edition && dir && samePath(v.dir, dir));
  /** One team's word, taken into the answer to the press: the team has the revision, or a sync ended without it. */
  function takes(r, v) {
    const sent = v.sent !== false, all = (r.teams || []).concat(r.others || []), t = ((v.other ? r.others : r.teams) || []).find((x) => x && x.team === v.team), several = all.length > 1 || !!v.other;
    if (t) t.state = sent ? "sent" : v.why && v.why !== "server" && v.why !== "leader" ? "kept" : "failed";
    if (t && v.why && v.other) t.why = v.why;
    if (t && t.state === "kept") t.why = v.why;
    if (!several) { if (sent) r.held = true; else r.syncFailed = true; }
    else if (all.every((x) => x.state === "sent")) r.held = true;
  }
  function pbSent(v) {
    told = told.concat([v]).slice(-200);
    const w = pbWin(), run = Array.from(runs.entries()).find(([dir]) => samePath(dir, v.dir));
    const r = [run && run[1].r, S.published && samePath(S.published.dir, v.dir) ? S.published.r : null].find((x) => x && toldOf(v, v.dir, x)
      && prStateOf(x) !== "held" && (v.sent !== false || v.why || prStateOf(x) === "way")); /* plant:late-said */
    if (r) takes(r, v);
    if (!w || !samePath(w.dir, v.dir)) return;
    w.n = (w.n | 0) + 1;
    if (pbSeen(w.dir)) publishQuiet(w.dir);
    if (runOf(w.dir).busy) return;
    read(w).then((ok) => { if (ok) { paintEds(); paintDiscs(); } }); /* plant:late-reread */
  }

  /** The catalog at `dir` has its team: the window says who gets it, and Publish is the next press. */
  async function prBackTo(dir) {
    S.cover = null; S.err = null;
    await loadProjects();
    if (!onDir(dir) || !pbWin()) { await openDir(dir); if (!onDir(dir)) return; await pbOpen(); }
    const w = pbWin();
    if (!w || w.dir !== dir) return;
    const o = await API.open(dir);
    if (o && !o.error && onDir(dir)) S.open = o;
    await read(w);
    paint();
    if (pbWin() === w) show(w, "team", "#pbGo");
  }
  /** The window put away, for the page behind it. */
  function aside() {
    const k = pbKey();
    if (k && pbSeen(S.open.dir)) ACTS["ed-min"](ctxStub({ "data-k": k }));
  }
  async function undo(n, spot, sure, print) {
    const w = pbWin();
    if (!w || runOf(w.dir).busy) return;
    w.roll = null;
    const r = await chgUndo(n, spot, sure, print) || {};
    if (!onDir(w.dir) || pbWin() !== w) return;
    if (r.roll) w.roll = r.roll; /* a restore that later changes sit after asks first, under its row */
    else await read(w);
    if (r.err) w.err = saidText(r.err);
    show(w, w.sec, r.roll ? '[data-act="undo-restore-keep"]' : "");
    paintDiscs();
  }
  const PB_ACTS = {
    publish: pbOpen,
    "do-publish": press,
    "pr-undo": (el) => undo(+el.getAttribute("data-n"), el.getAttribute("data-part") === "order" ? "order" : null, null, el.getAttribute("data-of")),
    "pr-spot": (el) => undo(+el.getAttribute("data-n"), +el.getAttribute("data-i")),
    "undo-restore-keep": () => { const w = pbWin(); if (w) { w.roll = null; show(w, w.sec); } },
    "undo-restore-go": () => { const w = pbWin(), x = w && w.roll; return x ? undo(x.n, null, { later: x.later, unlisted: x.unlisted }) : null; },
    "pb-all": (el) => {
      const w = pbWin(), k = el.getAttribute("data-k"), box = el.closest("section, .pb-yet");
      if (!w) return;
      const n = box ? box.querySelectorAll("li").length : 0, at = box ? Array.from(box.parentNode.children).indexOf(box) : -1;
      w.all[k] = true;
      show(w, w.sec);
      const now = edEl(pbKey()).querySelector('[data-page="' + w.sec + '"] .edp-in').children[at], b = now && (now.querySelectorAll("li")[n] || now).querySelector("button");
      if (b) b.focus({ preventScroll: true });
    },
    /* The editors it leaves out, brought beside it. */
    "pr-eds": () => {
      const e = edsHere(), held = S.open ? edHeldIn(S.open.dir) : [];
      if (!e || !held.length) return;
      held.slice().reverse().forEach((k) => EDS.bringUp(e.st, k));
      edMoved(held[0]);
    },
    "pb-open": async (el) => {
      const at = (a) => el.getAttribute("data-" + a) || "", id = at("id"), sec = at("sec"), l = at("l"), f = at("fld");
      if (sec === "intents" || sec === "categories") return edJumpTag(id, sec, f, l);
      if (sec === "variables" && id) {
        if (l && langs().indexOf(l) >= 0) S.lang = l;
        return vnOpen(id);
      }
      if (sec !== "cards" || !cardById(id)) return ACTS.jump(el);
      if (l && langs().indexOf(l) >= 0) S.lang = l;
      await cardOpen(id);
      if (edKeyOf("card", id)) focusFinding("cards", id, f, l, null);
    },
    /* A damaged file's two ways on, from here and from the line at the foot of Studio: the Archive, and the file read again. */
    "dmg-archive": () => { aside(); ACTS.section(ctxStub({ "data-v": "archive" })); },
    "dmg-reopen": async () => {
      const dir = S.open && S.open.dir;
      if (!dir) return;
      await openDir(dir);
      const w = pbWin();
      if (w && await read(w)) show(w, deadOf(w.plan) ? "checks" : w.sec);
    },
    "pb-page": () => ACTS["to-team"](),
    "pr-team-pick": async (el) => {
      const w = pbWin(), team = el.getAttribute("data-team") || "";
      if (!w || !team || S.teamAddBusy) return;
      S.teamAddBusy = true; w.err = ""; paintEds();
      let r = null;
      try { r = await API.teamChoose(w.dir, team); } catch { r = null; }
      S.teamAddBusy = false;
      if (!r || r.error) { w.err = saidText(errOf(r)) || W.failed(); if (pbWin() === w) show(w, "team"); return; }
      await prBackTo(w.dir); /* plant:pr-pick-back */
    },
    /* The Team page's own bubble, hung from this button; the team made, the window goes on (do-team-new reads S.prMake). */
    "pr-team-new": async () => { const w = pbWin(); if (w) { S.prMake = w.dir; await ACTS["team-new"](); } },
  };
  document.addEventListener("input", (ev) => {
    const t = ev.target, mine = t && t.hasAttribute && (t.hasAttribute("data-pb-note") || t.hasAttribute("data-pb-over")), w = mine ? pbWin() : null;
    if (!w) return;
    const k = noteHere();
    if (t.hasAttribute("data-pb-note")) k.notes[t.getAttribute("data-pb-note")] = t.value;
    else {
      k.over = t.value;
      if (w.miss) { w.miss = ""; t.removeAttribute("aria-invalid"); t.removeAttribute("data-missing"); edEl(pbKey()).querySelectorAll(".edp-miss").forEach((x) => x.classList.remove("edp-miss")); }
    }
    typingSoon();
  }, true);

  return { PB_ACTS, pbDisc, pbFollow, pbForget, pbGiveBack, pbHeard, pbHtml, pbKept, pbMark, pbMoved, pbSays, pbSeen, pbSending, pbSent, pbShown, pbSoon, pbStatus, pbWin, prBackTo };
};
