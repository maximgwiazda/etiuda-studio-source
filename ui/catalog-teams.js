"use strict";
/* THE TEAMS OF ONE CATALOG on the page: the Teams row of Catalog details, adding and removing one, and the publish window's
   list of teams before the press and after it (the designer's values). One function of the names of ui/app.js it reads, as the
   other screens are; CT_ACTS joins the act table. */
(window.STUDIO_SCREENS = window.STUDIO_SCREENS || {}).catalogTeams = function (core) {
  const { $, API, I, S, T, bubbleModule, chooseTeams, errOf, errText, esc, heldBase, landOn, loadProjects, onScreen, openHomeTeam, paint, paintCover, paintMain, refreshHeld, samePath, saidText, signInBeside, signedIn, teamDefaultName, teamName, tell } = core;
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
  /** The teams led by somebody else that this catalog is offered to: {offer, team, name, leader, state, by, rev, owed, why}. */
  const ctElse = (p) => { const x = (p && p.project && p.project.others) || (p && p.others); return Array.isArray(x) ? x : []; };
  const ctElseName = (o) => o.name || teamDefaultName(o.leader) || T("Team");
  /** Every team a publish goes to: this leader's own, then those of other leaders that have said yes. */
  const ctAll = (p) => ctRows(p).concat(ctElse(p).filter((o) => o.state !== "asked" && o.state !== "over").map((o) => Object.assign({}, o, { other: true, relay: true })));
  const ctNameOf = (t) => (t.other ? ctElseName(t) : ctName(t.team));
  /** What keeps a revision from a team, and whether anything need be done: another computer's revision there, or this one's set aside for
      it, is mended by the next publish and by nothing else. "The folder" is said of a team in a folder alone. */
  const ctAgain = () => T("Publish again to give everyone the same revision.");
  const ctStuck = (t) => ["other", "again", "size", "number"].includes(t.why);
  function ctWhy(t) {
    if (t.why === "size") return T("This revision is too large for a team. Make the catalog smaller, then publish again.");
    if (t.why === "number") return T("This revision's number is more than 10,000 above the last one this team received, so the team does not take it.");
    if (ctStuck(t)) return (t.why === "other" ? T("This team has a different revision, published from another computer.") + " " : "") + ctAgain(); /* plant:ct-why-other-said */
    const again = T("Studio tries again by itself.");
    if (!t.relay) return T("The folder cannot be reached just now.") + " " + again;
    if (t.why === "leader") return T("The team leader's Studio has not let this catalog in yet.") + " " + again;
    const no = { licence: T("The licence does not cover this team at the moment."), seat: T("This Studio's place on the licence is not confirmed at the moment."), full: T("This team has no room for another revision at the moment."),
      key: T("The signing key cannot be opened on this computer."), refused: T("Etiuda's servers did not take this revision.") }[t.why];
    if (no) return no + " " + again; /* plant:ct-why-refused */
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
  /** The teams of other leaders this catalog can be offered to: none that has it or has been asked. */
  const ctOffers = (p) => { const on = ctElse(p).filter((o) => o.state !== "over").map((o) => o.team); return ((S.offers && S.offers.teams) || []).filter((t) => !on.includes(t.team)).map((t) => ({ id: t.team, other: true, name: ctElseName({ name: t.label, leader: t.leader }), leader: t.leader || "" })); };
  /** How an offer ended, for its author. */
  function ctEndSaid(o) {
    const PERSON = o.leader || T("The team leader");
    return o.by === "declined" ? T("{PERSON} declined it.", { PERSON }) : o.by === "leader" ? T("{PERSON} stopped it. New revisions no longer reach this team.", { PERSON })
      : o.by === "admin" ? T("An administrator stopped it. New revisions no longer reach this team.")
        : o.by === "team" ? T("The team has a new team leader, or it has ended. New revisions no longer reach it.")
          : o.by === "role" ? T("You are no longer a team leader on this licence. New revisions no longer reach this team.") : o.by === "key" ? T("It was offered with a signing key that is no longer in use. New revisions no longer reach this team.") : T("Sending was stopped. The team keeps the revision it has.");
  }
  function ctElseHtml(p, o) {
    const rev = (p.project && p.project.rev) || 0, late = o.state === "on" && o.owed && !!o.why, led = o.leader && o.name ? T("led by {PERSON}", { PERSON: o.leader }) + ". " : "";
    const btn = (act, words, glyph) => '<button class="btn sm" data-act="' + act + '" data-dir="' + esc(p.dir) + '" data-offer="' + esc(o.offer) + '" data-team="' + esc(o.team) + '">' + (glyph ? I(glyph) : "") + esc(words) + "</button>";
    const DATE = o.again ? window.STUDIO_T.D(o.againAt) : "", again = !o.again ? "" : (o.againBy ? T("Offered again by an administrator: {NAME}, {DATE}.", { NAME: o.againBy, DATE }) : T("Offered again by an administrator, {DATE}.", { DATE })) + " ";
    const act = o.state === "asked" ? btn("offer-stop", T("Withdraw"), "") : o.state === "over" ? btn("offer-again", T("Offer again"), "")
      : o.owed && !o.why ? '<span class="st">' + esc(T("Sending rev {N}…", { N: rev })) + "</span>" + btn("offer-stop", T("Stop sending"), "remove") : btn("offer-stop", T("Stop sending"), "remove");
    const why = o.state === "asked" ? T("Offered. Nothing is sent until the team leader accepts.") : o.state === "over" ? ctEndSaid(o)
      : (o.rev ? (late ? T("Still on rev {N}.", { N: o.rev }) : T("On rev {N}.", { N: o.rev })) : T("No revision has reached it yet.")) + (late ? " " + ctWhy({ relay: true, why: o.why }) : " " + T("After a stop the team keeps the revision it has."));
    return '<div class="ct-row" data-other-row="' + esc(o.team) + '" data-state="' + esc(o.state) + '"><span class="nm">' + esc(ctElseName(o)) + '</span><span class="ct-acts">' + act + '</span><span class="why">'
      + esc((led ? led.charAt(0).toLocaleUpperCase() + led.slice(1) : "") + again + why) + "</span></div>";
  }
  function ctDetailsHtml(p) {
    const rows = ctRows(p), others = ctElse(p).filter((o) => !(o.state === "over" && o.by === "author")), free = ctFree(p).concat(ctOffers(p));
    if (!rows.length && !others.length && !free.length) return "";
    const many = rows.length > CT_ROWS;
    const order = many ? rows.filter(ctLate).sort(byName).concat(rows.filter((t) => !ctLate(t)).sort(byName)) : rows;
    const shown = many && S.ctAll !== p.dir ? order.slice(0, CT_ROWS) : order;
    return '<div class="kv lsw" data-teams><span class="k">' + esc(T("Teams")) + "</span>"
      + (rows.length ? '<div class="ct-list">' + shown.map((t) => ctRowHtml(p, t)).join("") + "</div>" : "")
      + (others.length ? '<div class="ct-list" data-teams-others>' + others.map((o) => ctElseHtml(p, o)).join("") + "</div>" : "")
      + '<div class="ct-foot">' + (free.length ? '<button class="btn sm" data-act="team-add-ask" data-dir="' + esc(p.dir) + '">' + I("add") + esc(T("Add to a team…")) + "</button>" : "")
      + (many ? '<button class="btn sm" data-act="team-rows-all" data-dir="' + esc(p.dir) + '">' + esc(shown.length < rows.length ? T("Show all: {N}", { N: rows.length }) : T("Show less")) + "</button>" : "")
      + "</div></div>";
  }
  function teamAddCoverHtml() {
    onScreen("langs");
    const a = S.teamAdd || { picks: [] }, free = a.free || [], own = free.some((t) => !t.other), ask = free.some((t) => t.other), named = (t) => (t.other ? t.name : teamName(t));
    return "<h2>" + esc(a.offer ? T("Offer {CATALOG} to a team", { CATALOG: a.name || "" }) : T("Add {CATALOG} to a team", { CATALOG: a.name || "" })) + '</h2><div class="body"><div class="ct-pick" role="group" aria-label="' + esc(T("Teams")) + '">'
      + free.map((t) => '<label><input type="checkbox" data-act="team-add-tick" data-team="' + esc(t.id) + '"' + (a.picks.includes(t.id) ? " checked" : "") + (a.busy ? " disabled" : "") + "><span>" + esc(named(t)) + (t.other && t.leader ? '<small>' + esc(T("led by {PERSON}", { PERSON: t.leader })) + "</small>" : "") + "</span></label>").join("")
      + "</div>" + (own ? "<p>" + esc(a.rev ? T("Each team added is sent rev {N}.", { N: a.rev }) : T("Each team added receives the first revision when it is published.")) + "</p>" : "")
      + (ask ? "<p>" + esc(T("A team led by somebody else receives the catalog once its team leader accepts.") + " " + T("After accepting, that leader can also make their own copy of the catalog.")) + "</p>" : "")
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
  const ctLeftSaid = (others, name) => (others > 0 ? T("The catalog no longer goes to {TEAM}. The other teams keep it.", { TEAM: name })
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
  /** What came from a person of one of the open catalog's teams, `said` with that team's name where the catalog is on several, or
      where it is another leader's. `team` is {id, name} or the id. */
  function ctFrom(said, team) {
    const id = team && typeof team === "object" ? team.id : team, t = ctTeam(id), on = ctRows(S.open).length > 1 || (Array.isArray(S.teams) && !(t && t.led !== false)); /* plant:ct-from-several */
    const name = on && id ? (ctTeam(id) ? ctName(id) : (team && team.name) || "") : "";
    return name ? (said ? said + " (" + name + ")" : name) : said || "";
  }
  const prSeveral = () => { const r = S.plan ? ctAll(S.plan) : []; return r.length > 1 || r.some((t) => t.other); };
  const ctMates = (id) => { const t = ctTeam(id); return ((t && t.teammates) || []).filter((m) => m && m.admitted); };
  const ctSum = (rows, f) => rows.reduce((n, r) => n + f(r), 0);
  const ctComputers = (n) => C(n, "{N} computer", "{N} computers");
  function ctHeadHtml(n, lead) {
    return '<p class="pwd-team">' + esc(n === 1 ? T("1 team") : T("{N} teams", { N: n })) + "</p>" + (lead ? '<p class="pwd-lead">' + esc(T("led by {PERSON}", { PERSON: lead })) + "</p>" : "");
  }
  /** Where it goes, before the press and until it is answered: every team by name with its computers. */
  function ctGoesHtml(lead, say) {
    const rows = ctAll(S.plan).map((t) => ({ t, name: ctNameOf(t), c: t.other ? 0 : ctMates(t.team).length })), own = rows.some((r) => !r.t.other);
    const all = ctSum(rows, (r) => r.c);
    return ctHeadHtml(rows.length, rows.every((r) => !r.t.other) ? lead : "")
      + (own ? '<p class="pwd-big"><b>' + all + "</b><span>" + esc(C(all, "computer", "computers")) + "</span></p>" : "") + (say ? '<p class="pwd-say" aria-live="polite">' + esc(say) + "</p>" : "")
      + '<ul class="pwt-list">' + rows.map((r) => '<li class="plain"><span class="nm">' + esc(r.name) + '</span><span class="c">' + esc(r.t.other ? (r.t.leader ? T("led by {PERSON}", { PERSON: r.t.leader }) : "") : ctComputers(r.c)) + "</span></li>").join("") + "</ul>";
  }
  /** What became of a revision, team by team: `sent`, `late` and `way` count the teams that have it, wait for it and are being sent it. */
  function ctWent(r) {
    const rows = ((r && Array.isArray(r.teams)) ? r.teams : []).concat(((r && Array.isArray(r.others)) ? r.others : []).map((t) => Object.assign({}, t, { other: true }))), n = (s) => rows.filter((t) => t.state === s).length;
    return { rows, all: rows.length, sent: n("sent"), way: n("waiting"), late: n("failed") + n("kept") };
  }
  /** Where it went: the teams it did not reach first, then those with a computer still to load it, then those where every one has it. */
  function ctWentHtml(live, lead) {
    const w = ctWent(live.r), was = new Map(ctAll(S.plan).map((t) => [t.team, t]));
    const rows = w.rows.map((t) => {
      const mates = t.other ? [] : ctMates(t.team), out = t.state === "sent";
      return { t, name: ctNameOf(t), out, c: mates.length, has: out ? mates.filter((m) => m.catalog && !m.catalog.foreign && Number(m.catalog.rev) >= Number(live.rev)).length : 0 };
    });
    const rank = (r) => (!r.out ? 0 : r.has < r.c ? 1 : 2);
    rows.sort((a, b) => rank(a) - rank(b) || a.name.localeCompare(b.name));
    const all = ctSum(rows, (r) => r.c), have = ctSum(rows, (r) => r.has), many = rows.length > CT_ROWS;
    const li = (r) => '<li class="' + (r.out ? "" : "late") + '" data-went="' + esc(r.t.team) + '" data-state="' + esc(r.t.state || "") + '">' + (r.out && r.has === r.c ? I("accept") : '<i class="ring"></i>')
      + '<span class="nm">' + esc(r.name) + '</span><span class="c">' + esc(r.out && r.t.other ? T("sent") : r.out ? T("{A} of {B}", { A: r.has, B: r.c }) : r.t.state === "waiting" ? T("Sending rev {N}…", { N: live.rev }) : T("not sent yet")) + "</span>"
      + (r.out || r.t.state === "waiting" ? "" : '<span class="why">' + esc(ctWhy({ relay: !!(was.get(r.t.team) || {}).relay, why: r.t.state === "failed" ? "server" : r.t.why })) + "</span>") + "</li>";
    const late = rows.filter((r) => !r.out);
    const of = (all === 1 ? T("of 1 computer has revision {REV}") : C(have, "of {M} computers has revision {REV}", "of {M} computers have revision {REV}")).split("{M}").join(String(all)).split("{REV}").join(String(live.rev));
    return ctHeadHtml(rows.length, rows.every((r) => !r.t.other) ? lead : "") + (rows.every((r) => r.t.other) ? "" : '<p class="pwd-big" aria-live="polite"><b>' + have + "</b><span>" + esc(of) + "</span></p>"
      + '<div class="pwd-bar" aria-hidden="true"><i style="width:' + (all ? (100 * have / all).toFixed(1) : 0) + '%"></i></div>')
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
    if (w.all < 2 && !w.rows.some((t) => t.other)) return null;
    return { title: !togo ? T("Revision {N} is published", { N: rev }) : w.sent ? T("Revision {N} is published to {A} of {B} teams", { N: rev, A: w.sent, B: w.all }) : "",
      line: !togo ? "" : stuck ? ctAgain() : togo === 1 ? T("Studio sends it to the remaining team by itself. This window can be closed.") : T("Studio sends it to the remaining teams by itself. This window can be closed.") };
  }

  /** The computers on the catalog's teams, for the bubble after a publish. */
  const ctOnSaid = () => {
    const r = ctRows(S.plan), n = ctAll(S.plan).length - r.length;
    return [!r.length ? "" : r.length === 1 ? T("Computers on the team: {N}", { N: ctMates(r[0].team).length }) : ctOwnSaid(r), n ? T("Teams led by others: {N}", { N: n }) : ""].filter(Boolean).join(". ");
  };
  const ctOwnSaid = (r) => T("Computers on the {N} teams: {M}", { N: r.length, M: ctSum(r, (t) => ctMates(t.team).length) });
  /** The publish window's title over a revision some of its teams have and some do not; "" where none or all do. */
  function ctOwedTitle(p) {
    const r = ctAll(p), a = r.filter((t) => !t.owed).length;
    return a && a < r.length ? T("Revision {N} is published to {A} of {B} teams", { N: p.rev, A: a, B: r.length }) : "";
  }

  const CT_ACTS = {
    "team-rows-all": (el) => { const dir = el.getAttribute("data-dir") || ""; S.ctAll = S.ctAll === dir ? "" : dir; paintMain(); },
    "team-add-ask": (el) => {
      const dir = el.getAttribute("data-dir") || "", p = S.open && samePath(S.open.dir, dir) ? S.open : null;
      if (!p) return;
      const free = ctFree(p).sort((a, b) => teamName(a).localeCompare(teamName(b))).concat(ctOffers(p));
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
        const t = a.free.find((x) => x.id === id) || {};
        try { r = await (a.offer ? API.offerAlso(a.offer, id) : t.other ? API.offerMake(a.dir, id) : API.teamChoose(a.dir, id)); } catch { r = null; }
        if (t.other && r && !r.error) S.offers = r;
        if (!r || r.error) { bad = errOf(r); break; }
        a.picks = a.picks.filter((x) => x !== id); a.free = a.free.filter((t) => t.id !== id);
      }
      a.busy = false;
      if (a.dir) await ctRead(a.dir);
      if (S.teamAdd !== a || S.cover !== "team-add") { if (bad) { S.err = bad; paint(); } return; }
      S.err = bad;
      if (bad) { paintMain(); paintCover(); tell(errText()); return; }
      S.cover = null; S.teamAdd = null; paint();
    },
    "offer-stop": (el) => ctOfferGo(el, () => API.offerStop(el.getAttribute("data-offer") || "")),
    "offer-again": (el) => ctOfferGo(el, () => API.offerMake(el.getAttribute("data-dir") || "", el.getAttribute("data-team") || "")),
    "offer-accept": (el) => ctOfferGo(el, () => API.offerAnswer(el.getAttribute("data-offer") || "", "accept")),
    "offer-decline": (el) => ctOfferGo(el, () => API.offerAnswer(el.getAttribute("data-offer") || "", "decline")),
    /* One press turns the invitation down. One found to be over is said in the bubble it was pressed in, else in passing, and its row goes. */
    "invite-decline": async (el) => {
      const id = el.getAttribute("data-v") || "", w = invites().find((x) => x.id === id), inBub = !!el.closest("#invBub");
      if (!w || el.disabled || !API || !API.inviteDecline) return;
      el.disabled = true; el.setAttribute("aria-busy", "true"); S.invSaid = null;
      let r = null;
      try { r = await API.inviteDecline(id); } catch { r = null; }
      if (r && !r.error) S.offers = r;
      else {
        await offersRead();
        const over = !invites().some((x) => x.id === id), said = errOf(r) || { frame: "Etiuda's servers did not answer, so Studio does not know whether this was done. This page shows it once they answer again.", vars: {} };
        if (over && !inBub) tell(saidText(said)); else S.invSaid = { id, w, over, said };
      }
      paint();
    },
    "invite-close": async (el) => {
      const id = el.getAttribute("data-v") || "";
      S.invSaid = null;
      invites().forEach((w) => { if (w.id === id) w.closed = true; });
      paint();
      if (API && API.inviteSeen) await API.inviteSeen(id);
    },
    "offer-stop-all": (el) => ctOfferGo(el, () => API.offerStopAll(el.getAttribute("data-offer") || "")),
    "offer-also-ask": (el) => {
      const o = ((S.offers && S.offers.all) || []).find((x) => x.offer === el.getAttribute("data-offer"));
      if (!o) return;
      const has = S.offers.all.filter((x) => x.catalog === o.catalog && !x.ended).map((x) => x.team), free = ctEvery().filter((t) => !has.includes(t.id));
      S.teamAdd = { offer: o.offer, name: o.name || "", rev: 0, free, picks: free.length === 1 ? [free[0].id] : [] };
      S.cover = "team-add"; S.err = null; paintCover();
    },
    "author-stop": (el) => ctOfferGo(el, () => API.authorStop(el.getAttribute("data-team") || "", el.getAttribute("data-cat") || "", el.getAttribute("data-how") || "keep")),
    "offer-base-take": async (el) => {
      if (el.disabled) return;
      el.disabled = true; el.setAttribute("aria-busy", "true"); S.err = null;
      let r = null;
      try { r = await API.baseTake(el.getAttribute("data-team") || "", el.getAttribute("data-cat") || ""); } catch { r = null; }
      if (!r || r.error) { S.err = errOf(r); tell(errText()); await offersRead(); if (!S.cover) paint(); return; }
      await loadProjects();
      landOn(r);
    },
    "offer-see": async (el) => {
      const i = (S.teams || []).findIndex((t) => t && t.id === el.getAttribute("data-team"));
      if (i < 0) return;
      S.teamTab = i;
      await openHomeTeam();
    },
  };

  /* ---- a catalog written by somebody else, on a team led here; and an administrator's list ---- */
  /** One press about an offer: the button waits, what came of it is drawn, and a refusal is said where errors are. */
  async function ctOfferGo(el, call) {
    if (!API || !API.offers || el.disabled) return;
    const dir = el.getAttribute("data-dir") || "";
    el.disabled = true; el.setAttribute("aria-busy", "true"); S.err = null;
    let r = null;
    try { r = await call(); } catch { r = null; }
    if (r && !r.error) S.offers = r; else S.err = errOf(r);
    if (dir) await ctRead(dir); else { try { const t = await API.teams(); if (t && Array.isArray(t.teams)) S.teams = t.teams; } catch { /* the teams as last read */ } }
    if (S.err) tell(errText());
    if (!S.cover) paint();
  }
  /** The offers read again, and the page with them where it shows any. */
  async function offersRead(now) {
    if (!API || !API.offers) return;
    let r = null;
    try { r = await API.offers(now === true); } catch { return; }
    if (!r || r.error) return;
    const was = JSON.stringify(S.offers); S.offers = r;
    if (JSON.stringify(r) === was) return;
    invitePaint();
    if (S.open) await ctHeard(S.open.dir);
    if (!S.cover && S.screen === "projects" && (S.home === "team" || S.home === "overview")) paint();
    else if (!S.cover && S.screen === "settings") paintMain();
  }
  /* AN INVITATION TO ANOTHER TEAM, told to a team leader whose role keeps them from taking it: a row in Settings, Teams and licence while it stands, and one
     bubble until its Close or the Decline. The bubble takes no focus and stands only while nothing else is on screen. */
  const invites = () => ((S.offers && S.offers.waiting) || []).filter((w) => w.until > Date.now());
  const invTitle = (w) => (w.label ? T("Invitation to {TEAM}", { TEAM: w.label }) : T("Invitation to another team"));
  function invLines(w) {
    const DATE = window.STUDIO_T.D(w.until), can = w.same && (S.teams || []).some(Boolean);
    return [w.name ? T("From {LEAD}. Open until {DATE}.", { LEAD: w.name, DATE }) : T("Open until {DATE}.", { DATE }),
      T("A team leader cannot join another team, so your desk stays on its present team.") + (can ? " " + T("The inviting leader can offer your team a catalog instead.") : ""),
      w.owner ? "" : T("An administrator can remove the team leader role.")].filter(Boolean);
  }
  function inviteBubbleHtml(w) {
    const said = S.invSaid && S.invSaid.id === w.id ? S.invSaid : null, over = !!(said && said.over), at = ' data-v="' + esc(w.id) + '"';
    return '<h3 id="invH">' + esc(invTitle(w)) + "</h3>" + (over ? [] : invLines(w)).map((x) => '<p class="vb-out">' + esc(x) + "</p>").join("")
      + (said ? '<p class="' + (over ? "vb-out" : "vb-said") + '" data-invite-said role="alert">' + esc(saidText(said.said)) + "</p>" : "")
      + '<div class="tour-actions">' + (over ? "" : '<button type="button" class="btn sm" data-act="invite-decline"' + at + ">" + esc(T("Decline")) + "</button>")
      + '<button type="button" class="btn sm primary" data-act="invite-close"' + at + ">" + esc(T("Close")) + "</button></div>";
  }
  let invEl = null, invUnhang = null, invWired = false;
  function invitePaint() {
    const due = (S.invSaid && S.invSaid.over && S.invSaid.w) || invites().find((w) => !w.closed) || null, w = due && signedIn() && !core.bubHeld("invBub") ? due : null;
    if (due && !invWired) {
      invWired = true;
      ["pointerup", "keyup"].forEach((t) => document.addEventListener(t, () => { if (invites().length) setTimeout(invitePaint, 0); })); /* what held it back may close with no paint */
    }
    if (!w) { if (invUnhang) { invUnhang(); invUnhang = null; } if (invEl) { invEl.remove(); invEl = null; } return; }
    const html = window.STUDIO_T.bound(() => inviteBubbleHtml(w));
    let el = invEl;
    if (!el) {
      el = invEl = document.createElement("div");
      el.id = "invBub"; el.className = "bub adm-bub";
      el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "false"); el.setAttribute("aria-labelledby", "invH"); el.setAttribute("data-side", "none");
      document.body.appendChild(el);
    }
    if (el.__said !== html) { el.innerHTML = html; el.__said = html; if (invUnhang) { invUnhang(); invUnhang = null; } }
    if (!invUnhang) bubbleModule().then((m) => { if (el.isConnected && !invUnhang) invUnhang = m.hangBubble(el, () => $("#btnMenu"), { width: 340, prefer: "below" }); }, () => {});
  }
  /** Every team on the licence an administrator can offer a catalog to, by name with its leader. */
  const ctEvery = () => ((S.offers && S.offers.teams) || []).map((t) => ({ id: t.team, other: true, name: ctElseName({ name: t.label, leader: t.leader }), leader: t.leader || "" }))
    .concat(chooseTeams().map((t) => ({ id: t.id, other: true, name: teamName(t), leader: "" })));
  const ctAsked = (team) => ((S.offers && S.offers.got) || []).filter((o) => !o.ended && !o.accepted && (!team || o.team === team));
  const ctLed = (team) => ((S.offers && S.offers.led) || []).filter((o) => o.team === team);
  const ctWrites = (team, id) => ctLed(team).some((o) => o.catalog === id); /* plant:au-page-own */
  function ctStoodSaid(o) {
    const PERSON = o.author || T("The author"), by = o.ended.by;
    return by === "author" ? T("{PERSON} stopped sending this catalog.", { PERSON }) : by === "admin" ? T("An administrator stopped this catalog on every team.")
      : by === "role" ? T("{PERSON} is no longer a team leader and can no longer publish this catalog.", { PERSON })
      : T("{PERSON} can no longer publish this catalog: their signing key is no longer in use, or they no longer have a seat on the licence.", { PERSON });
  }
  /** The press that makes a catalog of this leader's own from the revision the team has, or, once made, opens it by its name. */
  function ctCopyBtn(o) {
    const held = heldBase(o.catalog, o.team);
    if (held) return '<button class="btn sm" data-act="open" data-dir="' + esc(held.dir) + '">' + esc(T("Open {TAB}", { TAB: held.name || held.dir })) + "</button>";
    return o.rev == null ? "" : '<button class="btn sm" data-act="offer-base-take" data-team="' + esc(o.team) + '" data-cat="' + esc(o.catalog) + '">' + I("add") + esc(T("Take as a base")) + "</button>";
  }
  /** The Team page's rows about them: what is offered, then what others write here, each with its one press and what that press does. */
  function ctAuthorRows(team) {
    const btn = (act, words, data) => '<button class="btn sm" data-act="' + act + '"' + data + ">" + esc(words) + "</button>";
    const asked = ctAsked(team).map((o) => { const d = ' data-offer="' + esc(o.offer) + '"'; return { key: "offer", say: esc(o.author ? T("{PERSON} offers this team the catalog {TITLE}.", { PERSON: o.author, TITLE: o.name || "" }) : T("This team is offered the catalog {TITLE}.", { TITLE: o.name || "" })),
      beside: '<p class="tm-dim">' + esc(T("Once accepted, every revision the author publishes reaches this team. The author sees which revision the team has, but not its people.") + " " + T("After accepting, you can also make your own copy of the catalog.")) + (o.replaces ? " " + esc(T("This team already has the catalog {TITLE}, with the same id. Accepting this offer replaces it.", { TITLE: o.replaces })) : "") + "</p>"
        + '<div class="ct-foot">' + btn("offer-accept", T("Accept"), d) + btn("offer-decline", T("Decline"), d) + "</div>" }; });
    const led = ctLed(team).map((o) => {
      const d = (how) => ' data-team="' + esc(team) + '" data-cat="' + esc(o.catalog) + '" data-how="' + how + '"', back = o.back != null, N = o.rev;
      const say = N == null ? T("The team receives {TITLE}, written by {PERSON}. No revision has arrived yet.", { TITLE: o.name || "", PERSON: o.author || "" }) : T("The team receives {TITLE}, written by {PERSON}, rev {N}.", { TITLE: o.name || "", PERSON: o.author || "", N });
      if (o.stopping) return { key: "author", say: esc(T("{TITLE}, written by {PERSON}", { TITLE: o.name || "", PERSON: o.author || "" })), beside: '<p class="tm-dim">'
        + esc(N == null ? T("Stopped on this computer. It takes effect when Studio is next online.") : T("Stopped on this computer. It takes effect when Studio is next online, and the team then has rev {N}.", { N })) + "</p>" };
      if (!o.ended) return { key: "author", say: esc(say), beside: '<p class="tm-dim">' + esc(back ? T("Stop puts rev {N} back on every computer of the team, under your signature.", { N: o.back })
        : N == null ? T("After a stop nothing is sent.") : T("Stop keeps rev {N} on the team, under your signature.", { N })) + '</p><div class="ct-foot">' + btn("author-stop", T("Stop"), d(back ? "back" : "keep")) + ctCopyBtn(o) + "</div>" };
      return { key: "author", look: true, say: esc(ctStoodSaid(o)), beside: '<p class="tm-dim">' + esc(say) + '</p><div class="ct-foot">' + (back ? btn("author-stop", T("Put rev {N} back", { N: o.back }), d("back")) : "")
        + (o.keep !== false || !back ? btn("author-stop", N == null ? T("Close") : T("Keep rev {N}", { N }), d("keep")) : "") + "</div>" };
    });
    return asked.concat(led);
  }
  /** The Overview's line while an offer waits for this leader's answer. */
  const ctAskedHtml = () => ctAsked("").map((o) => '<div class="ct-asked" data-offer-asked><span>' + esc(o.author ? T("{PERSON} offers {TEAM} the catalog {TITLE}.", { PERSON: o.author, TEAM: ctName(o.team), TITLE: o.name || "" })
    : T("{TEAM} is offered the catalog {TITLE}.", { TEAM: ctName(o.team), TITLE: o.name || "" })) + '</span><button class="btn sm" data-act="offer-see" data-team="' + esc(o.team) + '">' + esc(T("Open the team")) + "</button></div>").join("");
  /** An administrator's catalogs on teams of other leaders: one row a catalog and author, the teams it is on, and its two acts. */
  function ctAdminRows() {
    const by = new Map();
    for (const o of (S.offers && S.offers.all) || []) { const k = o.catalog + " " + (o.author || ""); if (!by.has(k)) by.set(k, []); by.get(k).push(o); }
    return Array.from(by.values()).filter((l) => l.some((o) => !o.ended)).map((l) => {
      const on = l.filter((o) => !o.ended), o = on[0], has = on.map((x) => x.team), d = '" data-offer="' + esc(o.offer) + '">';
      return '<div class="ct-row" data-offer-row="' + esc(o.catalog) + '"><span class="nm">' + esc(o.author ? T("{TITLE}, written by {PERSON}", { TITLE: o.name || "", PERSON: o.author }) : o.name || "") + '</span><span class="ct-acts">'
        + (ctEvery().some((t) => !has.includes(t.id)) ? '<button class="btn sm" data-act="offer-also-ask' + d + esc(T("Offer to a team…")) + "</button>" : "")
        + '<button class="btn sm" data-act="offer-stop-all' + d + esc(T("Stop on every team")) + '</button></span><span class="why">'
        + esc(on.map((x) => ctElseName({ name: x.label, leader: x.leader }) + (x.accepted ? "" : " (" + T("not accepted yet") + ")")).join(", ") + ". " + T("After a stop each team keeps its revision until its team leader puts an earlier one back.")) + "</span></div>";
    }).join("");
  }
  return { CT_ACTS, invLines, invTitle, invitePaint, invites, ctAdminRows, ctAfterSaid, ctAll, ctAsked, ctAskedHtml, ctAuthorRows, ctBeaten, ctBesides, ctDetailsHtml, ctFrom, ctGoesHtml, ctHeard, ctLed, ctLeftSaid, ctOnSaid, ctOthers, ctOwedTitle, ctRead, ctRows, ctWent, ctWentHtml, ctWrites, offersRead, prSeveral, teamAddCoverHtml, teamLeaveCoverHtml };
};
