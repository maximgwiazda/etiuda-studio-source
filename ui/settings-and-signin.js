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
    $, ACTS, API, I, PREF_DEFAULTS, S, T, TOUR, aiHost, aiLoad, announce, applyAnimations, applyDensity, applyTheme, chordSaid, coverCancel, edDropUnsaved, edsClear,
    doorDown, edUnsavedAll, errOf, errText, esc, licenceSaid, loadProjects, localDay, markHtml, monoSaid, monoVars, newerNote,
    newerOut, newerStands, onScreen, paint, paintAcctPop, paintCover, paintMain, paintNewPage, paintOverview, paintUndo, proxyAskHang,
    saidOn, saidOnIn, saidText, samePath, sayOnly, screenOpen, searchFold, seg, signOutGo, sizeAsk, switchAsk, teamDefaultName, teamName, teamOwnName, tell, tourState, updateAbout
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
      rows: () => [sxLangRow(), sxRootRow(), sxStartWinRow(), sxCloseHowRow(), sxFirstCloseRow()].filter(Boolean),
      groups: () => [
        { rows: [sxLangRow(), sxRootRow()] },
        { head: T("Starting and closing"), rows: [sxStartWinRow(), sxCloseHowRow(), sxFirstCloseRow()].filter(Boolean) },
      ] },
    { id: "appearance", glyph: "theme-system", name: () => T("Appearance"),
      lede: () => T("How Studio looks and moves."), rows: () => [sxSizeRow(), sxThemeRow(), sxAnimationsRow(), sxDensityRow()].filter(Boolean) },
    { id: "keys", glyph: "keyboard", name: () => T("Keyboard shortcuts"),
      lede: () => T("Every shortcut, and how to change it."), rows: () => sxKeysRows(),
      note: () => T("A shortcut can be an F key or a combination with Ctrl or Alt. Keys used for typing cannot be shortcuts."),
      noteHtml: () => '<span>' + esc(T("A shortcut can be an F key or a combination with Ctrl or Alt. Keys used for typing cannot be shortcuts.")) + '</span>'
        + sxBtn("reset-shortcuts", T("Reset shortcuts")) + sxRefusal("shortcuts-reset") },
    { id: "notifications", glyph: "request", name: () => T("Notifications"),
      lede: () => T("What the app tells you, also while its window is closed."),
      rows: () => [sxNotesRow(), sxNotifyProposalsRow(), sxNotifyRequestsRow()],
      groups: () => [
        { rows: [sxNotesRow()] },
        { head: T("Tell me when"), rows: [sxNotifyProposalsRow(), sxNotifyRequestsRow()] },
      ] },
    { id: "teams", glyph: "sync", name: () => T("Teams and licence"),
      lede: () => T("This Studio's teams and its licence."), rows: () => [sxPolicyRow(), sxLicenceRow()].concat(sxInviteRows(), sxOffersRow()).filter(Boolean).concat(sxTechRows()),
      groups: () => [{ rows: [sxPolicyRow(), sxLicenceRow()].concat(sxInviteRows(), sxOffersRow()).filter(Boolean) }].concat(sxTechRows().length ? [sxTechGroup()] : []),
      note: () => T("A catalog's name, folder and languages are in its Catalog details.") },
    { id: "ai", glyph: "external-link", name: () => T("AI service"),
      lede: () => (S.ai && S.ai.org && !S.ai.offered ? "" : T("Studio can use an AI service chosen by the organisation to import old replies, draft a reply's other language, or draft a new reply from a short description. Nothing is sent until the team leader starts a job and selects Send, and then only to the address below.")),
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
  const techHost = (u) => { const m = /^[a-z][a-z0-9+.-]*:\/\/([^/?#]*)/i.exec(String(u || "")); return m ? m[1] : ""; };
  const techValues = (t) => ({ url: techHost(t.relay && t.relay.url), id: String((t.relay && t.relay.rt) || t.id || "") });
  function sxTechRows() {
    return techTeams().map((t, i) => {
      const v = techValues(t);
      const line = (k, val) => '<div class="kline"><span class="spacer">' + esc(k) + ' <span class="mono sx-val" data-tech-val>' + esc(val) + "</span></span></div>";
      return sxRow("tech-" + i, "sync", teamName(t), "", "", line(T("Server address"), v.url) + line(T("Team id"), v.id)); /* plant:tech-row */
    });
  }
  /** Every team's block as plain text, in the page's language, for a message to support. */
  const techText = () => techTeams().map((t) => { const v = techValues(t); return [teamName(t), T("Server address") + ": " + v.url, T("Team id") + ": " + v.id].join(String.fromCharCode(10)); })
    .join(String.fromCharCode(10, 10));
  function sxTechGroup() {
    const copy = '<button class="btn sm si-copy" data-act="tech-copy" title="' + esc(T("Copies these details as plain text, to paste into a message to support.")) + '">' + I("copy")
      + '<span class="si-copy-l"><span>' + esc(T("Copy for support")) + "</span><span>" + esc(T("Copied")) + "</span></span></button>";
    return { headHtml: '<div class="si-sh" data-tech><h3>' + esc(T("Technical details")) + "</h3>" + copy + "</div>"
      + '<p class="si-under">' + esc(T("What support may ask for about a team.")) + "</p>", rows: sxTechRows() };
  }
  /** The sections that hold a row, in their order. */
  const sxListed = () => SX_SECTIONS.filter((x) => x.rows().length > 0);

  /* A REFUSED SAVE IS SAID AT ITS OWN CONTROL, which shows the stored value again (`back` puts it back): S.sx.said names the row. */
  const sxRefusal = (k) => S.sx.said && S.sx.said.row === k
    ? '<div class="sx-line alert" data-refused role="alert">' + esc(T("Not saved.") + " " + saidText(S.sx.said.said)) + "</div>" : "";
  /** Whether the save `r` answers was taken. */
  function sxSaved(row, r, back) {
    const no = !!(r && r.error);
    if (no && back) back();
    if (no) S.sx.said = { row, said: errOf(r) };
    else if (S.sx.said && S.sx.said.row === row) S.sx.said = null;
    return !no;
  }
  /* ONLY THE NEWEST PRESS OF A SETTING MOVES ITS CONTROL. An older answer only notes what the shell now holds, which is what a
     refused newer one goes back to. */
  const sxPresses = {};
  /** Keeps `now` under `key`: the shell's answer, what it holds now, and whether no later press has overtaken this one. */
  async function sxKept(key, now, was, keep) {
    const p = sxPresses[key] || (sxPresses[key] = { n: 0, open: 0 });
    if (!p.open++) p.held = was;
    const n = ++p.n;
    let r;
    try { r = await keep(now); } finally { p.open--; }
    if (!(r && r.error)) p.held = now;
    return { r, held: p.held, newest: n === p.n };
  }
  /** One choice: shown at once, then kept by the shell; refused, the control goes back and says so. */
  async function sxChoose(row, put, now, was, keep) {
    put(now);
    paint();
    if (!keep) return;
    const shown = S.sx.said;
    const k = await sxKept(row, now, was, keep);
    if (k.newest && (!sxSaved(row, k.r, () => put(k.held)) || S.sx.said !== shown)) paint();
  }
  /** One row: its glyph, its name and line on the left, its control on the right, and anything under both. */
  function sxRow(k, glyph, title, hint, ctl, sub) {
    sub = (sub || "") + sxRefusal(k);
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
  /* Group Policy that could not be read here, for an administrator to see (the shell's policyUnread): that signing in waits for it is said
     only to somebody signed out. */
  const sxPolicyWords = (why, door) => (why === "missed" ? T("The organisation's settings for Etiuda could not be read on this computer, so they are not applied.")
    : why === "refused" && (door || ["signin", "admin"].indexOf(S.lic.by) < 0) ? T("Signing in is not possible yet: this Windows account is not allowed to read the organisation's settings for Etiuda. The computer's administrator can allow it.")
    : T("The organisation's settings for Etiuda could not be read on this computer."));
  const sxPolicyRow = () => (S.lic && S.lic.policyUnread ? sxRow("policy", "info", sxPolicyWords(S.lic.policyUnread)) : null); /* plant:mp-unread-row */
  /* The Library's folder, renamed with the Library (row 80); "Change folder…" is the engine's own word for the act. */
  function sxRootRow() {
    return sxRow("root", "folder", T("Catalogs folder"), T("Where new catalogs are made."),
      (S.root ? '<span class="mono sx-val">' + esc(S.root) + "</span>" : '<span class="miss">' + esc(T("no folder chosen yet")) + "</span>")
      + sxBtn("pick-root", T("Change folder…"), "change"));
  }
  function sxStartWinRow() {
    const plat = S.host && S.host.platform;
    if (plat !== "win32" && plat !== "linux") return "";
    const on = !!(S.host && S.host.loginItem && S.host.loginItem.openAtLogin);
    const label = plat === "linux" ? T("Start on signing in") : T("Start with Windows");
    return sxRow("startwin", "forward", label,
      plat === "linux" ? T("Etiuda Studio opens each time this account signs in to the desktop.")
        : T("Etiuda Studio starts in the tray when this Windows account signs in."),
      seg("set-start-win", [["no", T("Off")], ["yes", T("On")]], on ? "yes" : "no", "", label));
  }
  function sxCloseHowRow() {
    const now = S.quitOnClose ? "quit" : "stay";
    return sxRow("closehow", "desks", T("When the window closes"),
      T("In the tray, Studio still receives proposals and requests to join."),
      seg("set-close-policy", [["stay", T("Stay in the tray")], ["quit", T("Quit")]], now, "", T("When the window closes")));
  }
  function sxFirstCloseRow() {
    const on = S.trayBubble !== false;
    return sxRow("firstclose", "bell", T("Show a notice at the first close"),
      T("After each start, a bubble over the tray icon shows that Etiuda Studio is still running. Don't show again in the bubble turns this off."),
      seg("set-tray-bubble", [["no", T("Off")], ["yes", T("On")]], on ? "yes" : "no", "", T("Show a notice at the first close")));
  }
  function sxNotesRow() {
    const on = S.trayNotes !== false;
    return sxRow("notes", "request", T("Notifications"),
      T("Notifications from Etiuda Studio, also while its window is closed."),
      seg("set-notifications", [["no", T("Off")], ["yes", T("On")]], on ? "yes" : "no", "", T("Notifications")));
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
      T("Restores every setting to its default and clears open catalog tabs, keyboard shortcuts and the tour."),
      sxBtn("reset-defaults", T("Reset defaults")));
  }
  function sxLicenceRow() { return sxRow("licence", "licence", T("Licence"), "", sxBtn("licence", T("Licence…"))); }
  /* A QUIET RENEWAL ASKED FOR THE SIGN-IN (shell/main.js licenceSignal): the licence is read again, and Account, the Licence cover and
     the band's account button and panel say it at once; on any other screen the next paint shows it. */
  async function licenceChanged() {
    if (!API || !API.licence) return;
    let r = null;
    try { r = await API.licence(); } catch { r = null; }
    if (!r || r.error) return;
    const door = S.home === "door"; /* plant:so-back-signal */
    S.lic = r; /* plant:licence-reread */
    core.whoTurned();
    /* The AI service as it stood while the organisation's settings were unread is read again. */
    if (S.ai && S.ai.unread) await aiLoad().catch(() => null);
    switchAsk();
    if (signedOut()) { paint(); return; } /* plant:so-signal-door */
    if (door) { await doorDown(); paint(); return; }
    if (S.screen === "settings" && !S.cover) sxPagePaint();
    else if (S.cover === "licence") paintCover();
    paintAcctPop();
  }
  /** The invitations to other teams that a team leader cannot take, each with its one press. */
  function sxInviteRows() {
    return (core.invites ? core.invites() : []).map((w, i) => sxRow("invite-" + i, "request", core.invTitle(w), core.invLines(w)[0],
      '<button class="btn sm" data-act="invite-decline" data-v="' + esc(w.id) + '">' + esc(T("Decline")) + "</button>",
      core.invLines(w).slice(1).map((x) => '<span class="n">' + esc(x) + "</span>").join("")
        + (S.invSaid && S.invSaid.id === w.id ? '<div class="sx-line alert" data-refused role="alert">' + esc(saidText(S.invSaid.said)) + "</div>" : "")));
  }
  /** An administrator's: every catalog offered to a team led by somebody else than its author. */
  function sxOffersRow() {
    const rows = core.ctAdminRows ? core.ctAdminRows() : "";
    return rows ? sxRow("offers", "catalog", T("Catalogs on teams of other leaders"), T("Each reaches a team only once its team leader has accepted it."), "", '<div class="ct-list">' + rows + "</div>") : "";
  }
  /* ---- THE AI SERVICE (board 992, stage 3) ------------------------------------------------------------------------
   * The copywriter's words on the fields the shell's studio:ai-settings
   * answers: service, address, model and key, then the connection test. Nothing leaves the
   * computer by default; if the client plugs their own API into Etiuda, they are intentionally waiving this
   * privacy rule for their API. So with no service chosen the section says nothing is sent anywhere, and a field the
   * organisation set in Group Policy shows its value, cannot be changed, and says who can. The key is typed into a
   * password field, sent once to studio:ai-save and never shown back: the answer carries hasKey alone. A field is saved
   * when it is left (its change), as every other Settings row takes effect at once. The services' names are the vendors'
   * own and are not translated, as the two interface languages' names are not.
   * ON A MANAGED COMPUTER there is nothing to choose: the organisation's service as text, or one line alone, in the designer's
   * words. The one field is the key, where the organisation's settings give none. */
  const AI_NAMES = { openai: "OpenAI", anthropic: "Anthropic", google: "Google Gemini", azure: "Azure OpenAI" };
  const aiName = (id) => AI_NAMES[id] || (id === "compatible" ? T("Another OpenAI-compatible service") : id);
  const aiManagedMark = (on) => (on ? '<span class="chip">' + esc(T("Set by the organisation")) + "</span>" : "");
  const aiValue = (v, mono) => '<span class="sx-ai-val' + (mono ? " mono" : "") + '">' + esc(v) + "</span>";
  const aiForget = () => '<button class="btn sm" data-act="ai-forget" title="' + esc(T("Removes the AI service's key from this computer."))
    + '">' + esc(T("Forget the key")) + "</button>";
  const aiKeyField = (a, m) => '<input class="field" type="password" data-ai-f="key" spellcheck="false" autocomplete="off" aria-label="' + esc(T("Key")) + '" value=""'
    + (a.hasKey ? ' placeholder="' + esc(T("Key saved. A new one replaces it.")) + '"' : "") + (m.key ? " disabled" : "") + ">"
    + aiManagedMark(m.key)
    + (a.hasKey && !m.key ? aiForget() : "");
  const aiWhere = (host) => (host ? '<div class="sx-line" data-ai-where>' + monoSaid(T("What a job sends goes to {HOST} and nowhere else.", monoVars({ HOST: host })), { HOST: host }) + "</div>" : "");
  const aiSaidLines = (a) => (a.said || []).map((w) => '<div class="sx-line alert">' + esc(saidText(w.said || w.message)) + "</div>").join("");
  /** The connection test's row, with what stands under it. */
  function sxAiTestRow(a, lines) {
    const t = S.aiTest, host = aiHost(a.address);
    const status = !t ? "" : t.state === "testing" ? '<div class="sx-line" data-ai-test>' + esc(T("Testing…")) + "</div>"
      : t.state === "ok" ? '<div class="sx-line" data-ai-test>' + monoSaid(T("Connected: {HOST} answered, model {MODEL}.",
          monoVars({ HOST: host, MODEL: a.model })), { HOST: host, MODEL: a.model }) + "</div>"
      : '<div class="sx-line alert" data-ai-test>' + esc(saidText(t.said)) + "</div>";
    return sxRow("ai-test", "refresh", "", "",
      '<button class="btn sm" data-act="ai-test" title="' + esc(T("Asks the model for a one-word answer. No catalog text is sent.")) + '"'
        + (t && t.state === "testing" ? " disabled" : "") + ">" + esc(T("Test the connection")) + "</button>",
      status + lines);
  }
  function sxAiOrgRows(a, m) {
    if (!a.offered) {
      const line = a.unread ? saidText(((a.said || [])[0] || {}).said)
        : m.key && !a.provider ? T("The organisation has set an AI service key without naming the service, so it cannot be used. Its IT department can name it.")
        : T("No AI service is available here. The organisation's IT department can set one.");
      /* With the settings unread the person may still take their own key away. */
      return [sxRow("ai-service", "external-link", "", line, a.unread && a.ownKey ? aiForget() : "")];
    }
    return [
      sxRow("ai-org", "info", "", T("The organisation's IT department chose this AI service, and only it can change it."), ""),
      sxRow("ai-service", "external-link", T("Service"), "", aiValue(aiName(a.provider))),
      sxRow("ai-address", "places", T("Address"), "", aiValue(a.address, true)),
      sxRow("ai-model", "intent", T("Model"), "", aiValue(a.model, true), a.model || S.aiTest ? ""
        : '<div class="sx-line alert">' + esc(T("No model is named for the AI service, so nothing was sent. The organisation's IT department can name one.")) + "</div>"),
      m.key ? sxRow("ai-key", "key", T("Key"), T("Set by the organisation in Group Policy, where every user of this computer can read it."), "")
        : sxRow("ai-key", "key", T("Key"), (a.hasKey ? "" : T("Enter the key you were given for this service.") + " ")
          + T("Stored on this computer, encrypted for this Windows account, and never logged."), aiKeyField(a, m),
          /* The key is kept beside Studio's settings, not with an account's work: whoever signs in under this Windows account uses it. */
          sharedOn() ? '<div class="sx-line" data-ai-shared>' + esc(T("A key entered here serves everyone who uses Studio on this computer under this Windows account.")) + "</div>" : ""),
      sxAiTestRow(a, aiWhere(aiHost(a.address)) + aiSaidLines(a)),
    ];
  }
  function sxAiRows() {
    if (!API || !API.aiSettings) return [];
    const a = S.ai || { provider: "", endpoint: "", address: "", model: "", hasKey: false, managed: {}, providers: [], said: [] };
    const m = a.managed || {};
    if (a.org) return sxAiOrgRows(a, m);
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
      aiKeyField(a, m)));
    const host = aiHost(a.address);
    const lines = (noOrgService ? '<div class="sx-line alert" data-ai-where>' + esc(T("The organisation has set an AI service key without naming the service, so it cannot be used. Its IT department can name it.")) + "</div>"
      : aiWhere(host))
      + (S.aiKeyDropped ? '<div class="sx-line alert" data-ai-dropped>' + esc(T("The saved key belonged to the previous service or address and was removed. Enter a key for this one in the Key field.")) + "</div>" : "")
      + (m.provider || m.endpoint || m.model || m.key ? '<div class="sx-line" data-ai-managed>' + esc(T("The organisation's Etiuda administrator can change this.")) + "</div>" : "")
      + aiSaidLines(a);
    rows.push(sxAiTestRow(a, lines));
    return rows;
  }

  /* The Keyboard shortcuts section rows, populated from the StudioKeys registry (board 965, S4, S4b). */
  function sxKeysRows() {
    if (typeof StudioKeys === "undefined" || !StudioKeys.SHORTCUTS) return [];
    const cap = StudioKeys.captureState ? StudioKeys.captureState() : { id: null };
    /* Administration's key is listed only for one who may open Administration. */
    return StudioKeys.SHORTCUTS.filter((d) => d.id !== "administration" || (typeof core.adminOn === "function" && core.adminOn())).map((d) => {
      /* a key that cannot be changed stands as text, with no button to press */
      if (d.fixed) return sxRow(d.id, d.glyph, T(d.label), T(d.hint), '<span class="mono sc-fixed">' + esc(d.display) + "</span>");
      const listening = cap.id === d.id;
      const c = StudioKeys.scChord ? StudioKeys.scChord(d.id) : d.def;
      const empty = !c || (!c.code && !c.key);
      const text = listening ? T("Press keys…") : (empty ? T("none") : chordSaid(StudioKeys.formatChord(c, d)));
      const ctl = '<div class="sc-binds"><button type="button" class="btn sm mono sc-bind' + (listening ? " listening" : "") + (empty ? " sc-empty" : "")
        + '" data-act="sc-bind" data-bind="' + esc(d.id) + '" title="' + esc(T("Click, then press the new combination")) + '">' + esc(text) + "</button></div>";
      return sxRow(d.id, d.glyph || "keyboard", T(d.label), d.hint ? T(d.hint) : "", ctl);
    });
  }

  /** The chords as they stand, kept; refused, `was` comes back and the row `row` says so. Answers whether they were taken. */
  async function saveShortcuts(row, was) {
    if (typeof StudioKeys === "undefined" || !StudioKeys.getStoredOverrides || !API || !API.shortcuts) return true;
    const shown = S.sx.said;
    const k = await sxKept("shortcuts", StudioKeys.getStoredOverrides(), was, API.shortcuts);
    if (!k.newest) return true;
    const taken = sxSaved(row, k.r, () => StudioKeys.loadShortcuts(k.held));
    if (!taken || S.sx.said !== shown) sxPagePaint();
    return taken;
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
      /* A word matching a section's own name brings the whole section. */
      const found = want ? listed.map((x) => ({ x, rows: searchFold(x.name()).indexOf(want) >= 0 ? x.rows() : x.rows().filter((h) => sxWords(h).indexOf(want) >= 0) })).filter((f) => f.rows.length) : [];
      /* THE FOUND PAGE (the designer's notes of 15 December): the words typed as the heading, with no crumb above it. */
      return "<h2 data-found-words>" + esc(q) + "</h2>" + err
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
    /* NOTHING STANDS ABOVE A SECTION'S TITLE: the way back to every section is the side list's All settings, there at every width. */
    return "<h2>" + esc(sec.name()) /* plant:sx-crumb-gone */
      + "</h2>" + (sec.lede() ? '<p class="lede">' + esc(sec.lede()) + "</p>" : "")
      + err + sxGroupsHtml(sec)
      + (sec.note ? '<div class="sx-note">' + (typeof sec.noteHtml === "function" ? sec.noteHtml() : esc(sec.note())) + "</div>" : "");
  }
  /** The Settings tab's whole page: the section list, and the page beside it; its search is the bar's (paintChrome). */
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
      + "<a" + saidOn("page", !searching && S.sx.sec === "all") + ' data-act="sx-all" tabindex="0">' + I("all") + "<span>" + esc(T("All settings")) + "</span></a>" /* plant:sx-all-row */
      + listed.map((x) => "<a" + saidOn("page", !searching && x.id === S.sx.sec) + ' data-act="sx-sec" data-v="' + x.id + '" tabindex="0">' /* plant:sx-all-two-marks */
        + I(x.glyph) + "<span>" + esc(x.name()) + "</span></a>").join("")
      + '<div class="sx-foot"><a class="sx-nav-link" data-act="to-screen" data-v="maintenance" tabindex="0" title="'
      + esc(T("Maintenance panel")) + '" aria-label="' + esc(T("Maintenance panel")) + '">'
      + I("settings") + '<span class="sx-name">' + esc(T("Maintenance")) + '</span>'
      + (maintText ? '<span class="sx-chord">' + esc(maintText) + '</span>' : '') + '</a></div>'
      + '</nav><div class="sx-page" id="sxPage">' + sxPageHtml() + "</div></div>";
  }
  /* A Polish line never ends on a word of one letter. */
  function sxTie(root) {
    if (S.uiLang !== "pl" || !root || !document.createTreeWalker) return;
    const w = document.createTreeWalker(root, 4);
    for (let n = w.nextNode(); n; n = w.nextNode()) {
      const t = n.nodeValue.replace(/(^|[\s(\u00a0])([aiouwzAIOUWZ]) /g, "$1$2\u00a0");
      if (t !== n.nodeValue) n.nodeValue = t;
    }
  }
  /** The page beside the list alone, for the search's typing. */
  function sxPagePaint() {
    onScreen("settings");
    const page = $("#sxPage");
    if (!page) return paintMain();
    page.innerHTML = newerOut(sxPageHtml());
    sxTie(page);
    acctListsWire();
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
    if (S.screen === "settings") { $("#main").innerHTML = newerOut(settingsPageHtml()); sxTie($("#sxPage")); acctListsWire(); }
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

  /* A repaint of the same page and words (the readings arriving, a Re-read) keeps the page's place; another page or search starts at the top. */
  let mtPainted = "";
  function paintMaintenanceTab() {
    onScreen("maintenance");
    const main = $("#main");
    if (!main) return;
    const was = main.querySelector("#mtPage"), key = String(S.mtQ || "").trim() ? "find:" + S.mtQ : S.mtPage;
    const top = was && mtPainted === key ? was.scrollTop : 0;
    main.innerHTML = newerOut(maintenancePageHtml(S.mt));
    mtPainted = key;
    const now = main.querySelector("#mtPage");
    sxTie(now);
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
        hRelay = T("out of reach");
      } else if (d.health.relay.indexOf("reachable") >= 0 || d.health.relay === "reachable") {
        hRelay = T("reachable");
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
      ["- " + T("Etiuda's servers ##tile") + ":", hRelay].join(" "),
      ["- " + T("Background work") + ":", hBg].join(" "),
      ["- " + T("Last start") + ":", hStart].join(" "),
      ["- " + T("Last crash") + ":", hCrash].join(" "),
    ];
    return lines.join("\n");
  }

  /* THE DESK'S MAINTENANCE IN SETTINGS' FRAME: the pages at the left with Copy report at their foot, the page's name, lede and
     readings at the right, the reset row pinned under the page, the search the bar's. Health shows the tiles; the others show
     their readings under section headings. */
  const MT_PAGES = [
    { id: "health", glyph: "health", name: () => T("Health") },
    { id: "studio", glyph: "desks", name: () => T("Studio and display"), lede: () => T("What runs Etiuda Studio here, and what the screen offers it.") },
    { id: "catalogs", glyph: "categories", name: () => T("Catalogs and teams"), lede: () => T("The catalogs this Studio holds, and its teams.") },
    { id: "storage", glyph: "data", name: () => T("Storage"), lede: () => T("Where Studio keeps its data on this computer.") },
  ];

  /** Every reading the tab shows, as the pages draw them: the tiles, and each page's sections of rows as markup. */
  function maintenanceModel(data) {
    const d = data || {}, h = d.health || {}, unav = T("unavailable");
    const said = (v) => (v === "not recorded" ? T("not recorded") : v);
    const row = (k, v, isPath) => '<div class="mt-row' + (isPath ? " mt-path" : "") + '"><span class="k">' + esc(k) + '</span><span class="v">'
      + esc(v == null || v === "" ? unav : String(v)) + "</span></div>";
    const out = !!h.relay && (h.relay.indexOf("out of reach") >= 0 || h.relay === "out-of-reach");
    const up = !out && !!h.relay && (h.relay.indexOf("reachable") >= 0 || h.relay === "reachable");
    const lib = catalogsHealth(d);
    const tile = (id, k, v, own, bad) => ({ id, k, v, own, bad: !!bad || v === unav });
    const tiles = [
      tile("library", T("Catalogs"), lib || unav, true, h.library === "missing"),
      tile("key", T("Signing key"), d.keyPrint ? T("present") : unav, true),
      tile("servers", T("Etiuda's servers ##tile"), out ? T("out of reach") : up ? T("reachable") : h.relay === "" ? T("not recorded") : unav, true, out),
      tile("background", T("Background work"), h.background === "stopped" ? T("stopped") : h.background ? T("running") : unav, true, h.background === "stopped"),
      tile("start", T("Last start"), h.lastStart ? said(h.lastStart) : d.lastStart ? said(d.lastStart) : unav),
      tile("crash", T("Last crash"), h.lastCrash ? said(h.lastCrash) : d.lastCrash ? said(d.lastCrash) : unav),
    ];
    const win = d.window ? d.window.replace("(maximised)", T("(maximised)")) : "";
    const notif = d.notifications === "supported" ? T("supported") : d.notifications === "unsupported" ? "" : d.notifications;
    const reread = '<div class="mt-row mt-act"><span class="k"><b>' + esc(T("Re-read the catalogs")) + "</b><small>"
      + esc(T("Reads every catalog's folder again, as at a start.")) + '</small></span><span class="v"><button class="btn sm" data-act="reread-library">'
      + I("change") + esc(T("Re-read")) + "</button></span></div>";
    const secs = {
      studio: [
        { name: T("Studio"), rows: [row(T("Version"), d.version), row("Electron", d.electron), row("Windows", d.windows), row(T("engine"), d.enginePin), row(T("spelling"), d.spelling)] },
        { name: T("Display"), rows: [row(T("window"), win), row(T("notifications"), notif)] },
      ],
      catalogs: [
        { name: T("Catalogs"), rows: [row(T("open catalogs"), d.openCatalogs), row(T("catalogs folder"), d.libraryFolder, true), reread] },
        { name: T("Teams"), rows: [row(T("teams"), d.teamsCount), row(T("team members"), d.teammatesCount)] },
      ],
      storage: [
        { name: T("Storage"), rows: [row(T("data folder"), d.dataFolder, true), row(T("local memory used"), d.localMemory)] },
        { name: T("Starts"), rows: [row(T("Last start"), said(d.lastStart)), row(T("Last crash"), said(d.lastCrash))] },
      ],
    };
    const reset = '<div class="mt-reset" id="mtResetRow"><div class="t"><b>' + esc(T("Reset Etiuda Studio")) + "</b><small>"
      + esc(T("Returns Studio to a fresh install, keeping the licence, the teams and the catalog folders. To restore only the settings, use Reset defaults in Settings."))
      + '</small></div><div class="c"><button class="btn danger" data-act="reset-studio-ask">' + esc(T("Reset Etiuda Studio")) + "</button></div></div>";
    return { tiles, reset, pages: MT_PAGES.map((p) => ({ id: p.id, glyph: p.glyph, name: p.name(), lede: p.lede ? p.lede() : "", secs: secs[p.id] || [] })) };
  }

  const mtTileHtml = (t) => '<div class="mt-h' + (t.bad ? " mt-bad" : "") + '" data-mt-h="' + t.id + '"><i></i><div><b>' + esc(t.k) + "</b><small>" + esc(t.v) + "</small></div></div>";
  const mtSecHtml = (s) => '<div class="mt-sec"><h3>' + esc(s.name) + "</h3>" + s.rows.join("") + "</div>";

  function maintenancePageHtml(data) {
    const m = maintenanceModel(data), q = String(S.mtQ || "").trim();
    const page = m.pages.find((p) => p.id === S.mtPage) || m.pages[0];
    const nav = '<nav class="sx-nav" aria-label="' + esc(T("Maintenance")) + '"><div class="grp">' + esc(T("Maintenance")) + "</div>"
      + m.pages.map((p) => "<a" + saidOn("page", !q && p.id === page.id) + ' data-act="mt-page" data-v="' + p.id + '" tabindex="0">' + I(p.glyph)
        + "<span>" + esc(p.name) + "</span></a>").join("")
      + '<div class="sx-foot"><a class="sx-nav-link" data-act="copy-report" role="button" tabindex="0" title="'
      + esc(T("Copy the report: counts and environment only, never your content")) + '">' + I("statistics")
      + '<span class="sx-name">' + esc(T("Copy report")) + "</span></a></div></nav>";
    const frame = (find, inner) => '<div class="sxp mt-screen" data-page="' + (find ? "find" : page.id) + '">' + nav
      + '<div class="sx-page" id="mtPage">' + inner + "</div></div>";

    /* THE FOUND PAGE: the words typed as the heading, what matched under its section, a
       section whose own name matches whole, the reset row where it matches; with nothing matched, the one line. */
    if (q) {
      const want = searchFold(q), hit = (h) => sxWords(h).indexOf(want) >= 0;
      const tilesHit = m.tiles.filter((t) => t.own && hit(mtTileHtml(t)));
      const secsHit = [];
      m.pages.forEach((p) => p.secs.forEach((s) => {
        const rows = searchFold(s.name).indexOf(want) >= 0 ? s.rows : s.rows.filter(hit);
        if (rows.length) secsHit.push({ name: s.name, rows });
      }));
      const resetHit = hit(m.reset);
      return frame(true, "<h2 data-found-words>" + esc(q) + "</h2>"
        + (tilesHit.length ? '<div class="mt-health">' + tilesHit.map(mtTileHtml).join("") + "</div>" : "")
        + (secsHit.length ? '<div class="mt-grid">' + secsHit.map(mtSecHtml).join("") + "</div>" : "")
        + (resetHit ? m.reset : "")
        + (tilesHit.length || secsHit.length || resetHit ? "" : '<p class="sx-none" data-mt-none>' + esc(T("Nothing in Maintenance matches this search.")) + "</p>"));
    }
    return frame(false, "<h2>" + esc(page.name) + "</h2>" + (page.id === "health"
      ? '<p class="mt-sub">' + esc(T("Computer details and recovery tools.")) + '</p><div class="mt-health">' + m.tiles.map(mtTileHtml).join("") + "</div>"
      : '<p class="lede">' + esc(page.lede) + '</p><h3 class="mt-readings">' + esc(T("Readings")) + '</h3><div class="mt-grid">' + page.secs.map(mtSecHtml).join("") + "</div>" + (page.id === "storage" ? m.reset : "")));
  }

  /* ---- the licence (board 936, S6) ---------------------------------------------------------------------------------------
   * A COVER OF ITS OWN, reached from Settings' foot beside the About, since Settings is at its height limit (the tour row's
   * note). It says what this Studio holds, as the shell reads it: the licence (licenceSaid), the relay grant held for this key and the day it ends, which the lead sees nowhere else (the lead's-month review),
   * and when the quiet check last answered. Where nobody is signed in and a provider is offered, the way to a seat is the
   * door's Sign in; with none offered there is no way in from here. The words are the engineer's draft in both languages, for
   * the copywriter (ui/lang.js). */
  function licenceCoverHtml() {
    onScreen("licence");
    const n = S.lic || {}, l = n.licence || { status: "none" };
    const row = (k, v, note, act) => '<div class="kv"><span class="k">' + esc(k) + '</span><div class="row2"><span class="v spacer">'
      + v + "</span>" + (act || "") + "</div>" + (note ? '<span class="n">' + note + "</span>" : "") + "</div>";
    const g = n.grant;
    const day = (iso) => aboutDay(iso) || String(iso || "");
    const relay = !g ? '<span class="miss">' + esc(T("None for this Studio")) + "</span>"
      : g.paid ? esc(T("Until {DATE}", { DATE: day(g.until) }))
      : esc(T("Until {DATE}, for the trial", { DATE: day(g.until) }));
    const licLine = licenceSaid(l);
    return "<h2>" + esc(T("Licence")) + "</h2>"
      + '<div class="body">'
      + row(T("Licence"), esc(licLine))
      + row(T("Access to Etiuda's servers"), relay, g ? esc(T("Renewed automatically while the licence is paid.")) : "")
      + (Array.isArray(n.relayTeams) ? n.relayTeams.map(lapseRowHtml).join("") : "") /* plant:g2s-page-cover */
      + row(T("Checked"), n.checked ? esc(day(n.checked)) : '<span class="miss">' + esc(T("not yet")) + "</span>", "",
          n.by ? '<button class="btn sm" data-act="lic-check">' + I("restore") + esc(T("Check now")) + "</button>" : "")
      + (n.keyChanged ? '<div class="kv" data-key-changed><span class="n">' + esc(T("This Studio's licence was issued before its signing changed. Sign in again to renew it.")) /* plant:g2s-key-said */ + "</span></div>" : "")
      + (newerStands() ? '<div class="kv">' + newerNote() + "</div>" /* plant:u2-hold-licence */ : "")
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
   * NOTHING FROM THE PROVIDER IS SHOWN but its own name: the shell hands the page no token, and Studio keeps no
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
  const seatlessOn = () => studioDoorState(S).seatless === true;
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
  /** Whether text has an email address's shape, as the service reads one (core.mjs addressOf). */
  const addressShaped = (v) => { const a = String(v || "").trim(); return a.length <= 254 && /^[^\s@\x00-\x1f\x7f]{1,64}@[^\s@\x00-\x1f\x7f]+\.[^\s@\x00-\x1f\x7f.]+$/.test(a); };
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
      : (isSignedIn && (!l || status === "trial" || status === "active"));
    /* A co-administrator signed in with no seat (the service's seatless answer, src/licence-client.mjs keepWho): the door and Account say so, and offer no Buy. */
    const adminsHeld = n && Array.isArray(n.administers) ? n.administers.length : 0;
    const seatless = isSignedIn && !works && status === "none" && !(l && l.unseated) && adminsHeld > 0; /* plant:seatless-state */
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
    /* The sign-in here ended from elsewhere (shell/main.js signInOver): as after Sign out, whatever certificate is left. */
    const out = isSignedIn && typeof n.signinOut === "string" ? n.signinOut : ""; /* plant:so-out-door */
    let state = "none";
    if (offered.length > 0 && !works) { /* plant:s3-door-state */
      if (isAdmin) state = "admin";
      else if (!isSignedIn) state = "first";
      else if (status === "trial-ended") state = "trial-over";
      else state = "stopped-other";
    }
    if (out) state = "first";
    return { state, out, status, by, seatless, studioEnd, deskEnd, day, until,
      unseated: l && typeof l.unseated === "string" ? l.unseated : "" };
  }
  /** Whether nobody is signed in to a Studio that needs it, once the licence has been read: the door then stands alone (ui/app.js
   *  signedOutHome), whatever was open. */
  const signedOut = () => !!S.lic && studioDoorState(S).state === "first";
  /** Whether the door stands: over everything while signed out, else in place of Overview whenever Studio does not work. */
  function doorShown() {
    if (signedOut()) return true;
    if (S.screen !== "projects" || S.home === "import") return false;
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
    /* A trial this account was on ended and the licence bought after it has no seat free for it (the service's "trial-full"): the designer's words. */
    if (f.why === "signin-trial-full") return [T("The trial this account had a seat on has ended, and the licence bought after it has no free seat for this account."), T("The licence's owner or an administrator can add seats or admit you again.") + " " + T("Your work stays on this computer.")];
    if (f.why === "signin-full") return [T("This licence has no free seat."),
      T("The licence's owner can release one in Studio, from the Menu, under Settings, then Account.")];
    /* Another account than the one this computer's team licence belongs to, which is not named: the copywriter's words. */
    if (f.why === "signin-other-account") return [T("This computer's team licence belongs to another account."), T("Sign in with that account instead. To use this one here, first sign out, from the Menu, under Settings, then Account.")]; /* plant:other-account-fact */
    /* Removed from the licence by its owner or a co-administrator (the service's "removed"): the designer's words in their two sentences. */
    if (f.why === "signin-removed") return [T("An administrator has removed you from this licence."), T("To work on it again, ask them to add you back.")];
    if (f.why === "signin-removed-invited") return [T("An administrator has removed you from this licence."), T("An invitation is waiting for you. To accept it, sign in to Etiuda Desk with this account.")];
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
  /** A copy button, the sign-in's by default; `o` names another's class, its two labels and whether it carries the copy icon. */
  function signInCopyBtn(act, o) {
    const x = o || {};
    return '<button' + (x.type ? ' type="button"' : "") + ' class="' + (x.cls || "btn sm") + ' si-copy" data-act="' + esc(act) + '">'
      + (x.icon === false ? "" : I("copy")) + '<span class="si-copy-l"><span>' + esc(x.label || T("Copy"))
      + "</span><span>" + esc(x.done || T("Copied")) + "</span></span></button>";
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
      T("The organisation's Etiuda administrator and the leader of a team you join or ask to join see your name, work address and picture. Other team leaders and people on your team see the name only. Without a role or team, all three are deleted 30 days after the last sign-in."),
      T("The organisation holds the licence. Its IT department gives access by assigning an Etiuda role.")];
    return [T("The sign-in is checked at etiuda.dev."),
      T("The licence's owner and administrators see the account's name, email address and picture. Other team leaders and the people on your teams see the name only."),
      T("If the account has no licence, signing in starts a 14-day trial.")];
  }
  /** The left column: the heading (`head`, else Sign in to Etiuda Studio), `line` in ink, and in a first-run moment the rule and the press
   *  (`S.doorMore` holds it open). */
  function doorLeft(line, first, head) {
    const managed = managedOn(), open = first && S.doorMore === true;
    const rule = T("One person, on up to three computers.");
    return '<div class="l"><span class="mk">' + markHtml() + "</span><h1>" + esc(head || T("Sign in to Etiuda Studio")) + '</h1><p class="lede">' + esc(line) + "</p>"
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
    if (["signin-org", "signin-no-licence", "signin-full", "signin-trial-full", "signin-no-role", "signin-agent-role", "signin-other-account", "signin-removed", "signin-removed-invited"].indexOf(f.why) >= 0) return signInFact(f).filter(Boolean).join(" ");
    return (f.why ? saidText(f.said) : "") || T("{PROVIDER} sign-in did not complete.", { PROVIDER: SIGN_IN_NAMES[f.provider] || "" });
  }
  /** Whether this computer says it is offline: the door's first run then says so in place of the buttons, which come back by themselves. */
  const doorOffline = () => typeof navigator === "object" && !!navigator && navigator.onLine === false;
  /** A later run's account on the right: its full name over "Signed in with ...", or that line alone (no address is handed to it). */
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
  /* A signing key that does not open, and a Check now answered that the sign-in is to be made again, are both mended by the same account
     signing in again. */
  const askedAgain = () => !!S.acctCheckSaid && ["signin-ask", "computer"].indexOf(S.acctCheckSaid.why) >= 0; /* plant:door-asked-again */
  /* Where the policy no longer offers that provider there is no same account to ask for, and the offered ones are drawn instead. */
  const againOffered = () => signInOffered().indexOf((S.lic && S.lic.provider) || "") >= 0;
  const againBtn = () => (againOffered() ? '<button class="btn sm solid" data-act="lic-signin" data-v="' + esc(S.lic.provider) + '">' + esc(T("Sign in again")) + "</button>" : "");
  /** Why the sign-in here ended from elsewhere, over the buttons, a removal and a role taken away in Account's own sentences; "" where
   *  the person signed out here. */
  const doorWhy = (out) => (out === "removed" ? T("An administrator has removed you from this licence. To work on it again, ask them to add you back.")
    : out === "role" ? T("Your organisation no longer gives this account access to Etiuda.")
    : out === "ended" ? T("The sign-in on this computer was ended. The work is still here, kept for the account that was signed in.") : "");
  function doorHtml() {
    onScreen("door");
    const ds = studioDoorState(S);
    /* Signing in waits for the organisation's settings: the door's own line says why, so a press refused for it takes nothing off the door. */
    const why = S.lic && S.lic.policyUnread, waits = (why === "refused" || why === "there") && (ds.state === "first" || ds.state === "stopped-other") ? sxPolicyWords(why, true) : ""; /* plant:mp-door-waits */
    const w = S.signing, f = !w && S.signFail && S.signFail.where === "door" && !(waits && S.signFail.why === "policy-unread") ? S.signFail : null;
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
      line = ds.seatless ? T("This account manages the licence but has no seat on it.")
        : ds.status === "none" && unseatedWords(ds.unseated) ? unseatedWords(ds.unseated) /* plant:unseated-door */
        : ds.status === "none" ? T("This account holds no licence on this computer, so no catalog opens yet.")
        /* Reached only by a paid licence that ended ("paid-ended": a sign-in's or a check's answer): the copywriter's line, which names no status. */
        : T("The licence for this account has ended, so catalogs do not open. Studio checks the licence each time it opens."); /* plant:door-paid-ended */
    } else {
      line = managedOn() ? T("Sign in with a work Microsoft account. The organisation's IT department decides who uses Etiuda.") /* plant:door-managed-line */
        : T("Sign in with a work or personal account to use its licence or start a 14-day trial.");
    }
    if (waits) line = waits;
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
      const acts = doorAcctActs(), again = askedAgain() ? againBtn() : "", provs = askedAgain() && !againOffered() ? doorProvs() : "";
      right = doorWho()
        + '<div class="si-acts" style="margin-top:0">' + again + '<button class="btn sm' + (again || provs ? "" : " solid") + '" data-act="acct-open">' + esc(T("Account settings")) + "</button>"
        + '<button class="btn sm" data-act="acct-check">' + esc(T("Check now")) + "</button>" + acts + "</div>" + provs
        + (S.acctCheckSaid ? '<p class="si-cap">' + esc(saidText(S.acctCheckSaid)) + "</p>" : "");
    } else if (ds.state === "trial-over" || ds.state === "stopped-other") {
      const acts = doorAcctActs();
      /* Board 1020: where the trial has ended, Buy (or, for an owner who already pays, the way seats are added) stands first in the row, its
         line under the row. And where a paid licence has ended, the same Buy or portal, so an owner whose paid time is over renews from here. */
      const buyAt = ds.state === "trial-over" || ds.status === "paid-ended" ? buyFor() : ""; /* plant:buy-door */
      const buyBtn = buyAt && typeof buyAt === "object" && buyAt.btn ? buyBtnHtml(buyAt) : "";
      /* A co-administrator with no seat goes on to the Administration tab from here, the door standing in place of the tabs. */
      /* A co-administrator with no seat is offered the drafts' way out only where this computer's library, listed at start, holds a catalog. */
      const saveShown = !ds.seatless || (S.projects || []).length > 0; /* plant:seatless-drafts */
      const tab = ds.seatless ? '<button class="btn sm solid" data-act="to-admin">' + esc(T("Open Administration")) + "</button>" : ""; /* plant:seatless-door-tab */
      const wanted = (ds.status === "none" && ds.unseated === "key") || askedAgain();
      const again = wanted ? againBtn() : "", provs = wanted && !againOffered() ? doorProvs() : "";
      right = doorWho() + '<div class="si-acts" style="margin-top:0">' + buyBtn + tab + again + '<button class="btn sm' + (buyBtn || tab || again || provs ? "" : " solid")
        + '" data-act="acct-check">' + esc(T("Check now")) + "</button>" + acts + "</div>" + provs
        + (!buyAt ? "" : typeof buyAt === "string" ? buyAt : buyBlock(buyAt, true))
        + (S.acctCheckSaid ? '<p class="si-cap">' + esc(saidText(S.acctCheckSaid)) + "</p>" : "")
        + (saveShown ? '<div class="si-door-out" style="margin-top:18px;padding-top:18px;border-top:1px solid var(--line)">'
        /* said before the press, and only while an editor holds what those files will not */
        + (edUnsavedAll().length ? '<p class="si-cap" style="margin:0 0 10px" data-door-held>' + esc(T("The files hold the drafts as last saved, without the unsaved text in open editors. That text stays in the editors until Studio is closed or restarted or this account signs out, and can be reached once this account has a working licence and a seat.")) + "</p>" : "")
        + '<button type="button" class="btn" data-act="door-save" data-door-save>' + esc(T("Save the drafts as files…")) + "</button>"
        + '<p class="si-cap">' + esc(T("Each catalog's draft can still be saved to a chosen folder as a catalog file, with its replies as a CSV file. Published revisions are already files in each catalog's archive on this computer.")) + "</p>"
        + (S.sent ? '<p class="si-cap">' + esc(S.sent) + "</p>" : "")
        + (S.err ? '<p class="si-cap">' + esc(errText()) + "</p>" : "")
        + "</div>" : S.err ? '<p class="si-cap">' + esc(errText()) + "</p>" : "");
    } else if (doorOffline()) { /* plant:door-offline */
      right = '<p class="lede" data-door-offline>' + esc(T("Signing in needs an internet connection. The sign-in buttons appear when this computer is online.")) + "</p>";
    } else {
      const why = doorWhy(ds.out); /* plant:so-out-why */
      right = (why ? '<p class="lede" data-signin-why>' + esc(why) + "</p>" : "") + doorProvs();
    }
    return '<div class="si-door" data-signin-door>' + doorLeft(line, first, ds.seatless ? T("Etiuda Studio administration") : "") + '<div class="r">' + right + "</div></div>";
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
  const signInBeside = (err) => (((err === undefined ? S.err : err) || {}).why === "paused" && signInOffered().length && !signedIn()
    ? ' <button class="btn sm" data-act="door-open">' + esc(T("Sign in")) + "</button>" : "");
  /* plant:admin-paid stood on paidWaits, which is gone with the evaluation screens; the mark stays until the plant guard has a way to retire one. */

  /* ---- Settings, Account ---------------------------------------------------------------------------------------------- */
  /* THE IDENTITY CARD: who is signed in and the two acts that are Account's alone; or "Not signed in" with the providers' buttons;
     or, while the browser is out, where to finish; or the fact of what could not be done. */
  /** THE SIGNED-IN RE-ASK, ONE PIECE for Account's card and the administrator's (board 1016, item 4): the line that says the renewal
   *  needs the person again, the card's own acts, and the providers' buttons, which are Account's to draw. */
  function acctReaskHtml(top, ident, acts, tag) {
    const who = acctWho(signedWith());
    /* The service's "trial-full" on the renewal: the designer's words in place of the bare re-ask; a person removed from the licence is told so. */
    const why = S.lic && S.lic.signinRemoved === true ? T("An administrator has removed you from this licence. To work on it again, ask them to add you back.")
      : S.lic && S.lic.signinTrialFull === true ? [T("The trial this account had a seat on has ended, and the licence bought after it has no free seat for this account."), T("The licence's owner or an administrator can add seats or admit you again."), T("Your work stays on this computer.")].join(" ") : T("This Studio could not renew its sign-in. Sign in again below."); /* plant:reask-trial-full */
    return top(ident(who[0], why, false, false, tag + (who[1] ? '<small data-signed-with>' + esc(who[1]) + "</small>" : ""))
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
    /* Sign out is the card's one act, on every computer, a managed one included, and cannot be pressed again while it runs. */
    const acts = '<span class="a"><button class="btn sm" data-act="acct-signout"' + (S.soBusy ? " disabled" : "") + ">"
      + esc(T("Sign out")) + "</button></span>";
    if (adminIn()) return adminTopHtml(f, acts, top, ident);
    if (on && f) return top(ident(signInFact(f)[0], signInFact(f)[1], true) + acts);
    if (on && n.signinAsk) return acctReaskHtml(top, ident, acts, tag);
    /* Where the system seals nothing for real (shell/main.js signinKeeps), no refresh token is kept, and the next renewal asks. */
    /* One fix sentence to a block: where the store's line follows with its own, this one says the cause alone. */
    const storeFixes = !!n.store && typeof n.store === "object" && (n.store.line === "keyring" || n.store.line === "windows-seal");
    const winUnkept = n.signinUnkept === "windows-seal";
    const unkept = n.signinKeeps === false ? '<p class="si-cap si-unkept" data-signin-unkept>'
      + esc(winUnkept
        ? (storeFixes ? T("The sign-in is not kept: Windows could not seal it for this account, so each renewal asks for it again.") : T("The sign-in is not kept: Windows could not seal it for this account, so each renewal asks for it again. Signing out of Windows and back in, then reopening Etiuda Studio, may clear this."))
        : storeFixes ? T("No keyring is open on this computer, so the sign-in is not kept and each renewal asks for it again.")
        : T("No keyring is open on this computer, so the sign-in is not kept and each renewal asks for it again. Installing or unlocking GNOME Keyring or KDE Wallet, then reopening Etiuda Studio, keeps it.")) + "</p>" : "";
    /* The person's store (shell/main.js leadStoreShown): the line where its keys cannot be kept or fetched here, and the new computer's.
       A sign-in here needs no sign-out first, so the sign-in line has the press beside it. */
    const storeHtml = (s) => {
      if (!s || typeof s !== "object") return "";
      /* A replacement of the keys that waits for a sign-in says so itself, with its own press. */
      const ours = replaceState().state === "signin" && (s.line === "signin" || s.line === "replaced");
      const line = ours ? "" : s.line === "signin" ? T("This computer's teams and catalogs are not yet kept with the account. Sign in again, and they will be.")
        : s.line === "replaced" ? T("The keys to your synced copy were replaced on another computer. Sign in again in the browser to go on syncing. Changes made here that were not yet sent are kept, and are sent afterwards.")
        : s.line === "keyring" ? T("Taking your catalogs, edits and settings to your other computers needs a keyring, and none is open on this computer. Installing or unlocking GNOME Keyring or KDE Wallet, then reopening Etiuda Studio, makes it available.")
        : s.line === "windows-seal" ? T("Your catalogs, edits and settings are not being taken to your other computers: Windows could not seal them for this account. Signing out of Windows and back in, then reopening Etiuda Studio, may clear this.") : "";
      const stays = s.stays === true ? '<p class="si-cap" data-store-stays>' + esc(T("The organisation's policy keeps catalogs on this computer. The teams led from it can still be led from any computer this account signs in on.")) + "</p>" : "";
      /* A catalog too large to travel, named in one line (src/catalog-travel.cjs bigNames). */
      const big = Array.isArray(s.big) && s.big.length ? '<p class="si-cap" data-store-big>' + esc(T("Too large to sync, so on this computer only: {NAMES}.", { NAMES: s.big.map(String).join(", ") })) + "</p>" : "";
      const said = line ? '<p class="si-cap" data-store-line>' + esc(line) + "</p>" : "";
      /* As at the door: the same account's press only while the policy offers its provider, else the offered ones. */
      const press = signInOffered().indexOf(n.provider) >= 0 ? '<button class="btn sm" data-act="lic-signin" data-v="' + esc(n.provider) + '"' + (S.signing ? " disabled" : "") + ">"
        + esc(T("Sign in again")) + "</button>" : signInButtons(true);
      return stays + big + (line && (s.line === "signin" || s.line === "replaced") ? '<div class="si-again">' + said + press + "</div>" : said) + newComputerHtml("si-cap");
    };
    if (on) {
      const who = acctWho(off ? signedWith() + " · " + T("service not reached just now") : signedWith());
      return top(ident(who[0], managed ? managedSaid() : "", false, false, tag + (who[1] ? '<small data-signed-with>' + esc(who[1]) + "</small>" : "")) + acts + unkept + storeHtml(n.store));
    }
    const fact = f ? signInFact(f) : null;
    /* Managed, the organisation's refusal or an account with no role is the card's whole content: the fact, its line and Try again,
       with no other provider, account, trial or purchase (the product designer's refused panel). */
    if (managed && f && (MANAGED_REFUSED.indexOf(f.why) >= 0 || MANAGED_NO_ROLE.indexOf(f.why) >= 0))
      return top(ident(fact[0], fact[1], true) + '<div class="si-acts"><button class="btn sm solid" data-act="lic-signin" data-v="' + esc(f.provider || "")
        + '">' + esc(T("Try again")) + "</button></div>", true); /* plant:mp-m1 */
    const shown = !f || f.why !== "signin-preview";
    /* A Sign out whose key the service has not ended yet (shell/main.js keyEndOwedStep): said until it has. placeholder: the copywriter's */
    const keyLeft = n.keyEndOwed === true ? '<p class="si-cap" data-signout-key>' /* plant:acct-key-owed */
      + esc(T("Signed out on this computer. Until Studio next connects, the licence service still counts it as signed in.")) + "</p>" : "";
    return top((fact ? ident(fact[0], fact[1], true, shown) : managed ? ident(T("Not signed in"), managedSaid(), false, false, tag) : ident(T("Not signed in"), T("Sign in to use Etiuda Studio."), false))
      + keyLeft + buyRefusedHtml(f) + "<div>" + (shown ? previewLine() : "") + signInButtons(true) + signInCaption() + "</div>", true);
  }
  /** A moment as an account row says it: the date and the minute, "21 Dec, 14:02". */
  function acctWhen(ms) {
    if (!Number.isFinite(ms)) return "";
    return window.STUDIO_T.D(ms, { time: true });
  }
  /* A sign-out asked of the shell, which signs out whatever the account has or has not got and starts Studio again. */
  async function signOutAsk() {
    if (!API || !API.licenceSignOut) return;
    S.soBusy = true; S.err = null; paint();
    const r = await API.licenceSignOut();
    S.soBusy = false;
    if (!r || r.error) { S.err = errOf(r); paint(); return; }
    edDropUnsaved(); /* plant:so-drop-confirmed */
    /* situations and corrections go with the editors, or the next account's record would take them */
    S.aiSituation = ""; S.aiEdit = {}; S.tabs.forEach((t) => { if (t.place) t.place.situation = ""; });
    S.lic = r; S.err = null; S.signFail = null; S.acctPop = false; S.acctUnreached = false; S.acctCheckSaid = null;
    S.licSeats = null; S.licSeatsCounts = null; S.licFreed = null; S.licSeatErr = null; S.og = null; S.cover = null;
    paint();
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
    /* An owner who is not the subscription's payer: the date it is paid to, on the previous owner's account, the one line, with no button. */
    if (b.pays && b.pays.previousOwner) return { line: paidOver(b.pays.paidDay, b.pays.until, true)
      || T("The licence is paid until {DATE}, on the previous owner's account.", { DATE: licenceDay(b.pays.paidDay) || payDay(b.pays.until) }), btn: "" }; /* plant:buy-previous-owner-line */
    /* The payer whose licence passed to another owner: still charged, and the portal is where it ends. */
    if (b.pays && b.pays.formerOwner) return { line: T("This account pays for a licence it no longer owns. The subscription goes on until it is ended at {PROVIDER}.", { PROVIDER: payName(b.pays.provider) }), btn: T("Open subscription") }; /* plant:buy-former-owner-line */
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
   *  a lead seated on a licence another pays for is not offered one of their own here. One with no seat is offered none, but a payer whose licence passed on
   *  keeps the way to their subscription. One who was handed a licence and sits on another reads that one's date in Administration, not beside this seat. */
  function buyRowShown(ds) {
    const b = buyNow();
    if (b && b.pays && b.pays.previousOwner && S.lic.signinOwner === false) return false; /* plant:buy-row-elsewhere */
    return !!b && (seatlessOn() ? !!(b.pays && b.pays.formerOwner) : !!b.pays || (b.offer === true && ds.status !== "active")); /* plant:seatless-buy */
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
    if (!w) return b ? '<p class="si-cap" data-buy-none>' + esc(T("Buying is not available in this build of Etiuda Studio. A licence owner can give this account a seat, which then appears under Account.")) + "</p>" : ""; /* plant:buy-none */ /* the designer's words */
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
    managed: (v) => T("A payment from this account, of {DATE}, is under manual review, because its organisation already holds a licence. It will be refunded or attached to that licence.", v),
    review: (v) => T("A payment from this account, of {DATE}, is under manual review. It will be refunded or attached to a licence.", v),
    pending: (v) => T("{PROVIDER} has not yet confirmed the payment of {DATE}. The licence starts once it does.", v),
  };
  /** The day of a payment at `at` (ms) on this computer's own clock, as the desk draws it: "21 Nov", "21 lis", with its year where it is not this one. */
  function payDay(at) {
    try { return window.STUDIO_T.D(at, { pl: aboutLang() === "pl" }); } /* plant:buy-held-local */
    catch (_) { return ""; }
  }
  /** Between the day a licence is paid to (`day`) and its end (`end`, ms or a day), the one sentence naming that end: of both programs to whoever
   *  administers it (`all`), else of Studio. "" at any other time, and where the service named no such day. */
  function paidOver(day, end, all) {
    const last = typeof end === "string" ? end : Number.isFinite(end) ? localDay(end) : "", now = Date.now(), today = localDay(now);
    if (!licenceDay(day) || !last || today <= day || (typeof end === "string" ? today > last : now >= end)) return "";
    return all ? T("The paid time has ended. Without a renewal, Etiuda Desk and Etiuda Studio work until {DATE}.", { DATE: licenceDay(last) })
      : T("The paid time has ended. Without a renewal, Etiuda Studio works until {DATE}.", { DATE: licenceDay(last) });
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
  /** The Seat cell's value, and the account bubble's: one reading of the door's state and the licence. The shell sends no owner flag where
   *  the service has not said whether this account owns the licence, and the line then claims neither. */
  function seatValue(ds, n) {
    if (ds.status === "trial") return T("Trial, day {N} of 14", { N: String(ds.day || 1) });
    if (ds.state === "trial-over") return T("Trial ended");
    if (ds.state === "stopped-other") return T("No seat");
    if (managedOn(n) || n.signinCause === "assigned") return T("Seat on the organisation's licence");
    if (n.signinOwner === true) return T("This account's licence");
    return n.signinOwner === false ? T("Seat on a licence this account does not own") : T("Seat on this licence");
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
    let seatLine;
    const seatVal = seatValue(ds, n);
    if (ds.status === "trial") {
      seatLine = dkEnd
        ? T("Etiuda Studio's own fourteen days, until {STUDIO_END}. Etiuda Desk on this account runs on them too: its own fourteen days ended on {DESK_END}.", { STUDIO_END: stEnd, DESK_END: dkEnd })
        : T("Trial until {DATE}", { DATE: stEnd });
    } else if (ds.state === "trial-over") {
      seatLine = dkEnd && stEnd
        ? T("Etiuda Studio's trial ended on {STUDIO_END}, and Etiuda Desk's on {DESK_END}. Catalogs open again once a licence is bought. Each catalog's draft can be saved as a catalog file meanwhile.", { STUDIO_END: stEnd, DESK_END: dkEnd })
        : stEnd
          ? T("Etiuda Studio's trial ended on {STUDIO_END}. Catalogs open again once a licence is bought. Each catalog's draft can be saved as a catalog file meanwhile.", { STUDIO_END: stEnd })
          : T("Etiuda Studio's trial has ended. Catalogs open again once a licence is bought. Each catalog's draft can be saved as a catalog file meanwhile.");
    } else if (ds.state === "stopped-other") {
      /* placeholder */
      seatLine = ds.seatless ? T("This account manages the licence but has no seat on it.")
        : ds.status === "none" && unseatedWords(ds.unseated) ? unseatedWords(ds.unseated) /* plant:unseated-seat-row */
        : ds.status === "none" ? T("This account holds no licence on this computer, so no catalog opens yet.")
        : T("The licence for this account has ended, so catalogs do not open. Studio checks the licence each time it opens.");
    } else {
      seatLine = n.signinCause === "own-licence"
        ? T("Your organisation's licence follows the roles its IT department assigns, and this account has none, so it keeps its seat on the licence bought before.")
        : n.signinCause === "assigned" ? T("Your organisation has given this account a role, so it uses the organisation's licence; its seat on the licence bought before is not used meanwhile.")
        : managedOn() ? T("Given to this account by your organisation.") : "";
    }
    /* The person's card: the seat, the last check and the computers as three cells under the name, the seat's own line under them. */
    const all = computersCount(n);
    const cell = (k, head, val, tip) => '<div data-row="' + k + '"' + (tip ? ' title="' + esc(tip) + '"' : "") + "><small>" + esc(head) + "</small><span" + (k === "seat" ? " data-seat-val" : "") + ">" + esc(val) + "</span></div>";
    rows.push('<div class="ac-kv" data-acct-cells>' + cell("seat", T("Seat ##cell"), seatVal)
      + cell("checked", T("Last checked"), n.checkedAt ? acctWhen(n.checkedAt) : "")
      + (all ? cell("computers", T("Computers with Studio"), T("{N} of {TOTAL} ##computers", { N: all, TOTAL: 3 }), T("A fourth computer takes the place of the one unused longest.")) : "") + "</div>");
    if (seatLine) rows.push('<p class="ac-n" data-seat-line>' + esc(seatLine) + "</p>");
    const lic = n.licence || {}, over = ds.status === "active" ? paidOver(lic.paidDay, lic.paidUntil, lic.administered === true) : "";
    if (over) rows.push('<p class="ac-n" data-paid-over>' + esc(over) + "</p>");
    /* Board 1020: Buy, or the way an owner who already pays adds seats, where it applies; and a payment held naming this account. */
    if (buyRowShown(ds)) { /* plant:buy-row-seat */
      const w = buyWords(buyNow(), ds.status !== "trial");
      if (w && w.line !== over) rows.push(sxRow("buy", "card", T("Licence for a team"), w.line,
        w.btn ? '<button class="btn sm" data-act="buy-open" data-buy-open>' + esc(w.btn) + "</button>" : ""));
    }
    const heldR = payHeldRow();
    if (heldR) rows.push(heldR);
    if (off) rows.push('<p class="ac-n" data-checked-off>' + esc(T("The sign-in service cannot be reached just now. Studio keeps working with the catalogs it has.")) + "</p>");
    if (S.acctCheckSaid) rows.push('<p class="ac-n" data-checked-said><span class="n">' + esc(saidText(S.acctCheckSaid)) + "</span></p>");
    return rows;
  }
  /* COMPUTERS: every computer this account is signed in on, as the service lists the person's keys, by its platform and dates and never
     its name; another's with Sign out, which asks for a fresh sign-in in the browser first (shell/main.js studio:licence-key-end). This
     computer has no Sign out of its own: the person's card holds it. */
  const KEY_PLATFORM_NAMES = { windows: "Windows", mac: "macOS", linux: "Linux" };
  /* The count is the service's list where it was read, else the person's store's Studios, this one included and a desk not counted. */
  function computersCount(n) {
    const keys = signedIn() && Array.isArray(S.licKeys) ? S.licKeys : [];
    const store = n && n.store && typeof n.store === "object" ? n.store : null;
    const stored = store && Number(store.computers) > 0 /* plant:acct-computers */
      ? (Array.isArray(store.others) ? store.others : []).filter((c) => c && c.kind !== "desk").length + 1 : 0; /* plant:fg-studios-count */
    return keys.length || stored;
  }
  /* A computer's dates in their one form: the last two days with the time, any other day alone. */
  function keyWhen(ms) {
    const now = new Date(), day = localDay(ms);
    return window.STUDIO_T.D(ms, { time: day === localDay(now) || day === localDay(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1)) });
  }
  const computerName = (k) => KEY_PLATFORM_NAMES[k.platform] || T("Computer");
  /* A new computer the keys of the person's teams were handed to (shell/main.js leadNewComputer), on Account and on Team: the designer's words. */
  function newComputerHtml(cls) {
    const n = S.lic && S.lic.store && typeof S.lic.store === "object" ? S.lic.store.notice : null;
    return n && Number.isFinite(n.at) ? '<p class="' + cls + '" data-store-notice>' + esc(T("A new computer signed in to this account: {SYSTEM}, {TIME}. If it was not you, sign it out and replace the keys, from the Menu, under Settings, then Account.",
      { SYSTEM: computerName({ platform: n.system }), TIME: acctWhen(n.at) }) + " " + T("Change your Google or Microsoft password first.")) + "</p>" : "";
  }
  /* SIGNING OUT ANOTHER COMPUTER is asked first, in a bubble from its row: what it still can do until the keys are replaced, for a team leader and
     for anyone else. Signing it out with the keys replaced opens the window that asks of the keys, since that signs out every other computer.
     The designer's words; the 30 days are PROOF_DAYS (service/licence/core.mjs): change both together. */
  function keyAskHtml(keys) {
    const k = S.keyAsk ? keys.find((x) => x.key === S.keyAsk && !x.you) : null;
    if (!k) return "";
    const leads = (Array.isArray(S.teams) ? S.teams : []).some((t) => t && t.led === true);
    return window.STUDIO_T.bound(() => '<div class="bub adm-bub" id="keyEndBub" role="dialog" aria-modal="false" aria-labelledby="keyEndH" aria-describedby="keyEndW" data-side="none"><h3 id="keyEndH">'
      + esc(T("Sign out this computer?")) + '</h3><p class="vb-which" id="keyEndW" data-key-which>' + esc(k.signedIn && k.seen
        ? T("{SYSTEM}, signed in {DATE}, last used {USED}", { SYSTEM: computerName(k), DATE: keyWhen(k.signedIn), USED: keyWhen(k.seen) }) : computerName(k)) + '</p><p class="vb-out">'
      + esc(leads ? T("It is signed out of this account. Until the keys are replaced, it can still lead your teams and read their files. If the computer is lost or stolen, replace the keys too.")
        : T("It is signed out of this account. Until the keys are replaced, it can still open what it already holds, and for up to 30 days it can go on receiving new revisions from your teams. If the computer is lost or stolen, replace the keys too."))
      + " " + esc(T("Change your Google or Microsoft password first."))
      + '</p><div class="tour-actions"><button type="button" class="btn sm tour-skip" data-act="key-end-close">' + esc(T("Cancel")) + "</button>"
      + '<button type="button" class="btn sm" data-act="keys-replace-ask" data-key-replace' + (S.signing ? " disabled" : "") + ">" + esc(T("Sign out and replace the keys")) + "</button>"
      + '<button type="button" class="btn sm primary" data-act="key-end-go" data-v="' + esc(k.key) + '"' + (S.signing ? " disabled" : "") + ">" + esc(T("Sign out ##computer")) + "</button></div></div>");
  }
  /* The bubble hung from its row's button after each paint, under the row or over it, never beside: the row it asks about stays readable. Escape is Cancel. */
  let keyUnhang = null, keyEscWired = false;
  const keyAskAnchor = () => Array.from(document.querySelectorAll('[data-act="key-end"]')).find((b) => b.getAttribute("data-v") === S.keyAsk) || null;
  function keyAskHang() {
    if (keyUnhang) { keyUnhang(); keyUnhang = null; }
    const el = $("#keyEndBub");
    if (!el || !keyAskAnchor()) return;
    if (!keyEscWired) {
      keyEscWired = true;
      document.addEventListener("keydown", (e) => { if (S.keyAsk && e.key === "Escape") { S.keyAsk = null; paint(); } });
    }
    core.bubbleModule().then((m) => { if (el.isConnected) { if (keyUnhang) keyUnhang(); keyUnhang = m.hangBubble(el, keyAskAnchor, { width: 390, prefer: "below" }); } }, () => {});
  }
  /* REPLACE THE KEYS (shell/main.js replaceShown): the press, or how the one under way stands, at the foot of the computers. A replacement that waits
     for a sign-in, one let go before it began, and the copies and teams left under their old keys, are warnings that stay while they are true. The copies'
     sends the person to another computer, so it has no press of its own beside it. The designer's words. */
  const replaceState = () => (S.lic && S.lic.replacing && typeof S.lic.replacing === "object" ? S.lic.replacing : {});
  function keysReplaceRows() {
    if (!signedIn()) return [];
    const r = replaceState(), kept = Array.isArray(r.kept) ? r.kept : [], off = S.signing || S.keysAsking ? " disabled" : "";
    const ask = '<button class="btn sm" data-act="keys-replace-ask"' + off + ">" + esc(T("Replace the keys…")) + "</button>";
    const row = (mark, said, btn, warn) => '<div class="ac-n ac-act' + (warn ? " ac-warn" : "") + '"' + mark + "><p>" + esc(said) + "</p>" + btn + "</div>";
    if (r.state === "signin") return [row(" data-keys-halfway", T("The keys are only partly replaced. Studio on your other computers and Etiuda Desk on all of them are already signed out, and your teams and this computer go on working. Until it is finished, a computer that held the old keys may still open your files and act as the leader of teams that have not been moved yet. If you have not yet changed the password of your Google or Microsoft account, do that first. Then sign in again in the browser to finish; Studio carries on from where it stopped."),
      '<button class="btn sm" data-act="keys-replace-go"' + off + ">" + esc(T("Sign in to finish")) + "</button>", true)];
    const names = (list) => list.map((k) => k.name || teamName((Array.isArray(S.teams) ? S.teams : []).find((t) => t && t.id === k.team) || { id: k.team })).join(", ");
    const waits = (why) => names((Array.isArray(r.waits) ? r.waits : []).filter((w) => w.why === why));
    if (r.state === "running") return [row(" data-keys-running", [T("Replacing the keys… Teams and this computer go on working meanwhile."),
      waits("file") ? T("Teams still waiting: {NAMES}. A file has not arrived from Etiuda's servers yet.", { NAMES: waits("file") }) : "",
      waits("licence") ? T("Teams still waiting: {NAMES}. Etiuda's servers accept no files, because the licence has ended.", { NAMES: waits("licence") }) : ""].filter(Boolean).join(" "), "")];
    const named = names(kept.filter((k) => k.why !== "full"));
    const missed = r.missed === true, copies = Array.isArray(r.copies) ? r.copies.length : 0;
    const out = missed ? [row(" data-keys-missed", T("The keys were not replaced, because the licence service did not answer in time. The old keys still work, also on a lost computer, so the replacement has to be started again."), ask, true)]
      : copies ? [row(" data-keys-copies", copies > 1
        ? T("The teams have new keys, but both synced copies, your own and the organisation's, still have the old ones, because the organisation does not allow synced copies on this computer. A lost computer can still open them. To prevent this, replace the keys again on a computer where syncing is on.")
        : r.copies[0] === "company"
          ? T("The teams have new keys, but the organisation's synced copy still has the old ones, because the organisation does not allow synced copies on this computer. A lost computer can still open that copy. To prevent this, replace the keys again on a computer where syncing is on.")
          : T("The teams have new keys, but your own synced copy still has the old ones, because the organisation does not allow synced copies on this computer. A lost computer can still open that copy. To prevent this, replace the keys again on a computer where syncing is on, or delete the synced copy in Etiuda Desk on such a computer."), "", true)]
      : r.done === true ? [row(" data-keys-done", T("The keys were replaced. Sign in again in Studio on your other computers, and in Etiuda Desk on every computer when it asks, which can take up to a day."), "")] : [];
    if (waits("refused")) out.push(row(" data-keys-unsent", T("The new keys are in place, but these teams' files have not all been sent: {NAMES}. Etiuda's servers did not accept some of them.", { NAMES: waits("refused") }), "", true));
    if (waits("licence")) out.push(row(" data-keys-unsent", T("The new keys are in place, but these teams' files have not all been sent: {NAMES}. Etiuda's servers accept no files, because the licence has ended.", { NAMES: waits("licence") }), "", true));
    const full = kept.filter((k) => k.why === "full"), other = kept.filter((k) => k.why !== "full");
    /* Nothing the person changes lets such a team take another key, so the row offers no press. */
    if (full.length) out.push(row(" data-keys-full", names(full) + ": " + T("This team has been handed to a new key 8 times, the most a team can be. A further key leads a new team: on the Team page, Start a new team here. Nothing was changed."), "", true));
    if (other.length) return out.concat(row(" data-keys-kept", T("These teams keep their old key, because they are on another licence or were being moved: {NAMES}. Until that changes, a computer that held the old key may still open these teams and act as their leader. Replace the keys again once it has changed.", { NAMES: named }), missed ? "" : ask, true));
    return (missed || copies || r.done === true) && !(copies && !missed && r.done !== true) ? out : out.concat(row(" data-keys-ask", "", ask));
  }
  /* The question, in a window. The teams another computer's key leads come back without their catalogs, so they are named before the press,
     and only where there are any; the sentence before them then speaks of this computer's teams alone. */
  function keysReplaceCoverHtml() {
    onScreen("settings");
    const apart = S.keysAsk && Array.isArray(S.keysAsk.apart) ? S.keysAsk.apart : [], part = (lead, said) => '<p class="lede"><b>' + esc(lead) + "</b> " + esc(said) + "</p>";
    const mine = T("Every computer of yours will ask you to sign in again: Etiuda Desk on all of them, this one included, and Studio on the others.") + " "
      + (apart.length ? T("Nothing of yours is deleted: the teams led from this computer, their members and their catalogs stay as they are, and changes in Etiuda Desk that were not yet sent come back after you sign in.")
        : T("Nothing of yours is deleted: your teams, their members and their catalogs stay as they are, and changes in Etiuda Desk that were not yet sent come back after you sign in."));
    const theirs = !apart.length ? "" : " " + (apart.every((n) => !!n)
      ? T("The teams led from another computer ({NAMES}) come under the new key with their members. Each one's catalog comes back from a team member's computer; if no team member has it, it does not come back.", { NAMES: apart.join(", ") })
      : T("Teams led from another computer come under the new key with their members. Each one's catalog comes back from a team member's computer; if no team member has it, it does not come back."));
    return "<h2>" + esc(T("Replace the keys?")) + '</h2><div class="body" data-keys-replace>'
      + part(T("First, secure the account."), T("Change the password of your Google or Microsoft account and sign the lost computer out there. Otherwise whoever has it can sign in to Etiuda again and receive the new keys."))
      + part(T("What it does."), T("Etiuda makes new keys for your teams and your synced copy. Once it has finished, the old ones open nothing new anywhere. What a lost computer has already received stays on it; replacing the keys cannot delete that."))
      + part(T("What it means for you."), mine + theirs)
      + '</div><div class="foot"><span class="spacer"></span><button class="btn" id="keysStay" data-act="cover-close">' + esc(T("Cancel")) + "</button>"
      + '<button class="btn solid" data-act="keys-replace-go">' + esc(T("Confirm")) + "</button></div>";
  }
  function computersGroup() {
    const keys = signedIn() && Array.isArray(S.licKeys) ? S.licKeys : [], replace = keysReplaceRows();
    /* With the list of computers not read, how a replacement stands is said all the same. */
    if (!keys.length) return replace.length ? { cardCls: "ac", rows: replace } : null;
    const err = S.licKeyErr, ended = S.licKeyEnded;
    const rows = ['<div class="ac-h" data-computers><h3>' + esc(T("Computers with Studio")) + "</h3><span>" + esc(T("Where this account is signed in to Etiuda Studio.")) + "</span></div>", /* plant:acct-signed-on */
      '<div class="ac-g c4 th" aria-hidden="true"><span>' + esc(T("Computer")) + "</span><span>" + esc(T("Signed in")) + "</span><span>" + esc(T("Last used ##computer")) + "</span><span></span></div>"];
    const list = keys.map((k) => {
      const os = computerName(k);
      const btn = k.you ? "" : '<button class="btn sm" data-act="key-end" data-v="' + esc(k.key) + '"' + (S.signing ? " disabled" : "") + ">" + esc(T("Sign out ##computer")) + "</button>";
      const said = err && err.key === k.key ? '<span class="n ac-said" data-key-refused>' + esc(err.said ? saidText(err.said) : T("That computer is still signed in. Signing it out needs a fresh sign-in in the browser.")) + "</span>" : "";
      return '<div class="ac-g c4' + (k.you ? " ac-me" : "") + '" data-key-row="' + esc(k.key) + '"' + (k.you ? " data-key-you" : "") + '><span><b>' + esc(os) + "</b>"
        + (k.you ? '<span class="ac-ok">' + I("accept") + esc(T("This computer")) + "</span>" : "") + '</span><span class="d">' + esc(k.signedIn ? keyWhen(k.signedIn) : "")
        + '</span><span class="d">' + esc(k.seen ? keyWhen(k.seen) : "") + "</span><span>" + btn + "</span>" + said + "</div>";
    }).join("");
    rows.push('<div class="ac-rows" data-acct-computers>' + list + "</div>");
    const ask = keyAskHtml(keys);
    if (ask) rows.push(ask);
    if (ended) rows.push('<p class="ac-n" data-key-ended>' + esc(T("That computer is signed out.")) + "</p>");
    rows.push(...replace);
    return { cardCls: "ac", rows };
  }
  /* YOUR TEAM, only for someone who leads one: each team this Studio leads, as Studio names it, with the seats it holds where that is known
     for each, else one row with the total; the licence's seats shared by every team at the foot, after who assigns team leaders for a team
     leader who is not the owner. */
  function yourTeamGroup() {
    const led = (Array.isArray(S.teams) ? S.teams : []).filter((t) => t && t.led === true);
    const owner = !!(S.lic && S.lic.signinOwner === true);
    const named = !owner && S.licTeam && typeof S.licTeam === "object" ? S.licTeam : null;
    if (!led.length && !(named && Number.isInteger(named.team))) return null;
    const mine = owner ? (Array.isArray(S.licSeats) ? S.licSeats : []).find((x) => x && x.you) : null;
    const total = named && Number.isInteger(named.team) ? named.team : mine && Number.isInteger(mine.team) ? mine.team : null;
    /* each led team's size, as the Administration page last read the organisation */
    const read = S.og && S.og.data && S.og.data.org && Array.isArray(S.og.data.org.teams) ? S.og.data.org.teams : [];
    const sizes = new Map(read.map((x) => [x.team, x.size]));
    const each = led.length > 1 && led.every((t) => Number.isInteger(sizes.get(t.id)));
    const row = (id, name, n) => '<div class="yt" data-acct-team-row="' + esc(id) + '" data-name="' + esc(name) + '"><div class="t"><b>' + esc(name) + "</b>"
      + (Number.isInteger(n) ? "<small>" + esc(T("Seats held: {N}", { N: String(n) })) + "</small>" : "") + "</div>"
      + '<button class="btn sm" data-act="acct-team-open" data-v="' + esc(id) + '">' + esc(T("Open the Team page")) + "</button></div>";
    const one = led.length === 1 && Number.isInteger(sizes.get(led[0].id)) ? sizes.get(led[0].id) : total;
    const list = each ? led.map((t) => row(t.id, teamName(t), sizes.get(t.id)))
      : [row(led.length ? led[0].id : "", led.length ? led.map((t) => teamName(t)).join(", ") : T("Team"), one)];
    const c = named && named.desks ? named.desks : S.licSeatsCounts;
    const held = c ? Number(c.held) : NaN, of = c ? Number(c.of) : NaN;
    const foot = [named ? T("The licence's owner assigns team leaders.") : "",
      Number.isFinite(held) && Number.isFinite(of) ? T("All teams share the licence's seats: {HELD} of {OF} in use.", { HELD: String(held), OF: String(of) }) : ""].filter(Boolean).join(" ");
    return { cardCls: "ac", rows: ['<div class="ac-h" data-acct-team><h3>' + esc(T("Your team")) + "</h3></div>", '<div class="ac-rows" data-acct-teams>' + list.join("") + "</div>"]
      .concat(foot ? ['<p class="ac-n" data-acct-team-foot>' + esc(foot) + "</p>"] : []) };
  }
  /* THE ROWS OF ACCOUNT'S LISTS answer the keys and the pointer as every list does (ui/row-walk.js): Your team's opens the Team page,
     a computer's has nothing to open and offers Sign out on another computer only. */
  function acctTeamOpen(id) {
    const i = (Array.isArray(S.teams) ? S.teams : []).findIndex((t) => t && t.id === id);
    if (i >= 0) S.teamTab = i;
    return core.openHomeTeam();
  }
  function acctListsWire() {
    keyAskHang();
    if (!window.StudioRows) return;
    const teams = document.querySelector("[data-acct-teams]");
    if (teams) window.StudioRows.wire(teams, { name: "acct-team", rows: ".yt", key: (r) => r.getAttribute("data-acct-team-row"),
      main: (r) => () => acctTeamOpen(r.getAttribute("data-acct-team-row")),
      menu: (r) => ({ copy: [[T("Copy the name"), r.getAttribute("data-name") || ""]],
        acts: [{ label: T("Open the Team page"), run: () => acctTeamOpen(r.getAttribute("data-acct-team-row")), main: true }] }) });
    const comps = document.querySelector("[data-acct-computers]");
    if (comps) window.StudioRows.wire(comps, { name: "acct-computers", rows: "[data-key-row]", key: (r) => r.getAttribute("data-key-row"),
      main: () => null,
      menu: (r) => { const b = r.querySelector('[data-act="key-end"]'); return b ? { acts: [{ label: T("Sign out ##computer"), run: () => b.click(), danger: true }] } : null; } });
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
  /* A SEAT THAT LEFT A TEAM FOR A LICENCE THIS ACCOUNT BOUGHT (S.lic.left: [{key, team}], the licence service's `left`): the same bubble from
     the account button, each entry once and until Done or Escape dismisses it, the team by the name this Studio knows for its id, else
     unnamed. The entries dismissed are kept on this computer. The designer's words. */
  const leftTeamName = (id) => {
    const t = id ? (S.teams || []).find((x) => x && x.id === id) : null;
    const n = t ? teamName(t) : "";
    return n && n !== t.id ? n : "";
  };
  /* And what came of a request for a licence's ownership (S.lic.told), each line by its handle, for the owner who came back, the one who asked and
     the owner it passed from, and a transfer's new owner; Done closes it at the service too, so no other computer says it again. */
  const leftList = () => (S.lic && Array.isArray(S.lic.left) ? S.lic.left : []).concat((S.lic && Array.isArray(S.lic.told) ? S.lic.told : []).map((x) => ({ key: x.note, told: x })));
  function toldWords(x) {
    const v = { PERSON: x.name || x.address || T("Co-administrator"), ORG: x.org || T("Organisation not named"), DATE: licenceDay(x.at) };
    return x.kind === "asked" ? T("{PERSON} asked to become the owner of the licence: {ORG}. This account has signed in, so the request has ended and nothing changed.", v)
      : x.kind === "ended" ? T("The owner has signed in, so the request for ownership of {ORG} has ended.", v)
        : x.kind === "passed" ? T("Ownership of {ORG} passed to {PERSON} on {DATE}, because this account had not signed in for 45 days, nor within 7 days of the request.", v)
          + (x.admin ? " " + T("This account is now a co-administrator.") : "") + (x.pays ? " " + T("This account still pays for the licence, and the subscription goes on until it is ended.") : "")
          : T("This account has owned the licence since {DATE}: {ORG}.", v);
  }
  function leftBubbleHtml() {
    const e = S.leftShown ? leftList().find((x) => x && x.key === S.leftShown) : null;
    if (!e) return "";
    if (e.told) return "<p>" + esc(toldWords(e.told)) + '</p><div class="s-proxy-acts"><button type="button" class="btn solid" data-act="left-done">' + esc(T("Done")) + "</button></div>";
    /* A trial this account was on, whose paid licence had no seat for it ("no-seat"): the designer's words, nothing to name. */
    if (e.why === "no-seat") return "<p>" + esc(T("The trial this account had a seat on has ended, and the licence bought after it has no free seat for this account.") + " " + T("The licence's owner or an administrator can add seats or admit you again.") + " " + T("Your work stays on this computer.")) + "</p>" /* plant:left-ui-no-seat */
      + '<div class="s-proxy-acts"><button type="button" class="btn solid" data-act="left-done">' + esc(T("Done")) + "</button></div>";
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
    if (API && API.licenceToldClose && leftList().some((x) => x.told && x.key === S.leftShown)) Promise.resolve(API.licenceToldClose(S.leftShown)).catch(() => null);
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
      document.addEventListener("keydown", (e) => { if (S.leftShown && e.key === "Escape") { leftDone(); paint(); } });
    }
  }
  /* Offered at each paint: the first entry not yet dismissed, kept open across paints and drawn again where the team's name has come since. */
  function leftOffer() {
    /* Signed out, only what a refused sign-in's answer told of an ownership. */
    const list = signedOut() ? leftList().filter((x) => x.told) : leftList();
    if (S.leftShown && !list.some((x) => x && x.key === S.leftShown)) { S.leftShown = null; leftUnmount(); } /* plant:left-ui-gone */
    if (S.leftShown) { if (!leftEl || leftEl.__said !== leftBubbleHtml()) leftMount(); return; }
    let seen = S.leftSeen;
    if (seen === undefined) { try { seen = JSON.parse(window.localStorage.getItem("studio.leftSeen") || "[]"); } catch (_) { seen = []; } }
    if (!Array.isArray(seen)) seen = [];
    S.leftSeen = seen;
    const e = list.find((x) => x && typeof x.key === "string" && seen.indexOf(x.key) < 0); /* plant:left-ui-once */
    if (!e) return;
    S.leftShown = e.key;
    leftMount();
  }
  /** Whether the question asked once still waits for the owner's answer. */
  const switchAsking = () => !!S.lic && S.lic.signinOwner === true && S.lic.orgDesksAsk === true && S.switchAsk !== "done";
  /* ---- THE ADMINISTRATOR'S VIEW (decision 49, held for a ruling; the designer's layout) --------------
     The criterion: a large company's IT decides, in tools it already uses and without touching each computer, who may use
     Etiuda, in which role and with which account, and an ordinary user on a managed computer is shown nothing to buy, try, switch or
     administer. Someone who administers a licence whose seats follow Entra and holds no lead seat sees who is signed in, that the
     organisation decides, that this account holds no seat and why, and the licence's card from licence/admin: nothing to author, buy,
     try or administer, no held list and no Carry on from another computer. Drawn from the administrator's state alone. The words are
     the copywriter's; where the card names no organisation, a sentence
     keeps "the organisation", as her rule for that case says. */
  const adminOrg = () => (S.lic && S.lic.admin && typeof S.lic.admin.org === "string" ? S.lic.admin.org : "");
  /** A day as the licence's card says it: "30 Nov 2027", "30 lis 2027", the year only where it is not this one. */
  function licenceDay(iso) {
    const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(String(iso || ""));
    if (!m) return "";
    return window.STUDIO_T.D(m[0], { pl: aboutLang() === "pl" }) || m[0];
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
  /** THE LICENCE: its seats, in use of those it counts, the people assigned beyond them as the fact with the amber dot, the two dates,
   *  and who holds a seat, which Entra's roles decide. */
  function adminLicenceGroup() {
    const c = S.lic.admin, val = (s) => '<span class="si-val">' + esc(s) + "</span>";
    const inUse = (p) => val(T("{HELD} of {OF} in use", { HELD: String((p && p.held) || 0), OF: String((p && p.of) || 0) }));
    const over = Number(c.waiting) > 0 ? Number(c.waiting) : 0; /* plant:admin-over */
    const overLine = over ? '<small data-admin-over><span class="si-dot"></span>'
      + esc(T("assigned beyond those bought: {N}. They are seated as seats come free.", { N: String(over) })) + "</small>" : "";
    const seats = inUse(c.seats); /* plant:admin-seats-one */
    const seatRow = '<div class="sx-row" data-row="lic-seats">' + I("user") + '<div class="t"><b>' + esc(T("Seats")) + "</b>" + overLine
      + '</div><div class="c">' + seats + "</div></div>";
    return { headHtml: '<div class="si-sh" data-admin-licence><h3>' + esc(T("The licence")) + "</h3></div>",
      rows: [seatRow,
        sxRow("lic-paid", "clock", T("Paid until"), paidOver(c.paidDay, c.paidUntil, true), val(licenceDay(c.paidDay || c.paidUntil))),
        sxRow("lic-updates", "clock", T("Newer versions until"), "", val(licenceDay(c.updatesDay || c.updatesUntil))),
        sxRow("lic-who", "accept", T("Who holds a seat"),
          T("Agent, Team leader and Administrator roles are assigned in your organisation's Entra. Removing a person there removes their seat within seven days."),
          val(T("Roles in Microsoft Entra")) + lockedMark())] };
  }
  /** Account's groups, none where no provider is offered, so the section is not listed (a section is listed once it holds a row). */
  function acctGroups() {
    if (!signInOffered().length) return [];
    const groups = [{ rows: [acctTopHtml()] }];
    if (adminIn()) return groups.concat([{ rows: adminRowsHtml() }, adminLicenceGroup()]); /* plant:admin-groups */
    /* Account is the person's alone: who, their team, their computers. The licence's seats and who may take one are Administration's. */
    if (signedIn()) {
      groups[0].rows = groups[0].rows.concat(acctRowsHtml());
      groups[0].cardCls = "ac";
      for (const g of [yourTeamGroup(), computersGroup(), askOwnerGroup(), relaySeatGroup()]) if (g) groups.push(g);
    }
    return groups;
  }
  /* The band's account panel while signed in: who, the seat, and Account settings (no code, board 1017). */
  function acctPopHtml() {
    onScreen("chrome");
    const me = acctWho(signedWith()), who = acctAvHtml("", false) + "<div><b>" + esc(me[0]) + "</b>" + (me[1] ? '<small data-signed-with>' + esc(me[1]) + "</small>" : "") + "</div>";
    const line = adminIn() ? T("No seat") : seatValue(studioDoorState(S), S.lic || {});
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
  /* A switch whose result is not known (the service failed, or its answer never came): the licence is read again and what that showed is said;
     "" for any other answer. */
  async function switchUnknown(r) {
    if (r && !(r.said && r.said.why === "unknown")) return "";
    let l = null;
    try { l = await API.licence(); } catch { l = null; }
    if (l && !l.error) { S.lic = l; return T("The licence service did not confirm the change. This page now shows whether it was made."); }
    return T("The licence service did not confirm the change, and it cannot be reached now. Whether the change was made will be visible here once the connection returns.");
  }
  /* Whether the lead seats held stand above the count bought, which only the owner's own seat can make so (seat/list's counts). */
  const seatsOver = (r) => !!(r && r.counts && Number(r.counts.held) > Number(r.counts.of)); /* plant:os-over */
  /* The owner's seats and the names written beside them, asked of the shell for a signed-in owner; anyone else asks nothing. */
  async function leadSeatsLoad() {
    S.licSeats = null; S.licSeatsOver = false; S.licSeatsCounts = null; S.licFreed = null; S.licTeam = null;
    S.licSeatsUnread = false;
    if (signedIn() && S.lic && S.lic.signinOwner !== true && S.lic.signinAskOwner !== true && API && API.licenceTeam) {
      const t = await API.licenceTeam();
      S.licTeam = t && !t.error && t.team !== undefined ? t : null;
    }
    S.licKeys = null;
    if (signedIn() && API && API.licenceKeys) { const ks = await API.licenceKeys(); S.licKeys = ks && !ks.error && Array.isArray(ks.keys) ? ks.keys : null; }
    S.licAdmin = null;
    const admins = S.lic && Array.isArray(S.lic.administers) && S.lic.administers.length > 0;
    if (!(signedIn() || adminIn()) || !(ownerOn() || admins) || !API || !API.licenceSeats) return; /* plant:seats-card-admin */
    const r = await API.licenceSeats();
    S.licSeats = r && !r.error && Array.isArray(r.seats) ? r.seats : null;
    /* seat/list refused (the shell hands its reason with no seats) or the shell's own fault: the seats were not read, which is not none. */
    S.licSeatsUnread = !r || !!r.error || !!r.reason || !Array.isArray(r.seats);
    S.licSeatsOver = seatsOver(r);
    S.licSeatsCounts = r && r.counts && typeof r.counts === "object" ? r.counts : null;
    /* What an administrator's seat/list adds (shell/main.js adminSeatsOf): how they were admitted, the co-administrators, the transfer, what lapsed. */
    S.licAdmin = r && !r.error && (r.as === "owner" || r.as === "coadmin" || r.as === "directory") ? { as: r.as, coadmins: Array.isArray(r.coadmins) ? r.coadmins : [],
      transfer: r.transfer || null, lapsed: Array.isArray(r.lapsed) ? r.lapsed : [], notes: Array.isArray(r.notes) ? r.notes : [], noOwner: r.noOwner === true } : null;
  }
  /** The owner's seats as the shell answered them after an act (studio:licence-switch). */
  function leadSeatsTook(r) {
    S.licSeats = Array.isArray(r.seats) ? r.seats : S.licSeats;
    S.licSeatsOver = seatsOver(r);
    if (r.counts && typeof r.counts === "object") S.licSeatsCounts = r.counts;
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
  function lapseSaid(x) {
    const day = (iso) => aboutDay(iso) || String(iso || "");
    const v = { UNTIL: day(x.until), READONLY: day(x.readOnly), SWEPT: day(x.swept) };
    /* A sentence that holds a date and stands alone is its own string, and is left out where that date is not known; a date
       inside a longer sentence is said as the day, or as nothing where none is known. */
    const said = (...parts) => parts.filter((p) => p).join(" ");
    const swept = x.swept ? T("On {SWEPT} the team's copy is deleted from Etiuda's servers.", v) : ""; /* plant:g2s-page-swept */
    /* Gone from the relay for good: why, where Studio knows it (src/relay.mjs goneFromRelay), and the sentence true of either where not. */
    if (x.step === "taken" && x.first === true) return T("This team could not be set up. Start a new team and invite its team members."); /* plant:rr-page-first */
    if (x.step === "taken") return x.why === "ended" ? T("This team was ended on another computer. End it here too.")
      : x.why === "swept" ? T("This team was removed from Etiuda's service: a team is removed 90 days after its licence ends, or 30 days after a trial ends. Its catalogs on this computer are kept. To lead a team again, start a new one and invite its members again.")
      : T("This team is no longer on Etiuda's service. If you ended it on another computer, end it here too. Otherwise, start a new team and invite its members again."); /* plant:rr-page-taken */
    /* The same sentence on the Licence cover, in the notice and on the Desks screen. Fetching while the check is in flight;
       the nothing-found sentence once that check has finished without a grant the relay accepts. */
    if (x.step === "revoked") return T("The team's licence is being renewed. This normally takes minutes, at most an hour. Until then nothing new reaches the team, and Studio cannot publish."); /* plant:rr-page-revoked */
    if (x.step === "revoked-none") return T("The team's licence could not be renewed yet. Studio retries each time it opens. Until then nothing new reaches the team, and Studio cannot publish."); /* plant:rr-page-none */
    if (x.step === "grace") return T("This team's licence ended on {UNTIL}. Its team members work as before until {READONLY}; after that they can only read what is on Etiuda's servers, and on {SWEPT} the team's copy is deleted from them. Nothing on the team's computers or in Studio is ever deleted. A licence is bought or renewed by the person who orders for the organisation: from the Menu, under Settings, then Account.", v);
    if (x.step === "read-only") return said(T("This team's licence ended on {UNTIL}, and since {READONLY} the team can only read what is on Etiuda's servers: nothing new passes through them, from Studio or from a team member, so publishing waits for the renewal.", v),
      swept, T("Nothing on the team's computers or in Studio is ever deleted. A licence is bought or renewed by the person who orders for the organisation: from the Menu, under Settings, then Account."));
    if (x.step === "lapsed") return said(T("This team's licence or trial ended on {UNTIL}, and Etiuda's servers no longer carry its revisions.", v),
      swept, T("Nothing on the team's computers or in Studio is ever deleted. For the team to go on, this Studio needs a licence: signing in, from the Menu, under Settings, then Account, brings one."));
    return said(x.swept ? T("This team's copy was deleted from Etiuda's servers on {SWEPT}, after its licence ended.", v) : "", T("Nothing on the team's computers or in Studio was deleted."),
      T("Renewing the licence brings the team back: at the next sync Studio puts it on Etiuda's servers again with its latest revision, and the team members on the team's list rejoin by themselves. To renew: Menu, then Settings, then Account.")); /* plant:rr-page-back */
  }
  const lapseName = (x) => (x.names && x.names.length ? x.names.join(", ") : T("Unnamed team"));
  const lapseRowHtml = (x) => '<div class="kv" data-lapse="' + esc(x.step) + '"><span class="k">' + esc(lapseName(x)) + "</span>"
    + '<span class="n">' + esc(lapseSaid(x))
    + "</span></div>";
  /* THE NOTICE'S TEXT, the designer's section 12: paragraphs, 9 px apart, saying what happened, what follows and what is never
     deleted, and what keeps the team. The way through the Menu is left out, since the bubble's Licence button is there; the catalogs
     the team publishes are never listed. The steps that have no such shape keep their one sentence. */
  function lapseParas(x) {
    const day = (iso) => aboutDay(iso) || String(iso || "");
    const v = { UNTIL: day(x.until), READONLY: day(x.readOnly), SWEPT: day(x.swept) };
    const said = (...parts) => parts.filter((p) => p).join(" ");
    const swept = x.swept ? T("On {SWEPT} the team's copy is deleted from Etiuda's servers.", v) : "";
    const never = T("Nothing on the team's computers or in Studio is ever deleted.");
    if (x.step === "grace") return [T("This team's licence ended on {UNTIL}.", v),
      said(T("Its team members work as before until {READONLY}; after that they can only read what is on Etiuda's servers, and on {SWEPT} the team's copy is deleted from them.", v), never),
      T("Renewing the licence lets the team go on.")];
    if (x.step === "read-only") return [T("This team's licence ended on {UNTIL}, and since {READONLY} the team can only read what is on Etiuda's servers: nothing new passes through them, from Studio or from a team member, so publishing waits for the renewal.", v),
      said(swept, never), T("Renewing the licence lets the team go on.")];
    if (x.step === "lapsed") return [T("The licence or trial ended on {UNTIL}, and Etiuda's servers no longer carry this team's revisions.", v),
      said(swept, never), T("For the team to go on, this Studio needs a licence.")];
    /* each cut at its own full stop; a taken place stays one paragraph */
    if (x.step === "revoked") return [T("The team's licence is being renewed. This normally takes minutes, at most an hour."), T("Until then nothing new reaches the team, and Studio cannot publish.")];
    if (x.step === "revoked-none") return [T("The team's licence could not be renewed yet. Studio retries each time it opens."), T("Until then nothing new reaches the team, and Studio cannot publish.")];
    if (x.step === "taken") return [lapseSaid(x)];
    return [x.swept ? T("This team's copy was deleted from Etiuda's servers on {SWEPT}, after its licence ended.", v) : "", T("Nothing on the team's computers or in Studio was deleted."),
      T("Renewing the licence brings the team back: at the next sync Studio puts it on Etiuda's servers again with its latest revision, and the team members on the team's list rejoin by themselves.")].filter((p) => p);
  }
  /* One team has its name in the title and its paragraphs alone; several keep the plain title and each team's paragraphs stand under its
     name in bold, a hairline between teams. The name is the one Studio shows elsewhere (the lead's own, else the default drawn from the
     account's name), never its catalogs'; "" where none is known. */
  const lapseOwnName = (x) => x.name || teamOwnName((S.teams || []).find((t) => t && t.id === x.team));
  const lapseTitle = (rows) => (rows.length === 1 ? (lapseOwnName(rows[0]) ? T("Team licence: {TEAM}", { TEAM: lapseOwnName(rows[0]) }) : T("The team's licence")) : T("Team licences"));
  const lapseBubbleHtml = (rows) => rows.map((x) => '<div class="lp" data-lapse="' + esc(x.step) + '">'
    + (rows.length > 1 ? '<b class="lp-name">' + esc(lapseOwnName(x) || T("Unnamed team")) + "</b>" : "")
    + lapseParas(x).map((p) => "<p>" + esc(p) + "</p>").join("") + "</div>").join("");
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
    r.due.filter((x) => x.step === "unsent").forEach(unsentTook);
    if (!S.cover) { S.cover = "relay-lapse"; paint(); } else if (S.cover === "relay-lapse") paintCover();
    return true;
  }
  /** What the notice shows now: the licence's steps, and once those are closed the revisions never sent. */
  function lapseRows() {
    const all = S.lapseDue || [], steps = all.filter((x) => x.step !== "unsent");
    return steps.length ? steps : all;
  }
  /* A revision found never sent is no longer said as published where the page holds that itself: the catalog on screen, its tab and the status text. */
  function unsentTook(x) {
    const tab = S.tabs.find((t) => samePath(t.dir, x.dir));
    if (tab) tab.rev = x.sent.rev;
    if (S.published && samePath(S.published.dir, x.dir)) S.published = null;
    if (!S.open || !samePath(S.open.dir, x.dir)) return;
    Object.assign(S.open.project, { rev: x.sent.rev, edition: x.sent.edition });
    Object.assign(S.open, { editions: x.sent.editions, kept: x.sent.kept, next: x.next });
    S.hist = null; S.arch = null;
    if (S.undo && S.undo.n) S.undo = null; /* the list of changes began again with that publish, and its numbers with it */
  }
  /** The publish window has said it of its `plan`, so the notice of that catalog's revision is not given after it. */
  function unsentTold(plan) {
    if (!plan || !plan.newer || !plan.newer.unsent) return;
    const dir = plan.dir;
    lapseTold((S.lapseDue || []).filter((x) => x.step === "unsent" && samePath(x.dir, dir)));
  }
  /* The lead closed the notice: each step it showed is told, and only then (shell/main.js studio:relay-lapse-seen). */
  function relayLapseSeen() { lapseTold(lapseRows()); }
  function lapseTold(rows) {
    const left = (S.lapseDue || []).filter((x) => rows.indexOf(x) < 0);
    S.lapseDue = left.length ? left : null;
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
  /** A day as the screen's language writes it ("5 Oct", "5 paź", its spaces not breaking), empty for anything that is not one. */
  function aboutDay(iso) {
    const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(String(iso || ""));
    if (!m) return "";
    return window.STUDIO_T.D(m[0], { pl: aboutLang() === "pl" }) || m[0];
  }
  /** A day as a sign-in's row says it: "3 Nov", "3 lis". */
  function signDay(iso) {
    const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(String(iso || ""));
    if (!m) return String(iso || "");
    return window.STUDIO_T.D(m[0], { pl: aboutLang() === "pl" }) || m[0];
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
      + '<div class="ab-top">' + markHtml() + '<span class="ab-name">Etiuda <span class="name-quiet">Studio</span></span></div>'
      + aboutVersionHtml(h, aboutDay(h.released))
      + aboutRow(T("Publishes for"), esc(T("Etiuda Desk {ENGINE} and later", { ENGINE: h.minEngine || "" })),
          esc(T("Every revision this Studio publishes opens on a desk running that version or a newer one.")))
      + aboutRow(T("Source"), esc(T("Etiuda Source-Available Licence 1.0")),
          esc(T("Governs the published source of Etiuda, on which Studio is built.")))
      + '<details class="ab-acc"' + (open ? " open" : "") + '><summary data-act="about-licence">'
      + '<span class="ab-tw">' + I("chevron-right") + '</span><span class="ab-acc-t"><b>' + esc(T("Etiuda End-User Licence Agreement")) + "</b>"
      + "<small>" + esc(T("Each person has a licence of their own, which covers Etiuda Desk and Etiuda Studio."
            + " Studio works while the licence is paid for and for fourteen days after."
            + " Once it has ended, each catalog's draft can still be saved as a file.")) + "</small></span></summary>"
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

  /** About's version, the desk's way: the number large, the day it was built and what the update says of itself beside it, and its
   *  acts at the row's end. */
  function aboutVersionHtml(h, day) {
    const up = updateAbout();
    const cap = esc(day ? T("the version on this computer, built on {DATE}", { DATE: day }) : T("the version on this computer"))
      + (up ? '<br><span class="ab-up">' + esc(up.line) + "</span>" : "");
    return '<div class="ab-ver"><span class="ab-num">' + esc(h.version || "") + '</span><span class="ab-cap">' + cap + "</span>"
      + (up ? '<span class="up-ab" data-k="' + esc(up.key) + '">' + up.buttons + "</span>" : "") + "</div>";
  }
  /** About while nobody is signed in, over the door: the same page, with Close. */
  function aboutCoverHtml() {
    onScreen("about");
    return '<div class="body ab-cover">' + aboutPageHtml() + '</div><div class="foot"><span class="spacer"></span><button class="btn" data-act="cover-close">'
      + esc(T("Close")) + "</button></div>";
  }

  /* THE ACTS ONLY SETTINGS, THE DOOR, ACCOUNT, BUY AND ABOUT WRITE, joined to ui/app.js's ACTS. Each is looked up by name when pressed. */
  const SETTINGS_ACTS = {
    /* THE INTERFACE LANGUAGE, CHOSEN AND KEPT (board 465). The choice is stored as it is made,
       as the theme is; what the screens then paint is still the table's business - a screen
       whose words have no Polish stays English on a Polish desk, which is ui/lang.js's rule and
       not this control's. So the control shows the CHOICE and the screens show what the table
       can honour. */
    "set-lang": async (el) => {
      const speak = (l) => {
        S.uiLang = l;
        window.STUDIO_T.set(l);
        for (const t of S.tabs || []) if (t && t.place) t.place.face = null;
      };
      const was = S.uiLang;
      speak(el.getAttribute("data-v") === "pl" ? "pl" : "en");
      if (API) {
        const k = await sxKept("lang", S.uiLang, was, API.uiLang);
        if (k.newest) sxSaved("lang", k.r, () => speak(k.held));
      }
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
    /* a page of the Maintenance tab; a search typed is let go, as a Settings section lets it go */
    "mt-page": (el) => {
      const v = el.getAttribute("data-v");
      if (!MT_PAGES.some((x) => x.id === v)) return;
      S.mtPage = v; S.mtQ = "";
      paint();
    },
    /* the all-sections page of Settings */
    "sx-all": () => {
      S.sx.sec = "all"; S.sx.q = ""; S.sx.said = null; S.err = null;
      paint();
    },
    /* a section of the Settings tab; a search typed is let go, since the section asked for is the answer wanted */
    "sx-sec": (el) => {
      const v = el.getAttribute("data-v");
      if (v === "all") { ACTS["sx-all"](); return; }
      if (!SX_SECTIONS.some((x) => x.id === v)) return;
      S.sx.sec = v; S.sx.q = ""; S.sx.said = null; S.err = null;
      paint();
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
        if (!signedOut()) await doorDown();
      } else {
        const said = errOf(r);
        const why = said && typeof said === "object" && typeof said.why === "string" ? said.why : "";
        S.signFail = why === "signin-cancelled" ? null : { where, provider, why, said };
        /* A refusal "no-licence" leaves the shell its code for Buy (board 1020), and it or another what came of a request for an ownership: the view is read again. */
        if (/^signin-(no-licence|removed|full|trial-full)$/.test(why) && API.licence) { try { const l = await API.licence(); if (l && !l.error) S.lic = l; } catch { /* the fact stands alone */ } } /* plant:buy-refused-reload */
      }
      paint();
      switchAsk();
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
    /* Sign out: the shell signs out at once and sets what Studio made here for the person aside for them (shell/main.js); every
       catalog stays. */
    "acct-signout": async () => {
      if (S.signing || S.soBusy || !API || !API.licenceSignOut) return;
      if (!edsClear(null, "signout", "signout")) return; /* plant:so-editors-ask */
      await signOutGo();
    },
    /* Another computer's Sign out: asked in its bubble (keyAskHtml), nothing sent yet. */
    "key-end": (el) => {
      const key = el.getAttribute("data-v");
      if (!key || S.signing) return;
      S.keyAsk = S.keyAsk === key ? null : key; S.licKeyErr = null; S.licKeyEnded = false; paint();
    },
    "key-end-close": () => { S.keyAsk = null; paint(); },
    /* Confirmed: a sign-in in the browser waits in Account's card as any does, Cancel included; then the list comes back as it now stands, or the row says
       why not. A cancel says nothing, and a computer the list no longer holds is signed out whatever the answer was. */
    "key-end-go": async (el) => {
      const key = el.getAttribute("data-v"), provider = S.lic && S.lic.provider;
      if (!key || S.signing || !API || !API.licenceKeyEnd || !SIGN_IN_NAMES[provider]) return;
      S.keyAsk = null; S.licKeyErr = null; S.licKeyEnded = false;
      S.signing = { provider, where: "account" }; S.signFail = null; S.acctCheckSaid = null; paint();
      let r = null;
      try { r = await API.licenceKeyEnd(key); } finally { S.signing = null; }
      const read = !!r && !r.error && Array.isArray(r.keys);
      if (read) S.licKeys = r.keys;
      if (read && (r.ended === true || (r.keys.length > 0 && !r.keys.some((k) => k.key === key)))) S.licKeyEnded = true;
      else if (!r || r.endReason !== "signin-cancelled") S.licKeyErr = { key, said: r && r.error ? errOf(r) : (r && r.endSaid) || null };
      paint();
    },
    /* The keys replaced: the window is opened once the teams another computer leads are known, since it has to name them; then the press, which
       goes as a sign-in does, shown in Account. The press on a replacement that stopped halfway is the same one. */
    "keys-replace-ask": async () => {
      if (S.signing || S.keysAsking || !API || !API.keysReplaceAbout) return;
      S.keyAsk = null; S.keysAsking = true; S.acctCheckSaid = null; paint();
      let a = null;
      try { a = await API.keysReplaceAbout(); } catch { a = null; } finally { S.keysAsking = false; }
      if (a && !a.error && a.known === true) { S.keysAsk = { apart: a.apart }; S.cover = "keys-replace"; S.err = null; paint(); return; }
      if (a && a.error) S.acctCheckSaid = errOf(a); else S.acctUnreached = true;
      ACTS["acct-open"]();
    },
    "keys-replace-go": async () => {
      const provider = S.lic && S.lic.provider;
      if (S.signing || !API || !API.keysReplace || !SIGN_IN_NAMES[provider]) return;
      S.keysAsk = null; S.cover = null;
      ACTS["acct-open"]();
      S.signing = { provider, where: "account" }; S.signFail = null; S.err = null; S.acctCheckSaid = null;
      paint();
      let r = null;
      try { r = await API.keysReplace(); } finally { S.signing = null; }
      if (r && !r.error) { S.lic = r; S.acctUnreached = false; await leadSeatsLoad(); }
      else {
        const said = errOf(r), why = said && typeof said === "object" && typeof said.why === "string" ? said.why : "";
        S.signFail = why === "signin-cancelled" ? null : { where: "account", provider, why, said };
      }
      paint();
    },
    "left-done": () => { leftDone(); paint(); },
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
    "acct-team-open": (el) => acctTeamOpen(el.getAttribute("data-v") || ""),
    "acct-open": () => {
      S.acctPop = false; S.sx.sec = "account"; S.sx.q = "";
      screenOpen("settings");
    },
    /* From the bubble that refused a new team: the sign-in goes on in Account, where the wait for the browser and its outcome are shown. */
    "sign-again": async (el) => { coverCancel(); ACTS["acct-open"](); await ACTS["lic-signin"](el); },
    "lic-check": async () => { if (licenceTook(await API.licenceCheck())) { await leadSeatsLoad(); paintCover(); } },
    /* The owner's switch, from Administration: at once, the shell answering the licence as it now stands. */
    "lic-switch": async (el) => {
      const v = el.getAttribute("data-v");
      if ((v !== "on" && v !== "off") || !API || !API.licenceSwitch) return;
      let r = null;
      try { r = await API.licenceSwitch(v === "on"); } catch { r = null; } /* rejected: not confirmed, and the licence read again */
      if (!r || r.error) { S.licSwitchSaid = await switchUnknown(r) || errOf(r); paint(); return; }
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
      let r = null;
      try { r = await API.licenceSwitch(pick === "on"); } catch { S.switchPick = null; } /* the pick goes: the radios show the licence's */
      if (!r || r.error) { S.licSwitchSaid = await switchUnknown(r) || errOf(r); paint(); return; }
      S.licSwitchSaid = null; S.switchAsk = "done"; S.lic = r; if (r.seatsNow) leadSeatsTook(r.seatsNow);
      paint();
    },
    /* THE MAKER'S LINK: the shell opens its one address in the browser; the page hands none over. */
    maker: () => { if (API && API.maker) API.maker(); },
    "buy-open": () => { if (API && API.buyOpen) API.buyOpen(); }, /* plant:buy-open-name */
    "set-theme": (el) => sxChoose("theme", (v) => { S.theme = v; applyTheme(v); }, el.getAttribute("data-v"), S.theme, API && API.theme),
    "set-size": async (el) => { const shown = S.sx.said; if (!sxSaved("size", await sizeAsk(+el.value, true)) || S.sx.said !== shown) sxPagePaint(); }, /* plant:size-seg */
    "set-animations": async (el) => {
      const v = el.getAttribute("data-v") === "yes";
      if (!S.prefs) S.prefs = Object.assign({}, PREF_DEFAULTS);
      const was = S.prefs.animations;
      S.prefs.animations = v;
      applyAnimations(v);
      if (API && API.prefs) {
        const k = await sxKept("animations", v, was, (to) => API.prefs({ animations: to }));
        if (k.newest) sxSaved("animations", k.r, () => { S.prefs.animations = k.held; applyAnimations(k.held); });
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
        const k = await sxKept("density", v, was, (to) => API.prefs({ density: to }));
        if (k.newest) sxSaved("density", k.r, () => { S.prefs.density = k.held; applyDensity(k.held); });
      }
      sxPagePaint();
    },
    "set-start-win": (el) => {
      if (!S.host) S.host = {};
      if (!S.host.loginItem) S.host.loginItem = {};
      const item = S.host.loginItem;
      return sxChoose("startwin", (v) => { item.openAtLogin = v; }, el.getAttribute("data-v") === "yes", item.openAtLogin, API && API.setLoginItem);
    },
    "set-close-policy": (el) => sxChoose("closehow", (v) => { S.quitOnClose = v; }, el.getAttribute("data-v") === "quit", S.quitOnClose, API && API.setClosePolicy),
    "set-notifications": (el) => sxChoose("notes", (v) => { S.trayNotes = v; }, el.getAttribute("data-v") === "yes", S.trayNotes, API && API.setNotifications),
    "set-tray-bubble": (el) => sxChoose("firstclose", (v) => { S.trayBubble = v; }, el.getAttribute("data-v") === "yes", S.trayBubble, API && API.setTrayBubble),
    "set-notify-proposals": (el) => sxChoose("notifyproposals", (v) => { S.notifyProposals = v; }, el.getAttribute("data-v") === "yes", S.notifyProposals, API && API.setNotifyProposals),
    "set-notify-requests": (el) => sxChoose("notifyrequests", (v) => { S.notifyRequests = v; }, el.getAttribute("data-v") === "yes", S.notifyRequests, API && API.setNotifyRequests),
    "sc-bind": (el) => {
      const id = el.getAttribute("data-bind");
      if (typeof StudioKeys !== "undefined" && StudioKeys.startCapture) {
        StudioKeys.startCapture(id);
        sxPagePaint();
        sayOnly(T("Press the new shortcut (Esc to cancel, Ctrl+Backspace for the default)"));
      }
    },
    "sc-undo": async () => {
      const t = S.scTaken;
      if (!t) return;
      const now = StudioKeys.getStoredOverrides();
      StudioKeys.loadShortcuts(t.was);
      const kept = saveShortcuts(t.row, now);
      sxPagePaint();
      /* refused, the line stays and the row says why */
      if ((await kept) && S.scTaken === t) { S.scTaken = null; paintUndo(); }
    },
    "reset-shortcuts": async () => {
      if (typeof StudioKeys !== "undefined" && StudioKeys.resetShortcuts) {
        const was = StudioKeys.getStoredOverrides();
        StudioKeys.resetShortcuts();
        S.scTaken = null;
        paintUndo();
        const kept = saveShortcuts("shortcuts-reset", was);
        sxPagePaint();
        if (await kept) sayOnly(T("Shortcuts reset"));
      }
    },
  };

  return {
    COPIED_MS, SETTINGS_ACTS, SX_SECTIONS, aboutCoverHtml, aboutLang, acctAvHtml, acctPopHtml, acctPopShow, acctReaskHtml,
    acctRowsHtml, acctTopHtml, acctWhen, addressShaped, adminIn, adminTopHtml, doorFocus, doorHtml,
    doorProvs, doorShown, keysReplaceCoverHtml, lapseBubbleHtml, lapseRowHtml, lapseRows, lapseSaid, lapseTitle, licenceChanged, licenceCoverHtml, licenceTook,
    loadMaintenance, makerHtml, newComputerHtml, leftBubbleHtml, leftOffer, ownerOn, paintScreenTab, proxyAskWords, relayLapseAsk,
    copiedOn, leadSeatsLoad, relayLapseSeen, unsentTold, saveShortcuts, settingsPageHtml, signDay, signInBeside, signInButtons, signInCopyBtn, signInFact,
    signInFootHtml, signInLinkHtml, signInLinkTook, signInLoad, signOutAsk, signedIn, signedOut, studioDoorState, switchAsking,
    sxAiRows, sxSaved, sxKeysRows, sxListed, sxPageHtml, sxPagePaint
  };
};
