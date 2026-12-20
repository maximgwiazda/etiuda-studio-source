"use strict";
/* THE ADMINISTRATION TAB: the licence's owner sees the organisation drawn as itself, the licence on the left and each team with its team
   leader on the right, and changes a team's leader from one violet bubble hung from the team. One function of the names of ui/app.js it
   reads, called once by ui/app.js before boot; the names it returns are bound there under their own, and ADMIN_ACTS joins the act table.
   What it shows is read from the service alone: the teams, their leaders and members, a change of team leader each still waits on and how
   one ended without effect (studio:licence-teams, team/list and the owner's reading of the ended orders) and the licence's team leaders with
   their names and seats (studio:licence-seats, seat/list). Confirm and Withdraw the change are one press of the shell's Change team leader
   (studio:licence-team-leader, team/leader). */
(window.STUDIO_SCREENS = window.STUDIO_SCREENS || {}).admin = function (core) {
  const { $, API, I, S, T, adminTabIn, bubbleModule, errOf, esc, firstNameOf, leadSeatsLoad, onScreen, openHomeTeam, ownerOn, paint, saidOn, saidText, searchFold, signedIn,
    switchAsking, teamDefaultName } = core;

  /** The licences this person administers, as the shell hands them ({licence, name, role, held, of}), and the one the tab shows. */
  const adminsOf = () => (S.lic && Array.isArray(S.lic.administers) ? S.lic.administers : []);
  const shownLic = () => adminsOf().find((x) => x.licence === (S.lic && S.lic.adminLicence)) || null;
  /* The licence the tab shows, handed with each administrative act so the shell refuses one asked of a licence it no longer acts on. */
  const shownRef = () => (S.lic && typeof S.lic.adminLicence === "string" && S.lic.adminLicence ? S.lic.adminLicence : undefined); /* plant:adm-shown-ref */
  /* Whose teams a read holds: the licence shown and the account it was read under. Teams kept from one never show for another. */
  const teamsKey = () => JSON.stringify([shownRef() || "", (S.lic && S.lic.by) || "", (S.lic && typeof S.lic.accountName === "string" && S.lic.accountName) || ""]);
  /** Whether the tab is offered: a signed-in owner of an ordinary licence, or anyone who administers one, the directory's administrator who
      came in by the administrator's card included. */
  const cardIn = () => !!(S.lic && S.lic.by === "admin" && S.lic.admin); /* plant:adm-tab-card */
  const adminOn = () => (signedIn() || cardIn()) && (ownerOn() || adminsOf().length > 0); /* plant:adm-tab-coadmin */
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
  /* Where the teams could not be read, nothing that needs the whole list is said: no team count, no "leads no team", no "on no team". */
  const teamsUnread = () => !!(S.admTeams && S.admTeams.error);
  function model() {
    const seats = Array.isArray(S.licSeats) ? S.licSeats : [];
    /* seat/list marks the owner and each team leader; the person signed in here is neither for being so. */
    const leaders = seats.filter((x) => x && x.person && (x.owner === true || x.leader === true) && x.proved) /* plant:adm-leaders-marked */
      .map((x) => ({ person: x.person, name: x.name || x.address || "", first: firstNameOf(x.name), address: x.address || "", owner: x.owner === true }));
    const byPerson = new Map(leaders.map((l) => [l.person, l]));
    const listed = S.admTeams && Array.isArray(S.admTeams.teams) ? S.admTeams.teams : [];
    listed.forEach((t) => { if (t.lead && !byPerson.has(t.lead)) { const l = { person: t.lead, name: "", first: "", address: "", owner: false }; leaders.push(l); byPerson.set(t.lead, l); } }); /* plant:adm-team-lead */
    /* A team is named by the name the service keeps for it, else by the one typed with Rename… where this Studio leads it, else by its leader's
       full name ("{PERSON}'s team"), and by what it lacks where it has neither. Two teams
       that read alike carry the day each was first recorded beside the name, where the service sent it. */
    const ownName = (id) => { const o = (S.teams || []).find((x) => x && x.id === id); return o && typeof o.name === "string" ? o.name : ""; };
    const teams = listed.map((t) => {
      const lead = t.lead ? byPerson.get(t.lead) : null;
      /* A change the team waits on names its new leader by pseudonym, and the name the service keeps for them where seat/list has none. */
      const w = t.waiting && t.waiting.to ? { to: t.waiting.to, name: (byPerson.get(t.waiting.to) || {}).name || t.waiting.name || "" } : null; /* plant:adm-waiting */
      const ended = !w && t.ended && (t.ended.kind === "withdrawn" || t.ended.kind === "lapsed") ? t.ended : null;
      const own = ownName(t.team), known = t.label || own, person = lead && lead.name ? lead.name : "";
      const none = lead ? T("Team") : T("A team with no leader");
      /* Standing alone (a tile, a row) and inside a sentence: the same words in English, in Polish a heading and the name in quotation marks. */
      const name = known || (person ? T("{PERSON}'s team", { PERSON: person }) : none); /* plant:adm-team-default */
      const label = known || (person ? T("{PERSON}'s team ##slot", { PERSON: person }) : none);
      return { team: t.team, label, name, fromLeader: !known && !!person, named: !!known, who: person, since: Number.isSafeInteger(t.since) && t.since > 0 ? t.since : 0,
        lead, size: t.size | 0, members: Array.isArray(t.members) ? t.members : [], waiting: w, ended }; /* plant:adm-members */
    });
    const alike = new Map();
    teams.forEach((t) => alike.set(t.name, (alike.get(t.name) || 0) + 1));
    teams.forEach((t) => {
      t.day = alike.get(t.name) > 1 && t.since ? sinceOf(t.since) : "";
      if (t.day) t.label += " (" + t.day + ")";
    });
    /* In the order of what is shown: the teams with a name known by that name, then the others by their leader's surname and first name in this
       Studio's language, two of one leader by the day each was recorded, and those with no leader last. */
    const coll = new Intl.Collator(window.STUDIO_T.lang() === "pl" ? "pl" : "en-GB"), parts = (n) => String(n).trim().split(/\s+/);
    const group = (t) => (t.named ? 0 : t.lead ? 1 : 2);
    teams.sort((a, b) => group(a) - group(b)
      || (a.named ? coll.compare(a.name, b.name) : 0)
      || (group(a) === 1 ? coll.compare(parts(a.who).slice(-1)[0], parts(b.who).slice(-1)[0]) || coll.compare(parts(a.who)[0], parts(b.who)[0]) : 0)
      || a.since - b.since || (a.team < b.team ? -1 : 1));
    const leading = new Set(teams.filter((t) => t.lead).map((t) => t.lead.person));
    /* Teams that could not be read are not teams that are none: no leader is without a team and no count is a nought. */
    const unknown = teamsUnread();
    const bench = unknown ? [] : leaders.filter((l) => !leading.has(l.person));
    /* Each person once, however many teams list them; the people a team counts beyond those it lists cannot be told apart, so each counts. */
    const seen = new Set();
    let unseen = 0;
    teams.forEach((t) => { t.members.forEach((p) => { if (p && p.person) seen.add(p.person); }); unseen += Math.max(0, t.size - t.members.length); });
    const people = seen.size + unseen; /* plant:adm-people */
    return { unknown, leaders, byPerson, teams, bench, needs: teams.filter((t) => !t.lead), people, more: !!(S.admTeams && S.admTeams.more), small: teams.length <= SMALL_TEAMS };
  }
  /** A team's name where it stands alone (a tile, a row, a heading), the day it was first recorded in brackets where two are alike. */
  const teamShown = (t) => (t.day ? t.name + " (" + t.day + ")" : t.name);
  /** The day a team was first recorded, as this Studio's language writes a date. */
  const sinceOf = (ms) => {
    try { return new Intl.DateTimeFormat(window.STUDIO_T.lang() === "pl" ? "pl" : "en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(ms)); }
    catch { return ""; }
  };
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
    const ask = whoAsking(), take = noOwnerOn();
    const needs = m.needs.length || ask || take ? '<div class="adm-flags" data-adm-needs><span class="pc-lbl">' + esc(T("Needs a decision")) + "</span>"
      + takeHtml() + (ask ? '<button type="button" class="gapchip" data-act="adm-who-show" data-adm-who-chip><i class="adm-d8" aria-hidden="true"></i>' + esc(T("Who may take a seat")) + "</button>" : "")
      + m.needs.map((t) => '<button type="button"' + saidOn("open", S.admOpen === t.team, "gapchip") + ' data-act="adm-open" data-v="' + esc(t.team) + '">'
        + '<span class="ax-ring sm"></span>' + esc(t.named ? T("{TEAM} has no team leader", { TEAM: t.label }) : t.label) + "</button>").join("") + "</div>" : "";
    return '<header class="adm-head"><div><h2>' + orgTitle() + "</h2>" + chooserHtml() + '<p class="lede">'
      + esc(m.unknown ? T("team members: {N} · teams: {TEAMS}", { N: T("not known"), TEAMS: T("not known") })
        : T("team members: {N} · teams: {TEAMS}", { N: m.people + (m.more ? "+" : ""), TEAMS: m.teams.length + (m.more ? "+" : "") })) + "</p></div>" + needs + "</header>";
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
  const PENDING_DAYS = 30;
  /** A service day, moved by `days` where given, said as day and month in this Studio's language. */
  const dayOf = (d, days) => {
    try { return new Intl.DateTimeFormat(window.STUDIO_T.lang() === "pl" ? "pl" : "en-GB", { day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(Date.parse(d + "T00:00:00Z") + (days || 0) * 86400000)); }
    catch { return String(d); }
  };
  /** What `say` says with the day `d`, the day's own spaces non-breaking. T's fill binds the word before a value that opens with a
      number and a non-breaking space, so the date never stands alone on a line. Each caller's frame is a literal at its own T(). */
  const saidByDay = (say, d) => {
    return say(dayOf(d).replace(/ /g, "\u00a0")); /* plant:adm-day-bound */
  };
  const isOwner = () => !!(S.licAdmin && S.licAdmin.as === "owner");
  /* A LICENCE WHOSE OWNER WAS ERASED, to a co-administrator (seat/list's noOwner): one row first under Needs a decision, with Take ownership,
     and the owner's place reading No owner. */
  const noOwnerOn = () => !!(S.licAdmin && S.licAdmin.as === "coadmin" && S.licAdmin.noOwner === true);
  const takeHtml = () => (noOwnerOn() ? '<div class="adm-take" data-adm-take><span class="ax-tt"><b>' + esc(T("This licence has no owner")) + "</b><small>"
    + esc(T("The owner's account was deleted. Any co-administrator can take ownership.")) + '</small></span><button type="button" class="btn sm"'
    + pressable("take", "take", "") + (S.admActBusy ? " disabled" : "") + ">" + esc(T("Take ownership")) + "</button></div>" : ""); /* plant:adm-take-row */
  const link = (act, v, words) => '<button type="button" class="adm-link" data-act="' + act + '"' + (v ? ' data-v="' + esc(v) + '"' : "")
    + (S.admActBusy ? " disabled" : "") + ">" + esc(words) + "</button>";
  function lapsedHtml() {
    const a = S.licAdmin;
    if (!a || !Array.isArray(a.lapsed)) return "";
    return a.lapsed.map((x) => {
      /* An address another computer typed is kept keyed alone, so its note names the day it was added: PENDING_DAYS before it lapsed. */
      const said = x.to ? T("The transfer to {PERSON} lapsed: they did not open Studio within 30 days.", { PERSON: x.name || x.address || T("Co-administrator") })
        : x.address ? T("{ADDRESS} was not added: nobody signed in with it within 30 days.", { ADDRESS: x.address })
          : x.coadmin && x.at ? T("A co-administrator address added on {DATE} lapsed: nobody signed in with it within 30 days.", { DATE: dayOf(x.at, -PENDING_DAYS) }) : "";
      return said ? '<div class="adm-note" data-adm-lapsed="' + esc(x.lapse) + '"><p>' + esc(said) + "</p>" + link("adm-lapse-dismiss", x.lapse, T("Dismiss")) + "</div>" : "";
    }).join(""); /* plant:adm-lapsed */
  }
  /* Who took the ownership after the owner's erasure, a line each co-administrator closes for themselves (Dismiss, on this account alone): by
     name, else address, as the list names a person, and a sentence of its own where the service keeps neither. */
  function notesHtml() {
    const a = S.licAdmin;
    if (!a || !Array.isArray(a.notes)) return "";
    return a.notes.map((x) => '<div class="adm-note" data-adm-note="' + esc(x.note) + '"><p>'
      + esc(x.name || x.address ? saidByDay((DATE) => T("{PERSON} took ownership of the licence on {DATE}, because the previous owner's account was deleted.", { PERSON: x.name || x.address, DATE }), x.at)
        : saidByDay((DATE) => T("A co-administrator took ownership of the licence on {DATE}, because the previous owner's account was deleted.", { DATE }), x.at))
      + "</p>" + link("adm-lapse-dismiss", x.note, T("Dismiss")) + "</div>").join(""); /* plant:adm-notes */
  }
  function coadminRows(m) {
    const a = S.licAdmin;
    if (!a || !Array.isArray(a.coadmins)) return "";
    const seated = new Set((Array.isArray(S.licSeats) ? S.licSeats : []).map((x) => x && x.person));
    const tr = a.transfer;
    return a.coadmins.map((x) => {
      if (x.coadmin) return '<li data-adm-pending="' + esc(x.coadmin) + '" data-address="' + esc(x.address || "") + '"><span class="si-av s">@</span><span class="ax-tt"><b>' + esc(x.address || T("Address added on another computer")) + '</b><small class="adm-wait">'
        + esc(saidByDay((DATE) => T("Becomes a co-administrator on signing in before {DATE}", { DATE }), x.lapses)) + "</small>" + link("adm-co-withdraw", x.coadmin, T("Withdraw")) + "</span></li>"; /* plant:adm-pending */
      const waits = tr && tr.to === x.person;
      return '<li data-adm-coadmin="' + esc(x.person) + '" data-name="' + esc(x.name || "") + '" data-address="' + esc(x.name ? "" : x.address || "") + '"' + pressable("co-remove", "co:" + x.person, x.person) + '><span class="si-av s">' + esc(initials(x.name || x.address)) + '</span><span class="ax-tt"><b>' + esc(x.name || x.address || "")
        + "</b><small>" + esc(T("Co-administrator")) + "</small>" + (seated.has(x.person) ? "" : '<span class="adm-tag">' + esc(T("Uses no seat")) + "</span>")
        + (waits ? '<small class="adm-wait" data-adm-transfer>' + esc(saidByDay((DATE) => T("Becomes the owner on opening Studio before {DATE}", { DATE }), tr.lapses)) + "</small>"
          + (isOwner() ? link("adm-transfer-cancel", "", T("Cancel transfer")) : "") : "") + "</span></li>"; /* plant:adm-transfer */
    }).join("");
  }
  /* A refusal of one of these acts, said under Administrators; nothing changed. */
  const adminSaidHtml = () => (S.admAdminSaid ? '<p class="vb-said" data-adm-admin-said>' + esc(saidText(S.admAdminSaid)) + "</p>" : "");
  function rootHtml(m) {
    const on = shownLic();
    const org = on ? on.name || T("Organisation not named") : (S.lic && S.lic.licence && S.lic.licence.org) || T("Organisation");
    /* An owner holding no seat is not among the seats; their own row still stands, named as their account, to transfer from (ownership 13). */
    const owner = m.leaders.find((l) => l.owner)
      || (isOwner() ? { owner: true, name: S.lic && typeof S.lic.accountName === "string" ? S.lic.accountName.trim() : "" } : null); /* plant:adm-owner-seatless */
    const c = S.licSeatsCounts || {};
    /* seat/list refused: no owner and no seat bars can be drawn, and the panel says why rather than standing empty. */
    const unread = S.licSeatsUnread ? '<p class="n" data-adm-seats-unread>' + esc(T("The licence's seats could not be read.")) + "</p>" : ""; /* plant:adm-seats-unread */
    /* One seat: one bar from the licence's one count {held, of}. */
    const bar = seatLine(T("Seats"), c); /* plant:adm-seats-one */
    /* The Seats heading stands only over what it heads: the bar (0 of 0 included), or the line saying the seats could not be read. */
    const seats = unread + bar; /* plant:adm-seats-head */
    return '<div class="ax-root" id="admRoot"><div class="rt-h"><b>' + esc(org) + "</b></div>"
      + '<div class="pc-lbl">' + esc(T("Administrators")) + "</div>" + notesHtml() + lapsedHtml() + adminSaidHtml() + '<ul class="rt-people">'
      + (owner ? '<li data-adm-owner data-name="' + esc(owner.name || "") + '"' + (isOwner() && coadminsOn().length ? pressable("transfer", "owner", "") : "") + '><span class="si-av s">' + esc(initials(owner.name)) /* plant:adm-owner-press */
        + '</span><span class="ax-tt"><b>' + esc(leaderName(owner)) + "</b><small>" + esc(T("Owner")) + "</small></span></li>"
        : noOwnerOn() ? '<li data-adm-owner data-adm-no-owner><span class="si-av s"></span><span class="ax-tt"><b>' + esc(T("No owner")) + "</b></span></li>" : "") /* plant:adm-no-owner */
      + coadminRows(m) + "</ul>" + addCoadminHtml()
      + (seats ? '<div class="pc-lbl">' + esc(T("Seats")) + "</div>" + seats : "")
      + (S.licSeatsOver ? '<p class="adm-over" data-adm-seats-over>' + esc(T("More seats are in use than the licence holds. At their next check, the people beyond it lose their seats; those the owner chose on the Team page keep theirs.")) + "</p>" : "")
      + (seatsListed() ? '<button type="button" class="btn sm adm-add" data-act="adm-seats-open" data-adm-seats-open>' + esc(T("Show everyone with a seat")) + "</button>" : "")
      + whoHtml() + "</div>";
  }
  /* WHO MAY TAKE A SEAT: drawn for the owner alone, on the licence this account owns, never where the seats follow the company's directory.
     A press acts at once (the shell's studio:licence-switch). While the question asked once waits, the block is tinted with a dot and the
     press only moves the choice, which Keep this choice then keeps. */
  const whoOn = () => !!(S.lic && S.lic.signinOwner === true && typeof S.lic.orgDesks === "boolean") && !companyLic()
    && (!shownLic() || shownLic().role === "owner");
  const whoAsking = () => whoOn() && switchAsking();
  function whoHtml() {
    if (!whoOn()) return "";
    const ask = whoAsking();
    const now = ask && (S.switchPick === "on" || S.switchPick === "off") ? S.switchPick : S.lic.orgDesks ? "on" : "off";
    const act = ask ? "switch-pick" : "lic-switch";
    const radio = (v, words) => '<div class="adm-rd' + (v === now ? " on" : "") + '" role="radio" aria-checked="' + (v === now) + '" tabindex="' + (v === now ? "0" : "-1")
      + '" data-act="' + act + '" data-v="' + v + '"><i class="rd" aria-hidden="true"></i><span>' + esc(words) + "</span></div>";
    const said = S.licSwitchSaid ? '<p class="vb-said" data-switch-refused>' + esc(saidText(S.licSwitchSaid)) + "</p>" : "";
    return '<div class="whom' + (ask ? " ask" : "") + '" id="admWho" data-adm-who' + (ask ? " data-adm-who-ask" : "") + '><div class="pc-lbl" id="admWhoH">'
      + (ask ? '<i class="adm-d8" aria-hidden="true"></i>' : "") + esc(T("Who may take a seat")) + '</div><div role="radiogroup" aria-labelledby="admWhoH">'
      + radio("off", T("People a team leader adds")) + radio("on", T("Anyone who signs in")) + "</div><p>"
      + esc(ask ? T("The licence has arrived, so this waits for one answer. It can be changed here at any time.") : T("Changing this keeps everyone already seated.")) + "</p>"
      + (ask ? '<button type="button" class="btn sm solid" data-act="switch-ask">' + esc(T("Keep this choice")) + "</button>" : "") + said + "</div>";
  }
  function benchHtml(m) {
    if (!m.bench.length || teamsUnread()) return "";
    return '<div class="bench" data-adm-bench><div class="pc-lbl">' + esc(T("Team leaders who lead no team")) + "</div>"
      + m.bench.map((l) => '<div class="bn' + (S.admPick === l.person && S.admOpen ? " pick" : "") + '" data-bench="' + esc(l.person) + '" data-adm-act-anchor="bn:' + esc(l.person) + '"><span class="si-av s">'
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
    const lead = t.lead ? '<div class="ax-lead" data-lead="' + esc(t.lead.person) + '" data-adm-act-anchor="lead:' + esc(t.team) + ":" + esc(t.lead.person) + '"><span class="si-av">' + esc(initials(t.lead.name)) + '</span><span class="ax-tt"><b>'
        + esc(leaderName(t.lead)) + "</b><small>" + esc(leaderRole(t.lead)) + "</small></span></div>"
      : '<div class="ax-lead ax-none-lead"><span class="ax-ring"></span><span class="ax-tt"><b>' + esc(T("No team leader")) + "</b></span></div>";
    const press = '<button type="button" class="btn sm" aria-expanded="' + sel + '" data-act="adm-open" data-v="' + esc(t.team) + '" data-adm-anchor="' + esc(t.team) + '">' + I("change")
      + esc(t.lead ? T("Change team leader") : T("Choose a team leader")) + "</button>";
    /* A member's chip opens Sign out everywhere where it is offered (outable), the seat's own flags read for who they are. */
    const shown = t.members.map((p) => '<span class="ax-pchip" data-p-person="' + esc((p && p.person) || "") + '"' + (p && outable(Object.assign({}, p, seatOf(p.person))) ? pressable("signout", "so-chip:" + p.person, p.person) : "") /* plant:adm-signout-chip */
      + '><span class="si-av s">' + esc(initials(p.name || p.address))
      + "</span><span class=\"nm\">" + esc(p.name || p.address || T("Team member")) + "</span></span>").join("")
      + (t.size > t.members.length ? '<span class="ax-pchip more">' + esc(T("more: {N}", { N: String(t.size - t.members.length) })) + "</span>" : "");
    return '<div class="team-card' + (t.lead ? "" : " ax-gap") + (sel ? " ax-sel" : "") + (S.admRing === t.team ? " ax-ringed" : "") + '" data-team="' + esc(t.team) + '" data-label="' + esc(t.label) + '"><div class="tc-in"><div class="tc-l">' + lead
      + '<div class="tc-acts">' + press + '</div></div><div class="tc-r"><div class="tc-h"><b>' + esc(teamShown(t)) + '</b><span class="mono dim">'
      + esc(T("team members: {N}", { N: String(t.size) })) + "</span>" + changingHtml(t, "ax-mark") + "</div>" + endedHtml(t, "ax-end") + '<div class="ax-chips">' + shown + "</div></div></div></div>";
  }
  /* A team as the large organisation draws it: a tile with its name, its leader or the dashed ring, and its count. */
  function tileHtml(t) {
    const sel = S.admOpen === t.team, chosen = sel && S.admPick ? model().byPerson.get(S.admPick) : null;
    /* A name that is the leader's own, or says there is none, is not said again beneath it. */
    const second = t.waiting ? changingHtml(t, "ax-changing") : chosen ? '<small class="ax-who">' + esc(leaderName(chosen)) + "</small>"
      : t.lead ? (t.fromLeader ? (t.day ? "<small>" + esc(t.day) + "</small>" : "") : "<small>" + esc(leaderName(t.lead) + (t.day ? " · " + t.day : "")) + "</small>")
      : t.named ? '<small class="ax-none">' + esc(T("No team leader") + (t.day ? " · " + t.day : "")) + "</small>" : (t.day ? "<small>" + esc(t.day) + "</small>" : "");
    return '<div class="ax-tile' + (t.lead ? "" : " ax-gap") + (sel ? " ax-sel" : "") + (chosen ? " ax-pending" : "") + (S.admRing === t.team ? " ax-ringed" : "") + '" data-label="' + esc(t.label) + '" role="button" aria-expanded="' + sel + '" tabindex="0" data-act="adm-open" data-v="'
      + esc(t.team) + '" data-team="' + esc(t.team) + '" data-adm-anchor="' + esc(t.team) + '" title="' + esc(t.label) + '"><span class="ax-tt"><b>'
      + (t.lead ? "" : '<span class="ax-ring sm"></span>') + esc(t.name) + "</b>" + second + '</span><span class="ax-n">' + esc(String(t.size)) + "</span></div>";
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
    /* A leader chosen on the teams as last read, and no longer one the team can be given as they now stand, is chosen no more. */
    const openT = S.admOpen ? m.teams.find((t) => t.team === S.admOpen) : null;
    if (openT && S.admPick && !candidates(m, openT).some((l) => l.person === S.admPick)) S.admPick = null; /* plant:adm-pick-fresh */
    const unread = S.admTeams && S.admTeams.unknown ? '<p class="n" data-adm-unread>' + esc(T("The teams could not be read, so these numbers are not known.")) + ' <button type="button" class="btn sm" data-act="adm-teams-again">' + esc(T("Try again")) + "</button></p>"
      : S.admTeams && S.admTeams.error ? '<p class="n" data-adm-unread>' + esc(T("The licence's teams could not be read.")) + "</p>" : "";
    if (S.admAct && !actOn()) S.admAct = null;
    if (S.admSeats) return seatsPageHtml(m) + (S.admAct ? bindShortWords(() => actBubbleHtml(m)) : "");
    if (barQ()) return foundPageHtml(m) + (S.admOpen ? bindShortWords(() => bubbleHtml(m)) : "") + (S.admAct ? bindShortWords(() => actBubbleHtml(m)) : "") + '<svg class="actwire" id="admWire" aria-hidden="true"></svg>';
    return headHtml(m) + unread + orgHtml(m) + (S.admOpen ? bindShortWords(() => bubbleHtml(m)) : "") + (S.admAct ? bindShortWords(() => actBubbleHtml(m)) : "") + '<svg class="actwire" id="admWire" aria-hidden="true"></svg>';
  }

  /* ---- THE BUBBLE: the choice of the new team leader, one line of what Confirm does, Cancel and Confirm. No second bubble follows. ---- */
  /** Every team leader on the licence but the team's own, those who lead no team first, then by name. */
  function candidates(m, t) {
    const free = new Set(m.bench.map((l) => l.person));
    /* A co-administrator may not give a team to the owner (the service refuses it), so the owner is not offered to one. */
    return m.leaders.filter((l) => !(t.lead && t.lead.person === l.person) && !(l.owner && S.licAdmin && S.licAdmin.as === "coadmin")) /* plant:adm-candidates */
      .sort((a, b) => (free.has(b.person) - free.has(a.person)) || leaderName(a).localeCompare(leaderName(b)));
  }
  function subOf(m, l) {
    const led = m.teams.filter((x) => x.lead && x.lead.person === l.person);
    return !led.length ? (teamsUnread() ? leaderRole(l) : T("Leads no team")) : led.length === 1 ? (led[0].fromLeader ? T("Leads a team") : T("Leads {TEAM}", { TEAM: led[0].label })) : T("Teams led: {N}", { N: String(led.length) });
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
  /* A press on its way, or the teams shown as last read while they are read again: the team's Confirm and Withdraw the change stand
     disabled until the answer, so no press is made on a list the service may since have changed. */
  const busyOn = (t) => !!(S.admBusy && S.admBusy[t.team]) || !!(S.admTeams && S.admTeams.stale); /* plant:adm-stale-busy */
  function bubbleHtml(m) {
    const t = m.teams.find((x) => x.team === S.admOpen);
    if (!t) return "";
    const head = '<div class="bub adm-bub" id="admBub" role="dialog" aria-modal="false" aria-labelledby="admBubH" data-side="none">'
      + '<h3 id="admBubH">' + esc(t.lead ? T("Change the team leader of {TEAM}", { TEAM: t.label }) : t.fromLeader || t.named ? T("Give {TEAM} a team leader", { TEAM: t.label }) : T("Give this team a team leader")) + "</h3>"
      + '<p class="vb-sub">' + esc(T("team members: {N}", { N: String(t.size) })) + "</p>";
    /* WAITING: the order made, until the new leader's Studio takes the team over. Withdraw the change is the order back to the former
       leader, or, where the team has none still leading, back to no team leader. */
    if (S.admSaid && S.admSaid.team === t.team && S.admSaid.end) return head + saidHtml(t) + '<div class="tour-actions"><button type="button" class="btn sm primary" data-act="adm-close">' + esc(T("Close")) + "</button></div></div>";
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

  /* ---- THE ACTS ON ONE PERSON: Find a person in the heading, a co-administrator added or removed, ownership transferred, a person removed
     from the licence. Each is one violet bubble hung from what was pressed, which stays marked; Cancel and Confirm, no second bubble. The
     people are seat/list's, found by name or address (studio:licence-seat-find), and each act is the shell's, answered with the seats. ---- */
  const FIND_MIN = 3;
  const adminAs = () => !!(S.licAdmin && (S.licAdmin.as === "owner" || S.licAdmin.as === "coadmin"));
  /* The directory's administrator finds a person and signs them out, and takes no other act here. */
  const directoryAs = () => !!(S.licAdmin && S.licAdmin.as === "directory") && companyLic(); /* plant:adm-directory-as */
  /* A licence whose seats follow the directory removes nobody here: removal there is the directory's. */
  const companyLic = () => { const on = shownLic(); return !!(on && on.role === "directory"); };
  const coadminsOn = () => (S.licAdmin && Array.isArray(S.licAdmin.coadmins) ? S.licAdmin.coadmins.filter((x) => x && x.person) : []);
  /** The attributes that make a row or button open its act's bubble, marked while that bubble hangs from it. */
  function pressable(kind, anchor, person) {
    const on = !!(S.admAct && S.admAct.anchor === anchor);
    return ' role="button" tabindex="0" data-act="adm-act-open" data-v="' + esc(kind) + '"' + (person ? ' data-p="' + esc(person) + '"' : "")
      + ' data-adm-act-anchor="' + esc(anchor) + '" aria-expanded="' + on + '"' + (on ? ' data-adm-pressed=""' : "");
  }
  const foundOf = (person) => ((S.admFound && S.admFound.people) || []).find((x) => x.person === person) || null;
  /** Whether the act open still has what it was opened on: an administrator's seats read, and its person still listed. */
  function actOn() {
    const a = S.admAct;
    if (!a || !(adminAs() || (directoryAs() && a.kind === "signout"))) return false;
    if (a.kind === "co-remove") return coadminsOn().some((x) => x.person === a.person);
    if (a.kind === "transfer") return isOwner() && coadminsOn().length > 0;
    if (a.kind === "remove") return !!whoOf(a.person);
    if (a.kind === "release") return releasable(whoOf(a.person));
    if (a.kind === "signout") return !!outWho(model(), a);
    if (a.kind === "take") return noOwnerOn();
    return a.kind === "co-add";
  }
  function addCoadminHtml() {
    if (!adminAs()) return "";
    return '<button type="button" class="btn sm adm-add"' + pressable("co-add", "co-add", "") + ">" + I("add") + esc(T("Add a co-administrator")) + "</button>";
  }
  /* What a person found is: their team and their role on it, the team named as the tab names it, else as the service does. */
  function teamWord(m, team) {
    if (!team) return "";
    const t = m.teams.find((x) => x.team === team.team);
    return t ? teamShown(t) : team.label || "";
  }
  const ledBy = (m, person) => m.teams.filter((t) => t.lead && t.lead.person === person);
  function personSub(m, x) {
    if (x.leader) {
      const led = ledBy(m, x.person), word = led.length ? teamShown(led[0]) : teamWord(m, x.team);
      return word ? T("{TEAM} · team leader", { TEAM: word }) : T("Team leader");
    }
    const word = teamWord(m, x.team);
    return word ? T("{TEAM} · team member", { TEAM: word }) : T("Team member");
  }
  /** Each person found as a row's inside; the address only where two names match. */
  function foundRows(m, found, acts) {
    const names = new Map();
    found.forEach((x) => names.set(x.name || "", (names.get(x.name || "") || 0) + 1));
    return found.map((x) => {
      const twin = (names.get(x.name || "") || 0) > 1 && x.address;
      return '<span class="si-av s">' + esc(initials(x.name || x.address)) + '</span><span class="ax-tt"><b>' + esc(x.name || x.address || "") + "</b><small>"
        + esc(personSub(m, x)) + "</small>" + (twin ? '<small class="adm-addr">' + esc(x.address) + "</small>" : "") + "</span>" + acts(x);
    });
  }
  /* Release seat is offered for a held seat, never the owner's own nor the one asking's, and never where the seats follow the directory. */
  const releasable = (x) => adminAs() && !companyLic() && !!x && !!x.person && !x.owner && !x.you && x.proved !== null;
  /* Remove from licence is offered for anyone but the owner, a co-administrator and the one asking, on a licence of its own seats. */
  const removable = (x) => !companyLic() && !x.owner && !x.coadmin && !x.you; /* plant:adm-removable */
  /* Sign out everywhere is offered to the owner and a co-administrator of a licence of its own seats, and to the directory's administrator
     of a licence of the directory's seats, on anyone but the owner and the one asking. */
  const seatOf = (person) => (Array.isArray(S.licSeats) ? S.licSeats : []).find((x) => x && x.person === person) || null;
  const outable = (x) => (companyLic() || adminAs()) && !!x && !!x.person && !x.owner && !x.you; /* plant:adm-signout-who */
  /* THE BAR TAKES OVER FIND A PERSON (the designer's notes of 15 December): while words stand the tab is their found page, the
     words as the heading with no crumb above them; the people first, asked of the service as the field asked (three letters
     at least, once the typing rests), the chosen row with its acts as on everyone with a seat; then the teams whose name, leader or
     listed members match, as the drawing draws them; with nothing found, the one line. */
  const peopleOn = () => adminAs() || directoryAs();
  const barQ = () => String(S.admFindQ || "").trim();
  function teamsFound(m, want) {
    const hit = (x) => !!x && searchFold(String(x)).indexOf(want) >= 0;
    return m.teams.filter((t) => hit(t.label) || (t.lead && (hit(t.lead.name) || hit(t.lead.address)))
      || t.members.some((p) => p && (hit(p.name) || hit(p.address))));
  }
  function foundPageHtml(m) {
    const q = barQ(), want = searchFold(q);
    const asked = peopleOn() && q.length >= FIND_MIN, f = asked && S.admFound && S.admFound.q === q ? S.admFound : null;
    const acts = (x0) => {
      if (S.admFindPick !== x0.person) return "";
      const x = whoOf(x0.person) || x0;
      const rel = releasable(x) ? '<button type="button" class="btn sm"' + pressable("release", "rel:" + x.person, x.person) + ">" + esc(T("Release seat")) + "</button>" : "";
      const out = outable(x) ? '<button type="button" class="btn sm"' + pressable("signout", "so:" + x.person, x.person) + ">" + esc(T("Sign out everywhere")) + "</button>" : "";
      const rm = removable(x) ? '<button type="button" class="btn sm adm-danger"' + pressable("remove", "rm:" + x.person, x.person) + ">" + esc(T("Remove from licence")) + "</button>" : "";
      return rel || out || rm ? '<span class="adm-acts">' + rel + out + rm + "</span>" : "";
    };
    const people = f && !f.said ? f.people : [];
    const rows = foundRows(m, people, acts);
    const peopleHtml = f && f.said ? '<h3 class="res-h">' + esc(T("People")) + '</h3><p class="adm-none" data-adm-said-find>' + esc(saidText(f.said)) + "</p>"
      : people.length ? '<h3 class="res-h">' + esc(T("People")) + '</h3><ul class="adm-found" id="admFound" role="listbox" aria-label="' + esc(T("People")) + '">'
        + people.map((x, i) => "<li" + saidOn("option", S.admFindPick === x.person) + ' tabindex="0" data-act="adm-find-pick" data-v="'
        + esc(x.person) + '" data-adm-found="' + esc(x.person) + '" data-adm-act-anchor="found:' + esc(x.person) + '" data-address-shown="' + esc((rows[i].indexOf("adm-addr") >= 0 && x.address) || "") + '">' + rows[i] + "</li>").join("") + "</ul>" : "";
    /* A TEAM FOUND BY ITS NAME OR LEADER comes whole; one found by its members shows those members alone. Its size is a fact of the team
       and stays, and the members not shown go in the card's own "more" chip. */
    const hit = (x) => !!x && searchFold(String(x)).indexOf(want) >= 0;
    const shownTeam = (t) => {
      if (hit(t.label) || (t.lead && (hit(t.lead.name) || hit(t.lead.address)))) return t;
      const members = t.members.filter((p) => p && (hit(p.name) || hit(p.address)));
      return Object.assign({}, t, { members });
    };
    const teams = want ? teamsFound(m, want).map(shownTeam) : [];
    const teamsHtml = teams.length ? '<h3 class="res-h">' + esc(T("Teams")) + '</h3><div class="tcards">' + teams.map(cardHtml).join("") + "</div>" : "";
    /* While the service is still being asked the page says nothing rather than that nothing matched. */
    const none = !peopleHtml && !teamsHtml && !(asked && !f) ? '<p class="adm-none" data-adm-none>' + esc(T("No person or team matches this search.")) + "</p>" : "";
    return '<header class="adm-head adm-found-head"><div><h2 data-found-words>' + esc(q) + "</h2></div></header>"
      + '<div class="adm-res" id="admRes" data-adm-results>' + peopleHtml + teamsHtml + none + "</div>";
  }

  /* ---- EVERYONE WITH A SEAT: the licence's seats as a page in the tab, in the shape of the search's found page --------------------------
     The owner, the team leaders, the people on no team, then everyone else, each group by name; a released seat stays, dimmed. A hundred
     rows at once and the next hundred as the scroll nears the end or the keys walk past the last; the search finds across the whole licence
     and its matches come the same way. A pressed row shows its acts, each by its own rule. */
  const SEAT_PAGE = 100;
  /** A person as every list on the tab knows them: the seat's flags and day, the search's, and their team ({team, label}) from the search or
      the teams as read. */
  function asPerson(m, seat, found) {
    const p = (seat || found).person;
    const led = ledBy(m, p), member = m.teams.find((t) => t.members.some((y) => y && y.person === p));
    /* The search's row names the person's team, and so does an administrator's seat list as onTeam; else the teams as read say it. */
    const named = found && found.team && typeof found.team === "object" ? found.team : seat && seat.onTeam && typeof seat.onTeam === "object" ? seat.onTeam : null;
    const team = named || (led.length ? { team: led[0].team, label: led[0].label } : member ? { team: member.team, label: member.label } : null);
    /* Where the service named no team for the person, they are on none. */
    const none = !team && ((seat && seat.onTeam === null) || (found && found.team === null));
    return Object.assign({}, seat || {}, found || {}, { person: p, team, none, leader: !!((seat && seat.leader) || (found && found.leader)),
      proved: seat && seat.proved !== undefined ? seat.proved : undefined });
  }
  /** Whoever `person` is on the tab: on the seats, among the people found, on a team or as a team leader; null where unknown. */
  function whoOf(person) {
    if (!person) return null;
    const m = model(), seat = seatOf(person), found = foundOf(person);
    if (seat || found) return asPerson(m, seat, found);
    const t = m.teams.find((x) => x.members.some((y) => y && y.person === person));
    const y = t ? t.members.find((z) => z && z.person === person) : m.byPerson.get(person);
    return y ? asPerson(m, Object.assign({ person }, y), null) : null;
  }
  /** Where a person stands, as the list's Team column says it, and the group they are ordered in. */
  function seatPlace(m, x) {
    const led = ledBy(m, x.person), label = x.team ? teamWord(m, x.team) : "", id = x.team ? x.team.team : "";
    if (x.owner) return { id, group: 0, word: label ? T("Owner") + " · " + label : T("Owner") };
    if (x.leader) return { id, group: 1, word: led.length > 1 ? T("Teams led: {N}", { N: String(led.length) }) : label ? T("{TEAM} · team leader", { TEAM: label }) : teamsUnread() ? T("Team leader") : T("Leads no team") };
    if (id) return { id, group: 3, word: T("{TEAM} · team member", { TEAM: label }) };
    /* On no team only where every team and all its people were read; else the column says nothing rather than something untrue. */
    const known = x.none || (!teamsUnread() && !m.more && m.teams.every((t) => t.members.length >= t.size));
    return { id: "", group: known ? 2 : 3, word: known ? T("On no team") : "" };
  }
  const seatsListed = () => Array.isArray(S.licSeats) && (adminAs() || directoryAs());
  const searching = () => barQ().length >= FIND_MIN && !!S.admFound;
  /** The page's rows as they stand: the search's matches while it narrows the page, else every seat, ordered. */
  function seatPeople(m) {
    if (searching()) {
      if (S.admFound.said) return { said: S.admFound.said, rows: [] };
      return { rows: S.admFound.people.map((f) => asPerson(m, seatOf(f.person), f)) };
    }
    const all = (Array.isArray(S.licSeats) ? S.licSeats : []).filter((x) => x && x.person).map((x) => asPerson(m, x, null));
    const at = new Map(all.map((x) => [x.person, seatPlace(m, x)]));
    /* Released seats come last, after everyone else; the rest by group, each group by name. */
    const gone = (x) => (x.proved === null ? 1 : 0);
    return { rows: all.sort((a, b) => (gone(a) - gone(b)) || (at.get(a.person).group - at.get(b.person).group) || String(a.name || a.address || "").localeCompare(String(b.name || b.address || ""))) };
  }
  /** A service day as the list's Signed in says it: "1 Nov", "1 lis". */
  const shortDay = (d) => {
    try { return new Intl.DateTimeFormat(window.STUDIO_T.lang() === "pl" ? "pl" : "en-GB", { day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(Date.parse(d + "T00:00:00Z"))); }
    catch { return String(d); }
  };
  function seatActsHtml(x) {
    const rel = releasable(x) ? '<button type="button" class="btn sm"' + pressable("release", "rel:" + x.person, x.person) + ">" + esc(T("Release seat")) + "</button>" : "";
    const out = outable(x) ? '<button type="button" class="btn sm"' + pressable("signout", "so:" + x.person, x.person) + ">" + esc(T("Sign out everywhere")) + "</button>" : "";
    const rm = removable(x) ? '<button type="button" class="btn sm adm-danger"' + pressable("remove", "rm:" + x.person, x.person) + ">" + esc(T("Remove from licence")) + "</button>" : "";
    return rel + out + rm;
  }
  function seatRowHtml(m, x) {
    const at = seatPlace(m, x), on = S.admSeatPick === x.person, gone = x.proved === null;
    return '<div class="sg' + (on ? " on" : "") + (gone ? " gone" : "") + '" role="option" aria-selected="' + on + '" data-act="adm-seat-pick" data-v="' + esc(x.person)
      + '" data-seat="' + esc(x.person) + '" data-team-of="' + esc(at.id) + '" data-adm-act-anchor="seat:' + esc(x.person) + '"><span class="sg-n"><b>' + esc(x.name || x.address || "") + "</b>"
      + (x.you ? '<span class="ac-ok">' + I("accept") + esc(T("This account")) + "</span>" : "") + '</span><span class="d">' + esc(x.address || "") + '</span><span class="d" data-seat-team>'
      + esc(at.word) + '</span><span class="d">' + esc(gone ? T("released") : x.proved ? shortDay(x.proved) : "") + '</span><span class="adm-acts">' + (on ? seatActsHtml(x) : "") + "</span></div>";
  }
  function seatRowsHtml(m) {
    const p = seatPeople(m), n = S.admSeats ? S.admSeats.n : SEAT_PAGE;
    if (p.said) return { rows: '<p class="adm-none" data-adm-none>' + esc(saidText(p.said)) + "</p>", foot: "" };
    if (!p.rows.length && searching()) return { rows: '<p class="adm-none" data-adm-none>' + esc(T("No one on this licence matches the search.")) + "</p>", foot: "" };
    const shown = Math.min(n, p.rows.length);
    let foot = "";
    if (S.admSeatsReading) foot = '<p class="sg-foot" data-adm-seats-reading>' + esc(T("Reading more people.")) + "</p>";
    else if (S.licSeatsUnread && !searching()) foot = '<p class="sg-foot" data-adm-seats-unread>' + esc(T("The rest of the list could not be read.")) + ' <button type="button" class="btn sm" data-act="adm-seats-again">' + esc(T("Try again")) + "</button></p>";
    else if (shown < p.rows.length) foot = '<p class="sg-foot" data-adm-seats-shown>' + esc(T("Shown: {N} of {ROWS}", { N: String(shown), ROWS: String(p.rows.length) })) + "</p>";
    return { rows: p.rows.slice(0, shown).map((x) => seatRowHtml(m, x)).join(""), foot, more: shown < p.rows.length };
  }
  function seatsPageHtml(m) {
    const on = shownLic(), org = on ? on.name || T("Organisation not named") : (S.lic && S.lic.licence && S.lic.licence.org) || T("Organisation");
    const c = S.licSeatsCounts, r = seatRowsHtml(m);
    const count = c && Number.isFinite(Number(c.held)) && Number.isFinite(Number(c.of)) ? T("{HELD} of {OF} in use", { HELD: String(c.held), OF: String(c.of) }) : "";
    return '<header class="adm-head adm-seats-head"><div><button type="button" class="adm-back" data-act="adm-seats-close" data-adm-seats-back>' + I("chevron-left") + esc(org) + "</button>"
      + "<h2>" + esc(T("Seats")) + '</h2><p class="lede" data-adm-seats-count>' + esc(count) + "</p></div></header>"
      + (teamsUnread() ? '<p class="n" data-adm-unread>' + esc(T("The licence's teams could not be read.")) + "</p>" : "")
      + '<div class="adm-seats" data-adm-seats><div class="sg th" aria-hidden="true"><span>' + esc(T("Name ##person")) + "</span><span>" + esc(T("Email address")) + "</span><span>"
      + esc(T("Team")) + "</span><span>" + esc(T("Signed in")) + '</span></div><div class="sg-rows" id="admSeatRows" role="listbox" aria-label="' + esc(T("Seats")) + '">' + r.rows
      + '</div><div id="admSeatFoot">' + r.foot + "</div></div>";
  }
  /** The rows and the foot again, in place, so the scroll and the search's caret stay. */
  function paintSeatRows() {
    const box = $("#admSeatRows"), foot = $("#admSeatFoot");
    if (!box || !S.admSeats) return paintAdmin();
    const r = seatRowsHtml(model());
    /* The row the hand is on keeps it through the paint. */
    const had = document.activeElement && box.contains(document.activeElement) ? document.activeElement.closest(".sg[data-seat]") : null;
    const key = had ? had.getAttribute("data-seat") : "";
    box.innerHTML = r.rows;
    if (foot) foot.innerHTML = r.foot;
    wireLists();
    const again = key ? box.querySelector('.sg[data-seat="' + cssq(key) + '"]') : null;
    if (again) again.focus({ preventScroll: true });
  }
  /** The next hundred, where more stand unshown. */
  function seatsMore() {
    if (!S.admSeats) return false;
    const p = seatPeople(model());
    if (p.said || S.admSeats.n >= p.rows.length) return false;
    S.admSeats.n += SEAT_PAGE;
    paintSeatRows();
    return true;
  }
  function seatPick(person) {
    if (S.admSeatPick === person && !S.admAct) return;
    S.admSeatPick = person;
    if (S.admAct) { S.admAct = null; S.admActSaid = null; paintAdmin(); } else paintSeatRows();
  }
  /* GOING TO THE DRAWING: the person's team brought into view and rung, the teams' walk on it. */
  function showTeam(team) {
    if (!team) return;
    S.admSeats = null; S.admSeatPick = null; S.admFindQ = ""; S.admFound = null; S.admFindPick = null; S.admAct = null; S.admOpen = null;
    S.admRing = team;
    paint();
  }

  /* THE ACT'S BUBBLE. An address typed whole, that no one found has, is offered as a co-administrator once someone signs in with it. */
  const ADDRESS_DAYS = 30;
  const todayDay = () => new Date().toISOString().slice(0, 10);
  const addressTyped = (q) => { const a = String(q || "").trim(); return a.length <= 254 && /^[^\s@]{1,64}@[^\s@]+\.[^\s@.]+$/.test(a) ? a : ""; };
  /** The rows the bubble offers: for the transfer, every co-administrator; for Add, the people found who are neither the owner nor a
      co-administrator, and an address typed whole. Each is {v, name, sub}; an address's v is "@" and the address. */
  function actRows(m) {
    const a = S.admAct;
    if (a.kind === "transfer") {
      const seated = new Set((Array.isArray(S.licSeats) ? S.licSeats : []).map((x) => x && x.person));
      return coadminsOn().map((x) => {
        const led = ledBy(m, x.person).length;
        return { v: x.person, name: x.name || x.address || "", sub: led ? T("Co-administrator · teams led: {N}", { N: String(led) })
          : seated.has(x.person) ? T("Co-administrator") : T("Co-administrator · uses no seat") };
      });
    }
    if (a.kind !== "co-add" || String(S.admActQ || "").trim().length < FIND_MIN || !S.admActFound) return [];
    const all = S.admActFound.people || [];
    const rows = all.filter((x) => !x.owner && !x.coadmin).map((x) => ({ v: x.person, name: x.name || x.address || "", sub: personSub(m, x) })); /* plant:adm-co-add-rows */
    const addr = addressTyped(S.admActQ);
    if (addr && !all.some((x) => String(x.address || "").toLowerCase() === addr.toLowerCase())) rows.push({ v: "@" + addr, name: addr, sub: "" });
    return rows;
  }
  function actRowsHtml(m) {
    return actRows(m).map((r) => {
      const on = S.admActPick === r.v;
      return "<li" + saidOn("option", on) + ' tabindex="0" data-act="adm-act-pick" data-v="' + esc(r.v) + '"><span class="vb-av">' + esc(r.v.charAt(0) === "@" ? "@" : initials(r.name))
        + '</span><span class="ax-tt"><b>' + esc(r.name) + "</b>" + (r.sub ? "<small>" + esc(r.sub) + "</small>" : "") + "</span>"
        + (on ? I("accept").replace('class="ic"', 'class="ic tick"') : "") + "</li>";
    }).join("");
  }
  const pickName = (m) => { const r = S.admActPick ? actRows(m).find((x) => x.v === S.admActPick) : null; return r ? r.name : ""; };
  function actOutHtml(m) {
    const a = S.admAct, name = pickName(m);
    if (!name) return "";
    const said = a.kind === "transfer" ? T("{PERSON} becomes the owner when they next open Studio. Until then you remain the owner and can cancel; afterwards, a co-administrator.", { PERSON: name })
      : S.admActPick.charAt(0) === "@" ? T("Becomes a co-administrator on signing in before {DATE}", { DATE: dayOf(todayDay(), ADDRESS_DAYS) })
        : T("{PERSON} can then change team leaders, and add or remove co-administrators.", { PERSON: name });
    return '<p class="vb-out" data-adm-act-out>' + esc(said) + "</p>";
  }
  /* A refusal that trying again cannot change: its bubble holds the refusal alone and Close. */
  const REFUSED_FOR_GOOD = new Set(["owner", "no-seat", "lead-seat-none", "not-coadmin", "trial", "no-transfer", "no-team", "not-leader", "same", "moved"]);
  /* The result of an act is not known (the service failed, or its answer never came). The lists are read again; what is said depends on whether that worked. */
  const notConfirmed = (what) => (what === "co-add" ? T("The licence service did not confirm the change. The list of administrators shows whether this person was added.")
    : what === "release" ? T("The licence service did not confirm the change. The list shows whether this person still has a seat.")
      : T("The licence service did not confirm the change. This page now shows whether it was made."));
  const notRead = () => T("The licence service did not confirm the change, and it cannot be reached now. Whether the change was made will be visible here once the connection returns.");
  const noTrace = () => T("The licence service did not confirm the change. If in doubt, it can safely be done again.");
  /** Whether what the page shows was read again from the service just now. */
  const readAgain = () => !S.licSeatsUnread && !(S.admTeams && S.admTeams.unknown);
  const actSaidHtml = () => (S.admActSaid ? '<p class="vb-said" data-adm-act-said>' + esc(saidText(S.admActSaid)) + "</p>" : "");
  /** Cancel, and the press that asks the act: Confirm, or `words` where the title does not name the act. */
  function actButtons(ready, words) {
    if (S.admActEnd) return actSaidHtml() + '<div class="tour-actions"><button type="button" class="btn sm primary" data-act="adm-act-close">' + esc(T("Close")) + "</button></div></div>";
    return actSaidHtml() + '<div class="tour-actions"><button type="button" class="btn sm tour-skip" data-act="adm-act-close">' + esc(T("Cancel")) + "</button>"
      + '<button type="button" class="btn sm primary" data-act="adm-act-go"' + (ready && !S.admActBusy ? "" : " disabled") + ">" + esc(words || T("Confirm")) + "</button></div></div>";
  }
  /* In Polish a one-letter word never ends a line: the bubble's frames, not the string table nor the names filled in, bind it to the
     next word (STUDIO_T.bound). */
  const bindShortWords = (draw) => window.STUDIO_T.bound(draw); /* plant:adm-short-bound */
  function actBubbleHtml(m) {
    const html = actBubbleFull(m);
    if (!S.admActEnd) return html;
    /* The refusal alone: the heading, what was said, Close. */
    const at = html.search(/<p class="vb-out"|<label class="field vb-q"|<ul class="vb-list"/);
    return (at < 0 ? html.slice(0, html.indexOf('<p class="vb-said"')) : html.slice(0, at)) + actButtons(false);
  }
  function actBubbleFull(m) {
    const a = S.admAct;
    const head = (title, sub) => '<div class="bub adm-bub" id="admActBub" role="dialog" aria-modal="false" aria-labelledby="admActH" data-side="none" data-adm-act="' + esc(a.kind) + '">'
      + '<h3 id="admActH">' + esc(title) + "</h3>" + (sub ? '<p class="vb-sub">' + esc(sub) + "</p>" : "");
    if (a.kind === "co-remove") {
      const x = coadminsOn().find((c) => c.person === a.person) || {}, name = x.name || x.address || "";
      /* The title is the person, so the press names its act rather than saying Confirm. */
      return head(name, x.since ? T("co-administrator since {DATE}", { DATE: dayOf(x.since) }) : "")
        + '<p class="vb-out">' + esc(T("{PERSON} loses access to this tab at once. Their teams and work are unchanged.", { PERSON: name })) + "</p>"
        + actButtons(true, T("Remove co-administrator"));
    }
    if (a.kind === "signout") {
      /* Titled by the person: from a row over their team and role, from a chip over their team alone. */
      const w = outWho(m, a) || { x: {}, name: "", team: "" };
      return head(T("Sign out {PERSON} everywhere", { PERSON: w.name }), w.chip ? w.team : personSub(m, w.x))
        /* A licence of the directory's seats says the directory keeps access, and, with no sign-in kept to refresh, that Confirm opens one first. */
        + '<p class="vb-out">' + esc(companyLic() ? T("Etiuda asks them to sign in again within the hour, or the next time they go online. Signing in brings them back while your company's Microsoft sign-in still gives them access to Etiuda, so to keep them out, remove that access there. Nothing of theirs is deleted, and their seat stays.")
          : T("Etiuda asks them to sign in again within the hour, or the next time they go online. Signing in brings them back. To keep them out, use Remove from licence.")) + "</p>" /* plant:adm-signout-company-words */
        + (companyLic() && !(S.lic && S.lic.signinKept === true) ? '<p class="vb-out" data-adm-browser>' + esc(T("Confirm first asks you to sign in with your work account, so that your company's Microsoft sign-in can confirm you are an administrator of Etiuda there.")) + "</p>" : "") /* plant:adm-signout-browser */
        + actButtons(true);
    }
    if (a.kind === "release") {
      const x = whoOf(a.person) || {}, name = x.name || x.address || "";
      return head(T("Release {PERSON}'s seat", { PERSON: name }), "")
        + '<p class="vb-out">' + esc(T("The seat is free at once, and Etiuda signs this person out at its next check. Their catalogs and teams stay where they are, and without a seat the synced copy of their work is kept for about 90 days.")) + "</p>"
        + '<p class="vb-out">' + esc(T("Signing in takes a seat again, while one is free. To keep this person out, use Remove from licence.")) + "</p>"
        + actButtons(true);
    }
    if (a.kind === "remove") {
      const x = whoOf(a.person) || {}, name = x.name || x.address || "";
      const led = x.leader ? ledBy(m, x.person) : []; /* plant:adm-remove-leader */
      return head(T("Remove {PERSON} from the licence", { PERSON: name }), personSub(m, x))
        + '<p class="vb-out">' + esc(T("This person loses access to Etiuda, and their seat on the licence becomes available to someone else at once. Etiuda stops working on their computers within the hour, or the next time they go online. Their work stays on their computers, and its synced copy is kept on our service for about 90 days. The team's catalogs do not change, and the licence's owner or an administrator can add them again.")) + "</p>"
        + (x.leader && teamsUnread() ? '<p class="vb-out" data-adm-act-leader-unread>' + esc(T("The licence's teams could not be read.")) + "</p>" : "")
        + led.map((t) => '<p class="vb-out" data-adm-act-leader>' + esc(T("{TEAM} will have no team leader until one is named.", { TEAM: t.label })) + "</p>").join("")
        + actButtons(true);
    }
    const on = shownLic(), org = on ? on.name || T("Organisation not named") : (S.lic && S.lic.licence && S.lic.licence.org) || T("Organisation");
    /* Take ownership: the body for several co-administrators, or for the asker alone. */
    if (a.kind === "take") return head(T("Take ownership of {ORG}", { ORG: org }), "")
      + '<p class="vb-out">' + esc(coadminsOn().length > 1 ? T("This account becomes the licence's owner at once. The other co-administrators keep their role and see the change in Administration.")
        : T("This account becomes the licence's owner at once.")) + "</p>" + actButtons(true); /* plant:adm-take-body */
    const field = a.kind === "co-add" ? '<label class="field vb-q">' + I("search") + '<input data-adm-act-q autocomplete="off" spellcheck="false" maxlength="254" placeholder="'
      + esc(T("Find a person")) + '" aria-label="' + esc(T("Find a person")) + '" value="' + esc(S.admActQ || "") + '"></label>' : "";
    return head(a.kind === "transfer" ? T("Transfer ownership of {ORG}", { ORG: org }) : T("Add a co-administrator"), a.kind === "co-add" ? T("takes effect at once · uses no seat") : "")
      + field + '<ul class="vb-list" role="listbox" id="admActRows">' + actRowsHtml(m) + "</ul>"
      + '<div id="admActOut">' + actOutHtml(m) + "</div>" + actButtons(!!pickName(m));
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
    if (!main) return; /* the curve is being drawn again */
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

  /* The act's bubble, hung by hangBubble from the element pressed, to its freest side. */
  let unhangAct = null;
  const actAnchor = () => (S.admAct ? document.querySelector('#main [data-adm-act-anchor="' + cssq(S.admAct.anchor) + '"]') : null);
  function hangAct() {
    if (unhangAct) { unhangAct(); unhangAct = null; }
    const el = $("#admActBub"), a = actAnchor();
    if (!el || !a) return;
    const ar = a.getBoundingClientRect(), main = $("#main"), port = main ? main.getBoundingClientRect() : { top: 0, bottom: innerHeight };
    if (ar.top < port.top || ar.bottom > port.bottom) a.scrollIntoView({ block: "nearest", inline: "nearest" });
    /* A removal hangs to the right of its press where there is room, never over the row of the person it names. */
    const wide = S.admAct.kind === "remove" ? 380 : 340; /* Chromium balances up to six lines: the Remove body runs to seven at 340 */ /* plant:adm-remove-wide */
    const r = a.getBoundingClientRect(), prefer = S.admAct.kind === "remove" ? (innerWidth - r.right >= wide + 20 ? "right" : "below") : freest(r);
    el.setAttribute("data-prefer", prefer);
    bubbleModule().then((mod) => { if (el.isConnected) unhangAct = mod.hangBubble(el, actAnchor, { width: wide, prefer }); }, () => {}); /* plant:adm-act-hang */
  }
  /** After the page is in: its lines, the bubble and the curve. */
  function placeAll() {
    lines();
    if (S.admOpen) hang(); else { if (unhang) { unhang(); unhang = null; } wire(); }
    if (S.admAct) hangAct(); else if (unhangAct) { unhangAct(); unhangAct = null; }
  }
  function paintAdmin() {
    const main = $("#main");
    if (!main) return;
    main.innerHTML = pageHtml();
    hovered = null;
    wireLists();
    const ring = S.admRing ? document.querySelector('#main .ax-ringed[data-team="' + cssq(S.admRing) + '"]') : null;
    if (ring) { ring.scrollIntoView({ block: "nearest", inline: "nearest" }); ring.focus({ preventScroll: true }); }
    if (S.admWhoKeyed) { S.admWhoKeyed = false; const r = document.querySelector('#admWho [role="radio"][aria-checked="true"]'); if (r) r.focus(); }
    if (typeof requestAnimationFrame === "function") requestAnimationFrame(placeAll); else placeAll();
  }
  addEventListener("resize", () => { if (S.screen === "admin") placeAll(); });
  /* Everyone with a seat reads its next hundred as the scroll nears the end, with no button. */
  addEventListener("scroll", (e) => {
    const main = $("#main");
    if (S.screen !== "admin" || !S.admSeats || e.target !== main) return;
    if (main.scrollTop + main.clientHeight >= main.scrollHeight - 240) seatsMore();
  }, { capture: true, passive: true });

  /* ---- THE KEYS AND THE POINTER ON EVERY ROW OF THE TAB (ui/row-walk.js, the designer's table) ------------------------------------------
     The licence's card walks from its administrators to Show everyone with a seat; Right goes to the teams, which Up and Down walk, and Left
     comes back; inside a team's card Right walks its people. A double click and Enter only ever open or show. */
  const rowsApi = () => window.StudioRows || null;
  const walkedIn = (sel) => { const l = document.querySelector(sel); return l ? l.querySelector('[data-rw][tabindex="0"]') || l.querySelector("[data-rw]") : null; };
  const copies = (name, address) => [[T("Copy the name ##person"), name || ""], [T("Copy the email address"), address || ""]];
  /** A person's list: the copies, Show the team where asked, Release seat and Sign out everywhere, then Remove from licence last. Each act
      opens the bubble its button opens, hung from the button where it is drawn, else from the row. */
  function personMenu(x, o) {
    if (!x) return null;
    const p = x.person, at = (k) => (document.querySelector('#main [data-adm-act-anchor="' + cssq(k + ":" + p) + '"]') ? k + ":" + p : o.row);
    const acts = [];
    const place = o.showTeam ? seatPlace(model(), x) : null;
    if (place && place.id) acts.push({ label: T("Show the team"), run: () => showTeam(place.id), main: true });
    if (releasable(x)) acts.push({ label: T("Release seat"), run: () => actOpen("release", at("rel"), p) });
    if (outable(x)) acts.push({ label: T("Sign out everywhere"), run: () => actOpen("signout", o.chip ? "so-chip:" + p : at("so"), p) });
    if (removable(x)) acts.push({ label: T("Remove from licence"), run: () => actOpen("remove", at("rm"), p), danger: true });
    return { copy: copies(x.name, o.address ? x.address : ""), acts };
  }
  const led = (team) => (Array.isArray(S.teams) ? S.teams : []).findIndex((t) => t && t.led === true && t.id === team);
  function wireLists() {
    const R = rowsApi();
    if (!R || S.screen !== "admin") return;
    const teamsSel = "#admOrg .tcards, #admOrg .ax-teams, #admRes .tcards";
    const toTeams = () => walkedIn(teamsSel);
    const root = $("#admRoot");
    if (root) R.wire(root, { name: "adm-root", rows: ".rt-people > li, [data-adm-seats-open]",
      key: (r) => (r.hasAttribute("data-adm-owner") ? "owner" : r.getAttribute("data-adm-coadmin") || r.getAttribute("data-adm-pending") || "seats"),
      opens: (r) => r.getAttribute("data-act") === "adm-act-open" || r.hasAttribute("data-adm-seats-open"),
      main: (r) => (r.getAttribute("data-act") === "adm-act-open" ? () => actOpen(r.getAttribute("data-v"), r.getAttribute("data-adm-act-anchor"), r.getAttribute("data-p") || "")
        : r.hasAttribute("data-adm-seats-open") ? () => r.click() : null),
      menu: (r) => {
        if (r.hasAttribute("data-adm-seats-open")) return null;
        const pend = r.getAttribute("data-adm-pending");
        if (pend) {
          const w = r.querySelector('[data-act="adm-co-withdraw"]');
          return { copy: copies("", r.getAttribute("data-address")), acts: w ? [{ label: T("Withdraw"), run: () => w.click(), danger: true }] : [] };
        }
        const press = r.getAttribute("data-act") === "adm-act-open" ? () => actOpen(r.getAttribute("data-v"), r.getAttribute("data-adm-act-anchor"), r.getAttribute("data-p") || "") : null;
        if (r.hasAttribute("data-adm-owner")) {
          const on = shownLic(), org = on ? on.name || T("Organisation not named") : (S.lic && S.lic.licence && S.lic.licence.org) || T("Organisation");
          return { copy: copies(r.getAttribute("data-name"), ""), acts: press ? [{ label: T("Transfer ownership of {ORG}", { ORG: org }), run: press, main: true }] : [] };
        }
        return { copy: copies(r.getAttribute("data-name"), r.getAttribute("data-address")), acts: press ? [{ label: T("Remove co-administrator"), run: press, danger: true }] : [] };
      },
      edge: (k) => (k === "ArrowRight" ? toTeams() : null) });
    const bench = document.querySelector("#main [data-adm-bench]");
    if (bench) R.wire(bench, { name: "adm-bench", rows: ".bn", key: (r) => r.getAttribute("data-bench"), main: () => null,
      menu: (r) => { const p = r.getAttribute("data-bench"); return personMenu(whoOf(p), { row: "bn:" + p, address: !!r.querySelector("small") }); },
      edge: (k) => (k === "ArrowRight" ? toTeams() : null) });
    const teams = document.querySelector(teamsSel);
    if (teams) R.wire(teams, { name: "adm-teams", rows: ".team-card, .ax-tile", key: (r) => r.getAttribute("data-team"),
      opens: (r) => r.classList.contains("ax-tile"),
      main: (r) => () => teamOpen(r.getAttribute("data-team")),
      menu: (r) => {
        const id = r.getAttribute("data-team"), t = model().teams.find((x) => x.team === id);
        if (!t) return null;
        const acts = [{ label: t.lead ? T("Change team leader") : T("Choose a team leader"), run: () => teamOpen(id), main: true }];
        const i = led(id);
        if (i >= 0) acts.push({ label: T("Open the Team page"), run: () => { S.teamTab = i; return openHomeTeam(); } });
        return { copy: [[T("Copy the name"), t.name]], acts };
      },
      edge: (k, r) => (k === "ArrowLeft" ? walkedIn("#admRoot") : k === "ArrowRight" && r.classList.contains("team-card") ? r.querySelector(".tc-in [data-rw]") : null) });
    document.querySelectorAll("#admOrg .team-card, #admRes .team-card").forEach((card) => {
      const inner = card.querySelector(".tc-in"), team = card.getAttribute("data-team");
      if (!inner) return;
      R.wire(inner, { name: "adm-people-" + team, rows: ".ax-lead[data-lead], .ax-pchip[data-p-person]:not(.more)", axis: "x",
        key: (r) => r.getAttribute("data-lead") || r.getAttribute("data-p-person"),
        opens: (r) => r.getAttribute("data-act") === "adm-act-open",
        main: (r) => (r.getAttribute("data-act") === "adm-act-open" ? () => actOpen("signout", r.getAttribute("data-adm-act-anchor"), r.getAttribute("data-p") || "") : null),
        menu: (r) => {
          const chip = r.classList.contains("ax-pchip"), p = chip ? r.getAttribute("data-p-person") : r.getAttribute("data-lead");
          return personMenu(whoOf(p), { row: chip ? "so-chip:" + p : r.getAttribute("data-adm-act-anchor"), chip });
        },
        edge: (k) => (k === "ArrowLeft" ? card : null) });
    });
    const found = document.querySelector("#main .adm-found");
    if (found) R.wire(found, { name: "adm-found", rows: "li[data-adm-found]", key: (r) => r.getAttribute("data-adm-found"),
      choose: (r) => findPick(r.getAttribute("data-adm-found")),
      main: (r) => { const x = whoOf(r.getAttribute("data-adm-found")), at = x ? seatPlace(model(), x) : null; return at && at.id ? () => showTeam(at.id) : null; },
      menu: (r) => { const p = r.getAttribute("data-adm-found"); return personMenu(whoOf(p), { row: "found:" + p, showTeam: true, address: !!r.getAttribute("data-address-shown") }); } });
    const seats = $("#admSeatRows");
    if (seats) R.wire(seats, { name: "adm-seats", rows: ".sg[data-seat]", key: (r) => r.getAttribute("data-seat"),
      choose: (r) => seatPick(r.getAttribute("data-seat")),
      main: (r) => { const id = r.getAttribute("data-team-of"); return id ? () => showTeam(id) : null; },
      menu: (r) => { const p = r.getAttribute("data-seat"); return personMenu(whoOf(p), { row: "seat:" + p, showTeam: true, address: true }); },
      /* Walking past the last row loaded brings the next hundred. */
      edge: (k, r) => {
        if (k !== "ArrowDown") return null;
        const key = r.getAttribute("data-seat");
        if (!seatsMore()) return null;
        const now = $("#admSeatRows"), rows = now ? Array.from(now.querySelectorAll(".sg[data-seat]")) : [];
        const i = rows.findIndex((x) => x.getAttribute("data-seat") === key);
        return i >= 0 && rows[i + 1] ? rows[i + 1] : null;
      } });
  }
  /* Down from the bar goes to its first result; a radio of Who may take a seat moves by the arrows, as a radio group does. */
  document.addEventListener("keydown", (e) => {
    if (S.screen !== "admin" || e.ctrlKey || e.altKey || e.metaKey) return;
    const t = e.target;
    if (e.key === "ArrowDown" && t && t.id === "q") {
      const first = document.querySelector(S.admSeats ? "#admSeatRows .sg[data-seat]" : "#main .adm-found li[data-adm-found]");
      if (first) { e.preventDefault(); first.focus(); }
      return;
    }
    const rd = t && t.closest ? t.closest('#admWho [role="radio"]') : null;
    if (!rd || ["ArrowDown", "ArrowUp", "ArrowLeft", "ArrowRight"].indexOf(e.key) < 0) return;
    e.preventDefault();
    const all = Array.from(document.querySelectorAll('#admWho [role="radio"]')), i = all.indexOf(rd);
    const to = all[(i + (e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : all.length - 1)) % all.length];
    if (!to || to === rd) return;
    S.admWhoKeyed = true;
    to.click();
    if (to.isConnected) to.focus();
  });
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
  /* The two searches by person, the heading's and Add's: asked of the shell once the typing rests, only the latest answer landing, and the
     list redrawn in place so the field keeps its caret. */
  const FIND_REST = 250;
  let findTimer = null, findN = 0;
  async function findAsk(q) {
    const n = ++findN;
    let r = null;
    try { r = API && API.licenceSeatFind ? await API.licenceSeatFind(q) : null; } catch { r = null; }
    if (n !== findN) return null;
    return r && !r.error && Array.isArray(r.people) ? { q, people: r.people, more: r.more === true } : { q, people: [], said: errOf(r) || T("Cannot reach the licence service.") };
  }
  function findSoon(q, land) {
    if (findTimer) clearTimeout(findTimer);
    if (String(q).trim().length < FIND_MIN) { findN++; land(null); return; }
    findTimer = setTimeout(async () => { findTimer = null; const r = await findAsk(String(q).trim()); if (r) land(r); }, FIND_REST); /* plant:adm-find-ask */
  }
  /** The bar's words on the tab: on everyone with a seat they narrow the list in place; elsewhere the page is their found page, the
      people asked of the service once the typing rests. */
  function admBarInput(v) {
    if (S.admSeats) {
      const main = $("#main"), was = barQ().length >= FIND_MIN;
      if (!was && main) S.admSeats.top = main.scrollTop;
      S.admFindQ = v; S.admSeatPick = null;
      const now = String(v).trim().length >= FIND_MIN;
      /* The matches come a hundred at a time; the list's own count is kept to come back to. */
      if (now && !was) S.admSeats.list = S.admSeats.n;
      if (now) S.admSeats.n = SEAT_PAGE;
      else { S.admFound = null; if (was && S.admSeats.list) S.admSeats.n = S.admSeats.list; }
      paintSeatRows();
      if (!now && was && main && Number.isFinite(S.admSeats.top)) main.scrollTop = S.admSeats.top;
      findSoon(v, (r) => { S.admFound = r; if (S.screen === "admin" && S.admSeats) paintSeatRows(); });
      return;
    }
    const was = barQ();
    S.admFindQ = v; S.admFindPick = null;
    if (barQ() !== was) { S.admOpen = null; S.admPick = null; S.admQ = ""; S.admSaid = null; S.admAct = null; }
    paintAdmin();
    if (peopleOn()) findSoon(v, (r) => { S.admFound = r; if (S.screen === "admin" && !S.admSeats && barQ()) paintAdmin(); });
  }
  document.addEventListener("input", (e) => {
    const el = e.target;
    if (!el || !el.hasAttribute || S.screen !== "admin") return;
    if (el.hasAttribute("data-adm-act-q")) {
      S.admActQ = el.value; S.admActPick = null;
      const redraw = () => { const m = model(), rows = $("#admActRows"), out = $("#admActOut"), go = $('#admActBub [data-act="adm-act-go"]');
        if (rows) rows.innerHTML = actRowsHtml(m); if (out) out.innerHTML = actOutHtml(m); if (go) go.disabled = !pickName(m) || !!S.admActBusy; };
      redraw();
      findSoon(el.value, (r) => { S.admActFound = r; if (S.screen === "admin" && S.admAct && S.admAct.kind === "co-add") redraw(); });
    }
  });
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || S.screen !== "admin" || S.cover) return;
    if (S.admAct) { e.preventDefault(); actClose(); } else if (S.admOpen) { e.preventDefault(); close(); }
    else if (S.admSeats) { e.preventDefault(); seatsClose(); }
  });
  document.addEventListener("mousedown", (e) => {
    if (S.screen !== "admin") return;
    const t = e.target, at = (sel) => !!(t && t.closest && t.closest(sel));
    if (S.admAct && !at("#admActBub") && !at("[data-adm-act-anchor]") && !at('[data-act="adm-find-pick"]')) { actClose(); return; }
    if (S.admRing) { S.admRing = null; document.querySelectorAll("#main .ax-ringed").forEach((r) => r.classList.remove("ax-ringed")); }
    if (!S.admOpen) return;
    if (at("#admBub") || at('[data-act="adm-open"]') || at('[data-act="adm-pick"]')) return;
    close();
  }, true);
  function findPick(v) {
    if (S.admFindPick === v) return;
    S.admFindPick = v;
    if (S.admAct && (S.admAct.kind === "remove" || S.admAct.kind === "release")) S.admAct = null;
    paintAdmin();
  }
  function close() {
    S.admOpen = null; S.admPick = null; S.admQ = ""; S.admSaid = null;
    paintAdmin();
  }
  /** The person's act opened from what was pressed or from a list's menu: the team's bubble, and another act's, close first. */
  function actOpen(kind, anchor, person) {
    S.admOpen = null; S.admPick = null; S.admQ = ""; S.admSaid = null;
    S.admAct = { kind, anchor, person: person || "" }; S.admActEnd = false;
    S.admActQ = ""; S.admActFound = null; S.admActPick = null; S.admActSaid = null;
    paintAdmin();
    const q = $("#admActBub [data-adm-act-q]");
    if (q) q.focus();
  }
  /** A team's own bubble opened, never shut by a second asking. */
  function teamOpen(team) {
    if (S.admOpen === team) return;
    S.admOpen = team; S.admPick = null; S.admQ = ""; S.admSaid = null; S.admAct = null;
    paintAdmin();
  }
  function seatsClose() {
    S.admSeats = null; S.admSeatPick = null; S.admFindQ = ""; S.admFound = null; S.admFindPick = null;
    paint();
  }
  function actClose() {
    S.admAct = null; S.admActQ = ""; S.admActFound = null; S.admActPick = null; S.admActSaid = null; S.admActEnd = false;
    paintAdmin();
  }
  /** Whom Sign out everywhere is open on: from a chip, the member on its team; from a row, the person found. Null once they are gone. */
  function outWho(m, a) {
    if (a.anchor.indexOf("so-chip:") === 0) {
      const t = m.teams.find((x) => x.members.some((p) => p && p.person === a.person));
      const p = t ? t.members.find((x) => x && x.person === a.person) : null;
      return p ? { chip: true, x: p, name: p.name || p.address || "", team: teamShown(t) } : null;
    }
    const x = whoOf(a.person);
    return x ? { chip: false, x, name: x.name || x.address || "", team: "" } : null;
  }
  /* THE ONE PLACE AN ACT ON ONE PERSON IS ASKED: one at a time; answered, the bubble closes and the seats are read again, and a removal reads
     the teams and the search again too; refused, the refusal is said in the bubble and nothing changed. */
  async function actPress() {
    const a = S.admAct;
    if (!a || S.admActBusy || !API) return;
    const pick = S.admActPick || "";
    const shown = shownRef();
    const run = a.kind === "co-add" ? () => API.licenceCoadminAdd(pick.charAt(0) === "@" ? { address: pick.slice(1) } : { person: pick }, shown)
      : a.kind === "co-remove" ? () => API.licenceCoadminRemove(a.person, shown)
        : a.kind === "transfer" ? () => API.licenceTransfer(pick, shown)
          : a.kind === "take" ? () => API.licenceTake(shown)
          : a.kind === "remove" ? () => API.licencePersonRemove(a.person, shown)
            : a.kind === "release" ? () => API.licenceSeatFree(a.person) : null; /* plant:adm-act-run */
    const out = a.kind === "signout" ? () => API.licencePersonSignout(a.person, shown) : null; /* plant:adm-signout-run */
    const go = run || out;
    if (!go || ((a.kind === "co-add" || a.kind === "transfer") && !pick)) return;
    S.admActBusy = true; S.admActSaid = null; S.admActEnd = false;
    paintAdmin();
    let r = null;
    try { r = await go(); } catch { r = null; } finally { S.admActBusy = false; }
    /* Any Sign out everywhere, refused or answered, may have dropped a dead sign-in: whether one is still kept is read again, so the line
       that a browser sign-in comes first stands from the next press. */
    if (a.kind === "signout" && API.licence) { const l = await API.licence().catch(() => null); if (l && !l.error && S.lic) S.lic.signinKept = l.signinKept === true; } /* plant:adm-signout-kept-again */
    if (!r || r.error) {
      const why = r && r.said ? r.said.why : "";
      /* Not known whether the service made it: the lists are read again, and the bubble says what that showed. */
      if (!r || why === "unknown") {
        if (a.kind === "signout") S.admActSaid = noTrace();
        else {
          const q = String(S.admFindQ || "").trim();
          if ((a.kind === "release" || a.kind === "remove") && q.length >= FIND_MIN) { const again = await findAsk(q); if (S.admAct === a) S.admFound = again; }
          if (a.kind === "remove" || a.kind === "take") await admLoad(); else await leadSeatsLoad();
          S.admActSaid = readAgain() ? notConfirmed(a.kind) : notRead();
          S.admActEnd = true;
        }
        if (S.screen === "admin") paint();
        return;
      }
      S.admActSaid = errOf(r) || T("Cannot reach the licence service.");
      if (REFUSED_FOR_GOOD.has(why)) S.admActEnd = true;
      if (S.screen === "admin") paintAdmin();
      /* A Remove refused: the person may have changed meanwhile (made a co-administrator elsewhere), so the people found are read again and
         an action no longer theirs is not offered (ownership 9). */
      if (a.kind === "remove") { /* plant:adm-remove-refused-find */
        const q = String(S.admFindQ || "").trim();
        if (q.length >= FIND_MIN) { const again = await findAsk(q); if (S.admAct === a) { S.admFound = again; if (S.screen === "admin") paintAdmin(); } }
      }
      return;
    }
    S.admAct = null; S.admActQ = ""; S.admActFound = null; S.admActPick = null;
    if (a.kind === "remove") {
      S.admFindPick = null;
      const q = String(S.admFindQ || "").trim();
      S.admFound = q.length >= FIND_MIN ? await findAsk(q) : null;
      await admLoad();
    } else if (a.kind === "take") {
      await admLoad();
    } else if (a.kind === "release") {
      const q = String(S.admFindQ || "").trim();
      if (q.length >= FIND_MIN) S.admFound = await findAsk(q);
      await leadSeatsLoad();
    } else await leadSeatsLoad();
    if (S.screen === "admin") paint();
  }

  /** The tab's own load: the teams, and the seats beside them, then the page again. Only the latest load lands. */
  let loads = 0;
  async function admLoad() {
    const n = ++loads;
    let r = null;
    if (API && API.licenceTeams) [r] = await Promise.all([API.licenceTeams(), leadSeatsLoad()]);
    if (n !== loads) return;
    S.admTeams = r && !r.error && Array.isArray(r.teams) && !r.reason ? { teams: r.teams, more: r.more === true, key: teamsKey() } : { teams: [], unknown: true, error: (r && (r.reason || r.error)) || "unread" };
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
      const why = r && r.said ? r.said.why : "";
      S.admSaid = { team, said: errOf(r) || T("Cannot reach the licence service."), end: REFUSED_FOR_GOOD.has(why) };
      await admLoad(); /* plant:adm-refused-reread */
      if (!r || why === "unknown") S.admSaid = { team, said: readAgain() ? notConfirmed("") : notRead(), end: true };
      if (S.screen === "admin") paintAdmin();
      return r;
    }
    if (here) { S.admSaid = null; S.admPick = null; S.admQ = ""; }
    if (Array.isArray(r.teams) && !r.reason) S.admTeams = { teams: r.teams, more: r.more === true, key: teamsKey() };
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
    const unknown = !r || (r.said && r.said.why === "unknown");
    if (!r || r.error) S.admAdminSaid = errOf(r) || T("Cannot reach the licence service.");
    await leadSeatsLoad();
    if (unknown) S.admAdminSaid = readAgain() ? notConfirmed("") : notRead();
    if (S.screen === "admin") paint();
  }

  const ADMIN_ACTS = {
    /* A person's act opened from what was pressed: the team's bubble, and another act's, close first. */
    "adm-act-open": (el) => {
      const kind = el.getAttribute("data-v"), anchor = el.getAttribute("data-adm-act-anchor") || "";
      if (S.admAct && S.admAct.anchor === anchor) return actClose();
      actOpen(kind, anchor, el.getAttribute("data-p") || "");
    },
    "adm-seats-open": () => {
      S.admSeats = { n: SEAT_PAGE }; S.admSeatPick = null; S.admOpen = null; S.admPick = null; S.admAct = null; S.admRing = null;
      S.admFindQ = ""; S.admFound = null; S.admFindPick = null;
      paint();
      const main = $("#main");
      if (main) main.scrollTop = 0;
    },
    "adm-seats-close": () => seatsClose(),
    "adm-seat-pick": (el) => seatPick(el.getAttribute("data-v")),
    "adm-teams-again": () => admLoad(),
    "adm-seats-again": async () => {
      if (S.admSeatsReading) return;
      S.admSeatsReading = true; paintSeatRows();
      try { await leadSeatsLoad(); } finally { S.admSeatsReading = false; }
      if (S.screen === "admin") paintAdmin();
    },
    /* The chip under Needs a decision brings Who may take a seat into view, the hand on its choice. */
    "adm-who-show": () => {
      const box = $("#admWho");
      if (!box) return;
      box.scrollIntoView({ block: "nearest" });
      const on = box.querySelector('[role="radio"][aria-checked="true"]');
      if (on) on.focus({ preventScroll: true });
    },
    "adm-act-pick": (el) => { S.admActPick = el.getAttribute("data-v"); paintAdmin(); },
    "adm-act-close": () => actClose(),
    "adm-act-go": () => actPress(),
    /* A person found, chosen: their acts show on their row. */
    "adm-find-pick": (el) => findPick(el.getAttribute("data-v")),
    "adm-lic": () => { S.admLics = !S.admLics; paintAdmin(); },
    /* A licence chosen: kept on this computer by the shell, and the tab read afresh for it. */
    "adm-lic-pick": async (el) => {
      const v = el.getAttribute("data-v");
      S.admLics = false;
      const r = API && API.licenceChoose ? await API.licenceChoose(v) : null; /* plant:adm-lic-pick */
      if (r && !r.error && S.lic) { S.lic.administers = r.administers; S.lic.adminLicence = r.adminLicence; }
      S.admTeams = null; S.admOpen = null; S.admPick = null; S.admSeats = null; S.admSeatPick = null; S.admRing = null;
      S.admAct = null; S.admFindQ = ""; S.admFound = null; S.admFindPick = null;
      paint();
      await admLoad();
    },
    /* Names the transfer shown, by whom it is to, so one replaced since on another computer is not the one cancelled (ownership 19). */
    "adm-transfer-cancel": () => (isOwner() && API && API.licenceTransferCancel && S.licAdmin && S.licAdmin.transfer
      ? adminPress(() => API.licenceTransferCancel(S.licAdmin.transfer.to, shownRef())) : null), /* plant:adm-cancel-names */
    "adm-lapse-dismiss": (el) => (API && API.licenceLapseDismiss ? adminPress(() => API.licenceLapseDismiss(el.getAttribute("data-v"), shownRef())) : null),
    "adm-co-withdraw": (el) => (API && API.licenceCoadminWithdraw ? adminPress(() => API.licenceCoadminWithdraw(el.getAttribute("data-v"), shownRef())) : null),
    "to-admin": async () => {
      if (!adminOn()) return;
      adminTabIn();
      core.leave();
      S.screen = "admin"; S.err = null; S.admOpen = null; S.admPick = null; S.admQ = ""; S.admSaid = null;
      /* The tab keeps the bar's words while another is in front; its people are asked again for them. */
      S.admAct = null; S.admFindPick = null;
      if (S.admSeats) { S.admFindQ = ""; S.admFound = null; }
      S.admSeats = null; S.admSeatPick = null; S.admRing = null;
      if (barQ() && peopleOn()) findSoon(barQ(), (r) => { S.admFound = r; if (S.screen === "admin" && !S.admSeats && barQ()) paintAdmin(); });
      /* The teams last read for this licence and account show at once, marked stale, and are read again behind them (busyOn); a read of
         another licence's, or one that failed, is not shown, and the tab says it is reading until team/list answers. */
      S.admTeams = S.admTeams && !S.admTeams.error && S.admTeams.key === teamsKey() ? Object.assign({}, S.admTeams, { stale: true }) : null; /* plant:adm-stale */
      paint();
      await admLoad();
    },
    "adm-open": (el) => {
      const v = el.getAttribute("data-v");
      if (S.admOpen === v) return close();
      S.admOpen = v; S.admPick = null; S.admQ = ""; S.admSaid = null; S.admAct = null;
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

  /* The parts the new Administration page (ui/org-page.js) reads rather than writing them again. */
  const admParts = { ADDRESS_DAYS, PENDING_DAYS, REFUSED_FOR_GOOD, addressTyped, bindShortWords, dayOf, noTrace, notConfirmed, notRead, saidByDay, todayDay };
  return { ADMIN_ACTS, admBarInput, admParts, adminOn, admLoad, admPress, paintAdmin };
};
