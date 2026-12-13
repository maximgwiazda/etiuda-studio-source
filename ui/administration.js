"use strict";
/* THE ADMINISTRATION TAB: the licence's owner sees the organisation drawn as itself, the licence on the left and each team with its team
   leader on the right, and changes a team's leader from one violet bubble hung from the team. One function of the names of ui/app.js it
   reads, called once by ui/app.js before boot; the names it returns are bound there under their own, and ADMIN_ACTS joins the act table.
   What it shows is read from the service alone: the teams, their leaders and members, a change of team leader each still waits on and how
   one ended without effect (studio:licence-teams, team/list and the owner's reading of the ended orders) and the licence's team leaders with
   their names and seats (studio:licence-seats, seat/list). Confirm and Withdraw the change are one press of the shell's Change team leader
   (studio:licence-team-leader, team/leader). */
(window.STUDIO_SCREENS = window.STUDIO_SCREENS || {}).admin = function (core) {
  const { $, API, I, S, T, bubbleModule, errOf, esc, firstNameOf, leadSeatsLoad, onScreen, ownerOn, paint, saidOn, saidText, signedIn, teamDefaultName } = core;

  /** The licences this person administers, as the shell hands them ({licence, name, role, held, of}), and the one the tab shows. */
  const adminsOf = () => (S.lic && Array.isArray(S.lic.administers) ? S.lic.administers : []);
  const shownLic = () => adminsOf().find((x) => x.licence === (S.lic && S.lic.adminLicence)) || null;
  /** Whether the tab is offered: a signed-in owner of an ordinary licence, or anyone who administers one. */
  const adminOn = () => signedIn() && (ownerOn() || adminsOf().length > 0); /* plant:adm-tab-coadmin */
  /* A licence with more teams than this is drawn as tiles with a count, as the large organisation is; up to it, each team shows its people. */
  const SMALL_TEAMS = 6;
  /* The rows the bubble offers before anything is typed, and the matches it shows once something is. */
  const PICK_ROWS = 4, PICK_FOUND = 6;

  /* A word's first letter by grapheme, so a joined emoji or a letter with its marks stays whole. */
  const SEG = typeof Intl !== "undefined" && Intl.Segmenter ? new Intl.Segmenter(undefined, { granularity: "grapheme" }) : null;
  const firstOf = (w) => (SEG ? Array.from(SEG.segment(w), (x) => x.segment)[0] : Array.from(w)[0]);
  const initials = (name) => String(name || "").trim().split(/\s+/).filter(Boolean).slice(0, 2).map(firstOf).join("").toUpperCase() || "@";
  const cssq = (v) => (window.CSS && CSS.escape ? CSS.escape(v) : String(v).replace(/["\\]/g, "\\$&"));

  /* ---- WHAT THE TREE IS MADE OF -------------------------------------------------------------------------------------------------
     The licence's team leaders are seat/list's seats held by the owner or a lead the owner named, their seat proved: the people an order
     may move a team to. Each team names its leader by the same pseudonym, or none. A team's leader is the one team/list names, which the
     service holds to the same rule; seat/list only adds the name, so a seat list refused, stale or still loading never drops a leader. */
  function model() {
    const seats = Array.isArray(S.licSeats) ? S.licSeats : [];
    const leaders = seats.filter((x) => x && x.person && (x.owner === true || x.you === true || x.named === true) && x.proved)
      .map((x) => ({ person: x.person, name: x.name || x.address || "", first: firstNameOf(x.name), address: x.address || "", owner: x.owner === true || x.you === true }));
    const byPerson = new Map(leaders.map((l) => [l.person, l]));
    const listed = S.admTeams && Array.isArray(S.admTeams.teams) ? S.admTeams.teams : [];
    listed.forEach((t) => { if (t.lead && !byPerson.has(t.lead)) { const l = { person: t.lead, name: "", first: "", address: "", owner: false }; leaders.push(l); byPerson.set(t.lead, l); } }); /* plant:adm-team-lead */
    /* The service keeps no team name: a team is named by the name typed into it with Rename…, where this Studio leads it, else by the
       default drawn from its leader's first name in this Studio's language. */
    const ownName = (id) => { const o = (S.teams || []).find((x) => x && x.id === id); return o && typeof o.name === "string" ? o.name : ""; };
    const teams = listed.map((t) => {
      const lead = t.lead ? byPerson.get(t.lead) : null;
      /* A change the team waits on names its new leader by pseudonym, and the name the service keeps for them where seat/list has none. */
      const w = t.waiting && t.waiting.to ? { to: t.waiting.to, name: (byPerson.get(t.waiting.to) || {}).name || t.waiting.name || "" } : null; /* plant:adm-waiting */
      const ended = !w && t.ended && (t.ended.kind === "withdrawn" || t.ended.kind === "lapsed") ? t.ended : null;
      const label = t.label || ownName(t.team) || teamDefaultName(lead ? lead.first : "") || T("Team"); /* plant:adm-team-default */
      return { team: t.team, label, lead, size: t.size | 0, members: Array.isArray(t.members) ? t.members : [], waiting: w, ended }; /* plant:adm-members */
    });
    const leading = new Set(teams.filter((t) => t.lead).map((t) => t.lead.person));
    const bench = leaders.filter((l) => !leading.has(l.person));
    /* Each person once, however many teams list them; the people a team counts beyond those it lists cannot be told apart, so each counts. */
    const seen = new Set();
    let unseen = 0;
    teams.forEach((t) => { t.members.forEach((p) => { if (p && p.person) seen.add(p.person); }); unseen += Math.max(0, t.size - t.members.length); });
    const people = seen.size + unseen; /* plant:adm-people */
    return { leaders, byPerson, teams, bench, needs: teams.filter((t) => !t.lead), people, more: !!(S.admTeams && S.admTeams.more), small: teams.length <= SMALL_TEAMS };
  }
  const leaderName = (l) => (l ? l.name || T("Team leader") : "");
  const leaderRole = (l) => (l && l.owner ? T("Owner, team leader") : T("Team leader"));

  /* ---- THE PAGE ------------------------------------------------------------------------------------------------------------------- */
  /* THE LICENCE CHOOSER: with more than one licence administered, the organisation's name in the heading opens the list of them, each with
     its name (or "Organisation not named"), the person's role there and its seats; the one chosen is the one the tab shows on this computer. */
  const ROLE_WORDS = { owner: "Owner", coadmin: "Co-administrator", directory: "Directory administrator" };
  const licName = (x) => (x && x.name ? esc(x.name) : '<i data-adm-unnamed>' + esc(T("Organisation not named")) + "</i>");
  function chooserHtml() {
    const all = adminsOf(), on = shownLic();
    if (all.length < 2 || !S.admLics) return "";
    return '<ul class="adm-lics" id="admLics" role="listbox" data-adm-lics>' + all.map((x) => '<li' + saidOn("option", on && on.licence === x.licence)
      + ' tabindex="0" data-act="adm-lic-pick" data-v="' + esc(x.licence) + '"><span class="ax-tt"><b>' + licName(x) + "</b><small>" + esc(T(ROLE_WORDS[x.role] || "Owner"))
      + '</small></span><span class="mono dim">' + esc(T("{K} of {N}", { K: String(x.held), N: String(x.of) })) + "</span></li>").join("") + "</ul>";
  }
  function orgTitle() {
    const on = shownLic(), org = on ? licName(on) : esc((S.lic && S.lic.licence && S.lic.licence.org) || T("Organisation"));
    return adminsOf().length > 1 ? '<button type="button" class="adm-org" aria-expanded="' + !!S.admLics + '" data-act="adm-lic" data-adm-chooser>' + org + I("chevron-down") + "</button>" : org; /* plant:adm-chooser */
  }
  function headHtml(m) {
    const needs = m.needs.length ? '<div class="adm-flags" data-adm-needs><span class="pc-lbl">' + esc(T("Needs a decision")) + "</span>"
      + m.needs.map((t) => '<button type="button"' + saidOn("open", S.admOpen === t.team, "gapchip") + ' data-act="adm-open" data-v="' + esc(t.team) + '">'
        + '<span class="ax-ring sm"></span>' + esc(T("{TEAM} has no team leader", { TEAM: t.label })) + "</button>").join("") + "</div>" : "";
    return '<header class="adm-head"><div><h2>' + orgTitle() + "</h2>" + chooserHtml() + '<p class="lede">'
      + esc(T("people: {N} · teams: {TEAMS}", { N: m.people + (m.more ? "+" : ""), TEAMS: m.teams.length + (m.more ? "+" : "") })) + "</p></div>" + needs + "</header>";
  }
  function seatLine(label, pool) {
    if (!pool || !Number.isFinite(Number(pool.of))) return "";
    const held = Number(pool.held) || 0, of = Number(pool.of) || 0, pc = of > 0 ? Math.min(100, (100 * held) / of) : 0;
    return '<div class="seatline"><div class="sl-h"><span>' + esc(label) + '</span><span class="mono">' + esc(T("{K} of {N}", { K: String(held), N: String(of) }))
      + '</span></div><div class="ax-bar"><i style="width:' + pc.toFixed(1) + '%"></i></div></div>';
  }
  /* ---- WHAT WAITS AND WHAT LAPSED, under Administrators (seat/list's coadmins, transfer and lapsed, as the shell hands them) ----------
     A waiting transfer is a line under its new owner's row, with Cancel transfer for the owner alone; an address added as co-administrator is
     its own row until someone signs in with it, with Withdraw; each lapse is a note at the head of the list until Dismiss, which holds on
     every computer. A day is the service's, said in this Studio's language. */
  const dayOf = (d) => {
    try { return new Intl.DateTimeFormat(window.STUDIO_T.lang() === "pl" ? "pl" : "en-GB", { day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(d + "T00:00:00Z")); }
    catch { return String(d); }
  };
  const isOwner = () => !!(S.licAdmin && S.licAdmin.as === "owner");
  const link = (act, v, words) => '<button type="button" class="adm-link" data-act="' + act + '"' + (v ? ' data-v="' + esc(v) + '"' : "")
    + (S.admActBusy ? " disabled" : "") + ">" + esc(words) + "</button>";
  function lapsedHtml() {
    const a = S.licAdmin;
    if (!a || !Array.isArray(a.lapsed)) return "";
    return a.lapsed.map((x) => {
      const said = x.to ? T("The transfer to {PERSON} lapsed: they did not open Studio within 30 days.", { PERSON: x.name || x.address || T("Co-administrator") })
        : x.address ? T("{ADDRESS} was not added: nobody signed in with it within 30 days.", { ADDRESS: x.address }) : "";
      return said ? '<div class="adm-note" data-adm-lapsed="' + esc(x.lapse) + '"><p>' + esc(said) + "</p>" + link("adm-lapse-dismiss", x.lapse, T("Dismiss ##lapse")) + "</div>" : "";
    }).join(""); /* plant:adm-lapsed */
  }
  function coadminRows(m) {
    const a = S.licAdmin;
    if (!a || !Array.isArray(a.coadmins)) return "";
    const seated = new Set((Array.isArray(S.licSeats) ? S.licSeats : []).map((x) => x && x.person));
    const tr = a.transfer;
    return a.coadmins.map((x) => {
      if (x.coadmin) return '<li data-adm-pending="' + esc(x.coadmin) + '"><span class="si-av s">@</span><span class="ax-tt"><b>' + esc(x.address || "") + "</b><small>"
        + esc(T("Becomes a co-administrator on signing in before {DATE}", { DATE: dayOf(x.lapses) })) + "</small>" + link("adm-co-withdraw", x.coadmin, T("Withdraw")) + "</span></li>"; /* plant:adm-pending */
      const waits = tr && tr.to === x.person;
      return '<li data-adm-coadmin="' + esc(x.person) + '"><span class="si-av s">' + esc(initials(x.name || x.address)) + '</span><span class="ax-tt"><b>' + esc(x.name || x.address || "")
        + "</b><small>" + esc(T("Co-administrator")) + "</small>" + (seated.has(x.person) ? "" : '<span class="adm-tag">' + esc(T("Uses no seat")) + "</span>")
        + (waits ? '<small class="adm-wait" data-adm-transfer>' + esc(T("Becomes the owner on opening Studio before {DATE}", { DATE: dayOf(tr.lapses) })) + "</small>"
          + (isOwner() ? link("adm-transfer-cancel", "", T("Cancel transfer")) : "") : "") + "</span></li>"; /* plant:adm-transfer */
    }).join("");
  }
  /* A refusal of one of these acts, said under Administrators; nothing changed. */
  const adminSaidHtml = () => (S.admAdminSaid ? '<p class="vb-said" data-adm-admin-said>' + esc(saidText(S.admAdminSaid)) + "</p>" : "");
  function rootHtml(m) {
    const on = shownLic();
    const org = on ? on.name || T("Organisation not named") : (S.lic && S.lic.licence && S.lic.licence.org) || T("Organisation");
    const owner = m.leaders.find((l) => l.owner);
    const c = S.licSeatsCounts || {};
    /* seat/list refused: no owner and no seat bars can be drawn, and the panel says why rather than standing empty. */
    const unread = S.licSeatsUnread ? '<p class="n" data-adm-seats-unread>' + esc(T("The licence's seats could not be read.")) + "</p>" : ""; /* plant:adm-seats-unread */
    return '<div class="ax-root" id="admRoot"><div class="rt-h"><b>' + esc(org) + "</b></div>"
      + '<div class="pc-lbl">' + esc(T("Administrators")) + "</div>" + lapsedHtml() + adminSaidHtml() + '<ul class="rt-people">'
      + (owner ? '<li><span class="si-av s">' + esc(initials(owner.name)) + '</span><span class="ax-tt"><b>' + esc(leaderName(owner)) + "</b><small>" + esc(T("Owner")) + "</small></span></li>" : "")
      + coadminRows(m) + "</ul>"
      + '<div class="pc-lbl">' + esc(T("Seats")) + "</div>" + unread + seatLine(T("Desk seats"), c.desk) + seatLine(T("Team leader seats"), c.lead) + "</div>";
  }
  function benchHtml(m) {
    if (!m.bench.length) return "";
    return '<div class="bench" data-adm-bench><div class="pc-lbl">' + esc(T("Team leaders who lead no team")) + "</div>"
      + m.bench.map((l) => '<div class="bn' + (S.admPick === l.person && S.admOpen ? " pick" : "") + '" data-bench="' + esc(l.person) + '"><span class="si-av s">'
        + esc(initials(l.name)) + '</span><span class="ax-tt"><b>' + esc(leaderName(l)) + "</b>" + (l.address && l.address !== l.name ? "<small>" + esc(l.address) + "</small>" : "")
        + "</span></div>").join("") + "</div>";
  }
  /* A CHANGE OF TEAM LEADER THAT ENDED WITHOUT EFFECT, as the service names it: what happened, then where the team stands, shown together.
     `ended.old` is the former leader's name where they still lead it, null where the team has no leader, empty where no name is kept. */
  function endedHtml(t, cls) {
    const e = t.ended;
    if (!e) return "";
    const line = (key, said) => '<p class="' + cls + '" data-adm-' + key + ">" + esc(said) + "</p>";
    const what = e.kind === "lapsed" ? T("The change of team leader lapsed: the new team leader's Studio did not take the team over in time.") : T("The change of team leader was withdrawn."); /* plant:adm-ended */
    return line("ended", what)
      + (e.old === null ? line("stands", T("The team still has no team leader.")) : e.old ? line("stands", T("{OLD} stays team leader.", { OLD: e.old })) : "");
  }
  const changingHtml = (t, cls) => (t.waiting ? '<span class="' + cls + '" data-adm-changing>' + esc(T("Changing leader")) + "</span>" : "");
  /* A team as the small organisation draws it: its leader with the press at the left, its people at the right. */
  function cardHtml(t) {
    const sel = S.admOpen === t.team;
    const lead = t.lead ? '<div class="ax-lead" data-lead="' + esc(t.lead.person) + '"><span class="si-av">' + esc(initials(t.lead.name)) + '</span><span class="ax-tt"><b>'
        + esc(leaderName(t.lead)) + "</b><small>" + esc(leaderRole(t.lead)) + "</small></span></div>"
      : '<div class="ax-lead ax-none-lead"><span class="ax-ring"></span><span class="ax-tt"><b>' + esc(T("No team leader")) + "</b></span></div>";
    const press = '<button type="button" class="btn sm" aria-expanded="' + sel + '" data-act="adm-open" data-v="' + esc(t.team) + '" data-adm-anchor="' + esc(t.team) + '">' + I("change")
      + esc(t.lead ? T("Change team leader") : T("Choose a team leader")) + "</button>";
    const shown = t.members.map((p) => '<span class="ax-pchip"><span class="si-av s">' + esc(initials(p.name || p.address))
      + "</span><span class=\"nm\">" + esc(p.name || p.address || T("Team member")) + "</span></span>").join("")
      + (t.size > t.members.length ? '<span class="ax-pchip more">' + esc(T("more: {N}", { N: String(t.size - t.members.length) })) + "</span>" : "");
    return '<div class="team-card' + (t.lead ? "" : " ax-gap") + (sel ? " ax-sel" : "") + '" data-team="' + esc(t.team) + '"><div class="tc-l">' + lead
      + '<div class="tc-acts">' + press + '</div></div><div class="tc-r"><div class="tc-h"><b>' + esc(t.label) + '</b><span class="mono dim">'
      + esc(T("team members: {N}", { N: String(t.size) })) + "</span>" + changingHtml(t, "ax-mark") + "</div>" + endedHtml(t, "ax-end") + '<div class="ax-chips">' + shown + "</div></div></div>";
  }
  /* A team as the large organisation draws it: a tile with its name, its leader or the dashed ring, and its count. */
  function tileHtml(t) {
    const sel = S.admOpen === t.team, chosen = sel && S.admPick ? model().byPerson.get(S.admPick) : null;
    const second = t.waiting ? changingHtml(t, "ax-changing") : chosen ? '<small class="ax-who">' + esc(leaderName(chosen)) + "</small>"
      : t.lead ? "<small>" + esc(leaderName(t.lead)) + "</small>" : '<small class="ax-none">' + esc(T("No team leader")) + "</small>";
    return '<div class="ax-tile' + (t.lead ? "" : " ax-gap") + (sel ? " ax-sel" : "") + (chosen ? " ax-pending" : "") + '" role="button" aria-expanded="' + sel + '" tabindex="0" data-act="adm-open" data-v="'
      + esc(t.team) + '" data-team="' + esc(t.team) + '" data-adm-anchor="' + esc(t.team) + '" title="' + esc(t.label) + '"><span class="ax-tt"><b>'
      + (t.lead ? "" : '<span class="ax-ring sm"></span>') + esc(t.label) + "</b>" + second + '</span><span class="ax-n">' + esc(String(t.size)) + "</span></div>";
  }
  function orgHtml(m) {
    const right = m.small ? '<div class="tcards">' + m.teams.map(cardHtml).join("") + "</div>" : '<div class="ax-teams">' + m.teams.map(tileHtml).join("") + "</div>";
    return '<div class="org ' + (m.small ? "small" : "large") + (S.admOpen ? " focus" : "") + '" id="admOrg"><svg class="wires" id="admWires" aria-hidden="true"></svg>'
      + '<div class="ax-left">' + rootHtml(m) + benchHtml(m) + "</div>" + right + "</div>";
  }
  function pageHtml() {
    onScreen("admin");
    /* Until team/list answers, the tab says it is reading rather than counting nothing. */
    if (!S.admTeams) return '<header class="adm-head"><div><h2>' + esc((S.lic && S.lic.licence && S.lic.licence.org) || T("Organisation")) + '</h2><p class="lede" data-adm-loading>'
      + esc(T("Reading the licence's teams.")) + "</p></div></header>";
    const m = model();
    if (S.admOpen && !m.teams.some((t) => t.team === S.admOpen)) { S.admOpen = null; S.admPick = null; }
    const unread = S.admTeams && S.admTeams.error ? '<p class="n" data-adm-unread>' + esc(T("The licence's teams could not be read.")) + "</p>" : "";
    return headHtml(m) + unread + orgHtml(m) + (S.admOpen ? bubbleHtml(m) : "") + '<svg class="actwire" id="admWire" aria-hidden="true"></svg>';
  }

  /* ---- THE BUBBLE: the choice of the new team leader, one line of what Confirm does, Cancel and Confirm. No second bubble follows. ---- */
  /** Every team leader on the licence but the team's own, those who lead no team first, then by name. */
  function candidates(m, t) {
    const free = new Set(m.bench.map((l) => l.person));
    return m.leaders.filter((l) => !(t.lead && t.lead.person === l.person)) /* plant:adm-candidates */
      .sort((a, b) => (free.has(b.person) - free.has(a.person)) || leaderName(a).localeCompare(leaderName(b)));
  }
  function subOf(m, l) {
    const led = m.teams.filter((x) => x.lead && x.lead.person === l.person);
    return !led.length ? T("Leads no team") : led.length === 1 ? T("Leads {TEAM}", { TEAM: led[0].label }) : T("Teams led: {N}", { N: String(led.length) });
  }
  function rowsHtml(m, t) {
    const all = candidates(m, t), q = String(S.admQ || "").trim().toLowerCase();
    let rows = q ? all.filter((l) => (l.name + " " + l.address).toLowerCase().indexOf(q) >= 0).slice(0, PICK_FOUND) : all.slice(0, PICK_ROWS);
    const chosen = S.admPick ? all.find((l) => l.person === S.admPick) : null;
    if (chosen && !rows.some((l) => l.person === chosen.person)) rows = [chosen].concat(rows);
    return rows.map((l) => {
      const on = chosen && chosen.person === l.person;
      return '<li' + saidOn("option", on) + ' tabindex="0" data-act="adm-pick" data-v="' + esc(l.person) + '">'
        + '<span class="vb-av">' + esc(initials(l.name)) + '</span><span class="ax-tt"><b>' + esc(leaderName(l)) + "</b><small>" + esc(subOf(m, l)) + "</small></span>"
        + (on ? I("accept").replace('class="ic"', 'class="ic tick"') : "") + "</li>";
    }).join("");
  }
  function outHtml(m) {
    const chosen = S.admPick ? m.byPerson.get(S.admPick) : null;
    return chosen ? '<p class="vb-out" data-adm-out>' + esc(T("{NEW} becomes team leader once their Studio takes the team over.", { NEW: leaderName(chosen) })) + "</p>" : "";
  }
  /* A refusal of the press, said in the bubble of the team it was for, and in no other; nothing changed. */
  const saidHtml = (t) => (S.admSaid && S.admSaid.team === t.team ? '<p class="vb-said" data-adm-said>' + esc(saidText(S.admSaid.said)) + "</p>" : "");
  /* A press on its way: the team's Confirm and Withdraw the change stand disabled until it is answered. */
  const busyOn = (t) => !!(S.admBusy && S.admBusy[t.team]);
  function bubbleHtml(m) {
    const t = m.teams.find((x) => x.team === S.admOpen);
    if (!t) return "";
    const head = '<div class="bub adm-bub" id="admBub" role="dialog" aria-modal="false" aria-labelledby="admBubH" data-side="none">'
      + '<h3 id="admBubH">' + esc(t.lead ? T("Change the team leader of {TEAM}", { TEAM: t.label }) : T("Give {TEAM} a team leader", { TEAM: t.label })) + "</h3>"
      + '<p class="vb-sub">' + esc(T("team members: {N}", { N: String(t.size) })) + "</p>";
    /* WAITING: the order made, until the new leader's Studio takes the team over. Withdraw the change is the order back to the former
       leader, or, where the team has none still leading, back to no team leader. */
    if (t.waiting) return head + '<p class="vb-out" data-adm-waiting>' + esc(T("Waiting for {NEW} to take the team over.", { NEW: t.waiting.name || T("Team leader") })) + "</p>"
      + saidHtml(t) + '<div class="tour-actions"><button type="button" class="btn sm tour-skip" data-act="adm-close">' + esc(T("Cancel")) + "</button>"
      + '<button type="button" class="btn sm primary" data-act="adm-withdraw"' + (busyOn(t) ? " disabled" : "") + ">" + esc(T("Withdraw the change")) + "</button></div></div>";
    return head + (m.small ? "" : endedHtml(t, "vb-out"))
      + '<ul class="vb-list" role="listbox" id="admRows">' + rowsHtml(m, t) + "</ul>"
      + '<label class="field vb-q">' + I("search") + '<input data-adm-q autocomplete="off" spellcheck="false" maxlength="128" placeholder="'
      + esc(T("Find another team leader")) + '" aria-label="' + esc(T("Find another team leader")) + '" value="' + esc(S.admQ || "") + '"></label>'
      + '<div id="admOut">' + outHtml(m) + "</div>" + saidHtml(t)
      + '<div class="tour-actions"><button type="button" class="btn sm tour-skip" data-act="adm-close">' + esc(T("Cancel")) + "</button>"
      + '<button type="button" class="btn sm primary" data-act="adm-confirm"' + (S.admPick && !busyOn(t) ? "" : " disabled") + ">" + esc(T("Confirm")) + "</button></div></div>";
  }

  /* ---- PLACING: the bubble to the freest side of its team, the tree's lines, and the dashed curve from the person chosen to the team ---- */
  let unhang = null;
  const anchorOf = () => (S.admOpen ? document.querySelector('#main [data-adm-anchor="' + cssq(S.admOpen) + '"]') : null);
  /** The side of `r` with the most room in the window. */
  function freest(r) {
    const room = { below: innerHeight - r.bottom, above: r.top, right: innerWidth - r.right, left: r.left };
    return Object.keys(room).sort((a, b) => room[b] - room[a])[0];
  }
  function hang() {
    if (unhang) { unhang(); unhang = null; }
    const el = $("#admBub"), a = anchorOf();
    if (!el || !a) return;
    /* A team outside #main's own box, the scroller, is brought into view first: below the fold, under the status bar or under the strip
       above, so the bubble always points at something on screen. */
    const ar = a.getBoundingClientRect(), main = $("#main"), port = main ? main.getBoundingClientRect() : { top: 0, bottom: innerHeight };
    if (ar.top < port.top || ar.bottom > port.bottom) a.scrollIntoView({ block: "nearest", inline: "nearest" }); /* plant:adm-origin-seen */
    const prefer = freest(a.getBoundingClientRect()); /* plant:adm-freest */
    el.setAttribute("data-prefer", prefer);
    bubbleModule().then((mod) => { if (el.isConnected) { unhang = mod.hangBubble(el, anchorOf, { width: 340, prefer }); wire(); } }, () => {});
  }
  const R = (el, o) => { const r = el.getBoundingClientRect(); return { l: r.left - o.left, r: r.right - o.left, t: r.top - o.top, b: r.bottom - o.top,
    cx: (r.left + r.right) / 2 - o.left, cy: (r.top + r.bottom) / 2 - o.top }; };
  const NS = "http://www.w3.org/2000/svg";
  function svgAdd(svg, tag, at) { const e = document.createElementNS(NS, tag); Object.keys(at).forEach((k) => e.setAttribute(k, at[k])); svg.appendChild(e); return e; }
  /* The organisation's lines: the licence to each team, along a spine rounded into its first and last branch; in the large drawing each line
     of tiles hangs from the spine, a wrapped line as much as the first. */
  function lines() {
    const org = $("#admOrg"), svg = $("#admWires"), root = $("#admRoot");
    if (!org || !svg || !root) return;
    svg.innerHTML = "";
    const O = org.getBoundingClientRect(), rt = R(root, O);
    let kids = Array.from(org.querySelectorAll(".team-card")).map((k) => R(k, O));
    if (!kids.length) {
      const rows = new Map();
      org.querySelectorAll(".ax-tile").forEach((k) => { const r = R(k, O), at = Math.round(r.t); if (!rows.has(at)) rows.set(at, r); }); /* plant:adm-wrap-line */
      kids = Array.from(rows.values());
    }
    if (!kids.length) return;
    const busX = (rt.r + kids[0].l) / 2, rad = 8, yTop = kids[0].cy, yBot = kids[kids.length - 1].cy;
    const path = (d) => svgAdd(svg, "path", { d, class: "w" }), dot = (x, y) => svgAdd(svg, "circle", { cx: x, cy: y, r: 3.5, class: "d" });
    path("M" + rt.r + " " + rt.cy + "H" + busX);
    if (kids.length === 1) path("M" + busX + " " + rt.cy + (Math.abs(yTop - rt.cy) > rad ? "V" + (yTop + (yTop > rt.cy ? -rad : rad)) + "Q" + busX + " " + yTop + " " + (busX + rad) + " " + yTop : "") + "H" + kids[0].l);
    else {
      path("M" + kids[0].l + " " + yTop + "H" + (busX + rad) + "Q" + busX + " " + yTop + " " + busX + " " + (yTop + rad) + "V" + (yBot - rad) + "Q" + busX + " " + yBot + " " + (busX + rad) + " " + yBot + "H" + kids[kids.length - 1].l);
      kids.slice(1, -1).forEach((k) => path("M" + busX + " " + k.cy + "H" + k.l));
    }
    dot(rt.r, rt.cy);
    kids.forEach((k) => dot(k.l, k.cy));
  }
  /* THE CURVE: from where the person chosen stands on the tree (their team, or the shelf of team leaders who lead no team) to the team, as
     a free curve, a dashed cubic with a dot at its start and a head at its end, never a right angle. */
  let curve = null;
  function sourceOf() {
    if (!S.admOpen || !S.admPick) return null;
    const p = cssq(S.admPick);
    return document.querySelector('#main [data-bench="' + p + '"]') || document.querySelector('#main .ax-lead[data-lead="' + p + '"]')
      || (() => { const m = model(), t = m.teams.find((x) => x.lead && x.lead.person === S.admPick); return t ? document.querySelector('#main .ax-tile[data-team="' + cssq(t.team) + '"]') : null; })();
  }
  function targetOf() {
    if (!S.admOpen) return null;
    const card = document.querySelector('#main .team-card[data-team="' + cssq(S.admOpen) + '"]');
    return card ? card.querySelector(".tc-l") : document.querySelector('#main .ax-tile[data-team="' + cssq(S.admOpen) + '"]');
  }
  function wire() {
    const svg = $("#admWire");
    if (!svg) return;
    svg.innerHTML = "";
    curve = null;
    const a = sourceOf(), b = targetOf();
    if (!a || !b) return;
    const A = a.getBoundingClientRect(), B = b.getBoundingClientRect();
    /* Out of the facing sides; where the two share a column, out of their left sides and round. */
    let x1, x2, k1, k2;
    const y1 = A.top + A.height / 2, y2 = B.top + B.height / 2;
    if (A.right <= B.left) { x1 = A.right; x2 = B.left; const k = Math.max(60, (x2 - x1) * 0.55); k1 = k; k2 = -k; }
    else if (B.right <= A.left) { x1 = A.left; x2 = B.right; const k = Math.max(60, (x1 - x2) * 0.55); k1 = -k; k2 = k; }
    else { x1 = A.left; x2 = B.left; const k = 60 + Math.abs(y2 - y1) * 0.25; k1 = -k; k2 = -k; }
    const P = [[x1, y1], [x1 + k1, y1], [x2 + k2, y2], [x2, y2]];
    const d = "M" + x1 + " " + y1 + "C" + (x1 + k1) + " " + y1 + " " + (x2 + k2) + " " + y2 + " " + x2 + " " + y2; /* plant:adm-curve */
    const dir = Math.sign(-k2) || 1;
    svgAdd(svg, "path", { d, class: "aw", "data-adm-curve": "" });
    svgAdd(svg, "circle", { cx: x1, cy: y1, r: 4, class: "ad" });
    svgAdd(svg, "path", { d: "M" + (x2 - 9 * dir) + " " + (y2 - 5) + "L" + (x2 - dir) + " " + y2 + "L" + (x2 - 9 * dir) + " " + (y2 + 5) + "z", class: "ah" });
    const at = (s) => { const u = 1 - s; return [0, 1].map((i) => u * u * u * P[0][i] + 3 * u * u * s * P[1][i] + 3 * u * s * s * P[2][i] + s * s * s * P[3][i]); };
    const pts = [];
    for (let i = 0; i <= 64; i++) pts.push(at(i / 64));
    curve = { d, pts, from: a, to: b };
  }
  /* WHAT THE CURVE PARTLY COVERS, under the pointer: the stretch of curve near that element blurs and turns translucent, the rest stays; any
     other element changes nothing. An element counts when a point of the curve lies inside it and it is neither end nor holds one. */
  const COVERABLE = ".ax-tile, .team-card, .bn, .ax-root, .gapchip, .ax-pchip, .ax-lead";
  const NEAR = 18;
  function covers(el) {
    if (!curve || !el || el.contains(curve.from) || el.contains(curve.to) || curve.from.contains(el) || curve.to.contains(el)) return null;
    const r = el.getBoundingClientRect();
    return curve.pts.some(([x, y]) => x > r.left && x < r.right && y > r.top && y < r.bottom) ? r : null; /* plant:adm-covers */
  }
  function near(r) {
    const svg = $("#admWire");
    if (!svg || !curve) return;
    const main = svg.querySelector("[data-adm-curve]");
    const was = svg.querySelector("[data-adm-near]");
    if (was) was.remove();
    const defs = svg.querySelector("defs");
    if (defs) defs.remove();
    if (!r) { main.removeAttribute("mask"); svg.removeAttribute("data-near"); return; }
    const x = r.left - NEAR, y = r.top - NEAR, w = r.width + 2 * NEAR, h = r.height + 2 * NEAR;
    const df = svgAdd(svg, "defs", {});
    const mk = svgAdd(df, "mask", { id: "admNearOut", maskUnits: "userSpaceOnUse", x: 0, y: 0, width: innerWidth, height: innerHeight });
    svgAdd(mk, "rect", { x: 0, y: 0, width: innerWidth, height: innerHeight, fill: "#fff" });
    svgAdd(mk, "rect", { x, y, width: w, height: h, rx: 10, fill: "#000" });
    const cp = svgAdd(df, "clipPath", { id: "admNearIn" });
    svgAdd(cp, "rect", { x, y, width: w, height: h, rx: 10 });
    main.setAttribute("mask", "url(#admNearOut)");
    svgAdd(svg, "path", { d: curve.d, class: "aw near", "clip-path": "url(#admNearIn)", "data-adm-near": "" });
    svg.setAttribute("data-near", "");
  }
  let hovered = null;
  document.addEventListener("mouseover", (e) => {
    if (S.screen !== "admin" || !curve) return;
    const el = e.target && e.target.closest ? e.target.closest(COVERABLE) : null;
    const pick = el && el.closest("#main") && !el.closest("#admBub") ? el : null;
    if (pick === hovered) return;
    hovered = pick;
    near(covers(pick));
  });
  /* The pointer leaving the window leaves whatever it was over: the blur clears. A document hears no mouseleave of its own; its root does. */
  document.documentElement.addEventListener("mouseleave", () => { if (hovered) { hovered = null; near(null); } }); /* plant:adm-leave */

  /** After the page is in: its lines, the bubble and the curve. */
  function placeAll() {
    lines();
    if (S.admOpen) hang(); else { if (unhang) { unhang(); unhang = null; } wire(); }
  }
  function paintAdmin() {
    const main = $("#main");
    if (!main) return;
    main.innerHTML = pageHtml();
    hovered = null;
    if (typeof requestAnimationFrame === "function") requestAnimationFrame(placeAll); else placeAll();
  }
  addEventListener("resize", () => { if (S.screen === "admin") placeAll(); });
  /* One redraw of the curve per frame, however many scroll events the frame brings. */
  let wireAsked = false;
  addEventListener("scroll", () => {
    if (S.screen !== "admin" || !S.admOpen || wireAsked || typeof requestAnimationFrame !== "function") return;
    wireAsked = true;
    requestAnimationFrame(() => { wireAsked = false; wire(); });
  }, { capture: true, passive: true });

  /* The list and the line below it follow the typing in place; the field is never rebuilt under the caret. */
  document.addEventListener("input", (e) => {
    const el = e.target;
    if (!el || !el.hasAttribute || !el.hasAttribute("data-adm-q") || S.screen !== "admin") return;
    S.admQ = el.value;
    const m = model(), t = m.teams.find((x) => x.team === S.admOpen), box = $("#admRows");
    if (t && box) box.innerHTML = rowsHtml(m, t);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && S.screen === "admin" && S.admOpen && !S.cover) { e.preventDefault(); close(); }
  });
  document.addEventListener("mousedown", (e) => {
    if (S.screen !== "admin" || !S.admOpen) return;
    const t = e.target;
    if (t && t.closest && (t.closest("#admBub") || t.closest('[data-act="adm-open"]') || t.closest('[data-act="adm-pick"]'))) return;
    close();
  }, true);
  function close() {
    S.admOpen = null; S.admPick = null; S.admQ = ""; S.admSaid = null;
    paintAdmin();
  }

  /** The tab's own load: the teams, and the seats beside them, then the page again. Only the latest load lands. */
  let loads = 0;
  async function admLoad() {
    const n = ++loads;
    let r = null;
    if (API && API.licenceTeams) [r] = await Promise.all([API.licenceTeams(), leadSeatsLoad()]);
    if (n !== loads) return;
    S.admTeams = r && !r.error && Array.isArray(r.teams) && !r.reason ? { teams: r.teams, more: r.more === true } : { teams: [], error: (r && (r.reason || r.error)) || "unread" };
    if (S.screen === "admin") paint();
  }

  /* The teams as a press the service took left them, where the read after it was refused: the order it answered, or its put-back, the
     team's former leader staying where it has one. Drawn beside the line that the teams could not be read. */
  function pressedTeams(team, to, r) {
    const was = S.admTeams && Array.isArray(S.admTeams.teams) ? S.admTeams.teams : [];
    return was.map((t) => {
      if (t.team !== team) return t;
      const { waiting, ended, ...rest } = t; void waiting; void ended;
      if (r.order) return Object.assign(rest, { waiting: { order: r.order, to, name: null, at: Date.now() } });
      const old = t.lead ? ((Array.isArray(S.licSeats) ? S.licSeats : []).find((x) => x && x.person === t.lead) || {}).name || "" : null;
      return Object.assign(rest, { ended: { kind: "withdrawn", old, at: Date.now() } });
    });
  }
  /* THE ONE PLACE CONFIRM AND WITHDRAW THE CHANGE REACH: the team and the pseudonym of a team leader, to the shell's Change team leader. One
     press per team at a time. The answer brings the teams as they now stand; a refusal is said in that team's bubble and the teams are read
     again, so a change that ended or was taken meanwhile shows as it is. An answer touches no other team's bubble opened meanwhile. */
  async function admPress(team, to) {
    if (!API || !API.licenceTeamLeader) return null;
    const busy = S.admBusy || (S.admBusy = {});
    if (busy[team]) return null;
    busy[team] = true; /* plant:adm-busy */
    if (S.screen === "admin") paintAdmin();
    let r = null;
    try {
      r = await API.licenceTeamLeader(team, to); /* plant:adm-press */
    } catch { r = null; /* plant:adm-press-throw */
    } finally {
      delete busy[team];
      if (S.screen === "admin") paintAdmin();
    }
    const here = S.admOpen === team; /* plant:adm-own-bubble */
    if (!r || r.error) {
      S.admSaid = { team, said: errOf(r) || T("Cannot reach the licence service.") };
      await admLoad(); /* plant:adm-refused-reread */
      return r;
    }
    if (here) { S.admSaid = null; S.admPick = null; S.admQ = ""; }
    if (Array.isArray(r.teams) && !r.reason) S.admTeams = { teams: r.teams, more: r.more === true };
    else S.admTeams = { teams: pressedTeams(team, to, r), more: !!(S.admTeams && S.admTeams.more), error: r.reason || "unread" }; /* plant:adm-press-unread */
    if (S.screen === "admin") paintAdmin();
    return r;
  }

  /* ONE ACT ON WHAT WAITS OR LAPSED at a time: the shell's answer is the seats read again, a refusal said under Administrators. */
  async function adminPress(run) {
    if (S.admActBusy) return;
    S.admActBusy = true; S.admAdminSaid = null;
    if (S.screen === "admin") paintAdmin();
    let r = null;
    try { r = await run(); } catch { r = null; } finally { S.admActBusy = false; } /* plant:adm-act-busy */
    if (!r || r.error) S.admAdminSaid = errOf(r) || T("Cannot reach the licence service.");
    await leadSeatsLoad();
    if (S.screen === "admin") paint();
  }

  const ADMIN_ACTS = {
    "adm-lic": () => { S.admLics = !S.admLics; paintAdmin(); },
    /* A licence chosen: kept on this computer by the shell, and the tab read afresh for it. */
    "adm-lic-pick": async (el) => {
      const v = el.getAttribute("data-v");
      S.admLics = false;
      const r = API && API.licenceChoose ? await API.licenceChoose(v) : null; /* plant:adm-lic-pick */
      if (r && !r.error && S.lic) { S.lic.administers = r.administers; S.lic.adminLicence = r.adminLicence; }
      S.admTeams = null; S.admOpen = null; S.admPick = null;
      paint();
      await admLoad();
    },
    "adm-transfer-cancel": () => (isOwner() && API && API.licenceTransferCancel ? adminPress(() => API.licenceTransferCancel()) : null),
    "adm-lapse-dismiss": (el) => (API && API.licenceLapseDismiss ? adminPress(() => API.licenceLapseDismiss(el.getAttribute("data-v"))) : null),
    "adm-co-withdraw": (el) => (API && API.licenceCoadminWithdraw ? adminPress(() => API.licenceCoadminWithdraw(el.getAttribute("data-v"))) : null),
    "to-admin": async () => {
      if (!adminOn()) return;
      core.leave();
      S.screen = "admin"; S.err = null; S.admOpen = null; S.admPick = null; S.admQ = ""; S.admSaid = null;
      S.admTeams = null; /* plant:adm-stale */
      paint();
      await admLoad();
    },
    "adm-open": (el) => {
      const v = el.getAttribute("data-v");
      if (S.admOpen === v) return close();
      S.admOpen = v; S.admPick = null; S.admQ = ""; S.admSaid = null;
      paintAdmin();
    },
    "adm-pick": (el) => {
      S.admPick = el.getAttribute("data-v");
      paintAdmin();
    },
    "adm-close": () => close(),
    "adm-confirm": async () => {
      if (!S.admOpen || !S.admPick) return;
      await admPress(S.admOpen, S.admPick);
    },
    /* The service's put-back of a change nobody took: to the team's former leader, or to no team leader where none still leads. */
    "adm-withdraw": async () => {
      const t = S.admOpen ? model().teams.find((x) => x.team === S.admOpen) : null;
      if (!t || !t.waiting) return;
      const to = t.lead ? t.lead.person : "-"; /* plant:adm-withdraw-none */
      await admPress(t.team, to); /* plant:adm-withdraw */
    },
  };

  return { ADMIN_ACTS, adminOn, admLoad, admPress, paintAdmin };
};
