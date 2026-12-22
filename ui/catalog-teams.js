"use strict";
/* THE TEAMS OF ONE CATALOG on the page: the Teams row of Catalog details, adding and removing one, and the publish window's
   list of teams before the press and after it (the designer's values). One function of the names of ui/app.js it reads, as the
   other screens are; CT_ACTS joins the act table. */
(window.STUDIO_SCREENS = window.STUDIO_SCREENS || {}).catalogTeams = function (core) {
  const { $, API, I, S, T, chooseTeams, errOf, errText, esc, onScreen, paint, paintCover, paintMain, refreshHeld, samePath, signInBeside, teamName, tell } = core;
  const C = window.STUDIO_T.C;

  /* A line of names holds six and Show all; a team that has not got the revision always stands among them. */
  const CT_ROWS = 6;
  const ctTeam = (id) => (S.teams || []).find((t) => t && t.id === id) || null;
  /* A team with no name of its own is said by its catalogs; part way off its only one, by that catalog, never by its id. */
  const ctPartName = (id, p) => { const n = ctName(id); return n === id ? p.name || T("Team") : n; };
  const ctName = (id) => { const t = ctTeam(id); return t ? teamName(t) : T("Team"); };
  const byName = (a, b) => ctName(a.team).localeCompare(ctName(b.team));
  /** The teams of a catalog as the shell last told them: {team, relay, rev, owed, why}. */
  const ctRows = (p) => { const x = (p && p.project && p.project.teams) || (p && p.teams); return Array.isArray(x) ? x : []; };
  /** What keeps a revision from a team, and whether anything need be done: another computer's revision there, or this one's set aside for
      it, is mended by the next publish and by nothing else. "The folder" is said of a team in a folder alone. */
  const ctAgain = () => T("Publish again to give everyone the same revision.");
  const ctStuck = (t) => t.why === "other" || t.why === "again";
  function ctWhy(t) {
    if (ctStuck(t)) return (t.why === "other" ? T("This team has a different revision, published from another computer.") + " " : "") + ctAgain(); /* plant:ct-why-other-said */
    const again = T("Studio tries again by itself.");
    if (!t.relay) return T("The folder cannot be reached just now.") + " " + again;
    return (t.why === "server" ? T("Etiuda's servers cannot be reached just now.")
      : T("This team's files on this computer cannot be saved just now.")) + " " + again; /* plant:ct-why-server */
  }
  const ctLate = (t) => t.owed && !!t.why;

  /* ---- Catalog details ---- */
  /** The teams this Studio leads that do not have the catalog. */
  const ctFree = (p) => { const on = ctRows(p).map((t) => t.team); return chooseTeams().filter((t) => !on.includes(t.id)); }; /* plant:ct-free */
  function ctRowHtml(p, t) {
    const id = (p.project && p.project.id) || p.id || "", st = ctTeam(t.team), rev = (p.project && p.project.rev) || 0;
    const data = '" data-dir="' + esc(p.dir) + '" data-team="' + esc(t.team) + '" data-cat="' + esc(id) + '">';
    /* The team's file has let the catalog go and this record has not yet: the act is finished, never shown as standing. */
    const part = st && !st.away && Array.isArray(st.catalogs) && !st.catalogs.includes(id) && !st.unreadable;
    const sending = t.owed && !t.why;
    const act = part ? '<button class="btn sm" data-act="team-leave-finish' + data + esc(T("Finish taking off")) + "</button>"
      : sending ? '<span class="st">' + esc(T("Sending rev {N}…", { N: rev })) + "</span>"
        : st && st.sealed ? '<button class="btn sm" data-act="team-catalog-leave' + data + I("remove") + esc(T("Remove")) + "</button>" : "";
    const why = !ctLate(t) ? "" : (t.why === "other" ? "" : (t.rev ? T("Still on rev {N}.", { N: t.rev }) : T("No revision has reached it yet.")) + " ") + ctWhy(t);
    return '<div class="ct-row" data-team-row="' + esc(t.team) + '"><span class="nm">' + esc(part ? T("Part way off {TEAM}", { TEAM: ctPartName(t.team, p) }) : ctName(t.team)) + "</span>" + act
      + (why ? '<span class="why">' + esc(why) + "</span>" : "") + "</div>";
  }
  function ctDetailsHtml(p) {
    const rows = ctRows(p), free = ctFree(p);
    if (!rows.length && !free.length) return "";
    const many = rows.length > CT_ROWS;
    const order = many ? rows.filter(ctLate).sort(byName).concat(rows.filter((t) => !ctLate(t)).sort(byName)) : rows;
    const shown = many && S.ctAll !== p.dir ? order.slice(0, CT_ROWS) : order;
    return '<div class="kv lsw" data-teams><span class="k">' + esc(T("Teams")) + "</span>"
      + (rows.length ? '<div class="ct-list">' + shown.map((t) => ctRowHtml(p, t)).join("") + "</div>" : "")
      + '<div class="ct-foot">' + (free.length ? '<button class="btn sm" data-act="team-add-ask" data-dir="' + esc(p.dir) + '">' + I("add") + esc(T("Add to a team…")) + "</button>" : "")
      + (many ? '<button class="btn sm" data-act="team-rows-all" data-dir="' + esc(p.dir) + '">' + esc(shown.length < rows.length ? T("Show all: {N}", { N: rows.length }) : T("Show less")) + "</button>" : "")
      + "</div></div>";
  }
  function teamAddCoverHtml() {
    onScreen("langs");
    const a = S.teamAdd || { picks: [] }, free = a.free || [];
    return "<h2>" + esc(T("Add {CATALOG} to a team", { CATALOG: a.name || "" })) + '</h2><div class="body"><div class="ct-pick" role="group" aria-label="' + esc(T("Teams")) + '">'
      + free.map((t) => '<label><input type="checkbox" data-act="team-add-tick" data-team="' + esc(t.id) + '"' + (a.picks.includes(t.id) ? " checked" : "") + (a.busy ? " disabled" : "") + "><span>" + esc(teamName(t)) + "</span></label>").join("")
      + "</div><p>" + esc(a.rev ? T("Each team added is sent rev {N}.", { N: a.rev }) : T("Each team added receives the first revision when it is published.")) + "</p>"
      + (S.err ? '<div class="kv" data-err><span class="n">' + esc(errText()) + signInBeside() + "</span></div>" : "")
      + '</div><div class="foot"><span class="spacer"></span><button class="btn" data-act="cover-close">' + esc(T("Cancel")) + "</button>"
      + '<button class="btn solid" id="teamAddGo" data-act="do-team-add"' + (a.picks.length && !a.busy ? "" : " disabled") + ">" + esc(T("Confirm")) + "</button></div>";
  }
  /** The question before a team loses the catalog; the last one is told that it then publishes nowhere. */
  function teamLeaveCoverHtml() {
    onScreen("team");
    const tl = S.teamLeave || {}, last = !(tl.others > 0), n = tl.waiting | 0;
    return "<h2>" + esc(T("Remove {TITLE} from {TEAM}?", { TITLE: tl.catTitle || "", TEAM: tl.teamName || "" })) + "</h2>"
      + '<div class="body"><p class="lede">' + esc(T("It leaves the Library on every team member's desk, and no new revision reaches them.") + " "
        + (last ? T("The catalog is off the team, and it publishes nowhere until it is given a team.") : T("The other teams keep it."))) + "</p>" /* plant:ct-last-said */
      + (n ? '<p class="lede" data-leave-waiting>' + esc(C(n, "{N} proposal from this team is still undecided and leaves Review.", "{N} proposals from this team are still undecided and leave Review.")) + "</p>" : "") /* plant:ct-leave-waiting */
      + '<p class="lede">' + esc(T("Adding it to the team again restores it.")) + "</p>"
      + (S.err ? '<div class="kv" data-err><span class="n">' + esc(errText()) + signInBeside() + "</span></div>" : "")
      + '</div><div class="foot"><span class="spacer"></span><button class="btn solid" data-act="cover-close">' + esc(T("Cancel")) + "</button>"
      + '<button class="btn" data-act="do-team-catalog-leave">' + esc(T("Confirm")) + "</button></div>";
  }
  /** The teams beside `team` that the catalog at `dir` is on. */
  function ctOthers(dir, team) {
    const p = (S.projects || []).find((x) => x && samePath(x.dir, dir)) || (S.open && samePath(S.open.dir, dir) ? S.open : null);
    return ctRows(p).filter((t) => t.team !== team).length;
  }
  /** How many undecided proposals and flagged replies leave Review with the team `team`: a file's rows, and each reply only that team flagged.
      The question waits for the count a few seconds at most, since a line that came later would move its buttons. */
  async function ctBesides(dir, team) {
    if (!dir || !API || !API.proposals) return 0;
    let r = null, timer = 0;
    try { r = await Promise.race([API.proposals(dir), new Promise((done) => { timer = setTimeout(done, 4000); })]); } catch { r = null; } finally { clearTimeout(timer); }
    if (!r || r.error) return 0;
    const on = !!r.flagsCounted, files = (r.proposals || []).filter((p) => p && p.ok && p.team && p.team.id === team);
    return ctSum(files, (p) => Math.max(0, (p.pending | 0) - (on ? p.flags | 0 : 0)))
      + (on ? (r.flags || []).filter((f) => f && Array.isArray(f.teams) && f.teams.length === 1 && f.teams[0] === team).length : 0);
  }
  const ctLeftSaid = (others, name) => (others > 0 ? T("The catalog is off {TEAM}. The other teams keep it.", { TEAM: name })
    : T("The catalog is off the team, and it publishes nowhere until it is given a team."));
  async function ctRead(dir) {
    try { const t = await API.teams(); if (t && Array.isArray(t.teams)) S.teams = t.teams; } catch { /* the teams as last read */ }
    try { const l = await API.projects(); if (l && l.projects) S.projects = l.projects; } catch { /* the list as last read */ }
    await refreshHeld(dir);
  }
  /** One team's row moved on without a press here: the rows are read again, and nothing typed is touched. */
  async function ctHeard(dir) {
    if (!S.open || !samePath(S.open.dir, dir) || !API.projects) return;
    let l = null;
    try { l = await API.projects(); } catch { return; }
    const p = l && (l.projects || []).find((x) => x && samePath(x.dir, dir));
    if (!p || !S.open || !samePath(S.open.dir, dir) || !S.open.project) return;
    S.open.project.teams = p.teams || [];
    if (S.screen === "project" && S.section === "settings" && !S.cover) paintMain();
  }

  /* ---- the publish window ---- */
  /** What came from a person of one of the open catalog's teams, `said` with that team's name where the catalog is on several.
      `team` is {id, name} or the id. */
  function ctFrom(said, team) {
    const id = team && typeof team === "object" ? team.id : team, on = ctRows(S.open).length > 1; /* plant:ct-from-several */
    const name = on && id ? (ctTeam(id) ? ctName(id) : (team && team.name) || "") : "";
    return name ? (said ? said + " (" + name + ")" : name) : said || "";
  }
  const prSeveral = () => !!S.plan && ctRows(S.plan).length > 1;
  const ctMates = (id) => { const t = ctTeam(id); return ((t && t.teammates) || []).filter((m) => m && m.admitted); };
  const ctSum = (rows, f) => rows.reduce((n, r) => n + f(r), 0);
  const ctComputers = (n) => C(n, "{N} computer", "{N} computers");
  function ctHeadHtml(n, lead) {
    return '<p class="pwd-team">' + esc(T("{N} teams", { N: n })) + "</p>" + (lead ? '<p class="pwd-lead">' + esc(T("led by {PERSON}", { PERSON: lead })) + "</p>" : "");
  }
  /** Where it goes, before the press and until it is answered: every team by name with its computers. */
  function ctGoesHtml(lead, say) {
    const rows = ctRows(S.plan).map((t) => ({ name: ctName(t.team), c: ctMates(t.team).length }));
    const all = ctSum(rows, (r) => r.c);
    return ctHeadHtml(rows.length, lead)
      + '<p class="pwd-big"><b>' + all + "</b><span>" + esc(C(all, "computer", "computers")) + "</span></p>" + (say ? '<p class="pwd-say" aria-live="polite">' + esc(say) + "</p>" : "")
      + '<ul class="pwt-list">' + rows.map((r) => '<li class="plain"><span class="nm">' + esc(r.name) + '</span><span class="c">' + esc(ctComputers(r.c)) + "</span></li>").join("") + "</ul>";
  }
  /** What became of a revision, team by team: `sent`, `late` and `way` count the teams that have it, wait for it and are being sent it. */
  function ctWent(r) {
    const rows = (r && Array.isArray(r.teams)) ? r.teams : [], n = (s) => rows.filter((t) => t.state === s).length;
    return { rows, all: rows.length, sent: n("sent"), way: n("waiting"), late: n("failed") + n("kept") };
  }
  /** Where it went: the teams it did not reach first, then those with a computer still to load it, then those where every one has it. */
  function ctWentHtml(live, lead) {
    const w = ctWent(live.r), was = new Map(ctRows(S.plan).map((t) => [t.team, t]));
    const rows = w.rows.map((t) => {
      const mates = ctMates(t.team), out = t.state === "sent";
      return { t, name: ctName(t.team), out, c: mates.length, has: out ? mates.filter((m) => m.catalog && !m.catalog.foreign && Number(m.catalog.rev) >= Number(live.rev)).length : 0 };
    });
    const rank = (r) => (!r.out ? 0 : r.has < r.c ? 1 : 2);
    rows.sort((a, b) => rank(a) - rank(b) || a.name.localeCompare(b.name));
    const all = ctSum(rows, (r) => r.c), have = ctSum(rows, (r) => r.has), many = rows.length > CT_ROWS;
    const li = (r) => '<li class="' + (r.out ? "" : "late") + '" data-went="' + esc(r.t.team) + '" data-state="' + esc(r.t.state || "") + '">' + (r.out && r.has === r.c ? I("accept") : '<i class="ring"></i>')
      + '<span class="nm">' + esc(r.name) + '</span><span class="c">' + esc(r.out ? T("{A} of {B}", { A: r.has, B: r.c }) : r.t.state === "waiting" ? T("Sending rev {N}…", { N: live.rev }) : T("not sent yet")) + "</span>"
      + (r.out || r.t.state === "waiting" ? "" : '<span class="why">' + esc(ctWhy({ relay: !!(was.get(r.t.team) || {}).relay, why: r.t.state === "failed" ? "server" : r.t.why })) + "</span>") + "</li>";
    const late = rows.filter((r) => !r.out);
    const of = (all === 1 ? T("of 1 computer has revision {REV}") : C(have, "of {M} computers has revision {REV}", "of {M} computers have revision {REV}")).split("{M}").join(String(all)).split("{REV}").join(String(live.rev));
    return ctHeadHtml(rows.length, lead) + '<p class="pwd-big" aria-live="polite"><b>' + have + "</b><span>" + esc(of) + "</span></p>"
      + '<div class="pwd-bar" aria-hidden="true"><i style="width:' + (all ? (100 * have / all).toFixed(1) : 0) + '%"></i></div>'
      + (many && late.length ? '<ul class="pwt-list lateonly">' + late.map(li).join("") + "</ul>" : "")
      + (many ? '<div class="pwt-scroll"><ul class="pwt-list many">' + rows.filter((r) => r.out).map(li).join("") + "</ul></div>" : '<ul class="pwt-list">' + rows.map(li).join("") + "</ul>");
  }
  /** What is said of a revision of a catalog on one team that another computer's came before; "" of any other. */
  function ctBeaten(r) {
    const w = ctWent(r), t = w.all === 1 ? w.rows[0] : null;
    return t && t.state === "kept" && ctStuck(t) ? ctWhy(t) : "";
  }
  /** The title and the line under it once the press is answered, for several teams; null where one team's own words do. */
  function ctAfterSaid(r, rev) {
    const w = ctWent(r), togo = w.all - w.sent, stuck = w.rows.some((t) => t.state === "kept" && ctStuck(t));
    if (w.all < 2) return null;
    return { title: !togo ? T("Revision {N} is published", { N: rev }) : w.sent ? T("Revision {N} is published on {A} of {B} teams", { N: rev, A: w.sent, B: w.all }) : "",
      line: !togo ? "" : stuck ? ctAgain() : togo === 1 ? T("Studio sends it to the remaining team by itself. This window can be closed.") : T("Studio sends it to the remaining teams by itself. This window can be closed.") };
  }

  /** The computers on the catalog's teams, for the bubble after a publish. */
  const ctOnSaid = () => { const r = ctRows(S.plan); return T("Computers on the {N} teams: {M}", { N: r.length, M: ctSum(r, (t) => ctMates(t.team).length) }); };
  /** The publish window's title over a revision some of its teams have and some do not; "" where none or all do. */
  function ctOwedTitle(p) {
    const r = ctRows(p), a = r.filter((t) => !t.owed).length;
    return a && a < r.length ? T("Revision {N} is published on {A} of {B} teams", { N: p.rev, A: a, B: r.length }) : "";
  }

  const CT_ACTS = {
    "team-rows-all": (el) => { const dir = el.getAttribute("data-dir") || ""; S.ctAll = S.ctAll === dir ? "" : dir; paintMain(); },
    "team-add-ask": (el) => {
      const dir = el.getAttribute("data-dir") || "", p = S.open && samePath(S.open.dir, dir) ? S.open : null;
      if (!p) return;
      const free = ctFree(p).sort((a, b) => teamName(a).localeCompare(teamName(b)));
      S.teamAdd = { dir, name: p.name || "", rev: (p.project && p.project.rev) || 0, free, picks: free.length === 1 ? [free[0].id] : [] };
      S.cover = "team-add"; S.err = null; paintCover();
    },
    "team-add-tick": (el) => {
      const a = S.teamAdd, id = el.getAttribute("data-team") || "", go = $("#teamAddGo");
      if (!a || a.busy) return;
      a.picks = a.picks.filter((x) => x !== id).concat(el.checked ? [id] : []);
      if (go) go.disabled = !a.picks.length;
    },
    /* One team after another, each its own act: a refusal keeps the question open over the teams still to add. */
    "do-team-add": async () => {
      const a = S.teamAdd;
      if (!a || a.busy || !a.picks.length || !API.teamChoose) return;
      a.busy = true; S.err = null; paintCover();
      let bad = null;
      for (const id of a.picks.slice()) {
        let r = null;
        try { r = await API.teamChoose(a.dir, id); } catch { r = null; }
        if (!r || r.error) { bad = errOf(r); break; }
        a.picks = a.picks.filter((x) => x !== id); a.free = a.free.filter((t) => t.id !== id);
      }
      a.busy = false;
      await ctRead(a.dir);
      if (S.teamAdd !== a || S.cover !== "team-add") { if (bad) { S.err = bad; paint(); } return; }
      S.err = bad;
      if (bad) { paintMain(); paintCover(); tell(errText()); return; }
      S.cover = null; S.teamAdd = null; paint();
    },
  };
  return { CT_ACTS, ctAfterSaid, ctBeaten, ctBesides, ctDetailsHtml, ctFrom, ctGoesHtml, ctHeard, ctLeftSaid, ctOnSaid, ctOthers, ctOwedTitle, ctRead, ctRows, ctWent, ctWentHtml, prSeveral, teamAddCoverHtml, teamLeaveCoverHtml };
};
