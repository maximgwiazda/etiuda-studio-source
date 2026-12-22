"use strict";
/* THE REPERTOIRE'S HOME: the Overview, its canvas of catalogs and teams and the second zone of the team this Studio is a member
   of, and the Library, the table of every catalog, with the acts only their markup writes. One function of the names of
   ui/app.js it reads, called once by ui/app.js before boot; the names it returns are bound there under their own, and HOME_ACTS
   joins the act table. */

/* OUTSIDE THE FUNCTION, since ui/app.js writes ovFront and ovVisitOpen too: classic scripts share their top-level declarations,
   so the two files hold one binding. */
/* ovRevGen counts the visits to the Overview (ovVisitOpen is true from its first paint until another screen paints); ovPass is the one
   pass reading the counts, if one runs. */
let ovFill = 0, ovFront = "", ovRevGen = 0, ovVisitOpen = false, ovPass = null;

(window.STUDIO_SCREENS = window.STUDIO_SCREENS || {}).home = function (core) {
  const {
    $, ACTS, API, I, S, T, dated, edDay, aiLoad, aiSet, computerHtml, computerNumbers, personLine, chosenAll, chosenOf, chosenPrune, cutSoon, errBoxHtml, errText, esc, faceBlank, faceScroll, heldBase, listedProjects, nameField,
    namesKept, naming, openHomeTeam, openToSection, paint, paintDiscs, projectsMark, revTitle, saidOn, samePath, searchFold, stateHtml,
    onlyOf, teamCarries, teamName, teamOwnName, tickCell, travelIn, updateOffer, updateSeeHtml, fieldCount, fieldHtml
  } = core;

  const isPublished = (p) => !!(p.rev | 0);
  /* The one count of unpublished work (src/studio.mjs changedSince), the Replies page's own: a catalog never published counts too. */
  const hasChanges = (p) => !p.unreadable && (p.changes | 0) > 0;
  function isReadByTeam(p) {
    if (!Array.isArray(S.teams)) return false;
    return S.teams.some((t) => teamCarries(t, p) && Array.isArray(t.teammates) && t.teammates.some((m) => m && m.admitted));
  }

  function draftWords(p) {
    if (p.changes == null || p.changes === "") return "";
    const n = p.changes | 0;
    /* only what waits is said: an empty cell never stands for changes */
    return n > 0 ? T("Changes to publish: {N}", { N: n }) : "";
  }
  function checksWords(p) {
    if (p.checks == null || p.checks === "") return "";
    const n = p.checks | 0;
    return n > 1 ? T("{COUNT} findings ##cell", { COUNT: n }) : n === 1 ? T("{COUNT} finding ##cell", { COUNT: 1 }) : T("none");
  }
  /* THE FINDINGS CELL: none in the dim ink and no link; a count is a button styled as a link that opens that catalog's Review at
     its Findings category (lib-findings); a damaged file is said in place of a count, in the problem colour (src/studio.mjs
     findings, `damaged`). The count's words and its number stay inside the button, so a narrow table (lib-tight) keeps the number
     as the link. */
  function checksCell(p) {
    if (p.damaged) return '<span class="st-cell bad"><i class="st-dot" aria-hidden="true"></i><span class="w">' + esc(T("file damaged")) + "</span></span>";
    const words = checksWords(p);
    if (!words) return "";
    const n = p.checks | 0;
    if (n <= 0) return stateHtml(words, 0).replace('<span class="st-cell">', '<span class="st-cell none">');
    return '<span class="st-cell"><i class="st-dot look" aria-hidden="true"></i><button type="button" class="st-link" data-act="lib-findings" data-dir="'
      + esc(p.dir) + '"><span class="w">' + esc(words) + '</span><span class="num" aria-hidden="true">' + n + "</span></button></span>";
  }
  /** A team going to another leader keeps the revision it has and receives no other from here. */
  const teamGoes = (t) => !!(t && t.move && t.move.gone);
  const reachNames = (p) => (S.teams || []).filter((t) => teamCarries(t, p) && !teamGoes(t)).map(teamName).filter((n) => n);
  /* Up to three teams are named; from four, the first two and a count, the whole list being the tooltip of whatever shows it. */
  const reachShort = (names) => (names.length > 3 ? names.slice(0, 2).join(", ") + " +" + (names.length - 2) : names.join(", "));
  function reachesWords(p) {
    const names = reachNames(p);
    if (!names.length) return '<span class="miss">' + esc(T("nobody yet")) + "</span>";
    return esc(reachShort(names));
  }
  /* The Reaches cell, its tooltip the whole list where the count stands in for some of it. */
  function reachesCell(p) {
    const names = reachNames(p);
    return '<td class="col-reach"' + (names.length > 3 ? ' title="' + esc(names.join(", ")) + '"' : "") + ">" + reachesWords(p) + "</td>";
  }
  /* A damaged catalog's message: across the cells between name and buttons while the table has room, and from the compact
     cells on (libFit, lib-tight) the line under its name, as every other row's line is. */
  const damagedWords = (p) => T("{FILE} is damaged and cannot be read, so this catalog cannot open. Studio has left the file as it is.",
    { FILE: String(p.unreadable).split(/[\\/]/).pop() });
  /* The line under the name once Published and Reaches step aside (libFit): it reads by itself in every state, quiet where the
     catalog is not published or reaches no team, and its tooltip names every team. */
  function libSubHtml(p) {
    const names = reachNames(p);
    const pub = p.rev ? T("rev {N}", { N: p.rev }) : T("not published"), slot = window.STUDIO_T.teamSlot;
    const line = (list) => pub + " · " + (names.length ? T("reaches: {TEAMS}", { TEAMS: list }) : T("reaches nobody yet"));
    return '<span class="lib-sub' + (p.rev && names.length ? "" : " quiet") + '" title="' + esc(line(names.map(slot).join(", "))) + '">'
      + esc(line(reachShort(names.map(slot)))) + "</span>";
  }
  function langsWords(p) {
    const list = Array.isArray(p.langs) ? p.langs : [];
    return esc(list.map((c) => String(c).toUpperCase()).join(", "));
  }
  function publishedWords(p) {
    return p.rev ? T("rev {N}", { N: p.rev }) : T("not yet");
  }
  /* The Library row's dated edition, after its rev and less prominent (with rev more prominent and dated
     edition less so): the dim small type (.mono) the other places beside a name use. A row with no rev, or no date, says nothing more. */
  const publishedDated = (p) => (p.rev && p.edition ? ' <span class="mono">' + esc(edDay(p.edition)) + "</span>" : "");

  /* Checks is a lint of the whole catalog. Measured on eight Studio projects, one with 200 cards,
     that lint was 65 ms, over the 50 ms a listing may spend on one catalog, so the cell fills in
     after the table is on screen, one row at a time. An empty journal is already 0. A journal with
     entries is filled the same way. */
  let libFill = 0;
  /* The With changes to publish pill's number, from the same hasChanges the next paint will use. */
  function pillChanges() {
    const num = document.querySelector('#main .lib-filters [data-v="changes"] .num');
    if (num) num.textContent = String(listedProjects().filter(hasChanges).length);
  }
  const libTried = new Set();
  function fillLibraryFacts() {
    if (!API || typeof API.rowFacts !== "function") return;
    const gen = ++libFill;
    const need = listedProjects().filter((p) => !p.unreadable && (p.changes == null || p.checks == null));
    if (!need.length) return;
    (async () => {
      for (const p of need) {
        if (gen !== libFill || S.home !== "library" || S.screen !== "projects") return;
        let r = null;
        try { r = await API.rowFacts(p.dir); } catch (e) { r = null; }
        libTried.add(p.dir);
        if (gen !== libFill || !r || r.error) continue;
        const was = p.changes;
        if (typeof r.changes === "number") p.changes = r.changes;
        if (typeof r.checks === "number") p.checks = r.checks;
        p.damaged = !!r.damaged;
        const wasIn = !p.unreadable && was != null && (was | 0) > 0;
        const nowIn = hasChanges(p);
        if (S.pfilter === "changes" && wasIn !== nowIn) {
          paintLibrary();
          return;
        }
        /* On any other filter the rows stay, and the pill's number moves with them:
           a row's changes are null until this fill, so the paint counted it out. */
        else if (wasIn !== nowIn) pillChanges(); /* plant:txpr-pr17 */
        const rows = document.querySelectorAll("#main tr[data-dir]");
        let tr = null;
        for (let i = 0; i < rows.length; i++) if (rows[i].getAttribute("data-dir") === p.dir) tr = rows[i];
        if (!tr) continue;
        const draft = tr.querySelector("[data-col='draft']");
        const checks = tr.querySelector("[data-col='checks']");
        if (draft && p.changes != null) draft.innerHTML = stateHtml(draftWords(p), p.changes);
        if (checks && p.checks != null) checks.innerHTML = checksCell(p);
        libFit();
      }
      /* the filter's rows were still being counted at the paint, and none came: say so, once */
      if (gen === libFill && S.pfilter === "changes" && !S.q && !$("#main [data-lib-empty]") && !listedProjects().some(hasChanges)) paintLibrary();
    })();
  }

  /* THE TABLE TAKES WHAT ITS BOX HOLDS: every column while the catalog's name keeps LIB_NAME_FLOOR px and nothing runs past the
     box; short of that, Last edited goes first, then Languages, then the words of the row's buttons, whose glyphs stay and whose
     names stay their labels, then the Published cell's date, its rev staying, then the words of Draft and Checks, the dot and the
     number staying and the words their tooltip and what is heard, then the Published and Reaches columns, which become one line
     under the name (libSubHtml). Measured after every paint, every fill of a row's facts and every change of the pane's own width
     (a window, the rail, a scrollbar, a late font), watched while the Library shows and let go when anything else paints. */
  const LIB_NAME_FLOOR = 160;
  const LIB_SHEDS = ["lib-no-edited", "lib-no-lang", "lib-bare", "lib-no-date", "lib-tight", "lib-two"];
  function libFit() {
    const pane = $("#main .lib-pane");
    if (!pane || !pane.classList) return;
    LIB_SHEDS.forEach((c) => pane.classList.remove(c));
    const name = pane.querySelector("th.col-name");
    /* A damaged row's message spans the columns still shown, so its buttons stand under the other rows' buttons. */
    const heads = Array.from(pane.querySelectorAll("th")).slice(2, -1);
    const spans = Array.from(pane.querySelectorAll("tr.unread td[colspan]"));
    const span = () => {
      if (!spans.length) return;
      const n = Math.max(1, heads.filter((th) => getComputedStyle(th).display !== "none").length);
      spans.forEach((td) => { td.colSpan = n; });
    };
    const holds = () => { span(); return pane.scrollWidth <= pane.clientWidth && !!name && name.getBoundingClientRect().width >= LIB_NAME_FLOOR; };
    for (const c of LIB_SHEDS) { if (holds()) break; pane.classList.add(c); }
    span();
    const tight = pane.classList.contains("lib-tight");
    pane.querySelectorAll(".st-cell").forEach((c) => {
      const w = c.querySelector(".w");
      if (tight && w) c.setAttribute("title", w.textContent); else c.removeAttribute("title");
    });
    cutSoon();   /* a shed is a class, which the cut pass does not hear: the names' widths moved, so they are measured again */
  }
  let libSeen = null;
  function libLeave() { if (libSeen) libSeen.disconnect(); libSeen = null; }
  function libWatch() {
    libLeave();
    const pane = $("#main .lib-pane");
    if (!pane || typeof ResizeObserver !== "function") return;
    /* the width alone: a shed changes the table, never the pane's width, so a fit cannot set the watch off again */
    let w = pane.clientWidth;
    libSeen = new ResizeObserver(() => {
      if (!pane.isConnected) return libLeave();
      if (pane.clientWidth === w) return;
      w = pane.clientWidth;
      libFit();
    });
    libSeen.observe(pane);
  }

  /* A FOLDER WITH NO PROJECT IN IT, OR NO FOLDER AT ALL, NAMES THE FOLDER under the mark and offers
     the ordinary ways to start, and the practice catalog, which Studio lands once as an ordinary catalog on its first start
     (seedSample) and lands again only on this press or the tour's second step (addSample).
     `rootMissing` is listProjects' `made:false`. */
  function emptyBlockHtml() {
    const dirLine = S.rootMissing
      ? T("The folder {DIR} is not there yet; the first new catalog will make it.", { DIR: S.root })
      : T("Catalogs are kept in {DIR}.", { DIR: S.root });
    return '<div class="none"><div class="e-fifth-spot"></div>'
      + '<div class="row2">'
      + '<button type="button" class="btn solid" data-act="new">' + esc(T("New catalog")) + "</button>"
      + '<button type="button" class="btn" data-act="open-catalog">' + esc(T("Open a catalog file…")) + "</button>"
      + '<button type="button" class="btn" data-act="bring">' + esc(T("Import replies…")) + "</button>"
      + '<button type="button" class="btn" data-act="practice-add">' + esc(T("Add the practice catalog")) + "</button>"
      + "</div>"
      + '<div class="none-dir">' + esc(dirLine) + "</div>"
      + (S.rootMissing ? '<div class="row2"><button type="button" class="btn" data-act="pick-root">' + I("change")
        + esc(T("Change folder…")) + "</button></div>" : "")
      + "</div>";
  }

  /* ---- THE OVERVIEW IS THE CANVAS (the designer's layout) ---------------------------------------------------------------
   * A hub: every thing on it states a fact or leads to the one place in Studio where that thing is done, and nothing on it publishes,
   * answers or dismisses. The open catalogs stand as large cards with the face they were left with, the closed ones that reach a team
   * as one-line cards, each wired to the card of the team it is published to; the closed catalogs on no team are under Catalogs. A
   * catalog's need is an amber chip on its own card, and the chip is the way out: there is no list of needs anywhere else, only the
   * row pinned to the foot for the needs whose chips are out of view. The wire means "is published to"; dashed and amber where the
   * draft has changes to publish. No card has a coloured edge.
   *
   * WHAT A NUMBER COUNTS. "Review: {N}" is the Review's own count (reviewCount, the rail's number), for every catalog and above
   * nought only, whether or not its Review was ever opened. Every catalog is read by studio:review-count, one at a time after the page is
   * on screen (ovFillReview), and summed by the same rule (ovReviewSum). No catalog is fronted on the Overview, so the fresh read always
   * wins and a number is true now, not as it was when a Review was last read. A read is made again at each visit to the Overview (a visit
   * ends when another screen paints), a number from an earlier visit stands as not read until the new one lands, a read that fails or
   * does not answer in OV_REVIEW_LIMIT says "not counted" on the card and is tried again on the next paint, and a catalog listed while
   * the reads run is read by the same pass. A catalog whose count is not read yet shows no chip, and while any is
   * still unread the head says it is counting and states no total (paintOverview). Nothing else stands under the Review's name. */
  const ovFacts = new Map();
  /* The parts of each catalog's Review read by studio:review-count: dir -> { key, parts } (parts null where the read failed). */
  const ovReview = new Map();
  const OV_REVIEW_LIMIT = 20000; /* ms a read may take before it counts as not counted */
  const ovFactsKey = (p) => [p.dir, p.edited || "", p.rev | 0].join("|");
  /** What the Overview knows of a catalog's draft: its changes to publish and the findings its Review holds, null while unread. */
  function ovFactsOf(p) {
    const f = ovFacts.get(p.dir);
    const fresh = f && f.key === ovFactsKey(p);
    const changes = p.changes != null && p.changes !== "" ? p.changes | 0 : fresh ? f.changes : null;
    return { changes, findings: fresh ? f.findings : null };
  }
  /** The facts every listed catalog lacks, read one at a time after the page is on screen, then one paint if anything changed. */
  function ovFillFacts() {
    if (!API || typeof API.rowFacts !== "function") return;
    const gen = ++ovFill;
    const need = listedProjects().filter((p) => !p.unreadable && ovFactsOf(p).findings == null);
    if (!need.length) return;
    (async () => {
      let moved = false;
      for (const p of need) {
        if (gen !== ovFill || S.screen !== "projects" || S.home !== "overview") return;
        let r = null;
        try { r = await API.rowFacts(p.dir); } catch (e) { r = null; }
        if (gen !== ovFill) return;
        const ok = r && !r.error;
        const changes = ok && typeof r.changes === "number" ? r.changes : null;
        const findings = ok && typeof r.findings === "number" ? r.findings : 0;
        ovFacts.set(p.dir, { key: ovFactsKey(p), changes, findings });
        if (changes != null && (p.changes == null || p.changes === "")) p.changes = changes;
        if (findings > 0 || (changes | 0) > 0) moved = true;
      }
      /* while a window travels to its card the paint waits for the travel's end (travelStop), so that the card does not move under it */
      if (moved && gen === ovFill && S.screen === "projects" && S.home === "overview" && !S.cover) { if (S.places) S.places.repaint = true; else paintOverview(true); }
    })();
  }
  /** The Review's number from the parts studio:review-count read: waiting rows, flags, findings, and the model's drafts only where a service is set. */
  const ovReviewSum = (r) => (r.files | 0) + (r.flags | 0) + (r.findings | 0) + (aiSet() ? r.drafts | 0 : 0); /* plant:rv-draft */
  /** What the read of this catalog left, for its present folder facts: { key, gen (the visit it landed in), failed, parts }. */
  const ovReviewEntry = (p) => { const e = ovReview.get(p.dir); return e && e.key === ovFactsKey(p) ? e : null; };
  const ovReviewFailed = (p) => { const e = ovReviewEntry(p); return !!e && e.failed === true; };
  const ovReviewHere = (e) => e.gen === ovRevGen; /* plant:rv-visit */
  /** A catalog's Review count: what the read of this visit found; null while unread, and for a count that failed. */
  function ovReviewN(p) {
    const e = ovReviewEntry(p);
    return e && e.parts && ovReviewHere(e) ? ovReviewSum(e.parts) : null; /* plant:rv-chip */
  }
  /** Whether a catalog's count is still to come: not read in this visit. A count that failed is known to have failed, and is not pending. */
  const ovReviewPending = (p) => {
    if (p.unreadable || !API || typeof API.reviewCount !== "function") return false;
    const e = ovReviewEntry(p);
    return !e || (!e.failed && !ovReviewHere(e));
  };
  /** One catalog's Review parts. A read that fails, or has not answered by OV_REVIEW_LIMIT, is kept as failed, never as nothing waiting.
   *  Answers whether what is kept changed. Only the one pass (ovFillReview) asks, so no catalog is read twice at once. */
  async function ovReviewRead(p) {
    const key = ovFactsKey(p);
    let r = null, timer = 0;
    const limit = new Promise((done) => { timer = setTimeout(() => done(null), OV_REVIEW_LIMIT); }); /* plant:rv-limit */
    try { r = await Promise.race([API.reviewCount(p.dir), limit]); } catch (e) { r = null; } finally { clearTimeout(timer); }
    const ok = !!r && !r.error && typeof r.files === "number";
    const was = ovReview.get(p.dir);
    const next = ok ? { key, gen: ovRevGen, failed: false, parts: { files: r.files, flags: r.flags | 0, findings: r.findings | 0, drafts: r.drafts | 0 } }
      : { key, gen: ovRevGen, failed: true, parts: null }; /* plant:rv-failed */
    ovReview.set(p.dir, next);
    return !was || was.key !== key || was.gen !== next.gen || was.failed !== next.failed || JSON.stringify(was.parts) !== JSON.stringify(next.parts);
  }
  /** The reads of every listed catalog, after the page is on screen, one at a time, in one pass. The pass takes the next catalog from the list
   *  as it stands, so one listed meanwhile is read by it, and from a paint when none runs; a catalog is read once per pass, and one whose count
   *  failed is tried again by the next pass. One paint at the end if anything moved or was waited on; it stops when the Overview is left. */
  function ovFillReview() {
    if (!API || typeof API.reviewCount !== "function" || ovPass) return; /* plant:rv-join */
    let tried = new Set(), at = ovRevGen, moved = false;
    const listed = () => listedProjects(); /* plant:rv-added */
    const next = () => listed().find((x) => !x.unreadable && !tried.has(x.dir) && (ovReviewPending(x) || ovReviewFailed(x))); /* plant:rv-retry */
    if (!next()) return;
    ovPass = (async () => {
      if (!S.ai && typeof API.aiSettings === "function") await aiLoad().catch(() => null);
      for (;;) {
        if (S.screen !== "projects" || S.home !== "overview") break; /* plant:rv-leave */
        if (at !== ovRevGen) { tried = new Set(); at = ovRevGen; }
        const p = next();
        if (!p) break;
        tried.add(p.dir);
        const wasPending = ovReviewPending(p);
        if ((await ovReviewRead(p)) || wasPending) moved = true;
      }
      if (moved && S.screen === "projects" && S.home === "overview" && !S.cover) { paintOverview(true); paintDiscs(); }
    })().finally(() => { ovPass = null; });
  }
  /** What waits on Home, for the corner's Review: each catalog whose count the last visit to the Overview read above nought, as
   *  { dir, n }, the open catalogs first in the band's order, then the rest in the Library's. */
  function homeWaiting() {
    if (!Array.isArray(S.projects)) return [];
    const all = listedProjects().filter((p) => !p.unreadable);
    const open = S.tabs.map((t) => all.find((p) => samePath(p.dir, t.dir))).filter(Boolean);
    return open.concat(all.filter((p) => open.indexOf(p) < 0)).map((p) => ({ dir: p.dir, n: ovReviewN(p) | 0 })).filter((x) => x.n > 0); /* plant:ce-home-count */
  }
  /** Whether any listed catalog's count is still to come in this visit to the Overview. */
  const homeCounting = () => Array.isArray(S.projects) && listedProjects().some(ovReviewPending);
  /** The teams of S.teams, as the Team screen lists them (the old map drew each too); a team this Studio follows is not among them. */
  const ovLed = () => (S.teams || []).filter(Boolean);
  const ovTeamOf = (p) => ovLed().find((t) => teamCarries(t, p) && !teamGoes(t)) || null;
  /* A team is called by the name its lead gave it (teamName reads it first); one made before names existed is titled as Studio
     always titled it, and its catalogs' ports say "to its team". */
  const ovTeamName = (t) => teamName(t);
  const ovNamed = (t) => !!teamOwnName(t);
  /* An open card's words beside its port: every team it reaches, two named and a count from four, the whole list the tooltip. */
  function ovTo(p, team) {
    if (!ovNamed(team)) return "<span>" + esc(T("to its team")) + "</span>";
    const names = reachNames(p), short = reachShort(names).replace(/ (\+\d)/, "\u00a0$1");
    return '<span title="' + esc(names.join(", ")) + '">' + esc(names.length > 1 ? T("to {TEAMS}", { TEAMS: short }) : T("to {TEAM}", { TEAM: short })) + "</span>";
  }
  /** A catalog taken as a base: `from` the accepted offer it was made from, while that stands; else `f` the followed team and `orig` its edition. */
  function ovCopyOf(p) {
    const b = p && p.base;
    if (!b) return null;
    const f = S.follow && S.follow.team === b.team ? S.follow : null;
    const from = ((S.offers && S.offers.led) || []).find((o) => o.team === b.team && o.catalog === b.from) || null;
    return { f, from, orig: f ? (f.catalogs || []).find((c) => c && c.catalog === b.from) || null : null, lead: f ? String(f.leadName || "") : "" };
  }
  /** One catalog's chips: what it states, and its needs (amber), each a link to the place where it is done (handoff, section 4). */
  function ovChips(p, team, open) {
    const f = ovFactsOf(p), dir = esc(p.dir), out = [];
    const n = (p.counts && p.counts.cards) | 0;
    const seen = ovReviewN(p);
    out.push({ ico: "cards", words: T("replies: {N}", { N: n }), act: 'data-act="ov-sec" data-v="cards" data-dir="' + dir + '"', plain: 1 });
    out.push({ ico: "archive", words: p.rev ? (p.edition ? T("rev {N} · {DATE}", { N: p.rev, DATE: edDay(p.edition) }) : T("rev {N}", { N: p.rev }))
      : T("not published yet"), act: 'data-act="ov-sec" data-v="archive" data-dir="' + dir + '"', plain: 1 });
    /* A copy says what it is, outlined, and leads to where the follow is kept. */
    const cp = ovCopyOf(p);
    if (cp) {
      out.push({ ico: "duplicate", act: cp.f ? 'data-act="ov-follow"' : "", copy: 1, /* a copy of a team this Studio no longer follows is stated, not a link */
        words: open && cp.orig && cp.orig.title && cp.lead ? T("your own catalog, a copy of {ORIGINAL} from {LEAD}'s team", { ORIGINAL: cp.orig.title, LEAD: cp.lead }) : T("your own copy") + (open && cp.from ? ": " + (cp.from.author ? T("{TITLE}, written by {PERSON}", { TITLE: cp.from.name || "", PERSON: cp.from.author }) : cp.from.name || "") : "") });
    }
    if (ovReviewFailed(p)) out.push({ ico: "review", words: T("Review: not counted"), act: 'data-act="ov-sec" data-v="proposals" data-dir="' + dir + '"', soft: 1 });
    else if (seen != null && seen > 0) out.push({ ico: "review", words: T("Review: {N}", { N: seen }), act: 'data-act="ov-sec" data-v="proposals" data-dir="' + dir + '"', look: 1 });
    if ((f.changes | 0) > 0) out.push({ ico: "diff", words: T("Changes to publish: {N}", { N: f.changes }), act: 'data-act="ov-publish" data-dir="' + dir + '"', look: 1 });
    if (!team && (open || (f.changes | 0) > 0)) out.push({ ico: "desks", words: T("on no team yet"), act: 'data-act="ov-team-pick" data-dir="' + dir + '"', look: 1, go: 1, port: 1 });
    return out;
  }
  /** A catalog needs the lead when one of its chips is amber and is a need of section 4: changes to publish count only where a team carries it. */
  const ovNeedy = (chips, team) => chips.some((c) => c.look && (c.port || c.ico === "review" || (c.ico === "diff" && team)));
  /* A chip with no act is stated, not pressed: a span, no Tab stop. */
  const ovChipHtml = (c) => (c.act ? '<a class="cc' : '<span class="cc') + (c.look ? " look" : "") + (c.copy ? " out" : "") + '" '
    + (c.act ? c.act + ' tabindex="0"' : "") + ">" + I(c.ico) + "<span>" + esc(c.words) + "</span>"
    + (c.go ? '<i class="arr">' + I("forward") + "</i>" : "") + (c.act ? "</a>" : "</span>");
  /** The face a catalog was left with, copied, or the places' own blank face with its name. */
  function ovFace(p) {
    const t = S.tabs.find((x) => samePath(x.dir, p.dir));
    const src = t && t.place && t.place.face;
    const face = src ? src.cloneNode(true) : faceBlank(p.name);
    /* its scroll as it was left (a copy does not carry it), so that ovFit puts it back and the travel lands on the same picture */
    face.__scroll = src && src.__scroll; /* plant:ovm-scroll */
    face.inert = true;
    return face;
  }
  function ovCardHtml(p, team, open, cur, faces) {
    const chips = ovChips(p, team, open), dir = esc(p.dir);
    const look = chips.filter((c) => c.look && !c.port), plain = chips.filter((c) => c.plain), copy = chips.filter((c) => c.copy), soft = chips.filter((c) => c.soft);
    const noTeam = chips.find((c) => c.port);
    const old = (ovFactsOf(p).changes | 0) > 0;
    const port = team ? '<span class="port out' + (old ? " old" : "") + '" data-port-out="' + dir + '"></span>' : "";
    const say = T("Catalog {NAME}. {CHIPS}. Enter opens it.", { NAME: p.name, CHIPS: chips.map((c) => c.words).join(". ") });
    if (open) {
      faces.push(p);
      const portHtml = team ? '<span class="cp">' + ovTo(p, team) + port + "</span>"
        : noTeam ? ovChipHtml(noTeam) : "";
      return '<div class="cv open' + (cur ? " cur" : "") + '" data-cv="cat" data-catalog data-proj="' + dir + '" data-dir="' + dir + '"'
        + (team ? ' data-team-id="' + esc(team.id) + '"' : "") + ' tabindex="0" role="group" aria-label="' + esc(say) + '">'
        + '<div class="cvh"><span class="cvn">' + I("catalog") + '<b title="' + esc(p.name) + '">' + esc(p.name) + '</b></span><span class="cports">' + portHtml + "</span></div>"
        + '<div class="cvb"><a class="ov-face" data-act="open" data-dir="' + dir + '" tabindex="-1" aria-hidden="true" data-face="' + (faces.length - 1) + '"></a>'
        + '<span class="cchips">' + plain.concat(copy, soft, look).map(ovChipHtml).join("") + "</span></div></div>";
    }
    const sayShut = T("Catalog {NAME}, closed. {CHIPS}.", { NAME: p.name, CHIPS: chips.map((c) => c.words).join(". ") });
    return '<div class="cv shut" data-cv="cat" data-catalog data-proj="' + dir + '" data-dir="' + dir + '"'
      + (team ? ' data-team-id="' + esc(team.id) + '"' : "") + ' tabindex="0" role="group" aria-label="' + esc(sayShut) + '">'
      + '<div class="cvh"><a class="nm" data-act="open" data-dir="' + dir + '" tabindex="0">' + I("catalog") + '<b title="' + esc(p.name) + '">' + esc(p.name) + "</b></a>"
      /* the rev alone, its date in the title (board 902's short label) */
      + '<span class="mono"' + (p.rev ? revTitle(p.rev, p.edition) : "") + ">" + esc(p.rev ? T("rev {N}", { N: p.rev }) : T("not published yet")) + "</span>" /* plant:rd8-shut */
      + '<span class="cchips">' + copy.concat(soft, look, noTeam ? [noTeam] : []).map(ovChipHtml).join("") + "</span>" + (team ? port.replace('class="port out', 'class="port out edge') : "") + "</div></div>";
  }
  function ovDeskHtml(m, nth) {
    const c = m.catalog || {}, cur = !!(m.admitted && c.current), rev = c.rev != null && c.rev !== "" ? c.rev : null;
    const pc = (nth && nth.get(String(m.id))) || 0, name = personLine(m.name, m.id), who = pc ? name + " · " + T("computer {N}", { N: pc }) : name;
    const say = rev == null ? who : cur ? T("{DESK}: rev {N}, the newest", { DESK: who, N: rev }) : T("{DESK}: rev {N}, an older one", { DESK: who, N: rev });
    return '<span class="dk' + (cur ? "" : " old") + '" title="' + esc(say) + '"><i></i><span class="dn">' + esc(name) + computerHtml(pc) + "</span>"
      + (rev != null ? '<span class="mono">' + esc(T("rev {N}", { N: rev })) + "</span>" : "") + "</span>";
  }
  function ovTeamHtml(t, i, cats) {
    const mates = Array.isArray(t.teammates) ? t.teammates : [];
    const name = ovTeamName(t), N = mates.filter((m) => m && m.admitted).length, K = mates.filter((m) => m && m.admitted && m.catalog && m.catalog.current).length;
    const head = '<a class="cvh" data-act="ov-team" data-i="' + i + '" tabindex="0"><span class="cvn">' + I("sync")
      + '<b title="' + esc(name) + '">' + esc(name) + '</b></span><span class="cvs"><span class="mono">' + esc(T("computers: {N}", { N: mates.length })) + '</span><i class="arr">' + I("forward") + "</i></span></a>";
    const say = T("{TEAM}. Computers: {N}. Computers with the new revision: {K}. Enter opens Team.", { TEAM: name, N, K });
    let body;
    {
      const wrote = core.ctLed(t.id).map((o) => '<span class="tr" data-in-author><span class="tn">' + esc(o.name || "") + '</span><span class="mono">' + esc(o.rev ? T("rev {N}", { N: o.rev }) : T("not published yet")) + "</span></span>").join("");
      const rows = cats.length || wrote ? cats.map((p) => '<span class="tr" data-in="' + esc(p.dir) + '">' + (teamGoes(t) ? "" : '<span class="port in' + ((ovFactsOf(p).changes | 0) > 0 ? " old" : "")
        + '" data-port-in="' + esc(p.dir) + '"></span>') + '<span class="tn">' + esc(p.name) + '</span><span class="mono"' + (p.rev ? revTitle(p.rev, p.edition) : "") + ">" + esc(p.rev ? T("rev {N}", { N: p.rev }) : T("not published yet")) + "</span></span>").join("") /* plant:rd8-team */
        : '<a class="tr none" data-act="ov-team" data-i="' + i + '" tabindex="0">' + esc(T("This team holds no catalog.")) + '<i class="arr">' + I("forward") + "</i></a>";
      const shown = mates.slice(0, 16), nth = computerNumbers(mates.map((m) => ({ id: m && m.id, person: m && typeof m.person === "string" ? m.person : "" })));
      const desks = mates.length ? '<div class="tdk">' + (cats.length && N ? fieldHtml(N, K, cats.some((p) => p.rev), fieldCount(N, K)) + '<span class="tw">' + esc(fieldCount(N, K)) + "</span>" : "")
        + '<span class="dks">' + shown.map((m) => ovDeskHtml(m, nth)).join("") + (mates.length > 16 ? '<a class="dk more" data-act="ov-team" data-i="' + i + '" tabindex="0">' + esc(T("more: {N}", { N: mates.length - 16 })) + "</a>" : "") + "</span></div>" : "";
      body = '<div class="tin"><span class="tlab">' + esc(T("What the team receives")) + "</span>" + rows + wrote + "</div>" + desks;
    }
    return '<div class="cv team" data-cv="team" data-i="' + i + '" data-team-id="' + esc(t.id) + '" tabindex="0" role="group" aria-label="' + esc(say) + '">' + head + body + "</div>"; /* plant:ov-team-mark */
  }
  /** The two halves of a sentence round a number that must stand in an element of its own (the launch gate reads it). */
  const ovNumHtml = (words, key, n) => {
    const at = words.indexOf("\u0001");
    return at < 0 ? esc(words) : esc(words.slice(0, at)) + '<span data-total="' + key + '">' + n + "</span>" + esc(words.slice(at + 1));
  };

  /* ---- THE SECOND ZONE: THE TEAM THIS STUDIO IS A MEMBER OF (handoff, section 6, treatment 3, loose cards) ----------------------
   * Two separate teams read as two: no port, wire or arrow ties this zone to the canvas, and nothing on it copies, brings up or
   * answers. Whose team, and each "make a copy", lead to Settings, Teams and keys, where the follow is kept. Each catalog sent is a
   * card saying whether this Studio holds a copy of it (a catalog of its own, which its desks receive in place of this) or not. The
   * state is the follow's own (src/member.mjs followView), not reached told by its cause. Shown in every state while a team is
   * followed; the cards only while something can have arrived. */
  function ovFollowState(f) {
    const s = f.state;
    if (s === "following") return { ok: true, words: T("revisions arrive"), tail: true };
    if (s === "joining") return { words: T("waiting for the team leader to accept this Studio"), tail: true };
    if (s === "not-reached") {
      return f.cause === "unread" ? { words: T("membership not readable here: leave, and join again with a new invitation") }
        : { words: T("not verified: not signed by the team leader known here"), tail: true };
    }
    if (s === "removed") return { words: T("taken off the team; a new invitation brings this Studio back") };
    if (s === "refused") return { words: T("not admitted; a new invitation can be asked for") };
    return { words: String(s || "") };
  }
  /** A sentence with the copy's name in bold where the frame says {NAME} (filled with a marker). */
  const ovNamed1 = (words, name) => words.split("\u0002").map(esc).join("<b>" + esc(name) + "</b>");
  const OV_ZONE_CAP = 4;
  function ovZoneHtml(f) {
    const lead = String(f.leadName || "").trim();
    const initial = lead ? Array.from(lead)[0].toUpperCase() : "?";
    const st = ovFollowState(f);
    const tail = !!st.tail; /* plant:cz-tail */
    const team = lead ? T("{LEAD}'s team ##zone", { LEAD: lead }) : T("Team");
    const stLine = '<span class="zst"><i class="st-dot' + (st.ok ? "" : " look") + '" aria-hidden="true"></i><span>' + esc(st.words)
      + (tail ? " " + esc(T("· you are a team member")) : "") + "</span></span>";
    const who = '<a class="zwho" data-act="ov-follow" tabindex="0" aria-label="' + esc(T("{LEAD}'s team, {STATE}. Opens Settings, Teams and licence.", { LEAD: lead, STATE: st.words })) + '">'
      + '<span class="zdisc" aria-hidden="true">' + esc(initial) + '</span><span class="zt"><b>' + esc(team) + "</b>" + stLine + '</span><i class="arr">' + I("forward") + "</i></a>";
    const s = f.state;
    const withCards = s === "following" || s === "joining" || s === "not-reached" || s === "moved";
    const standing = s === "following" || s === "joining" || s === "not-reached";
    let cards = "";
    if (withCards) {
      const rows = (s === "joining" ? [] : (f.catalogs || [])).filter((c) => c && c.catalog).map((c) => {
        const copy = heldBase(c.catalog, f.team);
        return { c, copy, rank: copy ? 0 : 1 };
      });
      /* those taken as a base, then the rest; within each the newest published first */
      rows.sort((a, b) => a.rank - b.rank || String(b.c.date || "").localeCompare(String(a.c.date || "")) || (b.c.rev | 0) - (a.c.rev | 0));
      const card = ({ c, copy }) => {
        const title = c.title || c.catalog, date = c.date ? T("published {DATE}", { DATE: edDay(c.date) }) : "";
        let line = "", lines = "";
        if (copy) {
          const K = copy.base.rev, said = K != null ? T("Copied at its rev {K} into {NAME}, your own catalog (now rev {M}).", { K, NAME: "\u0002", M: copy.rev | 0 }) : "";
          const desks = T("Your desks receive {NAME}, not this one.", { NAME: copy.name || "" });
          line = said.split("\u0002").join(copy.name || "") + " " + desks;
          lines = (said ? '<span class="zcopy">' + I("duplicate") + "<span>" + ovNamed1(said, copy.name || "") + "</span></span>" : "")
            + '<span class="zin zdim">' + esc(desks) + "</span>";
        } else {
          line = T("Not copied here.");
          lines = '<span class="zin zdim">' + esc(line) + "</span>";
        }
        const say = T("{TITLE}, rev {N}, published {DATE}. {COPY_LINE}", { TITLE: title, N: c.rev, DATE: edDay(c.date || ""), COPY_LINE: line });
        return '<div class="zc" data-zone-catalog="' + esc(c.catalog) + '" role="group" aria-label="' + esc(say) + '"><span class="zt1">' + I("catalog") + "<b>" + esc(title) + '</b><span class="mono">'
          + esc(T("rev {N}", { N: c.rev })) + "</span></span>" + (date ? '<span class="zin mono">' + esc(date) + "</span>" : "") + lines + "</div>";
      };
      const more = rows.length - OV_ZONE_CAP;
      cards = rows.length ? rows.slice(0, OV_ZONE_CAP).map(card).join("")
        + (more > 0 ? '<a class="zc more" data-act="ov-follow" tabindex="0"><span>' + esc(T("More in Settings, Teams and licence: {N}", { N: more })) + '</span><i class="arr">' + I("forward") + "</i></a>" : "")
        : "";
    }
    return '<div class="zone-m" data-zone="member"><div class="zh">' + esc(T("A team you are a member of")) + "</div>" + who
      + (cards ? '<div class="zcards">' + cards + "</div>" : "")
      + (standing ? '<p class="zstand">' + esc(T("What this team sends reaches this Studio only, never your desks.")) + "</p>" : "") + "</div>";
  }

  /* A Polish one-letter word never ends a line, so both pages' frames are bound as they are drawn. */
  const paintOverview = (keepFocus) => window.STUDIO_T.bound(() => drawOverview(keepFocus));
  function drawOverview(keepFocus) {
    if (!ovVisitOpen) ovRevGen++; /* the first paint of a visit: every count read before stands as not read until it is read again */
    ovVisitOpen = true;
    const q = searchFold(S.q);
    const all = listedProjects();
    const hasProjects = all.length > 0;
    const led = ovLed();
    const match = (p) => !q || searchFold(p.name + " " + (p.dir || "")).indexOf(q) >= 0;
    const tabbed = (p) => S.tabs.some((t) => samePath(t.dir, p.dir)); /* plant:txpr-pr7 */
    if (ovFront && !S.tabs.some((t) => samePath(t.dir, ovFront))) ovFront = "";

    const head = (() => {
      const lede = '<p class="lede">' + esc(T("Your open catalogs, the teams they are published to, and what waits for you in each.")) + "</p>";
      if (!hasProjects) return '<div class="ov-head"><div class="ov-title"><h1>' + esc(T("Overview")) + "</h1>" + lede + "</div></div>";
      const needN = all.filter((p) => !p.unreadable && ovNeedy(ovChips(p, ovTeamOf(p), tabbed(p)), ovTeamOf(p))).length; /* plant:rv-twice */
      const totalCards = all.reduce((acc, p) => acc + ((p.counts && p.counts.cards) | 0), 0);
      /* the archive's editions (listProjects' `editions`), not the rev, which is the project's own counter */
      const totalEditions = all.reduce((acc, p) => acc + (p.editions | 0), 0); /* plant:txpr-pr18 */
      const totalTeammates = led.reduce((acc, t) => acc + ((t.teammates && t.teammates.length) || 0), 0);
      /* While a Review is still being read, or one could not be counted, the head states no number: one it does not have is never told.
         With nothing waiting it says nothing. */
      const counting = all.some(ovReviewPending); /* plant:rv-head */
      const notAll = !counting && all.some(ovReviewFailed);
      const needs = counting ? T("catalogs needing you: still counting") : notAll ? T("catalogs needing you: not all counted")
        : needN ? T("catalogs needing you: {N}", { N: needN }) : "";
      const count = needs ? '<span class="hn"><i class="st-dot' + (needN && !counting && !notAll ? " look" : "") + '" aria-hidden="true"></i>' + esc(needs) + "</span>" : "";
      const sep = " · ";
      const totals = '<span class="tot">' + ovNumHtml(T("catalogs: {N}", { N: "\u0001" }), "catalogs", all.length) /* plant:ov-total */
        + sep + ovNumHtml(T("replies: {N}", { N: "\u0001" }), "cards", totalCards)
        + sep + ovNumHtml(T("revisions kept: {N}", { N: "\u0001" }), "editions", totalEditions)
        + sep + ovNumHtml(T("computers on the team: {N}", { N: "\u0001" }), "teammates", totalTeammates) + "</span>";
      return '<div class="ov-head"><div class="ov-title"><h1>' + esc(T("Overview")) + "</h1>" + lede + '</div><div class="ov-sum">' + count + totals + "</div></div>"; /* plant:rv-totals */
    })();

    if (!hasProjects) {
      /* THE START BLOCK AND NOTHING ELSE, as the Library's; New team… stays the way in while this Studio leads none. */
      const make = led.length ? "" : '<div class="row2 ov-make"><button class="btn" data-act="team-new">' + I("add") + esc(T("New team…")) + "</button></div>"; /* plant:ton-overview */ /* plant:nf-chans */
      $("#main").innerHTML = '<div class="pad projects ov">' + head + updateStripHtml() + core.ctAskedHtml() + emptyBlockHtml() + make + (S.follow ? ovZoneHtml(S.follow) : "") + fileToastHtml()
        + errBoxHtml() + "</div>";
      ovFill++;
      projectsMark();
      return;
    }

    /* THE LEFT COLUMN: for each led team in its order, its open catalogs then its closed ones; then the open catalogs on no team.
       Grouping by team is what keeps the wires from crossing. A closed catalog on no team is not drawn here: Catalogs lists it. */
    const shown = all.filter(match);
    const left = [], seen = new Set();
    const teamCats = led.map((t) => shown.filter((p) => teamCarries(t, p) && !teamGoes(t))); /* plant:ct-ov-each */
    led.forEach((t, i) => {
      const cs = teamCats[i];
      cs.filter(tabbed).concat(cs.filter((p) => !tabbed(p))).forEach((p) => { if (!seen.has(p.dir)) { seen.add(p.dir); left.push({ p, team: t }); } });
    });
    shown.filter((p) => tabbed(p) && !seen.has(p.dir)).forEach((p) => { seen.add(p.dir); left.push({ p, team: null }); });
    const teamsShown = q ? led.filter((t, i) => teamCats[i].length) : led;
    const few = left.length <= 2 && led.length <= 1;
    const faces = [];
    const cur = ovFront || (S.tabs[0] && S.tabs[0].dir) || "";
    /* NO NEW CATALOG CARD: the + tab makes one. While no catalog is open, the column says so beside the teams' own line, and
       offers the same act. */
    const leftHtml = left.map(({ p, team }) => ovCardHtml(p, team, tabbed(p), samePath(p.dir, cur), faces)).join("")
      + (all.some(tabbed) ? "" : '<div class="cv vacant" data-ov-vacant="catalogs"><p>' + esc(T("No catalog is open")) + '</p><button class="btn sm" data-act="new">'
        + I("add") + esc(T("Make a catalog")) + "</button></div>");
    const rightHtml = led.length
      ? teamsShown.map((t) => ovTeamHtml(t, led.indexOf(t), all.filter((p) => teamCarries(t, p)))).join("")
      : '<div class="cv team vacant" data-ov-vacant="teams"><p>' + esc(T("This Studio leads no team yet.")) + '</p><button class="btn sm" data-act="team-new">' + I("add") + esc(T("New team…")) + "</button></div>";
    /* the key stands only while there is a line or a team's computer for it to explain */
    const explains = left.some((x) => x.team) || teamsShown.some((t) => (t.teammates || []).length);
    const keys = explains ? '<div class="ckeys"><span><i class="k"></i>' + esc(T("published")) + '</span><span><i class="k dt"></i>' + esc(T("changes to publish"))
      + '</span><span><i class="dk"><i></i></i>' + esc(T("desk has the new revision")) + '</span><span><i class="dk old"><i></i></i>' + esc(T("desk has an older one")) + "</span></div>" : "";
    /* THE ROW FOR NEEDS OUT OF VIEW (section 5): one pill per catalog with a need and a card on the page, its card's own amber chips. */
    const pills = left.map((x) => x.p).map((p) => {
      const team = ovTeamOf(p), chips = ovChips(p, team, tabbed(p));
      if (!ovNeedy(chips, team)) return "";
      return '<span class="np" data-for="' + esc(p.dir) + '" hidden><b>' + esc(p.name) + "</b>" + chips.filter((c) => c.look).map(ovChipHtml).join("") + "</span>";
    }).join("");
    const row = '<div class="ov-row-at"><div class="ov-row" data-ov-row role="region" aria-label="' + esc(T("Not in view")) + '"><b class="nh">' + esc(T("Not in view")) + "</b>" + pills
      + '<span class="np more" hidden></span></div></div>';
    const m = $("#main");
    const focused = keepFocus && document.activeElement && m.contains(document.activeElement) ? document.activeElement : null;
    const back = focused ? (focused.getAttribute("data-dir") ? '[data-cv][data-dir="' + CSS.escape(focused.getAttribute("data-dir")) + '"]' : focused.getAttribute("data-cv") === "team" ? '[data-cv="team"][data-i="' + focused.getAttribute("data-i") + '"]' : "") : "";
    m.innerHTML = '<div class="pad projects ov">' + head + updateStripHtml() + core.ctAskedHtml()
      + (S.follow ? '<div class="zones' + (few ? " few" : "") + '"><div class="zone-y"><div class="zh">' + esc(T("Yours: what you publish, and to which teams")) + "</div>" : "")
      + (q && hasProjects && !left.length && !teamsShown.length ? '<p class="sx-none" data-ov-none>' + esc(T("No catalog matches this search.")) + "</p>" : "")
      + '<div class="canvas' + (few ? " few" : "") + '"><div class="ccol">' + leftHtml + '</div><div class="cgap"></div><div class="tcol">' + rightHtml + "</div></div>"
      + (S.follow ? "</div>" + ovZoneHtml(S.follow) + "</div>" : "") /* plant:cz-zone */
      + keys + fileToastHtml()
      + errBoxHtml()
      + row + '<svg class="wires" aria-hidden="true"></svg></div>';
    m.querySelectorAll(".ov-face[data-face]").forEach((box) => { const p = faces[+box.getAttribute("data-face")]; if (p) box.appendChild(ovFace(p)); });
    if (back) { const el = m.querySelector(back); if (el) el.focus({ preventScroll: true }); }
    ovFit();
    ovWatch();
    projectsMark();
    if (!keepFocus) ovFillFacts();
    ovFillReview();
  }

  /* A WIRE ENDS ON THE MIDDLE OF ITS ARROWHEAD'S LEFT EDGE and arrives level there. The arrowhead is drawn as a shape of its own (its
     tip a fixed clearance short of the in-port's centre) and the line's end is the middle of its base. A wire is two cubic curves
     joined at the half-way height of its climb or fall, on its lane: its handles at the ports lie level, at 43% of the way to the
     lane, and the two beside the join lie level with their own ends, each the same short distance s = 0.28 of the nearer side's
     width from the join, so both curves leave it at one slope and the line has no corner there; it leans a little across the
     middle and meets each end with no bend left. Ends at one height make a straight line. The wires into one team card each have
     a lane of their own, centred between the ports and the arrowheads' bases: among those that climb the higher target takes the
     left lane, among those that fall the lower one does, so wires that keep their catalogs' order do not cross. Lanes are 12 px
     apart (8 where the room is under 64 px) and close up as they grow in number, so that each keeps room for its bends. Team cards
     whose wires rise or fall through some common height take their lanes together, as one set; cards whose wires do not meet in
     height each keep their own. */
  const OV_HEAD = { len: 11, half: 4.5, clear: 8 };
  const ovPt = (x, y) => x.toFixed(1) + "," + y.toFixed(1);
  function ovWire(x1, y1, x2, y2, lx) {
    const H = OV_HEAD, ex = x2 - H.clear - H.len, ym = (y1 + y2) / 2, wl = lx - x1, wr = ex - lx, s = 0.28 * Math.min(wl, wr);
    const head = [ovPt(ex, y2 - H.half), ovPt(ex + H.len, y2), ovPt(ex, y2 + H.half)].join(" ");
    if (Math.abs(y2 - y1) < 1) return { d: "M" + ovPt(x1, y1) + "L" + ovPt(ex, y2), head };
    const rh = ovPt(lx + s, y2); /* plant:ov-join */
    return { d: "M" + ovPt(x1, y1) + "C" + [ovPt(x1 + 0.432 * wl, y1), ovPt(lx - s, y1), ovPt(lx, ym)].join(" ")
      + "C" + [rh, ovPt(ex - 0.432 * wr, y2), ovPt(ex, y2)].join(" "), head };
  }
  /* The lane of each wire of one set (a team card, or the cards that take their lanes together): ws are { y1, y2 }, x1 the centre of the port nearest the arrowheads and x2 the in-port's;
     the result is one x per wire (a level wire is straight and is given the middle). */
  function ovLanes(ws, x1, x2) {
    const H = OV_HEAD, ex = x2 - H.clear - H.len, room = ex - x1, mid = (x1 + ex) / 2, bend = Math.min(18, room / 4);
    const up = ws.filter((w) => w.y1 - w.y2 >= 1).sort((a, b) => a.y2 - b.y2), dn = ws.filter((w) => w.y2 - w.y1 >= 1).sort((a, b) => b.y2 - a.y2);
    const out = new Map();
    [up, dn].forEach((g) => {
      const step = g.length > 1 ? Math.max(3, Math.min(room < 64 ? 8 : 12, (room - 2 * bend) / (g.length - 1))) : 0;
      g.forEach((w, i) => out.set(w, mid + (i - (g.length - 1) / 2) * step));
    });
    ws.forEach((w) => { if (!out.has(w)) out.set(w, mid); });
    return out;
  }
  /* The wires that take their lanes together: cards is a list of lists of { y1, y2 }, one list per team card, and the result groups
     the cards (their lists joined, in order) wherever a wire of one spans a height that a wire of another spans, through any chain
     of such cards. Level wires span nothing. */
  function ovLaneGroups(cards) {
    const span = (w) => [Math.min(w.y1, w.y2), Math.max(w.y1, w.y2)], tall = (w) => Math.abs(w.y2 - w.y1) >= 1;
    const root = cards.map((_, i) => i), find = (i) => (root[i] === i ? i : (root[i] = find(root[i])));
    for (let i = 0; i < cards.length; i++) for (let j = i + 1; j < cards.length; j++) {
      if (cards[i].some((a) => tall(a) && cards[j].some((b) => tall(b) && span(a)[0] < span(b)[1] && span(b)[0] < span(a)[1]))) root[find(j)] = find(i);
    }
    const out = new Map();
    cards.forEach((c, i) => { const r = find(i); out.set(r, (out.get(r) || []).concat(c)); });
    return Array.from(out.values()); /* plant:ov-lanes-together */
  }
  /* THE CANVAS LAID OUT FROM WHAT THE PAGE MEASURED: each face scaled into its box, each team card levelled so that its first in-port
     stands level with the out-port of the first catalog it receives (never closer than the column's gap to the card above), the
     wires drawn from port to port, and the row of needs out of view. Run after every paint and on every new window width. */
  function ovFit() {
    const pad = $("#main .pad.ov");
    if (!pad || !pad.querySelector(".canvas")) return;
    const W = innerWidth, H = Math.max(1, innerHeight - (($("#band") && $("#band").offsetHeight) || 36));
    pad.querySelectorAll(".ov-face > .face").forEach((f) => {
      const box = f.parentElement;
      f.style.width = W + "px"; f.style.height = H + "px";
      box.style.aspectRatio = W + " / " + H; /* the preview ends where the window it shows ends */
      f.style.transform = "scale(" + (box.clientWidth / W) + ")";
    });
    pad.querySelectorAll(".ov-face > .face").forEach((f) => faceScroll(f));
    const teams = Array.from(pad.querySelectorAll(".tcol > .cv.team[data-cv]"));
    teams.forEach((t) => { t.style.marginTop = ""; });
    let floor = -Infinity;
    teams.forEach((t) => {
      const inp = t.querySelector(".port.in[data-port-in]");
      const out = inp && pad.querySelector('.ccol .port.out[data-port-out="' + CSS.escape(inp.getAttribute("data-port-in")) + '"]');
      if (out) {
        const want = out.getBoundingClientRect().top - inp.getBoundingClientRect().top;
        if (want > 0) t.style.marginTop = want + "px";
      }
      floor = t.getBoundingClientRect().bottom;
    });
    const svg = pad.querySelector(".wires"), o = pad.getBoundingClientRect();
    const mid = (el) => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2 - o.left, r.top + r.height / 2 - o.top]; };
    const paths = [], heads = [], list = [], byCard = new Map();
    pad.querySelectorAll(".canvas .port.out[data-port-out]").forEach((p) => {
      /* one wire to every team that receives it */
      pad.querySelectorAll('.tcol .port.in[data-port-in="' + CSS.escape(p.getAttribute("data-port-out")) + '"]').forEach((to) => {
        const [x1, y1] = mid(p), [x2, y2] = mid(to), w = { x1, y1, x2, y2, k: p.classList.contains("old") ? "old" : "" }, card = to.closest(".cv.team") || to;
        list.push(w);
        if (!byCard.has(card)) byCard.set(card, []);
        byCard.get(card).push(w);
      });
    });
    ovLaneGroups(Array.from(byCard.values())).forEach((ws) => {
      const lane = ovLanes(ws, Math.max(...ws.map((w) => w.x1)), ws[0].x2);
      ws.forEach((w) => { w.lx = lane.get(w); });
    });
    list.forEach((w) => {
      const r = ovWire(w.x1, w.y1, w.x2, w.y2, w.lx);
      paths.push('<path class="' + w.k + '" d="' + r.d + '"/>');
      heads.push('<polygon class="' + w.k + '" points="' + r.head + '"/>');
    });
    if (svg) svg.innerHTML = paths.join("") + '<g class="heads">' + heads.join("") + "</g>";
    ovRow();
    return floor;
  }
  /* THE FIT AGAIN WHENEVER THE CATALOGS' COLUMN CHANGES SIZE. A paint lays out more after ovFit (the corner discs' gutter, which
     paintDiscs sets once the page is painted), and a fit measured before it leaves every wire where the ports were. A fit moves the
     team cards and scales the faces, never this column, so it cannot set the watch off again. */
  let ovSeen = null;
  function ovWatch() {
    if (ovSeen) ovSeen.disconnect();
    ovSeen = null;
    const col = $("#main .pad.ov .ccol");
    if (!col || typeof ResizeObserver !== "function") return;
    let w = col.offsetWidth, h = col.offsetHeight;
    const seen = new ResizeObserver(() => {
      if (!col.isConnected) { seen.disconnect(); if (ovSeen === seen) ovSeen = null; return; }
      if (col.offsetWidth === w && col.offsetHeight === h) return;
      w = col.offsetWidth; h = col.offsetHeight;
      ovFit();
    });
    seen.observe(col); /* plant:ov-refit */
    ovSeen = seen;
  }
  /* THE ROW SHOWS EXACTLY WHILE A CATALOG THAT NEEDS THE LEAD HAS ITS FIRST AMBER CHIP NOT WHOLLY IN THE PAGE AREA (handoff, section 5).
     The page area is #main's box less the row's own 46 px, whether or not the row shows, so the row cannot make itself appear and go.
     One line: pills that do not fit are dropped from the end and counted. */
  const OV_ROW_H = 46;
  function ovRow() {
    const pad = $("#main .pad.ov"), row = pad && pad.querySelector("[data-ov-row]");
    if (!row) return 0;
    const mr = $("#main").getBoundingClientRect(), top = mr.top, bottom = mr.bottom - OV_ROW_H;
    let n = 0;
    row.querySelectorAll(".np[data-for]").forEach((pl) => {
      const card = pad.querySelector('[data-cv="cat"][data-dir="' + CSS.escape(pl.getAttribute("data-for")) + '"]');
      const chip = card && card.querySelector(".cc.look");
      const q = chip ? chip.getBoundingClientRect() : null;
      const inView = !q || (q.top >= top && q.bottom <= bottom); /* plant:ov-row-in-view */
      pl.hidden = inView;
      if (!inView) n++;
    });
    const more = row.querySelector(".np.more");
    const on = n > 0;
    row.classList.toggle("on", on);
    row.setAttribute("aria-hidden", on ? "false" : "true");
    if (more) {
      more.hidden = true;
      const vis = Array.from(row.querySelectorAll(".np[data-for]:not([hidden])"));
      let cut = 0;
      while (row.scrollWidth > row.clientWidth && vis.length > 1) {
        vis.pop().hidden = true; cut++;
        more.hidden = false; more.textContent = T("more: {N}", { N: cut });
      }
    }
    return n;
  }
  let ovRowAsked = false;
  function ovRowSoon() {
    if (ovRowAsked) return;
    ovRowAsked = true;
    requestAnimationFrame(() => { ovRowAsked = false; if (S.screen === "projects" && S.home === "overview") ovRow(); });
  }

  /* THE KEYS ON THE CANVAS (handoff, section 10, without its motion): Enter on a card goes in, Up and Down move between the cards of a
     column, Right from a catalog to its team, Left from a team to its first catalog, Home and End to the first and last card. */
  function ovKey(e) {
    const c = e.target && e.target.closest ? e.target : null;
    if (!c || !c.matches || !c.matches("#main .pad.ov [data-cv]") || e.altKey || e.ctrlKey || e.metaKey) return false;
    const pad = $("#main .pad.ov");
    const all = Array.from(pad.querySelectorAll("[data-cv]"));
    const col = (el) => (el.closest(".tcol") ? ".tcol" : ".ccol");
    const inCol = all.filter((x) => col(x) === col(c));
    const at = inCol.indexOf(c);
    let to = null;
    if (e.key === "Enter") {
      e.preventDefault();
      if (c.getAttribute("data-cv") === "team") ACTS["ov-team"](c);
      else travelIn(c.getAttribute("data-dir"));
      return true;
    }
    if (e.key === "ArrowDown") to = inCol[at + 1];
    else if (e.key === "ArrowUp") to = inCol[at - 1];
    else if (e.key === "Home") to = all[0];
    else if (e.key === "End") to = all[all.length - 1];
    else if (e.key === "ArrowRight" && c.getAttribute("data-cv") === "cat" && c.getAttribute("data-team-id"))
      to = pad.querySelector('.tcol [data-cv="team"][data-team-id="' + CSS.escape(c.getAttribute("data-team-id")) + '"]');
    else if (e.key === "ArrowLeft" && c.getAttribute("data-cv") === "team")
      /* the first catalog this team lists that has a card: a catalog on two teams carries only the first team's mark */
      to = Array.from(c.querySelectorAll(".port.in[data-port-in]"), (x) => pad.querySelector('.ccol [data-cv="cat"][data-dir="' + CSS.escape(x.getAttribute("data-port-in")) + '"]')).find((x) => x);
    else return false;
    e.preventDefault();
    if (to) to.focus();
    return true;
  }
  /* A PRESS ANYWHERE ON A CLOSED CARD IS ITS NAME'S: the name's own link is answered, so the card carries no act and is announced once.
     Only a press that began on the same card, off its chips' acts, and was no drag that selects; a selection left from before holds
     nothing back. `down` is where the pointer went down ({at, x, y}). Null for any other press. */
  function ovShutPress(e, down) {
    const at = (t) => (t && t.closest && !t.closest("[data-act]") ? t.closest("#main .pad.ov .cv.shut") : null);
    const card = at(e.target);
    if (!card) return null;
    const dragged = !!down && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 4 && !!String(window.getSelection() || "");
    if (e.detail > 0 && (!down || at(down.at) !== card || dragged)) return null; /* plant:ov-shut-began */
    return card.querySelector('.nm[data-act="open"]'); /* plant:ov-shut-press */
  }
  /** Ctrl+Up: from anywhere but the Overview, the Overview; on the Overview, back to the catalog the lead came from. Esc does the second. */
  function ovChord() {
    if (S.screen === "projects" && S.home === "overview") return ovBack();
    return ACTS.home({ getAttribute: () => "overview", __travel: true });
  }
  function ovBack() {
    const t = ovFront && S.tabs.find((x) => samePath(x.dir, ovFront));
    if (!t) return false;
    travelIn(t.dir);
    return true;
  }

  /* THE LIBRARY IS THE TABLE THE OVERVIEW USED TO BE. One row is one catalog. The name is text, renamed in place from
     the row's menu or by F2 (nameStart), never by a cover. Enter keeps the new name and Escape leaves the old one.
     The name still carries `data-proj`. A project that will not read says so in its own row, with none of a fresh
     draft's words, and it cannot be renamed, because a rename writes the file that is damaged. */
  const paintLibrary = () => window.STUDIO_T.bound(drawLibrary);
  function drawLibrary() {
    if (S.pfilter !== "all" && S.pfilter !== "changes" && S.pfilter !== "published" && S.pfilter !== "desks") S.pfilter = "all";
    const q = searchFold(S.q);
    const kept = listedProjects();
    const match = (p) => !q || searchFold(p.name + " " + (p.dir || "")).indexOf(q) >= 0;
    chosenPrune("library", (d) => kept.some((p) => p.dir === d));
    const chosen = chosenOf("library").ids, only = onlyOf("library");
    const list = only ? kept.filter((p) => only.has(p.dir)) : kept.filter((p) => match(p) && (S.pfilter === "changes" ? hasChanges(p)
      : S.pfilter === "published" ? isPublished(p)
      : S.pfilter === "desks" ? isReadByTeam(p) : true));
    const none = emptyBlockHtml();
    const counting = S.pfilter === "changes" && kept.some((p) => !p.unreadable && p.changes == null && !libTried.has(p.dir));
    const pill = (key, name, num, on) => "<a" + saidOn("filter", on, "fchip") + ' data-act="section" data-v="' + esc(key)
      + '" tabindex="0">' + esc(name) + '<span class="num">' + esc(num) + "</span></a>";
    /* While words stand each filter counts the catalogs it would show under them, never the totals. */
    const counted = q ? kept.filter(match) : kept;
    const filters = '<div class="lib-bar"><div class="lib-filters">'
      + pill("all", T("All"), counted.length, S.pfilter === "all") /* plant:txpr-pr8 */
      + pill("changes", T("With changes to publish"), counted.filter(hasChanges).length, S.pfilter === "changes")
      + pill("published", T("Published"), counted.filter(isPublished).length, S.pfilter === "published") /* plant:txpr-pr16 */
      + pill("desks", T("Read by a team"), counted.filter(isReadByTeam).length, S.pfilter === "desks")
      + '</div><div class="lib-bar-acts">'
      + '<button type="button" class="btn sm" data-act="open-catalog">' + I("open-project") + esc(T("Open a catalog file…")) + "</button>" /* plant:oc-bar */
      + '<button type="button" class="btn sm" data-act="bring">' + I("import") + esc(T("Import replies…")) + "</button>"
      /* THE TOUR'S SECOND STEP, with the practice catalog removed, asks for this press (S.practiceAsk, ui/tour.js). */
      + (S.practiceAsk ? '<button type="button" class="btn sm" data-act="practice-add">' + esc(T("Add the practice catalog")) + "</button>" : "")
      /* NO NEW CATALOG HERE (board 1019 (12)): the chrome row above carries the one, beside Search catalogs. plant:nco-one */
      + "</div></div>";
    const nameCell = (p) => {
      const shown = namesKept.has(p.dir) ? namesKept.get(p.dir) : p.name;
      return '<td class="t-title">' + (naming("row", p.dir) && !p.unreadable /* plant:txpr-pr3 */
        ? nameField(' data-proj="' + esc(p.dir) + '"', shown, T("Catalog name"))
        : '<span class="pn" data-proj="' + esc(p.dir) + '" title="' + esc(shown) + '">' + esc(shown) + "</span>")
        + (p.unreadable ? '<span class="lib-sub lib-err" title="' + esc(damagedWords(p)) + '">' + esc(damagedWords(p)) + "</span>" : libSubHtml(p)) + "</td>";
    };
    /* Open, or Close while the catalog is open in a tab; then Remove, which the menu says in the same word. */
    /* The word in its own span, which a narrow table drops (libFit), the glyph staying and the word its label and tooltip. */
    const libBtn = (act, p, glyph, word) => '<button type="button" class="btn sm" data-act="' + act + '" data-dir="' + esc(p.dir) + '" title="' + esc(word)
      + '" aria-label="' + esc(word) + '">' + I(glyph) + '<span class="w">' + esc(word) + "</span></button>";
    const actsCell = (p) => '<td class="lib-acts">'
      + (S.tabs.some((t) => samePath(t.dir, p.dir)) ? libBtn("close-tab", p, "close", T("Close")) : libBtn("open", p, "open-project", T("Open")))
      + libBtn("project-remove", p, "delete", T("Remove")) + "</td>"; /* plant:txom-om11 */
    /* A press selects the catalog; a double click, Enter and its Open open it. */
    const rowOpen = (p, cls) => '<tr class="' + cls + (chosen.has(p.dir) ? " sel" : "") + '" data-ctx="project" data-where="row" data-act="row-pick" data-list="library"' /* plant:txpr-pr1 */
      + ' data-id="' + esc(p.dir) + '" data-dir="' + esc(p.dir) + '" tabindex="0"><td class="tk">' /* plant:txom-om12 */
      + tickCell(chosen.has(p.dir), p.name, "tick", ' data-of="library" data-id="' + esc(p.dir) + '"') + "</td>";
    const rows = list.map((p) => p.unreadable
      ? rowOpen(p, "pick unread") + nameCell(p) + '<td colspan="7"><span class="lib-msg">' + esc(damagedWords(p)) + "</span></td>" + actsCell(p) + "</tr>"
      : rowOpen(p, "pick") + nameCell(p)
      + '<td class="col-lang">' + langsWords(p) + "</td>"
      + '<td class="mono">' + ((p.counts && p.counts.cards) | 0) + "</td>"
      + '<td data-col="draft">' + stateHtml(draftWords(p), p.changes) + "</td>"
      + '<td data-col="checks">' + checksCell(p) + "</td>"
      + reachesCell(p)
      + '<td class="col-edited">' + esc(dated(p.edited)) + "</td>"
      + '<td class="col-pub">' + esc(publishedWords(p)) + publishedDated(p) + "</td>" /* plant:wf-dated */
      + actsCell(p) + "</tr>").join("");
    const head = '<tr><th class="tk">' + tickCell(chosenAll("library", list.map((p) => p.dir)), T("Catalogs"), "tick-all", ' data-of="library"')
      + '</th><th class="col-name">' + esc(T("Catalog")) + '</th><th class="col-lang">' + esc(T("Languages"))
      + "</th><th>" + esc(T("Replies")) + "</th><th>" + esc(T("Draft")) /* plant:txrw-rw1-3 */
      + "</th><th>" + esc(T("Findings")) + '</th><th class="col-reach">' + esc(T("Reaches"))
      + '</th><th class="col-edited">' + esc(T("Last edited")) + '</th><th class="col-pub">'
      + esc(T("Published")) + '</th><th class="lib-acts"></th></tr>';
    $("#main").innerHTML = '<div class="pad projects cats"><div class="rc-head cats-head"><h1>' + esc(T("Catalogs")) + "</h1>" + filters + "</div>"
      + '<p class="lede">' + esc(T("Every catalog this Studio holds.")) + " "
      + esc(T("A catalog is one folder on disk: its draft, its published revisions and its details.")) + "</p>"
      + (kept.length ? "" : none)
      + (list.length ? '<div class="pane lib-pane"><table class="reg"><thead>' + head + "</thead><tbody>" + rows + "</tbody></table></div>" : "") /* no bare column heads */
      /* With words in the bar and no catalog found, the one line of the designer's sheet. */
      + (q && kept.length && !list.length ? '<p class="sx-none" data-lib-none>' + esc(T("No catalog matches this search.")) + "</p>" : "")
      /* a filter with nothing under it, once every row it asks about has been counted */
      + (!q && kept.length && !list.length && !counting ? '<div data-lib-empty>' + core.ptNoneHtml({ said: T("No catalog is shown"),
        acts: '<button type="button" class="btn sm" data-act="section" data-v="all">' + esc(T("Show every catalog")) + "</button>" }) + "</div>" : "")
      + fileToastHtml()
      + (S.err ? '<div class="dashed" style="margin-top:14px">' + esc(errText()) + "</div>" : "")
      + "</div>";
    libFit();
    libWatch();
    fillLibraryFacts();
    projectsMark();
  }
  /** The line after an exported catalog file (N14): the edition written and its rev, drawn on Overview and Library, where the menu is used. */
  function fileToastHtml() {
    return S.fileToast ? '<div class="after" data-toast style="margin-top:14px">' + esc(S.fileToast) + "</div>" : "";
  }
  function updateStripHtml() {
    const o = updateOffer();
    if (!o || !o.strip) return "";
    return '<div class="up-strip"><b>' + esc(T("Etiuda Studio {VERSION} is available", { VERSION: o.version })) + "</b>"
      + '<span class="sp"></span>' + updateSeeHtml("btn sm")
      + '<button type="button" class="btn sm" data-act="update-later">' + esc(T("Later")) + "</button></div>";
  }

  /* THE ACTS ONLY THE OVERVIEW AND THE LIBRARY WRITE, joined to ui/app.js's ACTS. Each is looked up by name when pressed. */
  const HOME_ACTS = {
    /* THE CANVAS'S WAYS OUT (the Overview, handoff section 4): a chip opens its catalog at the section where that thing is done,
       "on no team yet" opens Team offering that catalog to each led team, and a team's card opens Team at that team. */
    /* A count in the Library's Findings: that catalog's Review, its Findings category chosen. */
    "lib-findings": (el) => openToSection(el.getAttribute("data-dir"), "proposals", "check"),
    "ov-sec": (el) => openToSection(el.getAttribute("data-dir"), el.getAttribute("data-v") || "cards"), /* plant:ov-chip-target */
    /* The edits not yet published are read where they go out: the catalog's publish window, its counts opening each change. */
    "ov-publish": async (el) => { await openToSection(el.getAttribute("data-dir"), "cards"); if (S.open && S.screen === "project") await ACTS.publish(); },
    "ov-team-pick": (el) => openHomeTeam(el.getAttribute("data-dir"), { keepPick: true }),
    /* The followed team's place: Settings at Teams and keys, scrolled to the team's row (the second zone, a copy's outlined chip). */
    "ov-follow": async () => {
      S.sx.sec = "teams"; S.sx.q = "";
      if (ACTS.settings) await ACTS.settings();
      const row = document.querySelector('#main .sx-row[data-row="follow"]'); /* plant:cz-follow-row */
      if (row) row.scrollIntoView({ block: "start" });
    },
    "ov-team": async (el) => {
      const led = ovLed(), t = led[+el.getAttribute("data-i") || 0];
      if (!t) return openHomeTeam();
      S.teamTab = Math.max(0, (S.teams || []).indexOf(t));
      const p = listedProjects().find((x) => teamCarries(t, x));
      return openHomeTeam(p ? p.dir : undefined);
    },
    "update-later": async () => {
      if (!API || !API.updateLater) return;
      const r = await API.updateLater();
      if (r && !r.error && typeof r.about === "string") S.update = r;
      paint();
      /* The strip and its buttons are gone, so the keyboard's place goes to the Menu's button, where the offer's row stays while the offer does. */
      try { const menu = document.querySelector("#btnMenu"); if (menu) menu.focus({ preventScroll: true }); } catch { /* no button: nothing to hold */ }
    },
  };

  return {
    HOME_ACTS, draftWords, homeCounting, homeWaiting, libLeave, ovBack, ovChord, ovFit, ovKey, ovRowSoon, ovShutPress, paintLibrary, paintOverview
  };
};
