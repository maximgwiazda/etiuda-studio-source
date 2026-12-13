"use strict";
/* SETTINGS AND SIGNING IN: the Settings screen tab and its Maintenance tab, Studio's sign-in door, Account and Buy, a team's standing
   on the relay, and About, with the acts only their markup writes. One function of the names of ui/app.js it reads, called once by
   ui/app.js before boot; the names it returns are bound there under their own, and SETTINGS_ACTS joins the act table. */

/* OUTSIDE THE FUNCTION, since ui/app.js writes doorButtonsWere too: classic scripts share their top-level declarations, so the two
   files hold one binding. */
/* The first button holds the focus when the door's buttons come (its first opening, or back after a wait), as the desk's door does;
   a focus already somewhere is left where it is. */
let doorButtonsWere = false;

(window.STUDIO_SCREENS = window.STUDIO_SCREENS || {}).settings = function (core) {
  const {
    $, ACTS, API, I, PREF_DEFAULTS, S, T, TOUR, aiHost, announce, applyAnimations, applyDensity, applyTheme, chordSaid, errOf,
    errText, esc, heldLinked, landOn, licenceSaid, loadProjects, localDay, localMinute, markHtml, monoSaid, monoVars, newerNote,
    newerOut, newerStands, onScreen, paint, paintAcctPop, paintCover, paintMain, paintNewPage, paintOverview, proxyAskHang,
    saidOn, saidOnIn, saidText, sayOnly, screenOpen, searchFold, seg, sizeAsk, teamName, tell, tourState, updateOffer,
    updateSeeHtml
  } = core;

  /* ---- SETTINGS, A SCREEN TAB OF SECTIONS (board 965, S1) ---------------------------------------------------------------
   *
   * Section pages with the section list beside them, no home of
   * tiles, one architecture for the desk and Studio. The selected
   * section uses Tint: the app's own accent laid into the row with a fine ring of it, the name bold and the
   * glyph in the accent, no spine. It is one class and two tokens in index.html (.sx-nav a.on, --sx-sel-bg, --sx-sel-ring),
   * so a later choice swaps it whole.
   *
   * EVERY ROW TODAY'S SETTINGS COVER HELD IS HERE ONCE, in the section the plan names: the Library's folder and the
   * interface language in General, the theme in Appearance, the signing key and the licence in Teams and keys, Clear
   * local memory in Data and defaults, the About and the tour in About. tests/screen-tabs.mjs
   * counts them. Each word is the copywriter's row for it or the one the row
   * already said; the section names and ledes are hers.
   *
   * A SECTION IS LISTED ONCE IT HOLDS A ROW. AI is hidden until an app has an AI setting, and the same
   * test keeps Layout, Keyboard shortcuts and Notifications out of the list until the rows that belong to them land;
   * S6, board 965 and 969); their names and ledes are here already, so those runs add rows and nothing else.
   *
   * THE SEARCH reads every listed row's words, its name, its line and its buttons, across the sections, and says the
   * copywriter's empty line where none matches. A section pressed lets it go; Escape clears it and never closes the tab.
   * The field is never rebuilt under the caret: the typing repaints the page beside it alone.
   */
  const SX_SECTIONS = [
    /* Account (board 980): who is signed in and the seat, first in the list; listed only where a sign-in provider is offered. */
    { id: "account", glyph: "user", name: () => T("Account"),
      lede: () => T("Who is signed in to this Studio, and the seat it holds."),
      rows: () => acctGroups().reduce((all, g) => all.concat(g.rows), []),
      groups: () => acctGroups() },
    { id: "general", glyph: "settings", name: () => T("General"),
      lede: () => T("The language, the catalogs folder, and how Studio starts and closes."),
      rows: () => [sxLangRow(), sxRootRow(), sxReopenRow(), sxStartWinRow(), sxCloseHowRow(), sxFirstCloseRow()].filter(Boolean),
      groups: () => [
        { rows: [sxLangRow(), sxRootRow(), sxReopenRow()] },
        { head: T("Starting and closing"), rows: [sxStartWinRow(), sxCloseHowRow(), sxFirstCloseRow()].filter(Boolean) },
      ] },
    { id: "appearance", glyph: "theme-system", name: () => T("Appearance"),
      lede: () => T("How Studio looks and moves."), rows: () => [sxSizeRow(), sxThemeRow(), sxAnimationsRow()].filter(Boolean) },
    { id: "layout", glyph: "places", name: () => T("Layout"),
      lede: () => T("How the screen is laid out."), rows: () => [sxDensityRow()] },
    { id: "keys", glyph: "keyboard", name: () => T("Keyboard shortcuts"),
      lede: () => T("Every shortcut, and how to change it."), rows: () => sxKeysRows(),
      note: () => T("A shortcut can be an F key or a combination with Ctrl or Alt. Keys used for typing cannot be shortcuts."),
      noteHtml: () => '<span>' + esc(T("A shortcut can be an F key or a combination with Ctrl or Alt. Keys used for typing cannot be shortcuts.")) + '</span>'
        + sxBtn("reset-shortcuts", T("Reset shortcuts")) },
    { id: "notifications", glyph: "request", name: () => T("Notifications"),
      lede: () => T("What the app tells you, also while its window is closed."),
      rows: () => [sxNotesRow(), sxTrayBadgeRow(), sxNotifyProposalsRow(), sxNotifyRequestsRow()],
      groups: () => [
        { rows: [sxNotesRow(), sxTrayBadgeRow()] },
        { head: T("Tell me when"), rows: [sxNotifyProposalsRow(), sxNotifyRequestsRow()] },
      ] },
    { id: "teams", glyph: "sync", name: () => T("Teams and licence"),
      lede: () => T("This Studio's teams and its licence."), rows: () => [sxLicenceRow(), followedRowHtml()].filter(Boolean).concat(sxTechRows()),
      groups: () => [{ rows: [sxLicenceRow(), followedRowHtml()].filter(Boolean) }].concat(sxTechRows().length ? [sxTechGroup()] : []),
      note: () => T("A catalog's own team and invitations are on its Team screen, and its name, folder and languages in its Catalog details.") },
    { id: "ai", glyph: "external-link", name: () => T("AI service"),
      lede: () => T("Studio can use an AI service chosen by the organisation to import old replies, draft a card's other language, or draft a new card from a short description. Nothing is sent until the team leader starts a job and selects Send, and then only to the address below."),
      rows: () => sxAiRows() },
    { id: "data", glyph: "backup", name: () => T("Data and defaults"),
      lede: () => T("Default settings, and what Studio keeps on this computer."), rows: () => [sxResetRow()] },
    { id: "about", glyph: "info", name: () => T("About"),
      lede: () => T("The version and the licence."), rows: () => [aboutPageHtml()] },
  ];
  /* TECHNICAL DETAILS (by ruling, the relay and team id moved to one technical-details place in Settings,
     for support): last under Teams and keys, a group in the account groups' pattern (a head, a card of rows, a line under it), one row for
     each team this Studio leads on the relay, its relay address and its team id in monospace and selectable, and one Copy for support
     that puts every team's block on the clipboard as plain text. */
  const techTeams = () => (S.teams || []).filter((t) => t && t.led !== false && t.relay && (t.relay.url || t.relay.rt));
  const techValues = (t) => ({ url: String((t.relay && t.relay.url) || ""), id: String((t.relay && t.relay.rt) || t.id || "") });
  function sxTechRows() {
    return techTeams().map((t, i) => {
      const v = techValues(t);
      const line = (k, val) => '<div class="kline"><span class="spacer">' + esc(k) + ' <span class="mono sx-val" data-tech-val>' + esc(val) + "</span></span></div>";
      return sxRow("tech-" + i, "sync", teamName(t), "", "", line(T("Relay address"), v.url) + line(T("Team id"), v.id)); /* plant:tech-row */
    });
  }
  /** Every team's block as plain text, in the page's language, for a message to support. */
  const techText = () => techTeams().map((t) => { const v = techValues(t); return [teamName(t), T("Relay address") + ": " /* few-forms: a name, not a count */ + v.url, T("Team id") + ": " /* few-forms: a name, not a count */ + v.id].join(String.fromCharCode(10)); })
    .join(String.fromCharCode(10, 10));
  function sxTechGroup() {
    const copy = '<button class="btn sm si-copy" data-act="tech-copy" title="' + esc(T("Copies these details as plain text, to paste into a message to support.")) + '">' + I("copy")
      + '<span class="si-copy-l"><span>' + esc(T("Copy for support")) + "</span><span>" + esc(T("Copied")) + "</span></span></button>";
    return { headHtml: '<div class="si-sh" data-tech><h3>' + esc(T("Technical details")) + "</h3>" + copy + "</div>"
      + '<p class="si-under">' + esc(T("What support may ask for about a team.")) + "</p>", rows: sxTechRows() };
  }
  /** The sections that hold a row, in their order. */
  const sxListed = () => SX_SECTIONS.filter((x) => x.rows().length > 0);

  /** One row: its glyph, its name and line on the left, its control on the right, and anything under both. */
  function sxRow(k, glyph, title, hint, ctl, sub) {
    return '<div class="sx-row" data-row="' + esc(k) + '">' + I(glyph) + '<div class="t">'
      + (title ? "<b>" + esc(title) + "</b>" : "") + (hint ? "<small>" + esc(hint) + "</small>" : "") + "</div>"
      + '<div class="c">' + (ctl || "") + "</div>" + (sub ? '<div class="sx-sub">' + sub + "</div>" : "") + "</div>";
  }
  const sxBtn = (act, word, glyph) => '<button class="btn sm" data-act="' + act + '">' + (glyph ? I(glyph) : "") + esc(word) + "</button>";
  /* THE TWO LANGUAGE NAMES ARE THE ENGINE'S PRACTICE rather than its table: its own Interface language control labels each
     language in that language, so neither is translated and neither can be. */
  function sxLangRow() {
    return sxRow("lang", "translate", T("Interface language"), "",
      seg("set-lang", [["en", "English"], ["pl", "Polski"]], S.uiLang, "", T("Interface language")));
  }
  /* The Library's folder, renamed with the Library (row 80); "Change folder…" is the engine's own word for the act. */
  function sxRootRow() {
    return sxRow("root", "folder", T("Catalogs folder"), T("Where new catalogs are made."),
      (S.root ? '<span class="mono sx-val">' + esc(S.root) + "</span>" : '<span class="miss">' + esc(T("no folder chosen yet")) + "</span>")
      + sxBtn("pick-root", T("Change folder…"), "change"));
  }
  function sxStartWinRow() {
    if (!S.host || S.host.platform !== "win32") return "";
    const on = !!(S.host && S.host.loginItem && S.host.loginItem.openAtLogin);
    return sxRow("startwin", "forward", T("Start with Windows"),
      T("Etiuda Studio starts in the tray when this Windows account signs in."),
      seg("set-start-win", [["no", T("Off")], ["yes", T("On")]], on ? "yes" : "no", "", T("Start with Windows")));
  }
  function sxCloseHowRow() {
    const now = S.quitOnClose ? "quit" : "stay";
    return sxRow("closehow", "desks", T("When the window closes"),
      T("In the tray, Studio still receives proposals and requests to join."),
      seg("set-close-policy", [["stay", T("Stay in the tray")], ["quit", T("Quit")]], now, "", T("When the window closes")));
  }
  function sxFirstCloseRow() {
    const on = S.trayBubble !== false;
    return sxRow("firstclose", "forward", T("Show a notice at the first close"),
      T("After each start, a bubble over the tray icon shows that Etiuda Studio is still running. Don't show again in the bubble turns this off."),
      seg("set-tray-bubble", [["no", T("Off")], ["yes", T("On")]], on ? "yes" : "no", "", T("Show a notice at the first close")));
  }
  function sxNotesRow() {
    const on = S.trayNotes !== false;
    return sxRow("notes", "request", T("Notifications"),
      T("Notifications from Etiuda Studio, also while its window is closed."),
      seg("set-notifications", [["no", T("Off")], ["yes", T("On")]], on ? "yes" : "no", "", T("Notifications")));
  }
  function sxTrayBadgeRow() {
    const on = S.trayBadge !== false;
    return sxRow("traybadge", "awaiting", T("A count on the tray icon"),
      T("How much is waiting for an answer."),
      seg("set-tray-badge", [["no", T("Off")], ["yes", T("On")]], on ? "yes" : "no", "", T("A count on the tray icon")));
  }
  function sxNotifyProposalsRow() {
    const on = S.notifyProposals !== false;
    return sxRow("notifyproposals", "proposal", T("A team member sends a proposal"), "",
      seg("set-notify-proposals", [["no", T("Off")], ["yes", T("On")]], on ? "yes" : "no", "", T("A team member sends a proposal")));
  }
  function sxNotifyRequestsRow() {
    const on = S.notifyRequests !== false;
    return sxRow("notifyrequests", "desks", T("Someone requests to join a team"), "",
      seg("set-notify-requests", [["no", T("Off")], ["yes", T("On")]], on ? "yes" : "no", "", T("Someone requests to join a team")));
  }
  /* The size of everything, first in Appearance: a list of the shell's own steps named in percent, so the row keeps its width
     in All settings' narrow columns. */
  function sxSizeRow() {
    const steps = S.host && Array.isArray(S.host.sizeSteps) ? S.host.sizeSteps : null;
    if (!steps) return null;
    const now = String(S.size == null ? 100 : S.size);
    return sxRow("size", "expand", T("Size"), T("The size of everything in Etiuda Studio."),
      '<select class="field" data-act="set-size" aria-label="' + esc(T("Size")) + '">'
      + steps.map((p) => '<option value="' + p + '"' + (String(p) === now ? " selected" : "") + ">" + p + "%</option>").join("") + "</select>");
  }
  /* THE LINE UNDER THE THEME IS NOT A DESCRIPTION OF WHAT THE SCREEN SHOWS: Light and Dark are the things themselves; System
     names a setting that lives somewhere else entirely, and the engine prints exactly that line for exactly that reason. */
  function sxThemeRow() {
    const now = S.theme === "light" || S.theme === "dark" ? S.theme : "system";
    return sxRow("theme", "theme-system", T("Theme"), T("System follows this computer's setting."),
      seg("set-theme", [["light", T("Light")], ["dark", T("Dark")], ["system", T("System")]], now, "", T("Theme")));
  }
  function sxReopenRow() {
    const on = !S.prefs || (S.prefs.reopenTabs !== false && S.prefs.reopenLast !== false);
    return sxRow("reopen", "open-project", T("Reopen the last catalogs"), T("Catalog tabs open as they were left."),
      seg("set-reopen", [["no", T("Off")], ["yes", T("On")]], on ? "yes" : "no", "", T("Reopen the last catalogs")));
  }
  function sxAnimationsRow() {
    const on = !S.prefs || S.prefs.animations !== false;
    return sxRow("animations", "refresh", T("Animations"),
      T("The publish map, the opening and the turning mark. Off when the system asks for reduced motion."),
      seg("set-animations", [["no", T("Off")], ["yes", T("On")]], on ? "yes" : "no", "", T("Animations")));
  }
  function sxDensityRow() {
    const now = S.prefs && S.prefs.density === "compact" ? "compact" : "comfortable";
    return sxRow("density", "expand", T("Density"), T("How tall the rows are in tables and lists."),
      seg("set-density", [["comfortable", T("Comfortable")], ["compact", T("Compact")]], now, "", T("Density")));
  }
  function sxResetRow() {
    return sxRow("reset", "refresh", T("Reset defaults"),
      T("Restores every setting to its default and clears the Opened recently list, open catalog tabs, keyboard shortcuts and the tour."),
      sxBtn("reset-defaults", T("Reset defaults")));
  }
  function sxLicenceRow() { return sxRow("licence", "licence", T("Licence"), "", sxBtn("licence", T("Licence…"))); }
  /* The step the Settings row says. (The Overview's map said it too, until the canvas: a team's licence step on its card is a later build.) */
  function lapseStepLine(step) {
    if (step === "grace") return T("The team's licence has ended. Only the team leader can renew it."); /* plant:txpr-pr20 */
    if (step === "read-only") return T("The team's licence has ended. Updates are paused until the team leader renews it.");
    if (step === "gone") return T("Etiuda's service no longer holds the team's copy. Only the team leader can renew the licence.");
    if (step === "lapsed") return T("No new revision reaches this Studio until the team leader renews the licence.");
    return "";
  }
  /* The team's lapse, as a desk is told it: the step, the dates where the channel has them, and that renewal is
     the team's lead's. A Studio still joining is told it waits for that renewal. */
  function followLapseHtml(f) {
    const l = f && f.lapse;
    if (!l || typeof l.step !== "string" || !l.step) return "";
    /* A team the service ended, its members moved to another team leader: that line alone, with no licence dates and no renewal. */
    if (l.step === "ended") return '<div class="sx-line" data-lapse="ended">' + esc(T("This team has ended. Its members were moved to another team leader.")) + "</div>"; /* plant:follow-ended */
    const day = (ms) => Number.isSafeInteger(ms) ? localDay(ms) : "";
    const lines = [];
    if (f.state === "joining") {
      lines.push(T("Waiting for the team leader to renew the team's licence."));
    } else {
      const stepLine = lapseStepLine(l.step);
      if (stepLine) lines.push(stepLine);
    }
    const due = day(l.until), openUntil = day(l.readOnly), kept = day(l.swept);
    if (due) lines.push(T("The licence ended on {DATE}.", { DATE: due }));
    if (openUntil) lines.push(T("The team works until {DATE}.", { DATE: openUntil }));
    if (kept) lines.push(T("The team's copy is kept until {DATE}.", { DATE: kept }));
    return lines.map((line) => '<div class="sx-line">' + esc(line) + "</div>").join("");
  }
  /* THE FOLLOWED TEAM'S STATE MOVED (board 974, C1 (c)): the shell says so when its run's state changes, an admission above
     all. The state is read again, and a Settings page showing the team's row, its section or a search, says it at once, with
     no visit elsewhere and back; on any other screen the next visit shows it. */
  async function followChanged() {
    if (!API || !API.followState) return;
    let ans = null;
    try { ans = await API.followState(); } catch { ans = null; }
    if (!ans || ans.error) return;
    S.follow = ans.follow;
    if (S.screen === "settings" && !S.cover && (S.sx.sec === "teams" || S.sx.sec === "all" || String(S.sx.q || "").trim())) sxPagePaint();
    /* The Overview's second zone and a copy's chips read it too, so the home tab repaints where it shows the Overview. */
    let home = false;
    home = S.screen === "projects" && S.home === "overview" && !S.cover; /* plant:cz-repaint */
    if (home) { if (S.places) S.places.repaint = true; else paintOverview(true); }
  }
  function followedRowHtml() {
    const f = S.follow;
    if (!f) return "";
    const lead = T("Led by {NAME}", { NAME: f.leadName || "" });
    const conn = f.channel === "relay" ? T("the Etiuda relay") : T("a shared folder");
    /* {TEAM} is filled as the desk fills it, "{LEAD}'s team" or "Team" (the copywriter's note: the Polish opens on it). */
    const teamName = f.leadName ? T("{LEAD}'s team", { LEAD: f.leadName }) : T("Team");
    /* The team's relay refused this Studio's seat (the shell's seatAsk, src/member.mjs seatAskOf): the row asks for the sign-in and says
       why, in place of the wait for the lead or a quiet row. */
    let seatAsk = "";
    seatAsk = f.channel === "relay" && (f.state === "joining" || f.state === "following") ? String(f.seatAsk || "") : ""; /* plant:c6-row */
    const seatAskLine = seatAsk === "signin" ? T("This Studio has no licence. Sign in under Account to use a licence or start a trial.")
      : seatAsk === "renew" ? T("This account's sign-in needs renewing.")
      : seatAsk === "removed" ? T("Your organisation no longer gives this account access to Etiuda.") : "";
    let stateHtml = "";
    if (seatAskLine) {
      stateHtml = '<div class="sx-line" data-seat-ask>' + esc(seatAskLine) + "</div>";
    } else if (f.state === "joining" && f.lapse && f.lapse.step) {
      stateHtml = followLapseHtml(f);
    } else if (f.state === "joining") {
      stateHtml = '<div class="sx-line">' + esc(T("Waiting for the team leader to accept this Studio")) + "</div>";
    } else if (f.state === "not-reached") {
      stateHtml = '<div class="sx-line">' + esc(T("Out of reach from here")) + "</div>";
    } else if (f.state === "removed") {
      stateHtml = '<div class="sx-line">' + esc(T("This Studio is no longer on the team.")) + "</div>";
    } else if (f.state === "refused") {
      stateHtml = '<div class="sx-line">' + esc(T("The team leader declined this Studio's request to join.")) + "</div>";
    } else if (f.lapse && f.lapse.step) {
      stateHtml = followLapseHtml(f);
    }
    /* The team names a relay this build does not know (src/member.mjs fileElsewhere): one line, the copywriter's, the address never
       shown; the state and the catalogs stay as they were, and the line goes once the team names a known relay again. */
    let elsewhere = "";
    elsewhere = f.channel === "relay" && f.elsewhere === true ? '<div class="sx-line" data-elsewhere>' + esc(T("{TEAM} uses a service this Etiuda Studio does not support, so this Studio no longer receives its updates. Leave the team.", { TEAM: teamName })) + "</div>" : ""; /* plant:skr-row */
    /* The relay's socket does not get through on this network while the asking does (board 989): one line, its hover saying
       why and that nothing needs doing. Gone once the socket opens. */
    const notLive = !seatAskLine && f.notLive === true && f.channel === "relay" && (f.state === "following" || f.state === "joining")
      ? '<div class="sx-line" data-not-live title="' + esc(T("This network blocks the live connection. Studio checks for updates about once a minute instead."))
        + '">' + esc(T("On this network the team's updates arrive about once a minute, not live.")) + "</div>"
      : "";
    const waiting = !seatAskLine && f.channel === "relay" && f.state === "following" && Array.isArray(f.pending) && f.pending.length
      ? '<div class="sx-line" data-waiting-edition>' + esc(T("Waiting for the team leader to publish the first revision.")) + "</div>"
      : "";
    const catsHtml = (f.catalogs || []).map((c) => {
      const title = c.title || c.name || c.catalog || "";
      const rev = c.rev != null ? c.rev : "";
      const text = T("{TITLE}, rev {R}", { TITLE: title, R: String(rev) });
      const held = heldLinked(c.catalog, f.team);
      const act = held
        ? '<button class="btn sm" data-act="open" data-dir="' + esc(held.dir) + '">' + esc(held.name || held.dir) + "</button>"
        : '<button class="btn sm" data-act="follow-base-take" data-catalog="' + esc(c.catalog || "") + '">'
          + I("add") + esc(T("Make a linked copy")) + "</button>";
      return '<div class="sx-cat-row"><span>' + esc(text) + "</span> " + act + "</div>";
    }).join("");
    const sub = '<div class="sx-sub-body">'
      + '<div class="sx-meta">' + esc(lead) + " · " + esc(conn) + "</div>"
      + stateHtml
      + elsewhere
      + notLive
      + waiting
      + (catsHtml ? '<div class="sx-cats">' + catsHtml + "</div>" : "")
      + "</div>";
    return sxRow("follow", "sync", T("The team this Studio belongs to"), "",
      '<button class="btn sm" data-act="follow-leave-ask">' + esc(T("Leave the team")) + "</button>",
      sub);
  }
  /* ---- THE AI SERVICE (board 992, stage 3) ------------------------------------------------------------------------
   * The copywriter's words on the fields the shell's studio:ai-settings
   * answers: service, address, model and key, then the connection test. Nothing leaves the
   * computer by default; if the client plugs their own API into Etiuda, they are intentionally waiving this
   * privacy rule for their API. So with no service chosen the section says nothing is sent anywhere, and a field the
   * organisation set in Group Policy shows its value, cannot be changed, and says who can. The key is typed into a
   * password field, sent once to studio:ai-save and never shown back: the answer carries hasKey alone. A field is saved
   * when it is left (its change), as every other Settings row takes effect at once. The services' names are the vendors'
   * own and are not translated, as the two interface languages' names are not. */
  const AI_NAMES = { openai: "OpenAI", anthropic: "Anthropic", google: "Google Gemini", azure: "Azure OpenAI" };
  const aiName = (id) => AI_NAMES[id] || (id === "compatible" ? T("Another OpenAI-compatible service") : id);
  const aiManagedMark = (on) => (on ? '<span class="chip">' + esc(T("Set by the organisation")) + "</span>" : "");
  function sxAiRows() {
    if (!API || !API.aiSettings) return [];
    const a = S.ai || { provider: "", endpoint: "", address: "", model: "", hasKey: false, managed: {}, providers: [], said: [] };
    const m = a.managed || {};
    const noOrgService = !!(a.keyNoService || (m.key && !m.provider && !m.endpoint));
    const ids = (a.providers || []).map((p) => p.id);
    const opts = [["", T("None")]].concat(ids.map((id) => [id, aiName(id)]));
    const service = '<select class="field" data-act="ai-provider" aria-label="' + esc(T("Service")) + '"' + (m.provider ? " disabled" : "") + ">"
      + opts.map((o) => '<option value="' + esc(o[0]) + '"' + (o[0] === (a.provider || "") ? " selected" : "") + ">" + esc(o[1]) + "</option>").join("")
      + "</select>" + aiManagedMark(m.provider);
    const rows = [sxRow("ai-service", "external-link", T("Service"), a.provider ? "" : T("No AI service is set."), service)];
    if (!a.provider) {
      if (noOrgService) {
        rows.push(sxRow("ai-key", "key", T("Key"), T("Set by the organisation in Group Policy, where every user of this computer can read it."),
          aiManagedMark(m.key),
          '<div class="sx-line alert" data-ai-where>' + esc(T("The organisation has set an AI service key without naming the service, so it cannot be used. Its IT department can name it.")) + "</div>"
          + '<div class="sx-line" data-ai-managed>' + esc(T("The organisation's Etiuda administrator can change this.")) + "</div>"
          + (a.said || []).map((w) => '<div class="sx-line alert">' + esc(saidText(w.said || w.message)) + "</div>").join("")));
      }
      return rows;
    }
    const own = ((a.providers || []).find((p) => p.id === a.provider) || {}).endpoint || "";
    rows.push(sxRow("ai-address", "places", T("Address"),
      own ? T("Left empty, the service's own address is used: {URL}", { URL: own })
        : T("Needed for this service: the full https address the organisation gives for it."),
      '<input class="field mono" data-ai-f="endpoint" spellcheck="false" autocomplete="off" aria-label="' + esc(T("Address")) + '" value="'
        + esc(a.endpoint || "") + '"' + (own ? ' placeholder="' + esc(own) + '"' : "") + (m.endpoint ? " disabled" : "") + ">" + aiManagedMark(m.endpoint)));
    rows.push(sxRow("ai-model", "intent", T("Model"), T("The model's name exactly as the service lists it."),
      '<input class="field mono" data-ai-f="model" spellcheck="false" autocomplete="off" aria-label="' + esc(T("Model")) + '" value="'
        + esc(a.model || "") + '"' + (m.model ? " disabled" : "") + ">" + aiManagedMark(m.model)));
    /* A KEY GROUP POLICY SET IS NOT SEALED: it stands in the registry, where every user of the computer can read it (src/ai-policy.cjs
       reads it there), so its row says that and not the sealed key's line. Forget the key takes a kept key away (studio:ai-save's `forget`); it is not drawn for a policy key, which Studio
       cannot remove, nor where none is kept. Reset defaults and Clear local memory leave the service and its key, and say so. */
    rows.push(sxRow("ai-key", "key", T("Key"), m.key ? T("Set by the organisation in Group Policy, where every user of this computer can read it.")
      : T("Stored on this computer, encrypted for this Windows account, and never logged."),
      '<input class="field" type="password" data-ai-f="key" spellcheck="false" autocomplete="off" aria-label="' + esc(T("Key")) + '" value=""'
        + (a.hasKey ? ' placeholder="' + esc(T("A key is saved. A new one replaces it.")) + '"' : "") + (m.key ? " disabled" : "") + ">"
        + aiManagedMark(m.key)
        + (a.hasKey && !m.key ? '<button class="btn sm" data-act="ai-forget" title="' + esc(T("Removes the AI service's key from this computer."))
          + '">' + esc(T("Forget the key")) + "</button>" : "")));
    const t = S.aiTest, host = aiHost(a.address);
    const status = !t ? "" : t.state === "testing" ? '<div class="sx-line" data-ai-test>' + esc(T("Testing…")) + "</div>"
      : t.state === "ok" ? '<div class="sx-line" data-ai-test>' + monoSaid(T("Connected: {HOST} answered, model {MODEL}.",
          monoVars({ HOST: host, MODEL: a.model })), { HOST: host, MODEL: a.model }) + "</div>"
      : '<div class="sx-line alert" data-ai-test>' + esc(saidText(t.said)) + "</div>";
    const lines = (noOrgService ? '<div class="sx-line alert" data-ai-where>' + esc(T("The organisation has set an AI service key without naming the service, so it cannot be used. Its IT department can name it.")) + "</div>"
      : host ? '<div class="sx-line" data-ai-where>' + monoSaid(T("What a job sends goes to {HOST} and nowhere else.", monoVars({ HOST: host })), { HOST: host }) + "</div>" : "")
      + (S.aiKeyDropped ? '<div class="sx-line alert" data-ai-dropped>' + esc(T("The saved key belonged to the previous service or address and was removed. Enter a key for this one in the Key field.")) + "</div>" : "")
      + (m.provider || m.endpoint || m.model || m.key ? '<div class="sx-line" data-ai-managed>' + esc(T("The organisation's Etiuda administrator can change this.")) + "</div>" : "")
      + (a.said || []).map((w) => '<div class="sx-line alert">' + esc(saidText(w.said || w.message)) + "</div>").join("");
    rows.push(sxRow("ai-test", "refresh", "", "",
      '<button class="btn sm" data-act="ai-test" title="' + esc(T("Asks the model for a one-word answer. No catalog text is sent.")) + '"'
        + (t && t.state === "testing" ? " disabled" : "") + ">" + esc(T("Test the connection")) + "</button>",
      status + lines));
    return rows;
  }

  /* The Keyboard shortcuts section rows, populated from the StudioKeys registry (board 965, S4, S4b). */
  function sxKeysRows() {
    if (typeof StudioKeys === "undefined" || !StudioKeys.SHORTCUTS) return [];
    const cap = StudioKeys.captureState ? StudioKeys.captureState() : { id: null, slot: 1 };
    return StudioKeys.SHORTCUTS.map((d) => {
      const isListening1 = cap.id === d.id && cap.slot === 1;
      const isListening2 = cap.id === d.id && cap.slot === 2;
      const c1 = StudioKeys.scChord ? StudioKeys.scChord(d.id) : d.def;
      const c2 = StudioKeys.scChord2 ? StudioKeys.scChord2(d.id) : (d.def2 || null);
      const empty1 = !c1 || (!c1.code && !c1.key);
      const empty2 = !c2 || (!c2.code && !c2.key);
      const text1 = isListening1 ? T("Press keys…") : (empty1 ? T("none") : chordSaid(StudioKeys.formatChord(c1, d)));
      const text2 = isListening2 ? T("Press keys…") : (empty2 ? T("none") : chordSaid(StudioKeys.formatChord(c2, d)));

      const title1 = T("Click, then press the new combination");
      const title2 = T("An alternative: click, then press the key combo");

      const b1 = '<button type="button" class="btn sm mono sc-bind' + (isListening1 ? " listening" : "") + (empty1 ? " sc-empty" : "") + '" data-act="sc-bind" data-bind="' + esc(d.id) + '" data-slot="1" title="' + esc(title1) + '">' + esc(text1) + '</button>';
      const b2 = '<button type="button" class="btn sm mono sc-bind sc-alt' + (isListening2 ? " listening" : "") + (empty2 ? " sc-empty" : "") + '" data-act="sc-bind" data-bind="' + esc(d.id) + '" data-slot="2" title="' + esc(title2) + '">' + esc(text2) + '</button>';

      const ctl = '<div class="sc-binds">' + b1 + b2 + '</div>';
      return sxRow(d.id, d.glyph || "keyboard", T(d.label), d.hint ? T(d.hint) : "", ctl);
    });
  }

  function saveShortcuts() {
    if (typeof StudioKeys === "undefined" || !StudioKeys.getStoredOverrides) return;
    const out = StudioKeys.getStoredOverrides();
    if (API && API.shortcuts) {
      API.shortcuts(out);
    }
  }

  /** A row's words as the search reads them: what it says, its buttons included, folded for accent-free search. */
  const sxWords = (h) => searchFold(String(h).replace(/<[^>]*>/g, " ").replace(/&#39;/g, "'").replace(/&quot;/g, '"') /* plant:sx-fold-row */
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&").replace(/\s+/g, " "));

  /** A section's groups as its own page and the all-sections page both draw them. */
  function sxGroupsHtml(sec) {
    return sec.groups
      ? sec.groups().map((g) => '<div class="sx-group">' + (g.headHtml || (g.head ? '<h3>' + esc(g.head) + '</h3>' : '')) + '<div class="sx-card' + (g.cardCls ? " " + g.cardCls : "") + '">' + g.rows.join("") + '</div>' + (g.foot || "") + '</div>').join("")
      : '<div class="sx-group"><div class="sx-card">' + sec.rows().join("") + '</div></div>';
  }
  /** One section block inside the all-sections page: its heading opens that section alone. */
  function sxBlockHtml(s) {
    const note = s.note ? '<div class="sx-note">' + (typeof s.noteHtml === "function" ? s.noteHtml() : esc(s.note())) + "</div>" : "";
    return '<section class="sx-block" data-sec="' + esc(s.id) + '">'
      + '<h3><button type="button" data-act="sx-sec" data-v="' + esc(s.id) + '" title="' + esc(T("Opens this section alone")) + '">'
      + esc(s.name()) + "</button></h3>" + sxGroupsHtml(s) + note + "</section>";
  }

  /** The page beside the section list: the section's crumb, name, lede and rows, all sections, or what the search found. */
  function sxPageHtml() {
    const listed = sxListed();
    const err = S.err ? '<p class="lede alert" data-err>' + esc(errText()) + signInBeside() + "</p>" : "";
    const q = String(S.sx.q || "").trim();
    if (q) {
      const want = searchFold(q); /* plant:sx-fold-query */
      const found = want ? listed.map((x) => ({ x, rows: x.rows().filter((h) => sxWords(h).indexOf(want) >= 0) })).filter((f) => f.rows.length) : [];
      return '<div class="sx-crumb">' + esc(T("Settings")) + "</div>" + err
        + (found.length ? found.map((f) => '<div class="sx-group"><h3>' + esc(f.x.name()) + '</h3><div class="sx-card">'
            + f.rows.join("") + "</div></div>").join("")
          : '<p class="sx-none">' + esc(T("No setting matches this search.")) + "</p>");
    }
    if (S.sx.sec === "all") {
      return "<h2>" + esc(T("Settings")) + '</h2><p class="lede">' + esc(T("Every setting Studio has, on one page.")) + "</p>"
        + err + '<div class="sx-all">' + listed.map((s) => sxBlockHtml(s)).join("") + "</div>"; /* plant:sx-all-drop */
    }
    const sec = listed.find((x) => x.id === S.sx.sec) || listed[0];
    if (!sec) return err;
    return '<a class="sx-crumb sx-back" href="#settings" data-act="sx-all">' + esc(T("All settings")) + "</a><h2>" + esc(sec.name()) /* plant:sx-crumb-plain */
      + '</h2><p class="lede">' + esc(sec.lede()) + "</p>"
      + err + sxGroupsHtml(sec)
      + (sec.note ? '<div class="sx-note">' + (typeof sec.noteHtml === "function" ? sec.noteHtml() : esc(sec.note())) + "</div>" : "");
  }
  /** The Settings tab's whole page: the section list with its search, and the page beside it. */
  function settingsPageHtml() {
    onScreen("settings");
    const listed = sxListed();
    if (S.sx.sec !== "all" && !listed.some((x) => x.id === S.sx.sec) && listed[0]) S.sx.sec = listed[0].id;
    const searching = !!String(S.sx.q || "").trim();
    const maintChord = typeof StudioKeys !== "undefined" && StudioKeys.scChord ? StudioKeys.scChord("maintenance") : null;
    const maintDef = typeof StudioKeys !== "undefined" && StudioKeys.getShortcut ? StudioKeys.getShortcut("maintenance") : null;
    const maintIsDef = maintDef && maintChord && StudioKeys.chordsEqual(maintChord, maintDef.def);
    const maintText = maintChord && (maintChord.code || maintChord.key) ? (maintIsDef ? "Ctrl+Shift+M" : StudioKeys.formatChord(maintChord)) : "";
    return '<div class="sxp"><nav class="sx-nav" aria-label="' + esc(T("Settings")) + '"><div class="grp">' + esc(T("Settings")) + "</div>"
      + '<label class="sx-search">' + I("search") + '<input class="field" id="sxQ" type="search" autocomplete="off" placeholder="'
      + esc(T("Search settings")) + '" aria-label="' + esc(T("Search settings")) + '" value="' + esc(S.sx.q || "") + '"></label>'
      + "<a" + saidOn("page", !searching && S.sx.sec === "all") + ' data-act="sx-all" tabindex="0">' + I("facts") + "<span>" + esc(T("All settings")) + "</span></a>" /* plant:sx-all-row */
      + listed.map((x) => "<a" + saidOn("page", !searching && x.id === S.sx.sec) + ' data-act="sx-sec" data-v="' + x.id + '" tabindex="0">' /* plant:sx-all-two-marks */
        + I(x.glyph) + "<span>" + esc(x.name()) + "</span></a>").join("")
      + '<div class="sx-foot"><a class="sx-nav-link" data-act="to-screen" data-v="maintenance" tabindex="0" title="'
      + esc(T("Maintenance panel")) + '" aria-label="' + esc(T("Maintenance panel")) + '">'
      + I("settings") + '<span class="sx-name">' + esc(T("Maintenance")) + '</span>'
      + (maintText ? '<span class="sx-chord">' + esc(maintText) + '</span>' : '') + '</a></div>'
      + '</nav><div class="sx-page" id="sxPage">' + sxPageHtml() + "</div></div>";
  }
  /** The page beside the list alone, for the search's typing. */
  function sxPagePaint() {
    onScreen("settings");
    const page = $("#sxPage");
    if (!page) return paintMain();
    page.innerHTML = newerOut(sxPageHtml());
    const searching = !!String(S.sx.q || "").trim();
    const allLink = document.querySelector('.sx-nav a[data-act="sx-all"]');
    if (allLink) saidOnIn(allLink, "page", !searching && S.sx.sec === "all");
    Array.from(document.querySelectorAll(".sx-nav a[data-act=\"sx-sec\"]")).forEach((a) =>
      saidOnIn(a, "page", !searching && a.getAttribute("data-v") === S.sx.sec));
    announce();
  }
  /** The screen tab in front, painted into the work area. While saved data a newer Studio wrote stand, its acts that make or
   *  replace an identity are taken out and said, as on every screen and cover (newerOut, updates 2). */
  function paintScreenTab() {
    if (S.screen === "settings") $("#main").innerHTML = newerOut(settingsPageHtml());
    else if (S.screen === "maintenance") paintMaintenanceTab();
    else if (S.screen === "new") paintNewPage();
  }

  /* ---- the Maintenance tab (board 967, run S2) ------------------------------------------ */
  async function loadMaintenance() {
    if (S.mtLoading) return;
    S.mtLoading = true;
    try {
      /* S.mt is always set here: the tab asks again while it is empty, so a missing verb or a null answer would never end. */
      S.mt = API && API.maintenance ? (await API.maintenance()) || { error: "No API" } : { error: "No API" };
    } catch (e) {
      S.mt = { error: e && e.message ? e.message : String(e) };
    } finally {
      S.mtLoading = false;
    }
    if (S.screen === "maintenance") paintScreenTab();
  }

  function paintMaintenanceTab() {
    onScreen("maintenance");
    const main = $("#main");
    if (!main) return;
    /* A repaint keeps the page's place, so a control pressed low on it (Reset Studio) is still where its question hangs. */
    const was = main.querySelector(".mt-page"), top = was ? was.scrollTop : 0;
    main.innerHTML = newerOut(maintenancePageHtml(S.mt));
    const now = main.querySelector(".mt-page");
    if (now && top) now.scrollTop = top; /* plant:mt-keep-scroll */
    if (!S.mt && !S.mtLoading) loadMaintenance();
  }

  /* The Library tile's number is how many catalogs the library holds (health.catCount). The open-tab
     count stays on the readings row that already names it. libraryFolder is the path Studio would
     use, and projectsRoot always returns one, so a missing folder is health.library, not that path. */
  function catalogsHealth(d) {
    const n = d.health && d.health.catCount != null ? d.health.catCount : null;
    const state = d.health && d.health.library;
    if (n == null || (state !== "present" && state !== "missing")) return null;
    return state === "missing" ? T("catalogs: {N} · folder missing", { N: n }) : T("catalogs: {N} · folder present", { N: n });
  }

  function maintenanceReportText(data) {
    const d = data || {};
    const unav = T("unavailable");
    const notif = d.notifications === "unsupported" ? unav : (d.notifications === "supported" ? T("supported") : (d.notifications || unav));
    const win = d.window ? d.window.replace("(maximised)", T("(maximised)")) : unav;
    const start = (d.lastStart === "not recorded" ? T("not recorded") : (d.lastStart || unav));
    const crash = (d.lastCrash === "not recorded" ? T("not recorded") : (d.lastCrash || unav));
    const hStart = (d.health && d.health.lastStart)
      ? (d.health.lastStart === "not recorded" ? T("not recorded") : d.health.lastStart)
      : start;
    const hCrash = (d.health && d.health.lastCrash)
      ? (d.health.lastCrash === "not recorded" ? T("not recorded") : d.health.lastCrash)
      : crash;

    const hLib = catalogsHealth(d) || unav;

    let hKey = unav;
    /* The key travels with the person's account, so there is no backup copy to say. */
    if (d.health && d.health.signingKey) hKey = d.health.signingKey === "present" ? T("present") : d.health.signingKey;

    let hRelay = unav;
    if (d.health && d.health.relay) {
      if (d.health.relay.indexOf("out of reach") >= 0 || d.health.relay === "out-of-reach") {
        hRelay = T("relay out of reach");
      } else if (d.health.relay.indexOf("reachable") >= 0 || d.health.relay === "reachable") {
        hRelay = T("relay reachable");
      } else {
        hRelay = d.health.relay;
      }
    }

    let hBg = unav;
    if (d.health && d.health.background) {
      if (d.health.background === "stopped") {
        hBg = T("stopped");
      } else if (d.health.background === "running") {
        hBg = T("running");
      } else {
        hBg = d.health.background;
      }
    }

    const lines = [
      T("Etiuda Studio Maintenance Report"),
      "",
      T("Readings") + ":",
      ["- " + T("Version") + ":", (d.version || unav)].join(" "),
      ["- " + "Electron" + ":", (d.electron || unav)].join(" "),
      ["- " + "Windows" + ":", (d.windows || unav)].join(" "),
      ["- " + T("catalogs folder") + ":", (d.health && d.health.library === "present" ? T("present") : unav)].join(" "),
      ["- " + T("data folder") + ":", (d.dataFolder ? T("present") : unav)].join(" "),
      ["- " + T("open catalogs") + ":", (d.openCatalogs != null ? d.openCatalogs : unav)].join(" "),
      ["- " + T("teams") + ":", (d.teamsCount != null ? d.teamsCount : unav)].join(" "),
      ["- " + T("Team members") + ":", (d.teammatesCount != null ? d.teammatesCount : unav)].join(" "),
      ["- " + T("engine") + ":", (d.enginePin || unav)].join(" "),
      ["- " + T("spelling") + ":", (d.spelling || unav)].join(" "),
      ["- " + T("window") + ":", win].join(" "),
      ["- " + T("notifications") + ":", notif].join(" "),
      ["- " + T("local memory used") + ":", (d.localMemory || unav)].join(" "),
      ["- " + T("Last start") + ":", start].join(" "),
      ["- " + T("Last crash") + ":", crash].join(" "),
      "",
      T("Health") + ":",
      ["- " + T("Catalogs") + ":", hLib].join(" "),
      ["- " + T("Signing key") + ":", hKey].join(" "),
      ["- " + T("Relay") + ":", hRelay].join(" "),
      ["- " + T("Background work") + ":", hBg].join(" "),
      ["- " + T("Last start") + ":", hStart].join(" "),
      ["- " + T("Last crash") + ":", hCrash].join(" "),
    ];
    return lines.join("\n");
  }

  function maintenancePageHtml(data) {
    const d = data || {};
    const unav = T("unavailable");
    const libTile = catalogsHealth(d) || unav;
    const keyTile = d.keyPrint ? T("present") : unav;
    const relayTile = (d.health && d.health.relay && (d.health.relay.indexOf("out of reach") >= 0 || d.health.relay === "out-of-reach"))
      ? T("relay out of reach")
      : ((d.health && d.health.relay && (d.health.relay.indexOf("reachable") >= 0 || d.health.relay === "reachable")) ? T("relay reachable") : unav);
    const bgTile = (d.health && d.health.background === "stopped")
      ? T("stopped")
      : ((d.health && d.health.background) ? T("running") : unav);
    const startTile = (d.health && d.health.lastStart)
      ? (d.health.lastStart === "not recorded" ? T("not recorded") : esc(d.health.lastStart))
      : (d.lastStart ? (d.lastStart === "not recorded" ? T("not recorded") : esc(d.lastStart)) : unav);
    const crashTile = (d.health && d.health.lastCrash)
      ? (d.health.lastCrash === "not recorded" ? T("not recorded") : esc(d.health.lastCrash))
      : (d.lastCrash ? (d.lastCrash === "not recorded" ? T("not recorded") : esc(d.lastCrash)) : unav);

    const row = (lbl, val) => '<div class="mt-row"><span class="k">' + esc(lbl) + '</span><span class="v">' + (val || unav) + '</span></div>';
    const teamsVal = (d.teamsCount != null && d.teammatesCount != null)
      ? T("teams: {T} · team members: {N}", { T: d.teamsCount, N: d.teammatesCount })
      : unav;
    const startVal = d.lastStart ? (d.lastStart === "not recorded" ? T("not recorded") : esc(d.lastStart)) : unav;
    const crashVal = d.lastCrash ? (d.lastCrash === "not recorded" ? T("not recorded") : esc(d.lastCrash)) : unav;
    const winVal = d.window ? esc(d.window.replace("(maximised)", T("(maximised)"))) : unav;
    const notifVal = d.notifications === "unsupported" ? unav : (d.notifications === "supported" ? T("supported") : (d.notifications ? esc(d.notifications) : unav));

    return '<div class="mt-page">'
      + '<div class="mt-head">'
      + '<div class="mt-head-copy"><h1>' + esc(T("Maintenance")) + '</h1>'
      + '<p class="lede">' + esc(T("Diagnostics and repair.")) + '</p></div>'
      + '</div>'
      + '<div class="mt-strip">'
      + '<div class="mt-tile"><span class="mt-tile-k">' + esc(T("Catalogs")) + '</span><span class="mt-tile-v">' + esc(libTile) + '</span></div>'
      + '<div class="mt-tile"><span class="mt-tile-k">' + esc(T("Signing key")) + '</span><span class="mt-tile-v">' + esc(keyTile) + '</span></div>'
      + '<div class="mt-tile"><span class="mt-tile-k">' + esc(T("Relay")) + '</span><span class="mt-tile-v">' + esc(relayTile) + '</span></div>'
      + '<div class="mt-tile"><span class="mt-tile-k">' + esc(T("Background work")) + '</span><span class="mt-tile-v">' + esc(bgTile) + '</span></div>'
      + '<div class="mt-tile"><span class="mt-tile-k">' + esc(T("Last start")) + '</span><span class="mt-tile-v">' + esc(startTile) + '</span></div>'
      + '<div class="mt-tile"><span class="mt-tile-k">' + esc(T("Last crash")) + '</span><span class="mt-tile-v">' + esc(crashTile) + '</span></div>'
      + '</div>'
      + '<div class="mt-group">'
      + '<h3>' + esc(T("Readings")) + '</h3>'
      + '<div class="mt-card">'
      + row(T("open catalogs"), d.openCatalogs != null ? esc(String(d.openCatalogs)) : unav)
      + row(T("teams"), esc(teamsVal))
      + row(T("engine"), d.enginePin ? '<span class="mono">' + esc(d.enginePin) + '</span>' : unav)
      + row(T("spelling"), d.spelling ? esc(d.spelling) : unav)
      + row(T("window"), winVal)
      + row(T("notifications"), notifVal)
      + row(T("local memory used"), d.localMemory ? esc(d.localMemory) : unav)
      + row(T("Last start"), startVal)
      + row(T("Last crash"), crashVal)
      + row(T("catalogs folder"), d.libraryFolder ? '<span class="mono">' + esc(d.libraryFolder) + '</span>' : unav)
      + row(T("data folder"), d.dataFolder ? '<span class="mono">' + esc(d.dataFolder) + '</span>' : unav)
      + '</div>'
      + '</div>'
      + '<div class="mt-group">'
      + '<div class="mt-card">'
      + '<div class="mt-act-row">'
      + '<div class="t"><b>' + esc(T("Copy report")) + '</b><small>' + esc(T("Every reading above as text, for whoever helps.")) + '</small></div>'
      + '<div class="c"><button class="btn sm" data-act="copy-report">' + I("copy") + esc(T("Copy report")) + '</button></div>'
      + '</div>'
      + '<div class="mt-act-row">'
      + '<div class="t"><b>' + esc(T("Re-read the catalogs")) + '</b><small>' + esc(T("Reads every catalog's folder again, as at a start.")) + '</small></div>'
      + '<div class="c"><button class="btn sm" data-act="reread-library">' + I("change") + esc(T("Re-read")) + '</button></div>'
      + '</div>'
      + '<div class="mt-act-row">'
      + '<div class="t"><b>' + esc(T("Reset Studio")) + '</b><small>' + esc(T("Returns Studio to a fresh install, keeping the licence, the teams and the catalog folders.")) + '</small></div>'
      + '<div class="c"><button class="btn sm" data-act="reset-studio-ask">' + esc(T("Reset Studio")) + '</button></div>'
      + '</div>'
      + '</div>'
      + '</div>'
      + '<p class="mt-note">' + esc(T("Reset defaults is in Settings, under Data and defaults.")) + '</p>'
      + '</div>';
  }

  /* ---- the licence (board 936, S6) ---------------------------------------------------------------------------------------
   * A COVER OF ITS OWN, reached from Settings' foot beside the About, since Settings is at its height limit (the tour row's
   * note). It says what this Studio holds, as the shell reads it: the licence publishing acts on (the publish cover's own
   * line), the relay grant held for this key and the day it ends, which the lead sees nowhere else (the lead's-month review),
   * and when the quiet check last answered. Where nobody is signed in and a provider is offered, the way to a seat is the
   * door's Sign in; with none offered there is no way in from here. The words are the engineer's draft in both languages, for
   * the copywriter (ui/lang.js). */
  function licenceCoverHtml() {
    onScreen("licence");
    const n = S.lic || {}, l = n.licence || { status: "none" }, ds = studioDoorState(S);
    const row = (k, v, note, act) => '<div class="kv"><span class="k">' + esc(k) + '</span><div class="row2"><span class="v spacer">'
      + v + "</span>" + (act || "") + "</div>" + (note ? '<span class="n">' + note + "</span>" : "") + "</div>";
    const g = n.grant;
    const day = (iso) => aboutDay(iso) || String(iso || "");
    const relay = !g ? '<span class="miss">' + esc(T("Not open for this Studio")) + "</span>"
      : g.paid ? esc(T("Open until {DATE}", { DATE: day(g.until) }))
      : esc(T("Open until {DATE}, for the trial", { DATE: day(g.until) }));
    /* Activated before sign-in (shell/main.js signinMoved): said where a way to sign in stands beside it. */
    const moved = n.signinMoved === true ? T("Licences are now held by signing in. This Studio's licence file stays where it is but no longer counts: publishing needs this Studio signed in, and signing in brings the licence this account holds.") : "";
    const seat = ds.state === "first"
      ? '<div class="kv" data-lic-signin><div class="row2"><span class="v spacer">' + esc(moved || T("Not signed in")) + "</span>"
        + '<button class="btn sm" data-act="door-open">' + esc(T("Sign in")) + "</button></div>" + previewLine() + "</div>" : "";
    const licLine = ds.state !== "none" && l.status === "none" ? "" : licenceSaid(Object.assign({ file: null }, l)).v;
    return "<h2>" + esc(T("Licence")) + "</h2>"
      + '<div class="body">'
      + row(T("Licence"), esc(licLine))
      + row(T("The Etiuda relay"), relay, g ? esc(T("The quiet check renews it while the licence is paid.")) : "")
      + (Array.isArray(n.relayTeams) ? n.relayTeams.map(lapseRowHtml).join("") : "") /* plant:g2s-page-cover */
      + row(T("Checked"), n.checked ? esc(day(n.checked)) : '<span class="miss">' + esc(T("not yet")) + "</span>", "",
          n.by ? '<button class="btn sm" data-act="lic-check">' + I("restore") + esc(T("Check now")) + "</button>" : "")
      + (n.keyChanged ? '<div class="kv" data-key-changed><span class="n">' + esc(T("This Studio's licence was issued before its signing changed. Sign in again to renew it.")) /* plant:g2s-key-said */ + "</span></div>" : "")
      + (newerStands() ? '<div class="kv">' + newerNote() + "</div>" /* plant:u2-hold-licence */ : seat)
      + (S.err ? '<div class="kv" data-err><span class="n">' + esc(errText()) + signInBeside() + "</span></div>" : "")
      + "</div>"
      + '<div class="foot"><span class="spacer"></span>'
      + '<button class="btn" data-act="cover-close">' + esc(T("Close")) + "</button></div>";
  }
  /* ---- SIGN-IN, THE PERSON'S OWN: Studio's door and Settings' Account (board 980) -------------------------------------
   * A Settings section called "Account" in both Desk and Studio allows managing the
   * sign-in, apart from the main sign-in door, and sign-in is the user's own in Studio.
   * Drawn as the designer's layout: door A with Not now, and
   * the Account section; where one of the rules and a picture disagree, the rule is built.
   * WITH NO PROVIDER CONFIGURED NONE OF THIS IS DRAWN: no door, no Account section, no rail line, no band button, and no way in
   * from the Licence cover (tests/sign-in.mjs si22).
   * NOTHING FROM THE PROVIDER IS SHOWN but its own name: the shell hands the page no token, name or address, and Studio keeps no
   * name of its own for a person, so the person is "Signed in with Microsoft"; other people are shown by the name and address the
   * licence service keeps of them, and no code is shown anywhere (board 1017).
   * A MOMENT THAT CANNOT BE DONE is the heading of the place that asked, its state and the way on the line under it, then the act:
   * no dialog, toast or notice box anywhere. "Sign out" is in Account alone, and "Use another account" is on the door alone, where the seat has ended or an administrator signed in.
   * The words are the copywriter's (ui/lang.js); the few she has not worded are marked where they are drawn. */
  /* A COMPANY PROXY'S QUESTION (ui/proxy-ask.js): its words in the interface's language as each question opens. They are the
     desk's own placeholders, for the copywriter (ui/lang.js). */
  function proxyAskWords() {
    const was = onScreen("proxy");
    const w = { title: T("The network proxy asks for a sign-in"), again: T("The proxy asked again, so the user name or password may need another look."),
      user: T("User name"), pass: T("Password"), no: T("Not now"), yes: T("Sign in") };
    onScreen(was);
    return w;
  }
  /* "lab" is the sign-in lab's provider, offered only by a development Studio started with ETIUDA_SIGNIN_LAB (src/signin-lab.cjs);
     its name and button line are placeholders for the copywriter, never drawn for an installed Studio. */
  const SIGN_IN_NAMES = { microsoft: "Microsoft", google: "Google", lab: "Lab" };
  /* A MANAGED INSTALLATION (decision 49; the designer's layout, the copywriter's words): `policy` comes
     only where a value is set (shell/main.js managedShown), so unset every surface is today's. Managed, nothing to buy, try, switch or
     administer is drawn, absent and never greyed, and the shell refuses the same; no organisation's name is held, so "the organisation". */
  const policyOf = (n) => { const p = n && n.policy; return p && typeof p === "object" && p.any === true ? p : null; };
  const managedOn = (n = S.lic) => { const p = policyOf(n); return !!p && p.managed === true; };
  const sharedOn = () => managedOn() && policyOf(S.lic).shared === true;
  /* Only work accounts: where the policy took personal accounts away, by AllowPersonalAccounts 0 or by Managed. */
  const workOnly = () => { const p = policyOf(S.lic); return !!p && p.personal === false; };
  /** Whether this person may act as the licence's owner here: never on a managed computer (the shell holds the same). */
  const ownerOn = () => !!(S.lic && S.lic.signinOwner === true) && !managedOn(); /* plant:mp-page-owner */
  const MANAGED_REFUSED = ["signin-org", "signin-tenant"];
  const MANAGED_NO_ROLE = ["signin-no-licence", "no-role"];
  /** The organisation's refusal on a managed computer, or its account with no role: [heading, line], or null for any other fact. */
  function managedFact(f) {
    if (MANAGED_REFUSED.indexOf(f.why) >= 0) {
      const contact = policyOf(S.lic) ? String(policyOf(S.lic).contact || "") : "";
      /* SupportContact as written; Studio says nothing of a catalog, which is the desk's line. */
      return [T("Your organisation has not given this account access to Etiuda."),
        contact ? T("To ask for access: {CONTACT}.", { CONTACT: contact }) : T("Its IT department can: asking them to assign the account is enough.")];
    }
    if (MANAGED_NO_ROLE.indexOf(f.why) >= 0) return [T("This account has no Etiuda role in its organisation, so it holds no seat."),
      T("Its IT department assigns the roles.")];
    return null;
  }
  /** The organisation's name as its signed licence carries it, or "" where none is held, when each sentence says "the organisation". */
  const orgName = () => { const l = S.lic && S.lic.licence; return l && typeof l.org === "string" ? l.org.trim().slice(0, 200) : ""; }; /* plant:mp-org */
  /** Who decides, under the identity: the organisation, by name where the licence gives one, and on a shared computer that another of
   *  its people may sign in. */
  const managedSaid = () => { const ORG = orgName(); return (ORG ? T("{ORG} decides who uses Etiuda Studio here, and with which account. Its IT department can change that.", { ORG })
    : T("The organisation decides who uses Etiuda Studio here, and with which account. Its IT department can change that."))
    + (sharedOn() ? " " + (ORG ? T("A shared computer: another person may sign in here, with an account of {ORG}.", { ORG })
      : T("A shared computer: another person may sign in here, with an account of the organisation.")) : ""); };
  /** Whose accounts the provider `id` takes, as the Sign-in row and the caption say it, in the one of three states that holds: the
   *  tenant's work accounts (by the organisation's name where its licence gives one), any work account, or those it allows. */
  function workAccounts(id) {
    const p = policyOf(S.lic) || {}, ORG = orgName(), PROVIDER = SIGN_IN_NAMES[id] || "";
    if (p.tenant) return ORG ? T("{PROVIDER} · work accounts of {ORG}", { PROVIDER, ORG }) : T("{PROVIDER} · work accounts of the organisation", { PROVIDER });
    return p.personal === false ? T("{PROVIDER} · work accounts", { PROVIDER }) /* plant:mp-held-to */
      : T("{PROVIDER} · accounts the organisation allows", { PROVIDER });
  }
  /** The locked mark at a row's right: a setting the organisation holds, with no control drawn. */
  const lockedHtml = () => '<span class="tag si-lock" data-locked>' + I("lock") + esc(T("Set by your organisation")) + "</span>";
  /* The providers' own marks, as their sign-in buttons carry them: Microsoft's four squares and Google's G. */
  const SIGN_IN_MARKS = {
    microsoft: '<svg width="21" height="21" viewBox="0 0 21 21" aria-hidden="true" focusable="false"><rect x="1" y="1" width="9" height="9" fill="#f25022"/>'
      + '<rect x="11" y="1" width="9" height="9" fill="#7fba00"/><rect x="1" y="11" width="9" height="9" fill="#00a4ef"/>'
      + '<rect x="11" y="11" width="9" height="9" fill="#ffb900"/></svg>',
    google: '<svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true" focusable="false">'
      + '<path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>'
      + '<path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>'
      + '<path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>'
      + '<path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>',
  };
  /** The providers offered, by name alone; none until a client id is configured. */
  function signInOffered() {
    const ids = S.lic && Array.isArray(S.lic.signIn) ? S.lic.signIn : S.host && Array.isArray(S.host.signIn) ? S.host.signIn : [];
    return ids.filter((id) => SIGN_IN_NAMES[id]);
  }
  /* THE SIGN-IN PREVIEW (shell/main.js signInOffer): every sign-in surface drawn carries the copywriter's line in the screen itself,
     never in a hover (tests/sign-in.mjs si51). */
  const signInPreviewing = () => !!(S.host && S.host.signinPreview) && signInOffered().length > 0;
  const previewLine = () => (signInPreviewing() ? '<p class="si-cap si-preview" data-signin-preview><b>' + esc(T("Preview only.")) + "</b> <span>"
    + esc(T("Sign-in is not set up yet, so nothing here is sent.")) + "</span></p>" : "");
  const signedIn = () => signInOffered().length > 0 && !!(S.lic && S.lic.by === "signin" && SIGN_IN_NAMES[S.lic.provider]);
  /* An administrator of a licence whose seats follow Entra, signed in and holding no seat (decision 49): Account is the licence's
     card, and every paid act waits as it does for a Studio nobody signed in to. */
  const adminIn = () => signInOffered().length > 0 && !!(S.lic && S.lic.by === "admin" && S.lic.admin && SIGN_IN_NAMES[S.lic.provider]);
  const signedWith = () => T("Signed in with {PROVIDER}", { PROVIDER: (S.lic && SIGN_IN_NAMES[S.lic.provider]) || "" });
  /* THE ACCOUNT ITSELF (shell/main.js licenceNow, accountName and picture), wherever Studio stands for the person signed in: the band's
     account button, its panel and Settings' Account. Its picture where the provider has one, else the initial of its full name, else the
     person mark; never a provider's mark. The full name heads the card, "Signed in with ..." under it; with none kept, that line alone. */
  const acctName = () => (S.lic && typeof S.lic.accountName === "string" ? S.lic.accountName.trim() : "");
  function acctAvHtml(cls, off) {
    const n = S.lic || {}, name = acctName();
    const pic = typeof n.picture === "string" && /^data:image\/(?:jpeg|png|gif|webp);base64,[A-Za-z0-9+\/]+=*$/.test(n.picture) ? n.picture : ""; /* plant:st-av-picture */
    const c = "si-av" + (cls ? " " + cls : "") + (off ? " off" : "");
    if (pic) return '<span class="' + c + ' pic" aria-hidden="true"><img src="' + esc(pic) + '" alt=""></span>';
    return '<span class="' + c + '" aria-hidden="true">' + (name ? esc(Array.from(name)[0].toLocaleUpperCase()) : I("user")) + "</span>"; /* plant:st-av-initial */
  }
  /** The card's who: [the bold line, the line under it], the account's full name over "Signed in with ...", or that line alone. */
  const acctWho = (said) => (acctName() ? [acctName(), said] : [said, ""]); /* plant:st-account-name-card */
  /* No screen shows, asks, copies or sends a code to sign in by (BOARD 1017, by ruling). A person is shown by the name and address their provider gave;
     following the designer's layout and the copywriter's words. */
  const whoHtml = (name, address) => '<span class="si-who">' + (name ? "<b>" + esc(name) + "</b>" : "")
    + (address ? '<span class="ad">' + esc(address) + "</span>" : "") + "</span>";
  /** Whether text has an email address's shape, as the service reads one (core.mjs addressOf). */
  const addressShaped = (v) => { const a = String(v || "").trim(); return a.length <= 254 && /^[^\s@\x00-\x1f\x7f]{1,64}@[^\s@\x00-\x1f\x7f]+\.[^\s@\x00-\x1f\x7f.]+$/.test(a); };
  /** What the provider says of a person, as three facts, and the line above them, for the Confirm row (the sheet's violet row). */
  function confirmSub(c, member) {
    const prov = SIGN_IN_NAMES[c.provider] || "";
    /* On the Team page's Waiting, the copywriter's short line, then who the account says they are; the address invited heads the row. */
    if (member) {
      const who = [c.name || "", c.account === "work" && c.domain ? c.domain : ""].filter((x) => !!x);
      return '<span class="si-said">' + esc(prov ? T("Address not verified by {PROVIDER}. Account details:", { PROVIDER: prov }) : T("Address not verified. Account details:")) + "</span>" /* plant:tp-unverified */
        + (who.length ? '<span class="si-facts" data-confirm-facts>' + who.map((x) => "<span>" + esc(x) + "</span>").join("") + "</span>" : "");
    }
    const line = member ? ""
      : T("{PROVIDER} does not vouch for this address, so the seat is taken only once you confirm this is the colleague you named. What {PROVIDER} says of the account:", { PROVIDER: prov });
    /* A work account's verified domain, where the provider gives one (Microsoft's xms_edov, Google's hd), stands beside the account kind, so two
       people claiming one address can be told apart. */
    const facts = [c.name ? T("Name {PERSON}", { PERSON: c.name }) : "", prov ? T("Signed in with {PROVIDER}", { PROVIDER: prov }) : "",
      c.account === "personal" ? T("Account personal, not an organisation's") : c.account === "work" ? T("Account an organisation's") : "",
      c.account === "work" && c.domain ? c.domain : ""].filter(Boolean);
    return '<span class="si-said">' + esc(line) + "</span>" + (facts.length ? '<span class="si-facts" data-confirm-facts>' + facts.map((x) => "<span>" + esc(x) + "</span>").join("") + "</span>" : "");
  }
  /** The door's one state from S.lic, S.host and whether someone is signed in: "none" (works or no provider offered),
   *  "first", "trial-over", "admin", or "stopped-other", with the facts the door, the Seat row and the Licence cover read. */
  function studioDoorState(st = S) {
    const n = (st && st.lic) || null, h = (st && st.host) || null;
    const ids = n && Array.isArray(n.signIn) ? n.signIn : h && Array.isArray(h.signIn) ? h.signIn : [];
    const offered = ids.filter((id) => SIGN_IN_NAMES[id]);
    const l = (n && n.licence) || null;
    const status = l && typeof l.status === "string" ? l.status : "none";
    const by = n && typeof n.by === "string" ? n.by : null;
    const isSignedIn = offered.length > 0 && by === "signin" && !!(n && SIGN_IN_NAMES[n.provider]);
    const isAdmin = offered.length > 0 && by === "admin" && !!(n && n.admin && SIGN_IN_NAMES[n.provider]);
    const works = n && typeof n.works === "boolean" ? n.works
      : (isSignedIn && (!l || status === "trial" || status === "active" || status === "held"));
    const trials = n && n.trials && typeof n.trials === "object" ? n.trials : null;
    const tr = l && l.trial && typeof l.trial === "object" ? l.trial : null;
    const toDay = (v) => (typeof v === "number" && Number.isFinite(v) ? new Date(v).toISOString().slice(0, 10) : typeof v === "string" ? v : "");
    const studioEnd = (trials && toDay(trials.studio)) || (tr && toDay(tr.until || tr.ends)) || ""; /* S-3 reads the nearest field */
    const deskEnd = (trials && toDay(trials.desk)) || ""; /* S-3 reads the nearest field */
    const until = (tr && toDay(tr.until || tr.ends)) || studioEnd || "";
    let day = 0;
    if (trials && Number.isFinite(Number(trials.day)) && Number(trials.day) > 0) {
      day = Math.max(1, Math.min(14, Math.round(Number(trials.day))));
    } else if (tr && (tr.ends || tr.until)) { /* S-3 reads the nearest field */
      const endMs = Number.isFinite(Number(tr.ends)) ? Number(tr.ends) : Date.parse(String(tr.until) + "T00:00:00Z");
      const nowMs = n && Number.isFinite(Number(n.now)) ? Number(n.now) : Date.now();
      if (Number.isFinite(endMs)) day = Math.max(1, Math.min(14, 14 - Math.round((endMs - nowMs) / 86400000)));
    }
    let state = "none";
    if (offered.length > 0 && !works) { /* plant:s3-door-state */
      if (isAdmin) state = "admin";
      else if (!isSignedIn) state = "first";
      else if (status === "trial-ended") state = "trial-over";
      else state = "stopped-other";
    }
    return { state, status, by, studioEnd, deskEnd, day, until, unusable: (l && l.unusable) || null,
      unseated: l && typeof l.unseated === "string" ? l.unseated : "" };
  }
  /** Whether the door stands in place of Overview whenever Studio does not work. */
  function doorShown() {
    if (S.screen !== "projects" || S.wiz) return false;
    return studioDoorState(S).state !== "none"; /* plant:s3-no-later */
  }
  /* Where a sign-in stopped, by the shell's reason: the step that carries the amber ring. Anything not named stopped at the last. */
  const SIGN_IN_STOPS = { unreached: 0, "signin-browser": 0, "signin-org": 1, "signin-refused": 1, "signin-state": 1, "signin-expired": 1, "signin-timeout": 1 };
  /** A sign-in that could not be done, as the heading and the line under it. `f` is S.signFail. */
  function signInFact(f) {
    const managed = managedOn() ? managedFact(f) : null;
    if (managed) return managed;
    if (f.why === "signin-preview") return [T("Sign-in is not set up yet, so nothing was sent. This is a preview."), ""];
    if (f.why === "unreached" && !signedIn()) return [T("The sign-in service could not be reached."),
      T("Nothing changed: this computer is not signed in, and Studio works as before.")];
    /* "Not allowed" is two states, each its own sentence (decision 20 (b)): the organisation's refusal at its provider, and the
       service having no seat or licence for the account. The lead seat's line leaves out the count, which no answer carries. */
    if (f.why === "signin-org") return [T("This account's organisation has not allowed Etiuda at its sign-in provider."),
      T("Its IT department can allow it; another account can be used meanwhile.")];
    /* No code in it (board 1017): the copywriter's line in place of the one that named it. */
    if (f.why === "signin-no-licence") return [T("No Etiuda licence has a seat for this account."),
      T("Signed in. A licence bought by this account, or a team leader's assignment or invitation to its email address, gives it a seat. Another account can be used instead.")];
    if (f.why === "signin-full") return [T("This licence has no free team leader seat."),
      T("The licence's owner can free one in Studio, from the Menu, under Settings, then Account.")];
    /* Another account than the one this computer's team licence belongs to, which is not named: the copywriter's words. */
    if (f.why === "signin-other-account") return [T("This computer's team licence belongs to another account."), T("Sign in with that account instead. To use this one here, first sign out, from the Menu, under Settings, then Account.")]; /* plant:other-account-fact */
    /* Signed in, but the token carries no Etiuda role (decision 49): the copywriter's sentence in its two halves. */
    if (f.why === "signin-no-role") return [T("This account has no Etiuda role in its organisation, so it holds no seat."),
      T("Its IT department assigns the roles.")];
    /* The Agent role without the Team leader's: the copywriter's words in their two sentences. */
    if (f.why === "signin-agent-role") return [T("This account has the Agent role in its organisation, and Studio is for team leaders."), /* plant:agent-role-fact */
      T("The organisation's IT department assigns the Team leader role to its Microsoft accounts.")];
    return [T("The sign-in did not finish."), saidText(f.said)];
  }
  /** The providers' buttons, stacked on the door, side by side in Account. */
  function signInButtons(row) {
    return '<div class="si-provs' + (row ? " row" : "") + '">' + signInOffered().map((id) => '<button class="si-p '
      + (id === "microsoft" ? "ms" : "g") + '" data-act="lic-signin" data-v="' + esc(id) + '"' + (S.signing ? " disabled" : "") + ">"
      + (SIGN_IN_MARKS[id] || "") + "<span>" + esc(id === "microsoft" ? T("Sign in with Microsoft") : id === "google" ? T("Sign in with Google")
      : T("Sign in with {PROVIDER}", { PROVIDER: SIGN_IN_NAMES[id] })) + "</span></button>").join("")
      + "</div>";
  }
  /** The line under the buttons naming the accounts each provider takes, for the providers offered. */
  function signInCaption() {
    if (workOnly()) return '<p class="si-cap" data-signin-work>' + signInOffered().filter((id) => id !== "lab").map((id) => esc(workAccounts(id))).join(" ") + "</p>"; /* plant:mp-personal-drawn */
    return '<p class="si-cap">' + signInOffered().filter((id) => id !== "lab").map((id) => esc(id === "microsoft" ? T("Microsoft: a work, school or personal account.")
      : T("Google: a Workspace or personal account."))).join(" ") + "</p>";
  }
  /* THE SIGN-IN'S COPY, the code's and the link's alike: "Copy" and "Copied" stacked in one cell, so the button keeps the wider
     label's width and nothing moves when "Copied" stands in for COPIED_MS after a copy the shell took (copiedOn). */
  const COPIED_MS = 1500;
  function signInCopyBtn(act) {
    return '<button class="btn sm si-copy" data-act="' + esc(act) + '">' + I("copy") + '<span class="si-copy-l"><span>' + esc(T("Copy"))
      + "</span><span>" + esc(T("Copied")) + "</span></span></button>";
  }
  /** The pressed Copy `el` reads "Copied" for COPIED_MS where the shell's answer `r` says it copied; true then. */
  function copiedOn(el, r) {
    if (!r || r.copied !== true || !el || !el.classList) return false;
    el.classList.add("done");
    clearTimeout(el.siCopied);
    el.siCopied = setTimeout(() => el.classList.remove("done"), COPIED_MS);
    return true;
  }
  /* THE SIGN-IN LINK while the browser is awaited (the handoff's section 8), last in the waiting state wherever it is drawn: the line
     in the preview line's form, then the link in a read-only field that never wraps, a click selecting all of it, and the code's own
     Copy. The shell sends it as the browser is asked (studio:signin-link); it leaves with the wait. */
  function signInLinkHtml(w) {
    if (!w || !w.link) return "";
    return '<div class="si-link" data-signin-link><p class="si-cap"><b>' + esc(T("Browser did not open?")) + "</b> <span>"
      + esc(T("Paste this link into a browser on this computer.")) + '</span></p><div class="si-link-row"><input class="field si-link-f" readonly'
      + ' spellcheck="false" autocomplete="off" data-act="signin-link-select" aria-label="' + esc(T("Paste this link into a browser on this computer."))
      + '" value="' + esc(w.link) + '">' + signInCopyBtn("signin-link-copy") + "</div></div>";
  }
  /** The shell's link for the sign-in this page is waiting on; nothing outside a wait. */
  function signInLinkTook(link) {
    if (!S.signing || typeof link !== "string" || !/^https:\/\/\S+$/.test(link)) return;
    S.signing.link = link;
    paint();
  }
  /* THE REFUSED LICENCE FILE: where Studio stops because the licence file it holds was refused, the door and Account's
     seat row name the file (its name, as the shell sends it), say why in plain words and say what to do. Words: the copywriter's.
     A literal T() in every arm. */
  /* THIS STUDIO'S OWN SEAT, HELD BUT NOT TAKEN: the shell's reason (licenceShown's `unseated`) as the door's and the Seat row's sentence,
     so a live trial or licence whose certificate this Studio does not take is never told it holds no licence. The copywriter's
     words. A literal T() in every arm; "" for any other reason. */
  function unseatedWords(why) {
    return why === "update" ? T("This account's seat needs a newer version of Studio, so catalogs cannot be opened. Install the latest version.") /* plant:unseated-update */
      : why === "refused" ? T("This account's seat on this computer could not be confirmed, so catalogs cannot be opened. Check now tries again.")
      : why === "expired" ? T("This account's seat on this computer has lapsed, so catalogs cannot be opened. Check now renews it.")
      : why === "key" ? T("Catalogs open again after a fresh sign-in on this computer.")
      : "";
  }
  function licenceRefusedWords(u) {
    const r = u && u.reason, file = u && typeof u.file === "string" ? u.file : "";
    const why = r === "nokey" ? T("this copy of Studio cannot check a licence yet") /* plant:lr-why */
      : r === "signature" ? T("its signature does not match its contents")
      : r === "format" ? T("it is a licence of a format this version does not read")
      : r === "revoked" ? T("the key that signed it has since been withdrawn by Etiuda")
      : r === "delegation" ? T("the key that signed it was not allowed to sign on the day it was issued")
      : r === "delegator" ? T("Etiuda never vouched for the key that signed it")
      : T("it cannot be read as a licence");
    const first = file ? T("The licence file {FILE} was refused: {WHY}.", { FILE: file, WHY: why }) /* plant:lr-file */
      : T("The licence file was refused: {WHY}.", { WHY: why });
    const next = r === "nokey" ? T("This needs a newer version of Studio. If none is available, write to contact@etiuda.dev.")
      : r === "format" ? T("Studio requests a licence this version can read each time it opens. If none arrives, write to contact@etiuda.dev.")
      : T("Signing in again requests a new licence. If it is refused too, write to contact@etiuda.dev with this message."); /* plant:lr-next */
    return first + " " + next;
  }
  /* THE DOOR: stands in place of Overview whenever Studio does not work (first opening, trial ended, administrator with no seat,
     or stopped for another reason); its tabs, chrome row and rail hidden (index.html). Drawn as the product designer's sign-in screens
     (the handoff's sections 1 and 1a) in the copywriter's words. THE LEFT stays the same through every first-run moment: the mark, the
     heading, the one line in ink, the rule of three computers and the press that opens what signing in does in place. THE RIGHT changes
     by moment: the providers' buttons; the browser's steps while it is out; a refusal, the service not reached or this computer's clock
     as one sentence over the same buttons, which are the retry (no Try again); offline, the sentence alone. A LATER RUN keeps the heading,
     says its moment in the line, and names the account with its acts on the right; the rule and the press are not drawn. Every control
     is the built one; the four new things are .dz-rule, .dz-more, .dz-full and the line in ink (index.html). */
  const DOOR_COMPUTERS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"'
    + ' aria-hidden="true" focusable="false"><rect x="2.5" y="5" width="12" height="8.5" rx="1.2"/><path d="M6 17h5M8.5 13.5V17"/><rect class="ic-a" stroke-width="2.1" x="16.5" y="8" width="5" height="10" rx="1"/></svg>';
  const doorChevron = (up) => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"'
    + ' aria-hidden="true" focusable="false"><path d="' + (up ? "M7 14l5-5 5 5" : "M7 10l5 5 5-5") + '"/></svg>';
  /** What signing in does, the points the press opens: four, or on a managed computer the first three of the managed list (the desk's
   *  fourth, on its computers, is the rule line here). The Polish ties "z działu IT" and "okresu próbnego" with no-break spaces (lang.js). */
  function doorPoints(managed) {
    if (managed) return [T("The sign-in is checked at etiuda.dev."), /* plant:door-managed-points */
      T("Team leaders and the organisation's Etiuda administrator see your name and work address. Without a role or team, both are deleted 30 days after the last sign-in."),
      T("The organisation holds the licence. Its IT department gives access by assigning an Etiuda role.")];
    return [T("The sign-in is checked at etiuda.dev."),
      T("The licence owner sees the account's name and email address. Other team leaders do not."),
      T("If the account has no licence, signing in starts a 14-day trial.")];
  }
  /** The left column: the heading, `line` in ink, and in a first-run moment the rule and the press (`S.doorMore` holds it open). */
  function doorLeft(line, first) {
    const managed = managedOn(), open = first && S.doorMore === true;
    const rule = managed ? T("One person, up to three computers. Shared computers count as one.") /* plant:door-managed-rule */
      : T("One person, on up to three computers.");
    return '<div class="l"><span class="mk">' + markHtml() + "</span><h1>" + esc(T("Sign in to Etiuda Studio")) + '</h1><p class="lede">' + esc(line) + "</p>"
      + (first ? '<p class="dz-rule" data-door-rule>' + DOOR_COMPUTERS + "<span>" + esc(rule) + "</span></p>" /* plant:door-press */
        + '<button type="button" class="dz-more" data-act="door-more" aria-expanded="' + open + '"' + (open ? ' aria-controls="doorFull"' : "") + "><span>"
        + esc(open ? T("Show less") : T("What signing in does")) + "</span>" + doorChevron(open) + "</button>"
        + (open ? '<ul class="dz-full" id="doorFull" data-door-full>' + doorPoints(managed).map((x) => "<li>" + esc(x) + "</li>").join("") + "</ul>" : "") : "")
      + "</div>";
  }
  /** The line under the buttons: none on a managed computer (only the pinned provider stands), the policy's own where it takes work accounts
   *  only, else the one line naming the accounts both providers take. */
  function doorCaption() {
    if (managedOn() || !signInOffered().some((id) => id !== "lab")) return ""; /* plant:door-managed-cap */
    if (workOnly()) return signInCaption();
    return '<p class="si-cap">' + esc(T("A work, school or personal account.")) + "</p>";
  }
  /** The providers' buttons as the door draws them, the preview's line above them and the caption under them. */
  function doorProvs() {
    return previewLine() + signInButtons(false) + doorCaption();
  }
  /** The one sentence a sign-in that did not finish leaves on the door: the copywriter's for the service not reached, this computer's clock
   *  and, on a managed computer, an account with no Etiuda role (the policy's contact after it where it names one); a refusal's own filed
   *  line where it has one; and the general one only where no reason came. */
  function doorSaid(f) {
    const managed = managedOn() ? managedFact(f) : null, contact = policyOf(S.lic) ? String(policyOf(S.lic).contact || "") : "";
    if (managedOn() && (MANAGED_NO_ROLE.indexOf(f.why) >= 0 || f.why === "signin-no-role")) /* plant:door-no-role */
      return T("Your organisation has not assigned this account an Etiuda role, so it cannot sign in here. Your IT department can assign one.")
        + (contact ? " " + T("To ask for access: {CONTACT}.", { CONTACT: contact }) : "");
    if (managed) return managed.filter(Boolean).join(" ");
    if (f.why === "unreached") return T("Cannot reach the licence service."); /* plant:door-unreached */
    if (f.why === "stale") return T("This computer's clock is more than five minutes wrong. Correct it and try again."); /* plant:door-clock */
    if (["signin-org", "signin-no-licence", "signin-full", "signin-no-role", "signin-agent-role", "signin-other-account"].indexOf(f.why) >= 0) return signInFact(f).filter(Boolean).join(" ");
    return (f.why ? saidText(f.said) : "") || T("{PROVIDER} sign-in did not complete.", { PROVIDER: SIGN_IN_NAMES[f.provider] || "" });
  }
  /** Whether this computer says it is offline: the door's first run then says so in place of the buttons, which come back by themselves. */
  const doorOffline = () => typeof navigator === "object" && !!navigator && navigator.onLine === false;
  /** A later run's account on the right: its full name over "Signed in with ...", or that line alone (Studio keeps no address of its own). */
  function doorWho() {
    const who = acctWho(signedWith());
    return "<h2>" + esc(who[0]) + "</h2>" + (who[1] ? '<p class="lede" data-signed-with>' + esc(who[1]) + "</p>" : "");
  }
  /* The door's account acts: Use another account, never on a managed computer that is not shared, then Sign out. */
  function doorAcctActs() {
    const prov = (S.lic && S.lic.provider) || "";
    return (managedOn() && !sharedOn() ? "" : '<button class="btn sm" data-act="lic-signin" data-v="' + esc(prov) + '" data-other>' /* plant:mp-acts */
      + esc(T("Use another account")) + "</button>") + '<button class="btn sm q" data-act="acct-signout">' + esc(T("Sign out")) + "</button>";
  }
  function doorHtml() {
    onScreen("door");
    const ds = studioDoorState(S);
    const w = S.signing, f = !w && S.signFail && S.signFail.where === "door" ? S.signFail : null;
    const first = ds.state === "first";
    let line;
    if (ds.state === "trial-over") {
      const endStr = ds.studioEnd ? signDay(ds.studioEnd) : "";
      line = endStr ? T("Etiuda Studio's trial ended on {STUDIO_END}. Catalogs open again once a licence is bought. Each catalog's draft can be saved as a file meanwhile.", { STUDIO_END: endStr })
        : T("The trial has ended. Catalogs open again once a licence is bought.");
    } else if (ds.state === "admin") {
      line = T("This account manages the licence but has no seat on it.") + " "
        + T("Catalogs open only for an account with a seat. The licence is managed from the Menu, under Settings, then Account.");
    } else if (ds.state === "stopped-other") {
      /* placeholder */
      line = ds.unusable ? licenceRefusedWords(ds.unusable)
        : ds.status === "none" && unseatedWords(ds.unseated) ? unseatedWords(ds.unseated) /* plant:unseated-door */
        : ds.status === "none" ? T("This account holds no licence on this computer, so no catalog opens yet.")
        /* Reached only by a paid licence that ended ("paid-ended": a sign-in's or a check's answer, or a licence the root signed, past its
           paid date): the copywriter's line, which names no status. */
        : T("The licence for this account has ended, so catalogs do not open. Studio checks the licence each time it opens."); /* plant:door-paid-ended */
    } else {
      line = managedOn() ? T("Sign in with a work Microsoft account. The organisation's IT department decides who uses Etiuda.") /* plant:door-managed-line */
        : T("Sign in with a work or personal account to use its licence or start a 14-day trial.");
    }
    let right;
    if (w) {
      right = "<h2>" + esc(T("Finish signing in in the browser")) + '</h2><p class="lede">' + esc(T("Studio completes the sign-in once the account is chosen."))
        + '</p><ol class="si-steps">' + [T("The browser opens the sign-in page."), T("The account is chosen there."), T("Studio completes the sign-in.")].map((s) => "<li>" + esc(s) + "</li>").join("")
        + '</ol><div class="si-acts"><button class="btn sm" data-act="signin-again">' + I("external-link") + esc(T("Open the browser again")) + "</button>"
        + '<button class="btn sm q" data-act="signin-stop">' + esc(T("Cancel")) + "</button></div>" + signInLinkHtml(w);
    } else if (f && f.why === "signin-preview") {
      /* Its heading is the preview's line, so none under it; its way on is Back to the providers, never Try again. */
      right = '<h2 data-signin-fact>' + esc(signInFact(f)[0]) + "</h2>"
        + '<div class="si-acts" style="margin-top:0"><button class="btn sm" data-act="door-open">' + esc(T("Back")) + "</button></div>";
    } else if (f) {
      /* A refusal, the service not reached or the clock: the sentence, then the same buttons, either of which is the retry. */
      right = '<p class="lede" data-signin-fact>' + esc(doorSaid(f)) + "</p>" + buyRefusedHtml(f) + doorProvs(); /* plant:door-fail-provs */
    } else if (ds.state === "admin") {
      const acts = doorAcctActs();
      right = doorWho()
        + '<div class="si-acts" style="margin-top:0"><button class="btn sm solid" data-act="acct-open">' + esc(T("Account settings")) + "</button>"
        + '<button class="btn sm" data-act="acct-check">' + esc(T("Check now")) + "</button>" + acts + "</div>"
        + (S.acctCheckSaid ? '<p class="si-cap">' + esc(saidText(S.acctCheckSaid)) + "</p>" : "");
    } else if (ds.state === "trial-over" || ds.state === "stopped-other") {
      const acts = doorAcctActs();
      /* Board 1020: where the trial has ended, Buy (or, for an owner who already pays, the way seats are added) stands first in the row, its
         line under the row. And where a paid licence has ended, the same Buy or portal, so an owner whose paid time is over renews from here. */
      const buyAt = ds.state === "trial-over" || ds.status === "paid-ended" ? buyFor() : ""; /* plant:buy-door */
      const buyBtn = buyAt && typeof buyAt === "object" && buyAt.btn ? buyBtnHtml(buyAt) : "";
      right = doorWho() + '<div class="si-acts" style="margin-top:0">' + buyBtn + '<button class="btn sm' + (buyBtn ? "" : " solid")
        + '" data-act="acct-check">' + esc(T("Check now")) + "</button>" + acts + "</div>"
        + (!buyAt ? "" : typeof buyAt === "string" ? buyAt : buyBlock(buyAt, true))
        + (S.acctCheckSaid ? '<p class="si-cap">' + esc(saidText(S.acctCheckSaid)) + "</p>" : "")
        + '<div class="si-door-out" style="margin-top:18px;padding-top:18px;border-top:1px solid var(--line)">'
        + '<button type="button" class="btn" data-act="door-save" data-door-save>' + esc(T("Save the drafts as files…")) + "</button>"
        + '<p class="si-cap">' + esc(T("Each catalog's draft can still be saved to a chosen folder as a catalog file, with its cards as a CSV file. Published revisions are already files in each catalog's archive on this computer.")) + "</p>"
        + (S.sent ? '<p class="si-cap">' + esc(S.sent) + "</p>" : "")
        + (S.err ? '<p class="si-cap">' + esc(errText()) + "</p>" : "")
        + "</div>";
    } else if (doorOffline()) { /* plant:door-offline */
      right = '<p class="lede" data-door-offline>' + esc(T("Signing in needs an internet connection. The sign-in buttons appear when this computer is online.")) + "</p>";
    } else {
      right = doorProvs();
    }
    return '<div class="si-door" data-signin-door>' + doorLeft(line, first) + '<div class="r">' + right + "</div></div>";
  }
  function doorFocus() {
    let b = null;
    try { b = document.querySelector("#main .si-door .r .si-provs .si-p:not(:disabled)"); } catch { b = null; }
    const came = !!b && !doorButtonsWere;
    doorButtonsWere = !!b;
    const a = document.activeElement;
    if (came && (!a || a === document.body || !a.isConnected) && typeof b.focus === "function") b.focus({ preventScroll: true }); /* plant:door-focus */
  }
  /* THE WAY BACK TO THE DOOR at the rail's foot, after Not now or a sign-out: "Not signed in" and Sign in. */
  function signInFootHtml() {
    if (!signInOffered().length || signedIn() || adminIn()) return "";
    return '<div class="si-rf" data-signin-foot>' + I("user") + "<span>" + esc(T("Not signed in")) + "</span>"
      + '<button class="btn sm" data-act="door-open">' + esc(T("Sign in")) + "</button>" + previewLine() + "</div>";
  }
  /* AT A PAID ACT (decision 16): a Studio nobody signed in to works as an unlicensed one does, and where publishing,
     statistics or proposals wait in the pause's sentence, the way to sign in stands beside it. */
  const signInBeside = () => (S.err && S.err.why === "paused" && signInOffered().length && !signedIn()
    ? ' <button class="btn sm" data-act="door-open">' + esc(T("Sign in")) + "</button>" : "");
  /* plant:admin-paid stood on paidWaits, which is gone with the evaluation screens; the mark stays until the plant guard has a way to retire one. */

  /* ---- Settings, Account ---------------------------------------------------------------------------------------------- */
  /* THE IDENTITY CARD: who is signed in and the two acts that are Account's alone; or "Not signed in" with the providers' buttons;
     or, while the browser is out, where to finish; or the fact of what could not be done. */
  /** THE SIGNED-IN RE-ASK, ONE PIECE for Account's card and the administrator's (board 1016, item 4): the line that says the renewal
   *  needs the person again, the card's own acts, and the providers' buttons, which are Account's to draw. */
  function acctReaskHtml(top, ident, acts, tag) {
    const who = acctWho(signedWith());
    return top(ident(who[0], T("This Studio could not renew its sign-in. Sign in again below."), false, false, tag + (who[1] ? '<small data-signed-with>' + esc(who[1]) + "</small>" : ""))
      + acts + "<div>" + signInButtons(true) + "</div>", true);
  }
  function acctTopHtml() {
    const w = S.signing && S.signing.where === "account" ? S.signing : null;
    const f = !w && S.signFail && S.signFail.where === "account" ? S.signFail : null;
    const on = signedIn(), n = S.lic || {};
    const off = on && (S.acctUnreached || n.unanswered === true);
    /* `dot` false for a fact where nothing stopped (the preview's press): no amber. */
    /* On a managed computer, "Managed by your organisation" stands under the first line (`tag`), and who decides is its line. */
    const managed = managedOn(), tag = managed ? '<span class="tag si-managed" data-managed>' + esc(T("Managed by your organisation")) + "</span>" : "";
    const ident = (b, small, fact, dot = fact, under = "") => '<div class="si-id">' + (on || adminIn() ? acctAvHtml("", off) : '<span class="si-av">' + I("user") + "</span>") + "<div>"
      + "<b" + (fact ? " data-signin-fact" : "") + ">" + (dot ? '<span class="si-dot"></span>' : "") + esc(b) + "</b>" + under
      + (small ? "<small>" + esc(small) + "</small>" : "") + "</div></div>";
    const top = (inner, col) => '<div class="sx-row si-top' + (col ? " col" : "") + '" data-row="account" data-signin-account>' + inner + "</div>";
    if (w) {
      const who = SIGN_IN_NAMES[w.provider] || "";
      return top(ident(T("Finish signing in in the browser"), T("Waiting for {PROVIDER}; Studio carries on by itself when you come back.", { PROVIDER: who }))
        + '<span class="a"><button class="btn sm" data-act="signin-again">' + I("external-link") + esc(T("Open the browser again")) + "</button>"
        + '<button class="btn sm" data-act="signin-stop">' + esc(T("Cancel")) + "</button></span>" + previewLine() + signInLinkHtml(w), signInPreviewing());
    }
    /* Sign out is the card's one act, on every computer, a managed one included. While a sign-out waits for the account, or the shell
       is still finding out what it would meet, it cannot be pressed again. */
    const waitingOut = n.signOutWaiting && typeof n.signOutWaiting === "object" ? n.signOutWaiting : null;
    const acts = '<span class="a"><button class="btn sm" data-act="acct-signout"' + (waitingOut || S.soBusy ? " disabled" : "") + ">"
      + esc(T("Sign out")) + "</button></span>";
    if (adminIn()) return adminTopHtml(f, acts, top, ident);
    if (on && f) return top(ident(signInFact(f)[0], signInFact(f)[1], true) + acts);
    if (on && n.signinAsk) return acctReaskHtml(top, ident, acts, tag);
    /* Where the system seals nothing for real (shell/main.js signinKeeps), no refresh token is kept, and the next renewal asks. */
    const unkept = n.signinKeeps === false ? '<p class="si-cap si-unkept" data-signin-unkept>'
      + esc(T("No keyring is open on this computer, so the sign-in is not kept: each renewal asks for it again.")) + "</p>" : "";
    /* The person's store (shell/main.js leadStoreShown): the line where the folder was refused or a step blocked, and the notice that
       another computer opened this signing key. placeholder: the copywriter's words of the sync piece, until "Forget my other computers". */
    const storeHtml = (s) => {
      if (!s || typeof s !== "object") return "";
      const line = s.line === "org" ? T("This computer only. The organisation does not allow Etiuda's storage in this account, so teams and catalogs do not sync.")
        : s.line === "blocked" ? T("This computer only. A sign-in step was blocked, so teams and catalogs do not sync.") : "";
      const n = s.notice && Number.isFinite(Number(s.notice.at)) ? s.notice : null, d = n ? new Date(Number(n.at)) : null;
      const when = d ? { DATE: localDay(d.getTime()), TIME: String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0") } : null;
      const said = !n ? "" : n.host ? T("{COMPUTER} opened it on {DATE} at {TIME}. If that was not you, write to contact@etiuda.dev.", Object.assign({ COMPUTER: String(n.host) }, when))
        : T("A new computer opened it on {DATE} at {TIME}. If that was not you, write to contact@etiuda.dev.", when);
      const stays = s.stays === true ? '<p class="si-cap" data-store-stays>' + esc(T("The organisation's policy keeps the teams led from this computer, and their catalogs, here.")) + "<br>"
        + esc(T("They are not synced to other computers.")) + "</p>" : "";
      /* A catalog too large to travel, named in one line (src/catalog-travel.cjs bigNames). */
      const big = Array.isArray(s.big) && s.big.length ? '<p class="si-cap" data-store-big>' + esc(T("Too large to sync, so on this computer only: {NAMES}.", { NAMES: s.big.map(String).join(", ") })) + "</p>" : "";
      return stays + big + (line ? '<p class="si-cap" data-store-line>' + esc(line) + "</p>" : "")
        + (n ? '<p class="si-cap" data-store-notice><b>' + esc(T("Your account was signed in on a new computer")) + "</b> " + esc(said) + "</p>" : "");
    };
    if (on) {
      const who = acctWho(off ? signedWith() + " · " + T("service not reached just now") : signedWith());
      const waiting = waitingOut ? '<p class="si-cap" data-signout-waiting>' + esc(T("Studio signs out once the teams and catalogs are synced. Remaining: {N}. Keep Studio open.",
        { N: String(Number(waitingOut.owed) || 1) })) + "</p>" : "";
      return top(ident(who[0], managed ? managedSaid() : "", false, false, tag + (who[1] ? '<small data-signed-with>' + esc(who[1]) + "</small>" : "")) + acts + waiting + unkept + storeHtml(n.store));
    }
    const fact = f ? signInFact(f) : null;
    /* Managed, the organisation's refusal or an account with no role is the card's whole content: the fact, its line and Try again,
       with no other provider, account, trial or purchase (the product designer's refused panel). */
    if (managed && f && (MANAGED_REFUSED.indexOf(f.why) >= 0 || MANAGED_NO_ROLE.indexOf(f.why) >= 0))
      return top(ident(fact[0], fact[1], true) + '<div class="si-acts"><button class="btn sm solid" data-act="lic-signin" data-v="' + esc(f.provider || "")
        + '">' + esc(T("Try again")) + "</button></div>", true); /* plant:mp-m1 */
    const shown = !f || f.why !== "signin-preview";
    /* A sign-out the licence service could not be told of (shell/main.js doorsClosedAtSignOut): said once,
       under the card, until the next answer from the shell replaces S.lic. placeholder */
    const doorsLeft = n.doorsLeft === true ? '<p class="si-cap" data-signout-doors>'
      + esc(T("Signed out here. The licence service could not be told yet, so new computers on this licence may still find this Studio's relay teams until Studio next reaches it.")) + "</p>" : "";
    /* A Sign out whose key the service has not ended yet (shell/main.js keyEndOwedStep): said until it has. placeholder: the copywriter's */
    const keyLeft = n.keyEndOwed === true ? '<p class="si-cap" data-signout-key>' /* plant:acct-key-owed */
      + esc(T("Signed out on this computer. Until Studio next connects, the licence service still counts it as signed in.")) + "</p>" : "";
    const why = n.signinMoved === true ? T("Licences are now held by signing in. This Studio's licence file stays where it is but no longer counts: publishing needs this Studio signed in, and signing in brings the licence this account holds.")
      : T("Sign in to use Etiuda Studio.");
    return top((fact ? ident(fact[0], fact[1], true, shown) : managed ? ident(T("Not signed in"), managedSaid(), false, false, tag) : ident(T("Not signed in"), why, false))
      + doorsLeft + keyLeft + buyRefusedHtml(f) + "<div>" + (shown ? previewLine() : "") + signInButtons(true) + signInCaption() + "</div>", true);
  }
  /* SIGNING OUT (the product designer's sheet 3, one act since the owner's ruling): Sign out signs out at once and asks nothing. The one
     bubble is off line, with changes not yet on the account: the person stays signed in, the default, unless they sign out anyway, the
     changes staying on this computer.
     `S.so`: the shell's {owed, reach} that brought it. */
  function signOutCoverHtml() {
    onScreen("settings");
    const err = S.err ? '<div class="kv" data-err><span class="n">' + esc(errText()) + "</span></div>" : "";
    const btn = (act, word, solid, id) => '<button class="btn' + (solid ? " solid" : "") + '" data-act="' + act + '"' + (id ? ' id="' + id + '"' : "") + ">" + esc(word) + "</button>";
    return "<h2>" + esc(T("Sign out before the latest changes reach the account?")) + "</h2>"
      + '<div class="body"><p>' + esc(T("This computer is offline. The changes stay on it and reach the account at the next sign-in here.")) + "</p>" + err + "</div>"
      + '<div class="foot"><span class="spacer"></span>' + btn("cover-close", T("Cancel"), true, "soDefault") + btn("so-lose", T("Confirm")) + "</div>"; /* plant:so-stay-default */
  }
  /** "today, 14:02", or the day and minute where it was not today. */
  function acctWhen(ms) {
    if (!Number.isFinite(ms)) return "";
    const d = new Date(ms), now = new Date();
    if (d.toDateString() !== now.toDateString()) return localMinute(ms);
    return T("today, {TIME}", { TIME: String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0") });
  }
  /* A sign-out asked of the shell: `how` is its (studio:licence-signout). An answer that still holds the person signed in is waiting for
     the account (the card says so, and the licence is read again until it is done) or off line (the bubble asks); any other is the
     person signed out, and closes any bubble. */
  async function signOutAsk(how) {
    if (!API || !API.licenceSignOut) return;
    S.soBusy = true; S.err = null; paint();
    const r = await API.licenceSignOut(how);
    S.soBusy = false;
    if (!r || r.error) { S.err = errOf(r); if (S.cover === "signout") paintCover(); else paint(); return; }
    if (r.signOut && r.by === "signin") { /* plant:so-page-stays */
      S.lic = r;
      if (r.signOutWaiting) { S.cover = null; S.so = null; paint(); signOutWatch(); return; }
      S.so = r.signOut; S.cover = "signout"; paint(); return;
    }
    S.lic = r; S.err = null; S.signFail = null; S.acctPop = false; S.acctUnreached = false; S.acctCheckSaid = null;
    S.licSeats = null; S.licSeatsCounts = null; S.licFreed = null; S.licSeatErr = null; S.admTeams = null; S.cover = null; S.so = null;
    paint();
  }
  /* While a clearing sign-out waits for the account, the licence is read again every few seconds, so the count under the card is
     today's and the card follows the shell's sign-out once it is done. */
  let signOutTimer = null;
  function signOutWatch() {
    if (signOutTimer || !API || !API.licence) return;
    signOutTimer = setInterval(async () => {
      const r = await API.licence();
      if (r && !r.error) { S.lic = r; paint(); }
      if (!r || r.error || !r.signOutWaiting) { clearInterval(signOutTimer); signOutTimer = null; }
    }, 4000);
  }
  /* ---- BUY (board 1020) -------------------------------------------------------------------------------------------------------
     The shell says whether Buy goes anywhere, what this account pays for (the team licence, with the provider's portal as a yes or no)
     and a payment held naming it (src/buy-path.cjs buyView); it builds the address itself, so the page names none. An owner who already
     pays is shown the way seats are added at the portal, or, with no portal, that no second order is taken, never a second checkout;
     anyone else Buy, where the build has an order page. The lines are the copywriter's.
     A managed computer is offered no Buy, and is still told of a payment held naming
     the account, as the desk is: that line says what happened to the person's money, not what to buy. */
  const PAY_NAMES = { stripe: "Stripe", paddle: "Paddle" };
  const payName = (p) => PAY_NAMES[p] || "";
  function buyNow() {
    const b = S.lic && S.lic.buy && typeof S.lic.buy === "object" ? S.lic.buy : null;
    return b && !managedOn() && signedIn() ? b : null;
  }
  /** Buy's line and button for the shell's view `b`, or null where Buy has nothing to offer or say. */
  function buyWords(b, trialOver) {
    if (!b) return null;
    if (b.pays) return b.pays.portal /* plant:buy-pays-first */
      ? { line: T("This account already pays for its licence, so this opens its subscription at {PROVIDER} instead of a second order; seats are added there.", { PROVIDER: payName(b.pays.provider) }), btn: T("Add seats…") } /* plant:buy-portal-btn */
      : { line: T("This account already pays for its licence, and a licence holds one subscription, so no second order is taken."), btn: "" };
    /* A checkout on its way (a held entry of kind "pending", an hour at most): a
       person whose trial is over keeps Buy, with the pending line beside it (by ruling: a checkout whose first payment never
       arrives never hides Buy from them); while the trial still runs no second Buy stands beside the pending line, which Account shows. */
    const pend = b.held && b.held.kind === "pending" && Number.isFinite(b.held.at) ? PAY_HELD_LINES.pending({ DATE: payDay(b.held.at), PROVIDER: payName(b.held.provider) }) : "";
    if (pend && !trialOver) return null; /* plant:buy-pending-running */
    if (b.offer) return { line: T("The order page opens in the browser, and the licence bought there is this account's."), btn: T("Buy"), note: pend }; /* plant:buy-offer */
    return null;
  }
  /** Account's Buy row stands for an owner who already pays, and for anyone whose seat no paid licence holds (a trial, its end, none);
   *  a lead seated on a licence another pays for is not offered one of their own here. */
  function buyRowShown(ds) {
    const b = buyNow();
    return !!b && (!!b.pays || (b.offer === true && ds.status !== "active"));
  }
  /** At the door: Buy or Add seats where there is one, and the line under it; where Buy goes nowhere (a build with no order page), one
   *  plain sentence in its place, as the desk's door says it (by ruling); "" otherwise. */
  /** Buy's words for the door and Account (buyWords' object), or the one plain line that stands in Buy's place ("" for none). The door puts
   *  the button in its own row of acts and draws only the lines under it (buyBlock's `row`). */
  function buyFor() {
    /* Managed, by this computer's policy or the service's mark, the organisation holds the licence: the copywriter's line says so in place
       of the build's. */
    const v = S.lic && S.lic.buy && typeof S.lic.buy === "object" && signedIn() ? S.lic.buy : null;
    if (v && (managedOn() || v.barred === true)) return '<p class="si-cap" data-buy-managed>' + esc(T("The organisation holds the Etiuda licence for this account. Its IT department assigns the seat.")) + "</p>"; /* plant:buy-managed-line */
    const b = buyNow(), w = buyWords(b, true);
    if (!w) return b ? '<p class="si-cap" data-buy-none>' + esc(T("Buying is not available in this build of Etiuda Studio. A licence owner can assign this account a team leader seat. The assignment appears under Account.")) + "</p>" : ""; /* plant:buy-none */ /* words: the copywriter's, words-studio-buy-2026-11-22.md addendum */
    return w;
  }
  const buyBtnHtml = (w) => '<button class="btn sm solid" data-act="buy-open" data-buy-open>' + I("external-link") + esc(w.btn) + "</button>";
  function buyBlock(w, row) {
    return '<div class="si-buy" data-buy>' + (w.btn && !row ? '<div class="si-acts" style="margin-top:0">' + buyBtnHtml(w) + "</div>" : "") + '<p class="si-cap">' + esc(w.line) + "</p>"
      + (w.note ? '<p class="si-cap" data-buy-pending>' + esc(w.note) + "</p>" : "") + "</div>"; /* plant:buy-pending-line */
  }
  /** Under a sign-in refused "no-licence", with nobody signed in here: Buy to the team's order page with the code that refusal carried
   *  (by ruling; the shell's view marks it `refused`), or an owner's portal; nothing under any other refusal. */
  function buyRefusedHtml(f) {
    const b = S.lic && S.lic.buy && typeof S.lic.buy === "object" ? S.lic.buy : null;
    if (!f || f.why !== "signin-no-licence" || !b || b.refused !== true || managedOn() || signedIn()) return ""; /* plant:buy-refused-door */
    const w = buyWords(b, true);
    return w ? buyBlock(w) : "";
  }
  const PAY_HELD_LINES = {
    "already-pays": (v) => T("A second payment from this account, of {DATE}, is held: the licence it already pays for takes more seats at {PROVIDER} instead, and the second payment is refunded.", v),
    managed: (v) => T("A payment from this account, of {DATE}, is held, because this account's organisation holds its Etiuda licence. It is refunded or attached by hand, and this line then goes by itself.", v),
    review: (v) => T("A payment from this account, of {DATE}, is under manual review. It will be refunded or attached to a licence.", v),
    pending: (v) => T("{PROVIDER} has not yet confirmed this account's payment of {DATE}. The licence comes by itself once it does.", v),
  };
  /** The day of a payment at `at` (ms) on this computer's own clock, as the desk draws it: "21 Nov 2026", "21 lis 2026". */
  function payDay(at) {
    try { return new Intl.DateTimeFormat(aboutLang() === "pl" ? "pl" : "en-GB", { day: "numeric", month: "short", year: "numeric" }).format(at); } /* plant:buy-held-local */
    catch (_) { return ""; }
  }
  /** The newest payment the service holds naming this account, one row by its kind; null where none is held. */
  function payHeldRow() {
    const b = S.lic && S.lic.buy && typeof S.lic.buy === "object" && signedIn() ? S.lic.buy : null; /* plant:buy-held-managed */
    const h = b && b.held && typeof b.held === "object" ? b.held : null;
    if (!h) return null;
    const line = PAY_HELD_LINES[h.kind]; /* plant:buy-held-line */
    if (!line || !Number.isFinite(h.at)) return null;
    return sxRow("payment", "clock", T("Payment"),
      line({ DATE: payDay(h.at), PROVIDER: payName(h.provider) }), "");
  }
  /* Studio's own rows under the card, while signed in: the seat, and the last check, which Studio makes as it opens (the code row went,
     board 1017). */
  function acctRowsHtml() {
    const n = S.lic || {};
    const off = S.acctUnreached || n.unanswered === true;
    const rows = [];
    /* Managed: the sign-in the organisation set, locked. */
    if (managedOn()) rows.push('<div class="sx-row" data-row="signin" data-signin-set>' + I("card") + '<div class="t"><b>' + esc(T("Sign-in")) + "</b></div>"
      + '<div class="c"><span class="si-val">' + esc(workAccounts(n.provider)) + "</span>" + lockedHtml() + "</div></div>");
    /* Seat row: Studio's trial (states 4, 5, 6, 6a), a paid seat (S4), or stopped for another reason, all read from studioDoorState. */
    const ds = studioDoorState(S);
    const stEnd = ds.studioEnd ? signDay(ds.studioEnd) : "", dkEnd = ds.deskEnd ? signDay(ds.deskEnd) : "";
    let seatLine, seatVal;
    if (ds.status === "trial") { /* plant:s3-seat-trial */
      seatVal = T("Trial, day {N} of 14", { N: String(ds.day || 1) });
      seatLine = dkEnd
        ? T("Etiuda Studio's own fourteen days, until {STUDIO_END}. Etiuda on this account runs on them too: its own fourteen days ended on {DESK_END}.", { STUDIO_END: stEnd, DESK_END: dkEnd })
        : T("Trial until {DATE}", { DATE: stEnd });
    } else if (ds.state === "trial-over") {
      seatVal = T("Trial ended");
      seatLine = dkEnd && stEnd
        ? T("Etiuda Studio's trial ended on {STUDIO_END}, and Etiuda's on {DESK_END}. Catalogs open again once a licence is bought. Each catalog's draft can be saved as a catalog file meanwhile.", { STUDIO_END: stEnd, DESK_END: dkEnd })
        : stEnd
          ? T("Etiuda Studio's trial ended on {STUDIO_END}. Catalogs open again once a licence is bought. Each catalog's draft can be saved as a catalog file meanwhile.", { STUDIO_END: stEnd })
          : T("Etiuda Studio's trial has ended. Catalogs open again once a licence is bought. Each catalog's draft can be saved as a catalog file meanwhile.");
    } else if (ds.state === "stopped-other") {
      /* placeholder */
      seatVal = T("No seat");
      seatLine = ds.unusable ? licenceRefusedWords(ds.unusable)
        : ds.status === "none" && unseatedWords(ds.unseated) ? unseatedWords(ds.unseated) /* plant:unseated-seat-row */
        : ds.status === "none" ? T("This account holds no licence on this computer, so no catalog opens yet.")
        : T("The licence for this account has ended, so catalogs do not open. Studio checks the licence each time it opens.");
    } else {
      seatLine = n.signinCause === "own-licence"
        ? T("Your organisation's licence follows the roles its IT department assigns, and this account has none, so it keeps its seat on the licence bought before.")
        : n.signinCause === "assigned" ? T("Your organisation has given this account a role, so it uses the organisation's licence; its seat on the licence bought before is not used meanwhile.")
        : managedOn() ? T("Given to this account by your organisation.") : "";
      seatVal = n.signinOwner === true && n.orgDesks !== null && n.orgDesks !== undefined ? T("Etiuda Studio, team leader seat · owner") : T("Etiuda Studio, team leader seat");
    }
    rows.push(sxRow("seat", "accept", T("Seat"), seatLine, '<span class="si-val">' + esc(seatVal) + "</span>"));
    /* Board 1020: Buy, or the way an owner who already pays adds seats, where it applies; and a payment held naming this account. */
    if (buyRowShown(ds)) { /* plant:buy-row-seat */
      const w = buyWords(buyNow(), ds.status !== "trial");
      if (w) rows.push(sxRow("buy", "card", T("Licence for a team"), w.line,
        w.btn ? '<button class="btn sm" data-act="buy-open" data-buy-open>' + esc(w.btn) + "</button>" : ""));
    }
    const heldR = payHeldRow();
    if (heldR) rows.push(heldR);
    const namingR = namingRow();
    if (namingR) rows.push(namingR);
    for (const r of signedOnRows(n)) rows.push(r);
    rows.push(sxRow("checked", "clock", T("Last checked"),
      off ? T("The sign-in service cannot be reached just now. Studio keeps working with the catalogs it has.") : "",
      n.checkedAt ? '<span class="si-val">' + esc(acctWhen(n.checkedAt)) + "</span>" : "",
      S.acctCheckSaid ? '<span class="n">' + esc(saidText(S.acctCheckSaid)) + "</span>" : ""));
    return rows;
  }
  /* SIGNED IN ON: every computer this account is signed in on, as the service lists the person's keys, by its platform and dates and
     never its name; each with Sign out. This computer's is the card's Sign out; another's asks for a fresh sign-in in the browser first
     (shell/main.js studio:licence-key-end). Words: placeholders for the copywriter. */
  const KEY_PLATFORM_NAMES = { windows: "Windows", mac: "macOS", linux: "Linux" };
  /* One place for the person's computers: the count is the service's list where it was read, else the person's store's Studios, this one
     included and a desk not counted; neither, no row. */
  function signedOnRows(n) {
    const keys = signedIn() && Array.isArray(S.licKeys) ? S.licKeys : [];
    const store = n && n.store && typeof n.store === "object" ? n.store : null;
    const stored = store && Number(store.computers) > 0 /* plant:acct-computers */
      ? (Array.isArray(store.others) ? store.others : []).filter((c) => c && c.kind !== "desk").length + 1 : 0; /* plant:fg-studios-count */
    const all = keys.length || stored;
    if (!all) return [];
    const err = S.licKeyErr, ended = S.licKeyEnded;
    const out = [sxRow("signed-on", "desks", T("Signed in on"), ended ? T("That computer is signed out.") : "", /* plant:acct-signed-on */
      '<span class="si-val">' + esc(T("Signed in: {ALL}, including this one", { ALL: String(all) })) + "</span>")];
    for (const k of keys) {
      const os = KEY_PLATFORM_NAMES[k.platform] || T("Computer");
      const dates = T("signed in {SIGNED} · last used {SEEN}", { SIGNED: k.signedIn ? acctWhen(k.signedIn) : "", SEEN: k.seen ? acctWhen(k.seen) : "" });
      const btn = k.you ? '<button class="btn sm" data-act="acct-signout"' + (S.soBusy ? " disabled" : "") + ">" + esc(T("Sign out")) + "</button>"
        : '<button class="btn sm" data-act="key-end" data-v="' + esc(k.key) + '"' + (S.keyEnding ? " disabled" : "") + ">" + esc(T("Sign out")) + "</button>";
      const said = err && err === k.key ? '<span class="n" data-key-refused>' + esc(T("That computer is still signed in. Signing it out needs a fresh sign-in in the browser.")) + "</span>" : "";
      out.push('<div class="sx-row si-seat" data-key-row="' + esc(k.key) + '"' + (k.you ? " data-key-you" : "") + ">" + I("desks") + '<div class="t"><span>'
        + esc(k.you ? T("{SYSTEM}, this computer", { SYSTEM: os }) : os) + '</span><span class="tag">' + esc(dates) + '</span></div><div class="c">' + btn + "</div>"
        + (said ? '<div class="sx-sub">' + said + "</div>" : "") + "</div>");
    }
    return out;
  }
  /* THE OWNER'S LEADS (decision 15 (b); a team is its lead's own, decision 47; board 1017, the designer's layout): the
     licence's owner sees its own seat and each lead by the name and address their provider gave, each with their team's size and when they
     were named, and unnames one by one press, with no confirmation. Each naming by address waits in sight (grey) with Withdraw, and a
     person whose provider did not vouch the address waits for the owner's confirmation (the one row in the mark colour), shown with what the
     provider says of them. While a lead seat is free, one field names a lead by an email address or a name from the licence's teams, the
     matches offered as typed, and Name as lead is the one press. Anyone else is shown none. The copywriter's words. */
  const ownerSeats = () => (ownerOn() && Array.isArray(S.licSeats) ? S.licSeats : []);
  const ownerNamings = () => (ownerOn() && Array.isArray(S.licNamings) ? S.licNamings : []);
  /* How many leads are named, the owner counted, how many namings wait, and how many the licence holds; an older service says (decision 47)
     neither. A naming waiting holds no seat, but the service counts it before naming another, so the field is drawn as it does. */
  function namedOf() {
    const seats = ownerSeats(), c = S.licSeatsCounts && S.licSeatsCounts.lead, of = c ? Number(c.of) : NaN;
    const named = seats.some((x) => typeof x.named === "boolean") ? seats.filter((x) => x.named === true).length : NaN;
    const waiting = ownerNamings().length;
    return { named, of, waiting, free: Number.isFinite(named) && Number.isFinite(of) && named + waiting < of };
  }
  /** The field's matches as the owner types (the sheet's "On your teams"): people of the owner's teams by name or address, leads left out,
   *  and under them, while what is typed is not an address, the line that says so. */
  function leadSugHtml(typed) {
    const q = String(typed || "").trim().toLowerCase(), pick = S.licNamePick;
    if (!q || (pick && pick.name === String(typed || ""))) return "";
    const leads = new Set(ownerSeats().map((x) => x.person));
    const hits = (Array.isArray(S.licPeople) ? S.licPeople : []).filter((p) => p && p.person && !leads.has(p.person)
      && ((p.name && p.name.toLowerCase().indexOf(q) >= 0) || (p.address && p.address.toLowerCase().indexOf(q) >= 0))).slice(0, 6);
    const hint = addressShaped(typed) ? "" : '<div class="si-sug-hint" data-lead-not-address>' + esc(T("\"{TYPED}\" is not an email address yet", { TYPED: String(typed || "").trim() })) + "</div>";
    /* A list the shell could not read whole matches nobody and says so, where the matches would stand. */
    const unread = S.licPeopleUnread === true ? '<div class="si-sug-hint" data-lead-people-unread>' + esc(T("The list of team members could not be loaded in full.")) + "</div>" : ""; /* plant:owner-sug-unread */
    if (!hits.length && !hint && !unread) return "";
    return '<div class="menu-list si-sug" data-lead-sug-list>' + (hits.length ? '<div class="hd">' + esc(T("On your teams")) + "</div>"
      + hits.map((p) => '<button type="button" class="mi" data-act="lic-name-pick" data-v="' + esc(p.person) + '">' + I("user") + whoHtml(p.name, p.address) + "</button>").join("") : "")
      + unread + ((hits.length || unread) && hint ? "<hr>" : "") + hint + "</div>";
  }
  function leadSeatGroup() {
    const seats = ownerSeats();
    if (!seats.length) return null;
    const day = (iso) => (iso ? signDay(iso) : "");
    const freed = S.licFreed, err = S.licSeatErr, k = namedOf();
    /* An older service names nobody (decision 47): the list is drawn as it was then. */
    const legacy = !Number.isFinite(k.named);
    const tag = (s, attr) => '<span class="tag"' + (attr || "") + ">" + esc(s) + "</span>";
    const row = (key, cls, mid, right, extra, attrs, glyph) => '<div class="sx-row si-seat' + (cls ? " " + cls : "") + '"' + (attrs || ' data-lead-seat="' + esc(key) + '"') + ">"
      + I(glyph || "user") + '<div class="t">' + mid + '</div><div class="c">' + right + "</div>" + (extra ? '<div class="sx-sub">' + extra + "</div>" : "") + "</div>";
    const refused = (key) => (err && err.key === key ? '<span class="n" data-seat-refused>' + esc(saidText(err.said)) + "</span>" : "");
    const gone = (key) => row(key, "gone", "<span>" + esc(legacy || S.licFreedNamed !== true
      ? (S.licFreedName ? T("Seat freed just now. {NAME} can take a seat again by signing in, while one is free.", { NAME: S.licFreedName })
        : T("Seat freed just now. That account can take a seat again by signing in, while one is free."))
      : T("Removed as team leader. Their team is now this Studio's, and its desks keep their seats.")) + "</span>", "");
    const team = (x) => (Number.isInteger(x.team) ? tag(T("desks on their team: {N}", { N: String(x.team) }), " data-lead-team") : "");
    const rows = seats.map((x) => {
      const key = x.person, who = whoHtml(x.name, x.address);
      if (freed && freed === key) return gone(key);
      if (x.you) return row(key, "", who + tag(T("this Studio · owner")), x.proved ? tag(T("signed in {DATE}", { DATE: day(x.proved) })) : "");
      if (x.named !== true && !x.proved) return row(key, "empty", who + tag(T("freed")), "");
      const when = x.namedAt ? tag(T("named {DATE}", { DATE: day(x.namedAt) }), " data-lead-named")
        : !x.proved ? tag(T("named, not signed in yet"), " data-lead-named") : "";
      return row(key, "", who, team(x) + when + '<button class="btn sm" data-act="lic-seat-free" data-v="' + esc(key) + '">'
        + esc(x.named === true ? T("Remove as team leader") : T("Free seat")) + "</button>", refused(key));
    });
    if (freed && !seats.some((x) => x.person === freed)) rows.push(gone(freed));
    /* THE NAMINGS BY ADDRESS (board 1017): a person who pressed Accept on an address their provider did not vouch is confirmed or declined by
       the owner (Decline withdraws the naming, the service holding no decline of one candidate); with nobody yet, the naming waits for the
       person's next sign-in, and Withdraw takes it back. Where several pressed on one naming, each row says so. */
    const namings = legacy ? [] : ownerNamings();
    for (const n of namings) {
      const cands = Array.isArray(n.candidates) ? n.candidates : [];
      /* The service's claimed count, else the candidates listed. */
      const claimed = Number.isInteger(n.claimed) && n.claimed > 0 ? n.claimed : cands.length;
      const several = claimed > 1 ? '<span class="si-said si-several" data-lead-several>' + esc(T("More than one person accepted this naming, so confirm only the colleague you named.")) + "</span>" : "";
      for (const c of cands) rows.push(row(n.naming, "si-confirm", whoHtml(c.name, n.address) + (Number.isFinite(c.at) ? tag(T("accepted {WHEN}", { WHEN: acctWhen(c.at) })) : ""),
        '<span class="si-state">' + esc(T("waits for you to confirm")) + "</span>"
        + '<button class="btn sm" data-act="lic-naming-withdraw" data-v="' + esc(n.naming) + '">' + esc(T("Decline")) + "</button>"
        + '<button class="btn sm solid" data-act="lic-confirm" data-v="' + esc(n.naming) + '" data-p="' + esc(c.person) + '">' + esc(T("Confirm as team leader")) + "</button>",
        several + confirmSub(c, false) + refused(n.naming + c.person), ' data-lead-confirm="' + esc(n.naming) + '"'));
      if (!cands.length) rows.push(row(n.naming, "si-wait", n.address ? whoHtml("", T("{ADDRESS} · named {WHEN}", { ADDRESS: n.address, WHEN: Number.isFinite(n.at) ? acctWhen(n.at) : "" }))
        : (Number.isFinite(n.at) ? tag(T("named {DATE}", { DATE: acctWhen(n.at) })) : ""),
        '<span class="si-state">' + esc(T("waiting for their Accept")) + "</span>"
        + '<button class="btn sm" data-act="lic-naming-withdraw" data-v="' + esc(n.naming) + '">' + esc(T("Withdraw")) + "</button>",
        '<span class="si-said">' + esc(T("No email is sent. The person sees the assignment at their next sign-in to Studio with this address and accepts it there.")) + "</span>"
        + refused(n.naming), ' data-lead-waiting="' + esc(n.naming) + '"', "clock"));
    }
    const c = S.licSeatsCounts && S.licSeatsCounts.lead, held = c ? Number(c.held) : NaN, of = c ? Number(c.of) : NaN;
    /* Every lead seat taken while a naming waits: the person's Accept waits too (its "no lead seat is free" bubble). "Add a seat..." is drawn
       only once it leads somewhere (the copywriter's note), and Studio has no purchase route yet. */
    const full = namings.length && Number.isFinite(held) && Number.isFinite(of) && held >= of
      ? '<p class="si-under" data-lead-full>' + esc(T("Every team leader seat on this licence is taken. Accepting waits until one is free or a seat is added.")) + "</p>" : "";
    /* One field names a lead by an address or a name from the licence's teams, while a lead seat is free (an older service (decision 47): never). */
    if (!legacy && k.free) {
      const said = S.licNameSaid;
      const typed = S.licNameTyped || "";
      rows.push('<div class="sx-row si-seat" data-lead-name-row>' + I("user") + '<div class="t si-name-t"><input class="field si-addr" data-lead-name-field autocomplete="off"'
        + ' spellcheck="false" maxlength="254" placeholder="' + esc(T("email address, or a name from your teams")) + '" aria-label="' + esc(T("email address, or a name from your teams"))
        + '" value="' + esc(typed) + '"><div class="si-sug-at" data-lead-sug>' + leadSugHtml(typed) + '</div></div><div class="c"><button class="btn sm" data-act="lic-name-go">' + esc(T("Name as team leader")) + "</button></div>"
        + (said && said.said ? '<div class="sx-sub"><span class="n" data-seat-refused>' + esc(saidText(said.said)) + "</span></div>" : "") + "</div>");
    }
    if (legacy) for (let i = 0; Number.isFinite(held) && Number.isFinite(of) && i < Math.min(of - held, 20); i++)
      rows.push('<div class="sx-row si-seat empty" data-lead-seat-free>' + I("user") + '<div class="t"><span class="si-mono">' + esc(T("free")) + '</span></div><div class="c"></div></div>');
    const count = !legacy && Number.isFinite(k.of) ? (k.waiting
      ? T("named: {N} of {TOTAL} · waiting: {W}", { N: String(k.named), TOTAL: String(k.of), W: String(k.waiting) })
      : T("named: {N} of {OF}", { N: String(k.named), OF: String(k.of) }))
      : Number.isFinite(held) && Number.isFinite(of) ? T("{HELD} of {OF} in use", { HELD: String(held), OF: String(of) }) : "";
    return {
      headHtml: '<div class="si-sh" data-lead-seats><h3>' + esc(legacy ? T("Team leader seats on this licence") : T("Team leaders on this licence")) + "</h3>" + (count ? "<span>" + esc(count) + "</span>" : "") + "</div>",
      rows,
      foot: full + '<p class="si-under" data-seat-free-said>' + esc(legacy ? T("Freeing a seat is immediate and asks nothing more. That Studio is signed out at its next check; its catalogs and teams stay where they are, and the seat is free for another account.")
        : T("A team leader sees and manages only their own team. Removing a team leader passes their team to the owner, and its desks keep their seats.")) + "</p>"
        + (S.licSeatsOver ? '<p class="si-under" data-seat-over>' + esc(T("The licence's owner always keeps a team leader seat, even when every seat bought is taken, so this list can show one more than were bought.")) + "</p>" : ""),
    };
  }
  /* COLLEAGUES ON A TRIAL OF THEIR OWN, ready to name (seat/list's unnamed), each by the pseudonym the service gave and never a code: shown
     only while there is someone, the newest first and its press the solid one, as the Team screen's Admit is; with no lead seat free the
     presses are not drawn and the line says why. The service keeps no name to show for someone who pressed nothing. */
  function unnamedGroup() {
    const list = S.lic && S.lic.signinOwner === true && Array.isArray(S.licUnnamed) ? S.licUnnamed : [];
    if (!list.length) return null;
    const err = S.licSeatErr, free = namedOf().free;
    const rows = list.map((u, i) => '<div class="sx-row si-seat" data-lead-unnamed="' + esc(u.person) + '">' + I("user") + '<div class="t">'
      + (u.seen ? '<span class="tag">' + esc(T("signed in {DATE} · on their own trial", { DATE: signDay(u.seen) })) + "</span>" : "") + '</div><div class="c">'
      + (free ? '<button class="btn sm' + (i === 0 ? " solid" : "") + '" data-act="lic-name" data-v="' + esc(u.person) + '">' + esc(T("Name as team leader")) + "</button>" : "")
      + "</div>" + (err && err.key === u.person ? '<div class="sx-sub"><span class="n" data-seat-refused>' + esc(saidText(err.said)) + "</span></div>" : "") + "</div>");
    return { headHtml: '<div class="si-sh" data-unnamed><h3>' + esc(T("Signed in to Studio at the organisation, not yet named")) + "</h3><span>" + esc(String(list.length)) + "</span></div>",
      rows, foot: '<p class="si-under">' + esc(free ? T("Assigning takes a free team leader seat. Until then each person works on their own trial and sees none of this licence's teams.")
        : T("Every team leader seat is taken. Assigning is possible once one is free.")) + "</p>" };
  }
  /* THE LICENCE'S DESK SEATS, by team: the owner's own and each named lead's, by the name their provider gave, else their address. */
  function deskSeatsGroup() {
    const seats = ownerSeats(), d = S.licSeatsCounts && S.licSeatsCounts.desk;
    if (!seats.length || !d || !seats.some((x) => Number.isInteger(x.team))) return null;
    const parts = seats.filter((x) => Number.isInteger(x.team) && (x.you || x.named === true)).map((x) => x.you ? T("yours: {N}", { N: String(x.team) })
      : T("{NAME}: {N}", { NAME: x.name || x.address || "-", N: String(x.team) }));
    return { headHtml: '<div class="si-sh" data-desk-seats><h3>' + esc(T("Desk seats on this licence")) + "</h3><span>"
        + esc(T("in use: {HELD} of {OF}", { HELD: String(d.held), OF: String(d.of) })) + "</span></div>",
      rows: [sxRow("by-team", "accept", T("By team"), "", '<span class="si-val">' + esc(parts.join(" · ")) + "</span>")] };
  }
  /* A NAMED LEAD'S OWN TEAM (studio:licence-team): who named them, their team's seated desks, and the licence's desk seats as one pool the
     named leads share. Nothing of another lead's, and no code. */
  function leadTeamGroup() {
    const t = S.lic && S.lic.signinOwner !== true && S.licTeam && typeof S.licTeam === "object" ? S.licTeam : null;
    if (!t) return null;
    const rows = [sxRow("lead-by", "user", T("Named a team leader by the licence's owner"), T("Only the owner assigns team leaders and removes this seat."), "")];
    if (Number.isInteger(t.team)) rows.push(sxRow("lead-team", "accept", T("Your team"), T("The people added on the Team screen. This Studio sees and manages them, and no other team."),
      '<span class="si-val">' + esc(T("desks seated: {N}", { N: String(t.team) })) + "</span>"));
    if (t.desks) rows.push(sxRow("lead-pool", "clock", T("The licence"), T("One pool, shared by every team leader on this licence."),
      '<span class="si-val">' + esc(T("desk seats in use: {HELD} of {OF}", { HELD: String(t.desks.held), OF: String(t.desks.of) })) + "</span>"));
    return { headHtml: '<div class="si-sh" data-lead-team-group><h3>' + esc(T("Your team on this licence")) + "</h3></div>", rows };
  }
  /* A TEAM'S RELAY REFUSED THIS STUDIO'S SEAT (a licence that follows Entra; by ruling): what it means to the person,
     in the desk's words, never a fault of the team or its lead. */
  function relaySeatGroup() {
    if (!S.lic || (S.lic.relaySeat !== "removed" && S.lic.relaySeat !== "renew")) return null;
    const removed = S.lic.relaySeat === "removed";
    return { headHtml: '<div class="si-sh" data-relay-seat><h3>' + esc(removed ? T("Your organisation no longer gives this account access to Etiuda.") : T("This account's sign-in needs renewing.")) + "</h3></div>",
      rows: [sxRow("relay-seat", "user", "", removed
        ? T("This desk keeps its catalog and works with it as before, but new revisions from the team no longer reach it. The organisation's IT department can give access again.")
        : T("This desk keeps its catalog and works with it as before. Signing in again, under Account, brings the team's new revisions back."), "")] };
  }
  /* A COLLEAGUE ON A TRIAL OF THEIR OWN whose organisation holds a licence: who can name them, and what follows. */
  function askOwnerGroup() {
    if (!S.lic || S.lic.signinAskOwner !== true) return null;
    return { headHtml: '<div class="si-sh" data-ask-owner><h3>' + esc(T("Your organisation has an Etiuda licence")) + "</h3></div>",
      rows: [sxRow("ask-owner", "user", T("Its owner can name this account a team leader"),
        T("The licence's owner names it by this account's email address, and this Studio then asks before moving to the organisation's licence. Until then it sees no team but its own."), "")] };
  }
  /* THE NAMED PERSON'S OWN PRESS (board 1011; the designer's layout, the copywriter's words; by decision):
     a licence's owner named this account a lead, and nothing about its trial, seat or team changes until its person presses
     Accept here. The check says who named them and on which licence (S.lic.naming: {by, org, until, key, state}); the sheet's violet bubble
     hangs from the account button once per naming key, with Not now and Accept; Accept with no lead seat free turns the same bubble into what
     happened, with Done. Not now, Escape or a press elsewhere leave the naming as a row under Seat in Account, whose Accept... opens it again. */
  /* A NAME THE SERVICE WITHHELD (an address its provider did not vouch for comes with no owner and no organisation): each sentence has its
     form without that name, so none carries an empty one, and the offer closes on the line saying when the names appear. */
  const namingShownLater = (n) => (n.by ? "" : "<p data-naming-later>" + esc(T("The licence owner and organisation are shown once this account's address is confirmed.")) + "</p>");
  function namingBubbleHtml() {
    const n = S.lic && S.lic.naming;
    if (!n || (S.namingStep !== "ask" && S.namingStep !== "full")) return "";
    const until = n.until ? signDay(n.until) : "";
    const ini = String(n.by || "").split(/\s+/).filter(Boolean).slice(0, 2).map((w) => Array.from(w)[0].toUpperCase()).join("");
    if (S.namingStep === "full") {
      return "<h3>" + esc(T("No team leader seat is free on that licence now")) + "</h3>"
        + "<p>" + esc(n.org ? T("Every team leader seat on {ORG}'s licence is taken. This Studio's trial continues until {DATE}.", { ORG: n.org, DATE: until })
          : T("Every team leader seat on the licence is taken. This Studio's trial continues until {DATE}.", { DATE: until })) + "</p>"
        + "<p>" + esc(n.by ? T("{OWNER} is told the seat could not be taken. When one is free, this asks again.", { OWNER: n.by })
          : T("The licence owner is told the seat could not be taken. When one is free, this offer appears again.")) + "</p>"
        + namingShownLater(n)
        + '<div class="s-proxy-acts"><button type="button" class="btn solid" data-act="naming-done">' + esc(T("Done")) + "</button></div>";
    }
    return "<h3>" + (ini ? '<span class="nm-ini">' + esc(ini) + "</span>" : "")
      + esc(n.by ? T("{OWNER} has named this account a team leader", { OWNER: n.by }) : T("This account is named a team leader")) + "</h3>"
      + "<p>" + esc(n.org ? T("On {ORG}'s Etiuda licence; a team is made afterwards, with Make a team.", { ORG: n.org })
        : T("An organisation's Etiuda licence. A team is made afterwards, with Make a team.")) + " "
      + esc(T("This Studio will use the licence's paid team leader seat.")) + "</p>"
      + namingShownLater(n)
      + '<div class="s-proxy-acts"><button type="button" class="btn" data-act="naming-notnow">' + esc(T("Not now")) + "</button>"
      + '<button type="button" class="btn solid" data-act="naming-accept">' + esc(T("Accept")) + "</button></div>";
  }
  let namingEl = null, namingWired = false;
  function namingUnmount() {
    if (namingEl) { try { namingEl.remove(); } catch (_) { /* already gone */ } }
    namingEl = null;
  }
  function namingClose() {
    S.namingStep = null;
    namingUnmount();
  }
  function namingMount() {
    namingUnmount();
    if (!namingBubbleHtml()) return;
    const el = document.createElement("div");
    el.id = "sNaming";
    el.className = "bub paper s-proxy-ask s-naming";
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-modal", "true");
    el.innerHTML = namingBubbleHtml();
    document.body.appendChild(el);
    namingEl = el;
    try { proxyAskHang(el); } catch (_) { /* it stays centred */ }
    if (!namingWired && typeof document.addEventListener === "function") {
      namingWired = true;
      /* Escape and a press elsewhere are Not now (or Done, once it has said what happened). */
      document.addEventListener("keydown", (e) => { if (S.namingStep && e.key === "Escape") { namingClose(); paint(); } });
      document.addEventListener("mousedown", (e) => {
        if (!S.namingStep || !namingEl) return;
        const t = e.target;
        if (t && t.closest && (t.closest("#sNaming") || t.closest('[data-act="naming-open"]'))) return;
        namingClose(); paint();
      }, true);
    }
  }
  /* Offered once per key, as the check brings one, where nothing else of its own is open; the key last shown is kept on this computer. */
  function namingOffer() {
    const n = S.lic && S.lic.naming;
    if (!n || typeof n.key !== "string") { if (S.namingStep) namingClose(); return; }
    if (S.namingStep || n.state !== "ask") return;
    let seen = S.namingSeen;
    if (seen === undefined) { try { seen = window.localStorage.getItem("studio.namingSeen"); } catch (_) { seen = null; } }
    if (seen === n.key) { S.namingSeen = seen; return; }
    S.namingSeen = n.key;
    try { window.localStorage.setItem("studio.namingSeen", n.key); } catch (_) { /* not kept: asked again next time */ }
    S.namingStep = "ask";
    namingMount();
  }
  /* A SEAT THAT LEFT A TEAM FOR A LICENCE THIS ACCOUNT BOUGHT (S.lic.left: [{key, team}], the licence service's `left`): the same bubble from
     the account button, each entry once and until Done or Escape dismisses it, the team by the name this Studio knows for its id, else
     unnamed; never while a naming's bubble is open. The entries dismissed are kept on this computer. The designer's words. */
  const leftTeamName = (id) => {
    const t = id ? (S.teams || []).find((x) => x && x.id === id) : null;
    const n = t ? teamName(t) : "";
    return n && n !== t.id ? n : "";
  };
  function leftBubbleHtml() {
    const e = S.leftShown && S.lic && Array.isArray(S.lic.left) ? S.lic.left.find((x) => x && x.key === S.leftShown) : null;
    if (!e) return "";
    const team = leftTeamName(e.team); /* plant:left-ui-team */
    return "<p>" + esc(team ? T("This account now works on its own licence and has left {TEAM}. Ending that licence's subscription returns it to {TEAM} while the team's trial lasts.", { TEAM: team })
      : T("This account now works on its own licence and has left the team it was on. Ending that licence's subscription returns it to that team while the team's trial lasts.")) + "</p>"
      + '<div class="s-proxy-acts"><button type="button" class="btn solid" data-act="left-done">' + esc(T("Done")) + "</button></div>";
  }
  let leftEl = null, leftWired = false;
  function leftUnmount() {
    if (leftEl) { try { leftEl.remove(); } catch (_) { /* already gone */ } }
    leftEl = null;
  }
  function leftDone() {
    if (!S.leftShown) return;
    S.leftSeen = (Array.isArray(S.leftSeen) ? S.leftSeen : []).concat([S.leftShown]).slice(-20);
    try { window.localStorage.setItem("studio.leftSeen", JSON.stringify(S.leftSeen)); } catch (_) { /* not kept: said again next time */ }
    S.leftShown = null;
    leftUnmount();
  }
  function leftMount() {
    leftUnmount();
    const html = leftBubbleHtml();
    if (!html) return;
    const el = document.createElement("div");
    el.id = "sLeft";
    el.className = "bub paper s-proxy-ask s-naming";
    el.setAttribute("role", "dialog");
    el.innerHTML = html;
    el.__said = html;
    document.body.appendChild(el);
    leftEl = el;
    try { proxyAskHang(el); } catch (_) { /* it stays centred */ }
    if (!leftWired && typeof document.addEventListener === "function") {
      leftWired = true;
      document.addEventListener("keydown", (e) => { if (S.leftShown && !S.namingStep && e.key === "Escape") { leftDone(); paint(); } });
    }
  }
  /* Offered at each paint: the first entry not yet dismissed, kept open across paints and drawn again where the team's name has come since. */
  function leftOffer() {
    const list = S.lic && Array.isArray(S.lic.left) ? S.lic.left : [];
    if (S.leftShown && !list.some((x) => x && x.key === S.leftShown)) { S.leftShown = null; leftUnmount(); } /* plant:left-ui-gone */
    if (S.leftShown) { if (!leftEl || leftEl.__said !== leftBubbleHtml()) leftMount(); return; }
    if (S.namingStep) return;
    let seen = S.leftSeen;
    if (seen === undefined) { try { seen = JSON.parse(window.localStorage.getItem("studio.leftSeen") || "[]"); } catch (_) { seen = []; } }
    if (!Array.isArray(seen)) seen = [];
    S.leftSeen = seen;
    const e = list.find((x) => x && typeof x.key === "string" && seen.indexOf(x.key) < 0); /* plant:left-ui-once */
    if (!e) return;
    S.leftShown = e.key;
    leftMount();
  }
  /* The Seat row's partner while a naming waits and its bubble is not open. */
  function namingRow() {
    const n = S.lic && S.lic.naming;
    if (!n || S.namingStep) return null;
    /* BOARD 1017: Accept made this person a candidate (their provider does not vouch for the address), so the owner confirms next: the row keeps
       its label, loses Accept (pressing again would do nothing), and says so (the copywriter's words). */
    const label = n.by ? T("Named a team leader by {OWNER}", { OWNER: n.by }) : T("Named a team leader");
    const provider = (S.lic && SIGN_IN_NAMES[S.lic.provider]) || "";
    if (n.state === "confirm") return sxRow("naming", "accept", label,
      n.by ? T("Accepted. Address not verified by {PROVIDER}. The licence owner confirms it next: {OWNER}. This Studio then takes the paid team leader seat automatically.",
        { PROVIDER: provider, OWNER: n.by })
        : T("Accepted. Address not verified by {PROVIDER}. The licence owner confirms it next. This Studio then takes the paid team leader seat automatically.", { PROVIDER: provider }),
      '<span class="si-state" data-naming-confirm>' + esc(T("waiting for the owner to confirm")) + "</span>");
    return sxRow("naming", "accept", label,
      n.org ? T("Licence: {ORG}. Accepting assigns this Studio a paid team leader seat.", { ORG: n.org }) : T("Accepting assigns this Studio a paid team leader seat."),
      '<button class="btn sm" data-act="naming-open">' + esc(T("Accept…")) + "</button>");
  }
  /* THE OWNER'S SWITCH (decision 47's addition, held for a ruling): who may take a desk seat, the choice of two, each a row with
     its radio, a bold line and a small one; a press acts at once. Not drawn while the question below is unanswered. The copywriter's words. */
  const SWITCH_ITEMS = () => [["off", T("Only people a team leader adds"),
    T("A colleague who signs in on a desk waits for a team leader to add them, by email address or from the Team screen's list.")],
    ["on", T("Anyone at the organisation who signs in"), T("Each colleague's desk takes a seat by itself as they sign in, until the seats run out.")]];
  const switchRows = (act, now) => SWITCH_ITEMS().map(([v, b, small]) => '<div class="sx-row si-radio' + (v === now ? " on" : "") + '" role="radio" aria-checked="'
    + (v === now ? "true" : "false") + '" tabindex="0" data-act="' + act + '" data-v="' + v + '"><span class="si-rd" aria-hidden="true"></span><div class="t"><b>' + esc(b)
    + "</b><small>" + esc(small) + "</small></div></div>");
  /** Whether the question asked once still waits for the owner's answer. */
  const switchAsking = () => !!S.lic && S.lic.signinOwner === true && S.lic.orgDesksAsk === true && S.switchAsk !== "done";
  function switchGroup() {
    if (!S.lic || S.lic.signinOwner !== true || typeof S.lic.orgDesks !== "boolean" || switchAsking()) return null;
    const said = S.licSwitchSaid ? '<p class="si-under" data-switch-refused>' + esc(saidText(S.licSwitchSaid)) + "</p>" : "";
    return { headHtml: '<div class="si-sh" data-org-desks><h3>' + esc(T("Who may take a desk seat")) + "</h3></div>",
      rows: switchRows("lic-switch", S.lic.orgDesks ? "on" : "off"),
      foot: '<p class="si-under">' + esc(T("Changing this keeps everyone already seated.")) + "</p>" + said };
  }
  /* ASKED ONCE (decision 47's addition): when a paid licence first reaches its owner, one card, second on the page, its accent edge at
     the left: what arrived, why the question matters, the choice with the service's answer (ORG_DESKS_DEFAULT) chosen, and one press
     that keeps what is chosen. The band's person button carries a dot until it is answered; then the choice lives in the group above. */
  function switchAskGroup() {
    if (!switchAsking()) return null;
    const pick = S.switchPick === "on" || S.switchPick === "off" ? S.switchPick : S.lic.orgDesks ? "on" : "off";
    const c = S.licSeatsCounts || {}, lead = c.lead ? Number(c.lead.of) : NaN, desk = c.desk ? Number(c.desk.of) : NaN;
    const what = Number.isFinite(lead) && Number.isFinite(desk) ? T("Licence active. Team leader seats: {LEAD}. Desk seats: {DESK}.", { LEAD: String(lead), DESK: String(desk) })
      : T("The licence has arrived.");
    return { cardCls: "si-ask", rows: [sxRow("switch-ask", "accept", what,
      T("One thing to settle, once: desk seats are taken as people sign in, so it matters who may take them. It can be changed here at any time."))]
      .concat(['<div class="si-sh si-in"><h3>' + esc(T("Who may take a desk seat")) + "</h3></div>"], switchRows("switch-pick", pick),
        [sxRow("switch-keep", "", "", "", '<button class="btn sm solid" data-act="switch-ask">' + esc(T("Keep this choice")) + "</button>",
          S.licSwitchSaid ? '<span class="n" data-switch-refused>' + esc(saidText(S.licSwitchSaid)) + "</span>" : "")]) };
  }
  /* ---- THE ADMINISTRATOR'S VIEW (decision 49, held for a ruling; the designer's layout) --------------
     The criterion: a large company's IT decides, in tools it already uses and without touching each computer, who may use
     Etiuda, in which role and with which account, and an ordinary user on a managed computer is shown nothing to buy, try, switch or
     administer. Someone who administers a licence whose seats follow Entra and holds no lead seat sees who is signed in, that the
     organisation decides, that this account holds no seat and why, and the licence's card from licence/admin: nothing to author, buy,
     try or administer, no held list and no Carry on from another computer. Drawn from the administrator's state alone. The words are
     the copywriter's; where the card names no organisation, a sentence
     keeps "the organisation", as her rule for that case says. */
  const adminOrg = () => (S.lic && S.lic.admin && typeof S.lic.admin.org === "string" ? S.lic.admin.org : "");
  /** A day with its year, as the licence's card says it: "30 Nov 2027", "30 lis 2027". */
  function licenceDay(iso) {
    const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(String(iso || ""));
    if (!m) return "";
    try {
      return new Intl.DateTimeFormat(aboutLang() === "pl" ? "pl" : "en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" })
        .format(Date.UTC(+m[1], m[2] - 1, +m[3]));
    } catch (_) { return m[0]; }
  }
  /** The locked mark at a row's right: a value the organisation sets, drawn with no control, so nothing looks pressable. */
  const lockedMark = () => '<span class="si-lock" data-locked>' + I("lock") + "<span>" + esc(T("Set by your organisation")) + "</span></span>";
  /** The identity card: who is signed in and who decides; the acts are the signed-in card's own. */
  function adminTopHtml(f, acts, top, ident) {
    const n = S.lic || {}, org = adminOrg();
    if (f) return top(ident(signInFact(f)[0], signInFact(f)[1], true) + acts);
    if (n.signinAsk) return acctReaskHtml(top, ident, acts, "");
    const who = org ? T("{ORG} decides who uses Etiuda Studio here, and with which account. Its IT department can change that.", { ORG: org })
      : T("The organisation decides who uses Etiuda Studio here, and with which account. Its IT department can change that.");
    const me = acctWho(signedWith());
    return top('<div class="si-id" data-admin-id>' + acctAvHtml("", false) + "<div><b>" + esc(me[0]) + "</b>" + (me[1] ? '<small data-signed-with>' + esc(me[1]) + "</small>" : "")
      + '<span class="si-managed">' + esc(T("Managed by your organisation")) + "</span><small>" + esc(who) + "</small></div></div>" + acts);
  }
  /** Under the card: the sign-in the organisation sets, the seat this account does not hold and why, and the last check. */
  function adminRowsHtml() {
    const n = S.lic || {}, org = adminOrg(), off = S.acctUnreached || n.unanswered === true;
    const how = org ? T("Microsoft · work accounts of {ORG}", { ORG: org }) : T("Microsoft · work accounts of the organisation");
    return [sxRow("signin-by", "card", T("Sign-in"), "", '<span class="si-val">' + esc(how) + "</span>" + lockedMark()),
      sxRow("seat", "accept", T("Seat"), T("This account administers the licence and writes no catalogs, so it holds no seat."),
        '<span class="si-val">' + esc(T("No seat")) + "</span>"),
      sxRow("checked", "clock", T("Last checked"),
        off ? T("The sign-in service cannot be reached just now. Studio keeps working with the catalogs it has.") : "",
        n.checkedAt ? '<span class="si-val">' + esc(acctWhen(n.checkedAt)) + "</span>" : "",
        S.acctCheckSaid ? '<span class="n">' + esc(saidText(S.acctCheckSaid)) + "</span>" : "")];
  }
  /** THE LICENCE: the seats of each kind, bought and in use, the desks assigned beyond them as the fact with the amber dot, the two
   *  dates, and who holds a seat, which Entra's roles decide. */
  function adminLicenceGroup() {
    const c = S.lic.admin, val = (s) => '<span class="si-val">' + esc(s) + "</span>";
    const inUse = (p) => val(T("in use: {A} of {B}", { A: String((p && p.held) || 0), B: String((p && p.of) || 0) }));
    const over = c.waiting && Number(c.waiting.desk) > 0 ? Number(c.waiting.desk) : 0; /* plant:admin-over */
    const deskLine = over ? '<small data-admin-over><span class="si-dot"></span>'
      + esc(T("assigned beyond those bought: {N}. They are seated as seats come free.", { N: String(over) })) + "</small>"
      : "<small>" + esc(T("For the agents, on their desks.")) + "</small>";
    const desk = '<div class="sx-row" data-row="lic-desk">' + I("user") + '<div class="t"><b>' + esc(T("Desk seats")) + "</b>" + deskLine
      + '</div><div class="c">' + inUse(c.seats && c.seats.desk) + "</div></div>";
    return { headHtml: '<div class="si-sh" data-admin-licence><h3>' + esc(T("The licence")) + "</h3></div>",
      rows: [sxRow("lic-lead", "user", T("Team leader seats"), T("For the people who keep the wording, in Etiuda Studio."), inUse(c.seats && c.seats.lead)), desk,
        sxRow("lic-paid", "clock", T("Paid until"), "", val(licenceDay(c.paidUntil))),
        sxRow("lic-updates", "clock", T("Newer versions until"), "", val(licenceDay(c.updatesUntil))),
        sxRow("lic-who", "accept", T("Who holds a seat"),
          T("Agent, Team leader and Administrator roles are assigned in your organisation's Entra. Removing a person there removes their seat within seven days."),
          val(T("Roles in Microsoft Entra")) + lockedMark())] };
  }
  /** Account's groups, none where no provider is offered, so the section is not listed (a section is listed once it holds a row). */
  function acctGroups() {
    if (!signInOffered().length) return [];
    const groups = [{ rows: [acctTopHtml()] }];
    if (adminIn()) return groups.concat([{ rows: adminRowsHtml() }, adminLicenceGroup()]); /* plant:admin-groups */
    if (signedIn()) {
      const asked = switchAskGroup();
      if (asked) groups.push(asked);
      groups.push({ rows: acctRowsHtml() });
      for (const g of [leadSeatGroup(), unnamedGroup(), deskSeatsGroup(), switchGroup(), leadTeamGroup(), askOwnerGroup(), relaySeatGroup()]) if (g) groups.push(g);
    }
    return groups;
  }
  /* The band's account panel while signed in: who, the seat, and Account settings (no code, board 1017). */
  function acctPopHtml() {
    onScreen("chrome");
    const me = acctWho(signedWith()), who = acctAvHtml("", false) + "<div><b>" + esc(me[0]) + "</b>" + (me[1] ? '<small data-signed-with>' + esc(me[1]) + "</small>" : "") + "</div>";
    const line = adminIn() ? T("No seat") : T("Etiuda Studio, team leader seat");
    return '<div class="si-id">' + who + "</div>"
      + '<div class="body"><p>' + esc(line) + "</p></div>"
      + '<div class="foot"><button class="btn solid" data-act="acct-open">' + esc(T("Account settings")) + "</button></div>";
  }
  function acctPopShow(on, keyed) {
    S.acctPop = !!on;
    paintAcctPop();
    if (!S.acctPop && keyed && $("#btnAcct")) $("#btnAcct").focus();
  }
  /** What this Studio holds, read at the start where sign-in is offered, so the door and Account know who is signed in. */
  async function signInLoad() {
    if (!API || !API.licence || !(S.host && Array.isArray(S.host.signIn) && S.host.signIn.length)) return;
    const r = await API.licence();
    if (r && !r.error) { S.lic = r; await leadSeatsLoad(); }
  }
  /* Whether the lead seats held stand above the count bought, which only the owner's own seat can make so (seat/list's counts). */
  const seatsOver = (r) => !!(r && r.counts && r.counts.lead && Number(r.counts.lead.held) > Number(r.counts.lead.of));
  /* The owner's seats and the names written beside them, asked of the shell for a signed-in owner; anyone else asks nothing. */
  async function leadSeatsLoad() {
    S.licSeats = null; S.licSeatsOver = false; S.licSeatsCounts = null; S.licFreed = null; S.licUnnamed = null; S.licTeam = null; S.licNamings = null; S.licPeople = null; S.licPeopleUnread = false;
    S.licSeatsUnread = false;
    if (signedIn() && S.lic && S.lic.signinOwner !== true && S.lic.signinAskOwner !== true && API && API.licenceTeam) {
      const t = await API.licenceTeam();
      S.licTeam = t && !t.error && t.team !== undefined ? t : null;
    }
    S.licKeys = null;
    if (signedIn() && API && API.licenceKeys) { const ks = await API.licenceKeys(); S.licKeys = ks && !ks.error && Array.isArray(ks.keys) ? ks.keys : null; }
    if (!signedIn() || !ownerOn() || !API || !API.licenceSeats) return;
    const r = await API.licenceSeats();
    S.licSeats = r && !r.error && Array.isArray(r.seats) ? r.seats : null;
    /* seat/list refused (the shell hands its reason with no seats) or the shell's own fault: the seats were not read, which is not none. */
    S.licSeatsUnread = !r || !!r.error || !!r.reason || !Array.isArray(r.seats);
    S.licSeatsOver = seatsOver(r);
    S.licSeatsCounts = r && r.counts && typeof r.counts === "object" ? r.counts : null;
    S.licUnnamed = r && !r.error && Array.isArray(r.unnamed) ? r.unnamed : null;
    S.licNamings = r && !r.error && Array.isArray(r.namings) ? r.namings : null;
    S.licPeople = r && !r.error && Array.isArray(r.people) ? r.people : null;
    S.licPeopleUnread = !!r && !r.error && r.peopleUnread === true;
  }
  /** The owner's lead seats as the shell answered them after an act (studio:licence-name, studio:licence-switch). */
  function leadSeatsTook(r) {
    S.licSeats = Array.isArray(r.seats) ? r.seats : S.licSeats;
    S.licSeatsOver = seatsOver(r);
    if (r.counts && typeof r.counts === "object") S.licSeatsCounts = r.counts;
    if (Array.isArray(r.unnamed)) S.licUnnamed = r.unnamed;
    if (Array.isArray(r.namings)) S.licNamings = r.namings;
    if (Array.isArray(r.people)) { S.licPeople = r.people; S.licPeopleUnread = r.peopleUnread === true; }
  }
  /* What Check now answered: the cover repainted with what the shell now says this Studio holds. A refusal is said in the cover
     and changes nothing. */
  function licenceTook(r) {
    if (!r || r.error) { S.err = errOf(r); paintCover(); return false; }
    S.err = null;
    if (r.licence) { S.lic = r; if (r.signing && S.host) S.host.signing = r.signing; }
    paintCover();
    return true;
  }

  /* ---- WHERE A TEAM ON THE RELAY STANDS ------------------------------------------------------------------ (board 935)
   * A team the relay holds past working inside its grant is said where Studio shows the team's relay: on the Licence cover, one row
   * per team, and on the team's own Desks screen; and each step, with its dates, once as a notice, the cover below. `x` is one row of
   * the shell's relayLapses: {team, names, step, until, readOnly, swept}, the dates as days. Each sentence says where the team stands,
   * what comes next and when, that nothing on the desks or in Studio is deleted, and where a licence is renewed. A team working inside
   * its grant has no row, and nothing new is shown for it. The words are the copywriter's (ui/lang.js). */
  function lapseSaid(x, away) {
    const day = (iso) => aboutDay(iso) || String(iso || "");
    const v = { UNTIL: day(x.until), READONLY: day(x.readOnly), SWEPT: day(x.swept) };
    /* A sentence that holds a date and stands alone is its own string, and is left out where that date is not known; a date
       inside a longer sentence is said as the day, or as nothing where none is known. */
    const said = (...parts) => parts.filter((p) => p).join(" ");
    const swept = x.swept ? T("On {SWEPT} the relay deletes the team's copy.", v) : ""; /* plant:g2s-page-swept */
    /* Its place taken by another key: said with the renewal on the Licence cover and in the notice, and without it on the Desks screen. */
    if (x.step === "taken" && x.first === true) return T("This team could not be set up. Start a new team and invite its team members."); /* plant:rr-page-first */
    if (x.step === "taken") return away ? T("This team could not be restored to Etiuda's service. Start a new team and invite its team members again. Catalogs on the team's computers and in Studio are kept.") : T("The licence is renewed, but the team could not be restored to Etiuda's service. Start a new team and invite its team members again."); /* plant:rr-page-taken */
    /* The same sentence on the Licence cover, in the notice and on the Desks screen. Fetching while the check is in flight;
       the nothing-found sentence once that check has finished without a grant the relay accepts. */
    if (x.step === "revoked") return T("The team's licence is being renewed. This normally takes minutes, at most an hour. Until then nothing new reaches the team, and Studio cannot publish."); /* plant:rr-page-revoked */
    if (x.step === "revoked-none") return T("The team's licence could not be renewed yet. Studio retries each time it opens. Until then nothing new reaches the team, and Studio cannot publish."); /* plant:rr-page-none */
    if (x.step === "grace") return T("This team's relay licence ended on {UNTIL}. Its team members work as before until {READONLY}; after that they can only read what is on the relay, and on {SWEPT} the relay deletes the team's copy. Nothing on the team's computers or in Studio is ever deleted. A licence is renewed from the Menu, under Settings, then Account.", v);
    if (x.step === "read-only") return said(T("This team's relay licence ended on {UNTIL}, and since {READONLY} the relay is read-only: nothing new passes through it, from Studio or from a team member, so publishing waits for the renewal.", v),
      swept, T("Nothing on the team's computers or in Studio is ever deleted. A licence is renewed from the Menu, under Settings, then Account."));
    if (x.step === "lapsed") return said(T("This team's licence or trial for the relay ended on {UNTIL}, and the relay no longer carries its revisions.", v),
      swept, T("Nothing on the team's computers or in Studio is ever deleted. To keep the team on the relay, this Studio needs a licence: signing in, from the Menu, under Settings, then Account, brings one."));
    return said(x.swept ? T("The relay deleted this team's copy on {SWEPT}, after its licence ended.", v) : "", T("Nothing on the team's computers or in Studio was deleted."),
      T("Renewing the licence brings the team back: at the next sync Studio puts it on the relay again with its latest revision, and the team members on the team's list rejoin by themselves. To renew: Menu, then Settings, then Licence.")); /* plant:rr-page-back */
  }
  const lapseName = (x) => (x.names && x.names.length ? x.names.join(", ") : T("A team on the relay"));
  const lapseRowHtml = (x) => '<div class="kv" data-lapse="' + esc(x.step) + '"><span class="k">' + esc(lapseName(x)) + "</span>"
    + '<span class="n">' + esc(lapseSaid(x))
    + "</span></div>";
  /* The notice: the steps the shell hands over as not yet given, once each (shell/main.js relayLapses). Asked as the page starts and
     whenever the shell says one is due; where another cover is open, it waits for that cover to close. */
  async function relayLapseAsk() {
    const r = API && API.relayLapse ? await API.relayLapse() : null;
    /* The notice is once per step. The map keeps every team still past its grant after that notice is closed. */
    if (r && !r.error && Array.isArray(r.teams)) {
      const prev = JSON.stringify(S.relayStand || []);
      S.relayStand = r.teams;
      const quiet = !Array.isArray(r.due) || r.due.length === 0;
      /* the Overview only (it painted the Overview over Team before), with the focus kept, and after a travel in flight */
      if (quiet && prev !== JSON.stringify(S.relayStand) && !S.cover && S.screen === "projects" && S.home === "overview") {
        if (S.places) S.places.repaint = true; else paintOverview(true); /* plant:ovm-relay */
      }
    }
    if (!r || r.error || !Array.isArray(r.due) || !r.due.length) return false;
    S.lapseDue = (S.lapseDue || []).filter((x) => !r.due.some((y) => y.team === x.team)).concat(r.due); /* plant:g2s-page-due */
    if (!S.cover) { S.cover = "relay-lapse"; paint(); } else if (S.cover === "relay-lapse") paintCover();
    return true;
  }
  /* The lead closed the notice: each step it showed is told, and only then (shell/main.js studio:relay-lapse-seen). */
  function relayLapseSeen() {
    const rows = S.lapseDue || [];
    S.lapseDue = null;
    if (rows.length && API && API.relayLapseSeen) Promise.resolve(API.relayLapseSeen(rows.map((x) => ({ team: x.team, key: x.key })))).catch(() => {}); /* plant:g2s-page-seen */
  }

  /* ---- the About ------------------------------------------------------------------------------------------------------
   *
   * ABOUT IS A PAGE OF SETTINGS' ABOUT SECTION, as the desk's is, not a window: the mark and the name, the version with its day
   * and what the shell says of a newer one, what Studio publishes for and the source's licence, the agreement folded open in
   * place, and the credit. The Menu's and the rail's About open this section.
   *
   * EVERY FACT IS READ, NEVER TYPED: the version is what the shell reports (app.getVersion()), the day under it is the
   * `released` field a packaged build carries and is left out where there is none rather than filled from the clock, and the
   * engine is src/studio.mjs's MIN_ENGINE, the same value every new draft is stamped with.
   *
   * THE AGREEMENT IS READ WHEN ITS FOLD FIRST OPENS: the shell reads packaging/license_<lang>.txt off the program's own disk
   * and the page sets it the desk's way (aboutLegalHtml), its title standing in the fold's own heading.
   */
  const MAKER_WORD = "Stardust";
  /** "Stardust" in a finished sentence, made the maker's link; the shell decides where it goes. */
  function makerHtml(said) {
    return esc(said).split(MAKER_WORD)
      .join('<a href="https://stardustcore.com" data-act="maker">' + MAKER_WORD + "</a>");
  }
  /** A day as the screen's language writes it ("5 October 2026", "5 października 2026"), empty for
   *  anything that is not one: the desk's aboutDay, src/modules/about.js at the pin. */
  function aboutDay(iso) {
    const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(String(iso || ""));
    if (!m) return "";
    try {
      return new Intl.DateTimeFormat(aboutLang() === "pl" ? "pl" : "en-GB",
        { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })
        .format(Date.UTC(+m[1], m[2] - 1, +m[3]));
    } catch (_) { return m[0]; }
  }
  /** A day as a sign-in's row says it, the language's own short month and no year: "3 Nov", "3 lis". */
  function signDay(iso) {
    const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(String(iso || ""));
    if (!m) return String(iso || "");
    try {
      return new Intl.DateTimeFormat(aboutLang() === "pl" ? "pl" : "en-GB", { day: "numeric", month: "short", timeZone: "UTC" })
        .format(Date.UTC(+m[1], m[2] - 1, +m[3])).replace(/\.$/, "");
    } catch (_) { return m[0]; }
  }
  function aboutRow(k, v, n, btn) {
    return '<div class="kv ab-kv"><span class="k">' + esc(k) + '</span><span class="ab-v">'
      + '<span class="v">' + v + "</span>" + (n ? '<span class="n">' + n + "</span>" : "")
      + "</span>" + (btn || "") + "</div>";
  }
  /** The About section's one row: the page itself. */
  function aboutPageHtml() {
    const h = S.host || {};
    const open = !!S.aboutLicOpen;
    return '<div class="sx-row ab-page" data-row="about"><div class="ab-in">'
      + '<div class="ab-top">' + markHtml() + '<span class="ab-name">Etiuda Studio</span></div>'
      + aboutVersionHtml(h, aboutDay(h.released))
      + aboutRow(T("Publishes for"), esc(T("Etiuda {ENGINE} and later", { ENGINE: h.minEngine || "" })),
          esc(T("Every revision this Studio publishes opens on a desk running that version or a newer one.")))
      + aboutRow(T("Source"), esc(T("Etiuda Source-Available Licence 1.0")),
          esc(T("Governs the published source of Etiuda, on which Studio is built.")))
      + '<details class="ab-acc"' + (open ? " open" : "") + '><summary data-act="about-licence">'
      + '<span class="ab-tw">' + I("chevron-right") + '</span><span class="ab-acc-t"><b>' + esc(T("Etiuda End-User Licence Agreement")) + "</b>"
      + "<small>" + esc(T("An organisation holds a subscription to Etiuda with Studio for each author it names."
            + " Publishing is open while the subscription is current, and the catalogs stay the"
            + " organisation's own, to open, edit and export at any time.")) + "</small></span></summary>"
      + (open ? aboutLegalHtml() : "") + "</details>"
      /* THE CREDIT IS THE DESK'S THREE LINES, copyright and trademark, the licensor, then the maker. */
      + '<p class="ab-credit">© 2026 Max Gwiazda. ' + esc(T("Etiuda is a trademark of Max Gwiazda.")) + "<br>"
      + esc(T("Licensor: Stardust Maxim Gwiazda, NIP\u00a05242711262, Poland.")) + "<br>" + makerHtml(T("Made by Stardust.")) + "</p>"
      + "</div></div>";
  }
  /** The agreement without its first line, which is its title and stands in the fold's heading; a paragraph that opens on a
   *  heading of four words or fewer ("Seats.") sets it in bold: the desk's aboutLegalHtml. */
  function aboutLegalHtml() {
    const paras = String(S.agreement[aboutLang()] || "").split(/\n\s*\n/).map((p) => p.replace(/\s+/g, " ").trim()).filter(Boolean);
    paras.shift();
    return '<div class="ab-legal">' + paras.map((p) => {
      const m = /^([^.,]+\.) (.+)$/.exec(p);
      return "<p>" + (m && m[1].split(" ").length <= 4 ? "<b>" + esc(m[1]) + "</b> " + esc(m[2]) : esc(p)) + "</p>";
    }).join("") + "</div>";
  }
  /** The language the About is spoken in, which is its date's and the agreement's. */
  function aboutLang() {
    return window.STUDIO_T.lang() === "pl" && window.STUDIO_T.ready("about") ? "pl" : "en";
  }

  /** About's version, the desk's way: the number large, its day and what the shell says of a newer one beside it, and See
   *  what's new at the row's end where one is offered. */
  function aboutVersionHtml(h, day) {
    const u = S.update, o = u ? updateOffer() : null;
    const lines = [day ? T("Released on {DATE}", { DATE: day }) : ""];
    if (o) lines.push(T("Newest available: {VERSION}", { VERSION: o.version }));
    else if (u) lines.push(u.about === "newest" ? T("This is the newest version.")
      : T("Whether a newer version exists could not be checked just now. This one works as it is."));
    const cap = lines.filter(Boolean).map(esc).join("<br>");
    return '<div class="ab-ver"><span class="ab-num">' + esc(h.version || "") + "</span>"
      + (cap ? '<span class="ab-cap">' + cap + "</span>" : "") + (o ? updateSeeHtml("btn sm ab-see") : "") + "</div>";
  }

  /* THE ACTS ONLY SETTINGS, THE DOOR, ACCOUNT, BUY AND ABOUT WRITE, joined to ui/app.js's ACTS. Each is looked up by name when pressed. */
  const SETTINGS_ACTS = {
    "follow-base-take": async (el) => {
      const cat = el && el.getAttribute("data-catalog");
      if (!cat) return;
      const r = await API.baseTake(cat);
      if (!r || r.error) { S.err = errOf(r); paintMain(); return; }
      S.err = null;
      await loadProjects();
      landOn(r);
    },
    /* THE INTERFACE LANGUAGE, CHOSEN AND KEPT (board 465). The choice is stored as it is made,
       as the theme is; what the screens then paint is still the table's business - a screen
       whose words have no Polish stays English on a Polish desk, which is ui/lang.js's rule and
       not this control's. So the control shows the CHOICE and the screens show what the table
       can honour. */
    "set-lang": async (el) => {
      S.uiLang = el.getAttribute("data-v") === "pl" ? "pl" : "en";
      window.STUDIO_T.set(S.uiLang);
      for (const t of S.tabs || []) if (t && t.place) t.place.face = null;
      if (API) await API.uiLang(S.uiLang);
      paint();
    },
    "follow-leave-ask": () => {
      S.cover = "follow-leave";
      S.err = null;
      paint();
    },
    "copy-report": async () => {
      const txt = maintenanceReportText(S.mt || {});
      if (API && API.copy) await API.copy(txt);
      tell(T("Copied."));
    },
    "reread-library": async () => {
      await loadProjects();
      if (S.open && S.open.dir) {
        try {
          const opened = await API.open(S.open.dir);
          if (opened && !opened.error) S.open = opened;
        } catch {}
      }
      await loadMaintenance();
      paint();
    },
    /* the all-sections page of Settings */
    "sx-all": () => {
      S.sx.sec = "all"; S.sx.q = ""; S.err = null;
      paintMain();
    },
    /* a section of the Settings tab; a search typed is let go, since the section asked for is the answer wanted */
    "sx-sec": (el) => {
      const v = el.getAttribute("data-v");
      if (v === "all") { ACTS["sx-all"](); return; }
      if (!SX_SECTIONS.some((x) => x.id === v)) return;
      S.sx.sec = v; S.sx.q = ""; S.err = null;
      paintMain();
    },
    /* Sign-in (board 980), from the door or from Account: the provider's name to the shell, which answers once the browser has come
       back, or refuses with its reason; "Use another account" is the same press, the provider's own page asking which account. A
       refusal is drawn where the press was, as that place's heading; a cancel draws nothing. A sign-in closes the door for good. */
    "lic-signin": async (el) => {
      const provider = el.getAttribute("data-v");
      if (S.signing || !API || !API.licenceSignIn || !SIGN_IN_NAMES[provider]) return;
      const where = doorShown() ? "door" : "account";
      S.signing = { provider, where }; S.signFail = null; S.err = null; S.acctCheckSaid = null;
      paint();
      let r = null;
      try { r = await API.licenceSignIn(provider); } finally { S.signing = null; }
      if (r && !r.error) {
        S.lic = r; S.acctUnreached = false; S.licFreed = null; S.licSeatErr = null;
        S.signDoor = null;
        await leadSeatsLoad();
      } else {
        const said = errOf(r);
        const why = said && typeof said === "object" && typeof said.why === "string" ? said.why : "";
        S.signFail = why === "signin-cancelled" ? null : { where, provider, why, said };
        /* A refusal "no-licence" leaves the shell its code for Buy (board 1020): the view is read again so Buy can stand under it. */
        if (why === "signin-no-licence" && API.licence) { try { const l = await API.licence(); if (l && !l.error) S.lic = l; } catch { /* the fact stands alone */ } } /* plant:buy-refused-reload */
      }
      paint();
    },
    /* The browser still out: Cancel closes the shell's loopback and the press above ends as cancelled; Open the browser again opens
       the provider's page of this same sign-in once more. */
    "signin-stop": async () => { if (API && API.licenceSignInStop) await API.licenceSignInStop(); },
    "signin-again": async () => { if (API && API.licenceSignInAgain) await API.licenceSignInAgain(); },
    /* The sign-in link, while the browser is awaited: Copy as every Copy here does it, and a click in its field selects all. */
    "signin-link-copy": async (el) => {
      const link = S.signing && S.signing.link;
      if (!link || !API || !API.copy) return;
      copiedOn(el, await API.copy(link));
      tell(T("Copied."));
    },
    "signin-link-select": (el) => { try { el.select(); } catch { /* a field gone with the wait */ } },
    /* The door's way out: export each project's latest edition as a catalog file, and its current cards to CSV, edition or not,
       so cards edited since the last edition go out too. */
    /* SAVE THE DRAFTS AS FILES… KEEPS ITS PROMISE: one folder, chosen once, then every catalog's draft in it as a catalog file with its cards
       as sheets, published or not (src/studio.mjs saveDrafts). Was: the newest published edition of each catalog and its cards, two
       dialogs a catalog. The marks plant:s3-door-newest and plant:s3-door-cards stood on that edition's lookup and the sheets' own
       dialog, both gone; they stay in this comment until the plant guard has a way to retire one. */
    "door-save": async () => {
      if (!API) return;
      /* plant:s3-door-save */
      if (!API.csvPick || !API.draftsSave) return;
      const to = await API.csvPick(T("Save the drafts as files…"));
      if (to && to.error) { S.err = errOf(to); paint(); return; }
      if (!to || !to.folder) return;
      const r = await API.draftsSave(to.folder); /* plant:s3-door-one */
      if (!r || r.error) { S.err = errOf(r); paint(); return; }
      S.err = r.failed && r.said ? r.said : null;
      if (r.saved) { S.sent = r.folder; tell(r.folder); }
      paint();
    },
    /* The door's press: what signing in does, opened and closed in place; the press keeps the focus (refocus). */
    /* Copy for support: every team's technical details as text, written by the shell; the button reads Copied a moment (copiedOn). */
    "tech-copy": async (el) => {
      const r = API && API.copy ? await API.copy(techText()) : null; /* plant:tech-copy */
      if (!copiedOn(el, r)) tell(T("Nothing was copied."));
    },
    "door-more": () => { S.doorMore = S.doorMore !== true; paintMain(); },
    /* The rail's Sign in, or the one beside a paused act: the door, in place of Overview. */
    "door-open": async () => {
      S.signDoor = "open"; S.signFail = null; S.cover = null; S.err = null;
      if (S.screen !== "projects" && ACTS["to-projects"]) await ACTS["to-projects"]();
      paint();
    },
    /* Sign out: the shell signs out at once and clears what Studio made here for the person (shell/main.js says what goes and what
       stays), or waits for the account, or asks off line (signOutAsk); the licence file and every catalog stay. */
    "acct-signout": async () => {
      if (S.signing || S.soBusy || !API || !API.licenceSignOut) return;
      if (S.lic && S.lic.signOutWaiting) return;
      await signOutAsk("out");
    },
    /* Another computer signed out, after a fresh sign-in in the browser; the list comes back as it now stands, or the row says why not. */
    "key-end": async (el) => {
      const key = el.getAttribute("data-v");
      if (!key || S.keyEnding || !API || !API.licenceKeyEnd) return;
      S.keyEnding = true; S.licKeyErr = null; S.licKeyEnded = false; paint();
      const r = await API.licenceKeyEnd(key);
      S.keyEnding = false;
      if (r && !r.error && Array.isArray(r.keys)) S.licKeys = r.keys;
      if (r && !r.error && r.ended === true) S.licKeyEnded = true; else S.licKeyErr = key;
      paint();
    },
    /* Off line, with changes not yet on the account: signed out without them. */
    "so-lose": async () => { await signOutAsk("lose"); },
    /* THE NAMED PERSON'S OWN PRESS (board 1011): Not now and Done change nothing and leave the row; Accept is sent at the press. */
    "naming-notnow": () => { namingClose(); paint(); },
    "naming-done": () => { namingClose(); paint(); },
    "left-done": () => { leftDone(); paint(); },
    "naming-open": () => { if (!S.lic || !S.lic.naming) return; S.namingStep = "ask"; namingMount(); paint(); },
    "naming-accept": async () => {
      if (S.namingStep !== "ask" || !API || !API.licenceAccept) return;
      const r = await API.licenceAccept();
      if (!r || r.error) { S.acctCheckSaid = errOf(r); namingClose(); paint(); return; }
      S.lic = r; S.acctUnreached = false; S.acctCheckSaid = null;
      if (r.namingResult === "full" && r.naming) { S.namingStep = "full"; namingMount(); paint(); return; }
      namingClose();
      await leadSeatsLoad();
      paint();
      /* After the repaint, which empties the status line: the copywriter's toast for an Accept that made this person a candidate (board 1017). */
      if (r.namingResult === "confirm") tell(r.naming && r.naming.by ? T("Accepted; {OWNER} confirms it next.", { OWNER: r.naming.by }) : T("Accepted. The licence owner confirms it next."));
    },
    /* Check now on the door: the quiet check at once. A service not reached is the calm state; any other refusal is said in the row. */
    "acct-check": async () => {
      if (!API || !API.licenceCheck) return;
      const r = await API.licenceCheck();
      if (r && !r.error) { S.lic = r; S.acctUnreached = false; S.acctCheckSaid = null; S.licFreed = null; await leadSeatsLoad(); }
      else {
        const said = errOf(r), why = said && typeof said === "object" ? said.why : "";
        S.acctUnreached = why === "unreached";
        S.acctCheckSaid = why === "unreached" ? null : said;
      }
      paint();
    },
    "acct-open": () => {
      S.acctPop = false; S.sx.sec = "account"; S.sx.q = "";
      screenOpen("settings");
    },
    "lic-check": async () => { if (licenceTook(await API.licenceCheck())) { await leadSeatsLoad(); paintCover(); } },
    /* The owner frees a lead seat, named by the person's pseudonym, at once; the shell answers the list as it now stands, or refuses, and the
       refusal is said on that seat's row, its Free still there. */
    "lic-seat-free": async (el) => {
      const key = el.getAttribute("data-v");
      if (!key || !API || !API.licenceSeatFree) return;
      const was = (Array.isArray(S.licSeats) ? S.licSeats : []).find((x) => x.person === key);
      const r = await API.licenceSeatFree(key);
      if (!r || r.error) { S.licSeatErr = { key, said: errOf(r) }; paint(); return; }
      S.licSeatErr = null; S.licFreed = key; S.licFreedNamed = !!was && was.named === true; S.licFreedName = (was && (was.name || was.address)) || "";
      S.licSeats = Array.isArray(r.seats) ? r.seats : null;
      S.licSeatsOver = seatsOver(r);
      if (r.counts && typeof r.counts === "object") S.licSeatsCounts = r.counts;
      if (Array.isArray(r.namings)) S.licNamings = r.namings;
      paint();
    },
    /* The owner names a colleague on a trial of their own, by the pseudonym the list gave, at once; the list comes back as it now stands,
       or the refusal is said on the row (board 1017: never a code). */
    "lic-name": async (el) => {
      const key = el.getAttribute("data-v");
      if (!key || !API || !API.licenceNamePerson) return;
      const r = await API.licenceNamePerson(key);
      if (!r || r.error) { S.licSeatErr = { key, said: errOf(r) }; paint(); return; }
      S.licSeatErr = null; leadSeatsTook(r);
      paint();
    },
    /* A match picked under the field: its name in the field, and Name as lead names that person. */
    "lic-name-pick": (el) => {
      const key = el.getAttribute("data-v"), p = (Array.isArray(S.licPeople) ? S.licPeople : []).find((x) => x.person === key);
      if (!p) return;
      S.licNamePick = { person: p.person, name: p.name || p.address || "" };
      S.licNameTyped = S.licNamePick.name; S.licNameSaid = null;
      paint();
    },
    /* NAME AS LEAD, the one press (board 1017): the person picked from the licence's teams, else the address typed; what is not yet an
       address is said under the field and sends nothing. */
    "lic-name-go": async () => {
      const el = document.querySelector ? document.querySelector("#main input[data-lead-name-field]") : null;
      const typed = el ? String(el.value || "") : String(S.licNameTyped || "");
      if (!typed.trim() || !API) return;
      S.licNameTyped = typed;
      const pick = S.licNamePick && S.licNamePick.name === typed ? S.licNamePick : null;
      if (!pick && !addressShaped(typed)) { S.licNameSaid = null; paint(); return; }
      const r = pick ? (API.licenceNamePerson ? await API.licenceNamePerson(pick.person) : null)
        : (API.licenceNameAddress ? await API.licenceNameAddress(typed.trim()) : null);
      if (!r) return;
      S.licNameSaid = !r.error ? null : { said: errOf(r) };
      if (!r.error) { S.licNameTyped = ""; S.licNamePick = null; leadSeatsTook(r); }
      paint();
    },
    /* Withdraw a naming waiting, or Decline a person who pressed on it (the service holds no decline of one candidate, so the naming goes and
       may be made again): at once, with no confirmation, since nothing was taken. */
    "lic-naming-withdraw": async (el) => {
      const key = el.getAttribute("data-v");
      if (!key || !API || !API.licenceNamingWithdraw) return;
      const r = await API.licenceNamingWithdraw(key);
      if (!r || r.error) { S.licSeatErr = { key, said: errOf(r) }; paint(); return; }
      S.licSeatErr = null; leadSeatsTook(r);
      paint();
    },
    /* Confirm as lead: the owner confirms the person shown, by the naming's handle and the person's pseudonym. */
    "lic-confirm": async (el) => {
      const key = el.getAttribute("data-v"), person = el.getAttribute("data-p");
      if (!key || !person || !API || !API.licenceConfirm) return;
      const r = await API.licenceConfirm(key, person);
      if (!r || r.error) { S.licSeatErr = { key: key + person, said: errOf(r) }; paint(); return; }
      S.licSeatErr = null; leadSeatsTook(r);
      paint();
    },
    /* The owner's switch, from Account: at once, the shell answering the licence as it now stands. */
    "lic-switch": async (el) => {
      const v = el.getAttribute("data-v");
      if ((v !== "on" && v !== "off") || !API || !API.licenceSwitch) return;
      const r = await API.licenceSwitch(v === "on");
      if (!r || r.error) { S.licSwitchSaid = errOf(r); paint(); return; }
      S.licSwitchSaid = null; S.lic = r; if (r.seatsNow) leadSeatsTook(r.seatsNow);
      paint();
    },
    /* The question asked once: a pick moves the radio, and Keep this choice keeps what is picked. */
    "switch-pick": (el) => {
      const v = el.getAttribute("data-v");
      if (v === "on" || v === "off") S.switchPick = v;
      paint();
    },
    "switch-ask": async () => {
      if (!API || !API.licenceSwitch || !S.lic) return;
      const pick = S.switchPick === "on" || S.switchPick === "off" ? S.switchPick : S.lic.orgDesks ? "on" : "off";
      const r = await API.licenceSwitch(pick === "on");
      if (!r || r.error) { S.licSwitchSaid = errOf(r); paint(); return; }
      S.licSwitchSaid = null; S.switchAsk = "done"; S.lic = r; if (r.seatsNow) leadSeatsTook(r.seatsNow);
      paint();
    },
    /* THE MAKER'S LINK: the shell opens its one address in the browser; the page hands none over. */
    maker: () => { if (API && API.maker) API.maker(); },
    "buy-open": () => { if (API && API.buyOpen) API.buyOpen(); }, /* plant:buy-open-name */
    "set-theme": (el) => {
      S.theme = el.getAttribute("data-v");
      applyTheme(S.theme);
      if (API) API.theme(S.theme);
      paint();
    },
    "set-size": async (el) => { await sizeAsk(+el.value, true); }, /* plant:size-seg */
    "set-reopen": async (el) => {
      const v = el.getAttribute("data-v") === "yes";
      if (!S.prefs) S.prefs = Object.assign({}, PREF_DEFAULTS);
      const wasTabs = S.prefs.reopenTabs;
      const wasLast = S.prefs.reopenLast;
      S.prefs.reopenTabs = v;
      S.prefs.reopenLast = v;
      if (API && API.prefs) {
        const r = await API.prefs({ reopenTabs: v });
        if (r && r.error) {
          S.prefs.reopenTabs = wasTabs;
          S.prefs.reopenLast = wasLast;
          S.err = errOf(r);
        } else {
          S.err = null;
        }
      }
      sxPagePaint();
    },
    "set-animations": async (el) => {
      const v = el.getAttribute("data-v") === "yes";
      if (!S.prefs) S.prefs = Object.assign({}, PREF_DEFAULTS);
      const was = S.prefs.animations;
      S.prefs.animations = v;
      applyAnimations(v);
      if (API && API.prefs) {
        const r = await API.prefs({ animations: v });
        if (r && r.error) {
          S.prefs.animations = was;
          applyAnimations(was);
          S.err = errOf(r);
        } else {
          S.err = null;
        }
      }
      sxPagePaint();
    },
    "set-density": async (el) => {
      const v = el.getAttribute("data-v") === "compact" ? "compact" : "comfortable";
      if (!S.prefs) S.prefs = Object.assign({}, PREF_DEFAULTS);
      const was = S.prefs.density;
      S.prefs.density = v;
      applyDensity(v);
      if (API && API.prefs) {
        const r = await API.prefs({ density: v });
        if (r && r.error) {
          S.prefs.density = was;
          applyDensity(was);
          S.err = errOf(r);
        } else {
          S.err = null;
        }
      }
      sxPagePaint();
    },
    "set-start-win": (el) => {
      const on = el.getAttribute("data-v") === "yes";
      if (!S.host) S.host = {};
      if (!S.host.loginItem) S.host.loginItem = {};
      S.host.loginItem.openAtLogin = on;
      if (API && API.setLoginItem) API.setLoginItem(on);
      paint();
    },
    "set-close-policy": (el) => {
      const quit = el.getAttribute("data-v") === "quit";
      S.quitOnClose = quit;
      if (API && API.setClosePolicy) API.setClosePolicy(quit);
      paint();
    },
    "set-notifications": (el) => {
      const on = el.getAttribute("data-v") === "yes";
      S.trayNotes = on;
      if (API && API.setNotifications) API.setNotifications(on);
      paint();
    },
    "set-tray-bubble": (el) => {
      const on = el.getAttribute("data-v") === "yes";
      S.trayBubble = on;
      if (API && API.setTrayBubble) API.setTrayBubble(on);
      paint();
    },
    "set-tray-badge": (el) => {
      const on = el.getAttribute("data-v") === "yes";
      S.trayBadge = on;
      if (API && API.setTrayBadge) API.setTrayBadge(on);
      paint();
    },
    "set-notify-proposals": (el) => {
      const on = el.getAttribute("data-v") === "yes";
      S.notifyProposals = on;
      if (API && API.setNotifyProposals) API.setNotifyProposals(on);
      paint();
    },
    "set-notify-requests": (el) => {
      const on = el.getAttribute("data-v") === "yes";
      S.notifyRequests = on;
      if (API && API.setNotifyRequests) API.setNotifyRequests(on);
      paint();
    },
    "sc-bind": (el) => {
      const id = el.getAttribute("data-bind");
      const slot = +(el.getAttribute("data-slot") || 1);
      if (typeof StudioKeys !== "undefined" && StudioKeys.startCapture) {
        StudioKeys.startCapture(id, slot);
        sxPagePaint();
        sayOnly(slot === 2
          ? T("Press the alternative (Esc to cancel, Ctrl+Backspace to clear)")
          : T("Press the new shortcut (Esc to cancel, Ctrl+Backspace for the default)"));
      }
    },
    "reset-shortcuts": async () => {
      if (typeof StudioKeys !== "undefined" && StudioKeys.resetShortcuts) {
        StudioKeys.resetShortcuts();
        saveShortcuts();
        sxPagePaint();
        sayOnly(T("Shortcuts reset"));
      }
    },
  };

  return {
    COPIED_MS, SETTINGS_ACTS, SX_SECTIONS, aboutLang, acctAvHtml, acctPopHtml, acctPopShow, acctReaskHtml,
    acctRowsHtml, acctTopHtml, acctWhen, addressShaped, adminIn, adminTopHtml, confirmSub, doorFocus, doorHtml,
    doorProvs, doorShown, followChanged, followedRowHtml, lapseRowHtml, lapseSaid, leadSugHtml, licenceCoverHtml, licenceTook,
    loadMaintenance, makerHtml, namingBubbleHtml, namingOffer, leftBubbleHtml, leftOffer, ownerOn, paintScreenTab, proxyAskWords, relayLapseAsk,
    leadSeatsLoad, relayLapseSeen, saveShortcuts, settingsPageHtml, signDay, signInBeside, signInButtons, signInCopyBtn, signInFact,
    signInFootHtml, signInLinkHtml, signInLinkTook, signInLoad, signOutCoverHtml, signedIn, studioDoorState, switchAsking,
    sxAiRows, sxKeysRows, sxListed, sxPageHtml, sxPagePaint
  };
};
