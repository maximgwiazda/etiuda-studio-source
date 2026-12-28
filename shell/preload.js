"use strict";
/* THE ONLY DOOR BETWEEN THE PAGE AND THE DISK. contextIsolation and sandbox are both on in the
 * window, so the page has no node at all and reaches the file system through the named calls
 * below and through nothing else. Every one of them is a verb the screens actually perform;
 * there is no general "read this path", because a bridge that can read any path is a bridge
 * whose safety depends on the page rather than on the shell.
 *
 * EVERYTHING CROSSES AS DATA. An object handed over the bridge arrives as a proxy the page
 * cannot copy or extend, so each call returns whatever ipcRenderer.invoke resolves to, which
 * Electron has already structured-cloned, and the page owns what it gets.
 *
 * THE PAGE'S VALUES GO THROUGH UNCHANGED. The main process checks, coerces or refuses every
 * argument in its own handler, so this file does not shape them again. The one exception is a
 * dropped file's path, which only this process can read off the File.
 */
const { contextBridge, ipcRenderer, webUtils } = require("electron");

contextBridge.exposeInMainWorld("STUDIO", {
  host: () => ipcRenderer.invoke("studio:host"),
  signing: () => ipcRenderer.invoke("studio:signing"),
  /* The About's two doors: the agreement's text in one of two languages, and the maker's link,
     which hands over no address (shell/main.js says which it opens). */
  agreement: (lang) => ipcRenderer.invoke("studio:agreement", lang),
  maker: () => ipcRenderer.send("studio:maker"),
  online: () => ipcRenderer.send("studio:online"),

  minimize: () => ipcRenderer.send("studio:window", "minimize"),
  maximize: () => ipcRenderer.send("studio:window", "maximize"),
  close: () => ipcRenderer.send("studio:window", "close"),
  /* The editors' close question (ui/app.js leaveWindow): whether they hold changes, and the question confirmed.
     The flag is shaped into one of two fixed words here because studio:window takes only its own words, never a page's value. */
  editorsUnsaved: (on) => ipcRenderer.send("studio:window", on ? "unsaved" : "saved"),
  closeQuit: () => ipcRenderer.send("studio:window", "close-quit"),
  zoom: (how) => ipcRenderer.send("studio:zoom", how),
  size: (how) => ipcRenderer.invoke("studio:size", how),
  onMaximized: (fn) => ipcRenderer.on("studio:maximized", (_e, v) => fn(v)),
  onTrayGo: (fn) => ipcRenderer.on("studio:tray-go", (_e, v) => fn(v)),
  onOpenDir: (fn) => ipcRenderer.on("studio:open-dir", (_e, dir) => fn(dir)),
  onTask: (fn) => ipcRenderer.on("studio:task", (_e, task) => fn(task)),

  setLoginItem: (on) => ipcRenderer.invoke("studio:login-item-set", on),
  setClosePolicy: (quit) => ipcRenderer.invoke("studio:close-policy-set", quit),
  setNotifications: (on) => ipcRenderer.invoke("studio:notifications-set", on),
  setTrayBubble: (on) => ipcRenderer.invoke("studio:tray-bubble-set", on),
  setNotifyProposals: (on) => ipcRenderer.invoke("studio:notify-proposals-set", on),
  setNotifyRequests: (on) => ipcRenderer.invoke("studio:notify-requests-set", on),

  theme: (v) => ipcRenderer.invoke("studio:theme", v),

  projects: () => ipcRenderer.invoke("studio:projects"),
  rowFacts: (dir) => ipcRenderer.invoke("studio:row-facts", dir),
  teams: () => ipcRenderer.invoke("studio:teams"),
  pickRoot: (title) => ipcRenderer.invoke("studio:pick-root", title),
  pointCatalog: (title, want) => ipcRenderer.invoke("studio:point-catalog", title, want),
  uiLang: (v) => ipcRenderer.invoke("studio:ui-lang", v),
  /* The tour's three remembered values (board 720). An object rather than three calls, because
     skipping writes two of them at once and two round trips could be interrupted between. */
  tour: (v) => ipcRenderer.invoke("studio:tour", v),
  /* The projects open in the band and the one on screen, sent whole at every change. */
  tabs: (v) => ipcRenderer.invoke("studio:tabs", v),
  /* The places, in the list of editors' typing the start handed over, still not given back, and what the editors hold now. */
  editorsAside: (due, open) => ipcRenderer.invoke("studio:editors-aside", due, open),
  /* What the editors hold unsaved now, kept on this computer's disk in place of what was kept before. */
  editorsKept: (open) => ipcRenderer.invoke("studio:editors-kept", open),
  newProject: (name, langs, opts) => ipcRenderer.invoke("studio:new", name, langs, opts),
  newFolder: (name) => ipcRenderer.invoke("studio:new-folder", name),
  practiceAdd: () => ipcRenderer.invoke("studio:practice-add"),
  /* A closed tab's project, removed only where "+" made it and nobody touched it (src/studio.mjs discardUntouched). */
  discardUntouched: (dir) => ipcRenderer.invoke("studio:discard-untouched", dir),
  maintenance: () => ipcRenderer.invoke("studio:maintenance"),
  prefs: (patch) => ipcRenderer.invoke("studio:prefs", patch),
  shortcuts: (raw) => ipcRenderer.invoke("studio:shortcuts", raw),
  resetDefaults: () => ipcRenderer.invoke("studio:reset-defaults"),
  resetDefaultsUndo: () => ipcRenderer.invoke("studio:reset-defaults-undo"),

  open: (dir) => ipcRenderer.invoke("studio:open", dir), /* plant:txic-preload */
  lostRead: (dir) => ipcRenderer.invoke("studio:lost-read", dir),
  saveCard: (dir, id, patch, from) => ipcRenderer.invoke("studio:save-card", dir, id, patch, from),
  saveLinks: (dir, changes) => ipcRenderer.invoke("studio:links-save", dir, changes),
  importPick: (title, kinds) => ipcRenderer.invoke("studio:import-pick", title, kinds),
  /* The field's text, where its replies begin, and the name of the text file it came from. No
     argument is turned into a string here, so a value keeps its shape until the shell reads it
     (tests/ipc-coerce.mjs). */
  importPaste: (text, cut, name, old) => ipcRenderer.invoke("studio:import-paste", text, cut, name, old),
  importRead: (file, choices, into) => ipcRenderer.invoke("studio:import-read", file, choices, into),
  importSend: (file, choices, into, fingerprint, ids, name) => ipcRenderer.invoke("studio:import-send", file, choices, into, fingerprint, ids, name),
  importUnsend: (dir, file) => ipcRenderer.invoke("studio:import-unsend", dir, file),
  /* A file dropped on the window (board 862). Its path is read here off the File the drop carried,
     because webUtils answers a File only in this process, and the shell keeps that path as the import's choice. */
  importDropped: (file, sort) => {
    let at = "";
    try { at = webUtils.getPathForFile(file); } catch (e) { at = ""; }
    return ipcRenderer.invoke("studio:import-dropped", String(at || ""), sort === true);
  },

  proposals: (dir) => ipcRenderer.invoke("studio:proposals", dir),
  reviewCount: (dir) => ipcRenderer.invoke("studio:review-count", dir),
  /* The Desks screen (board 834): what the folder's team says, Sealed or Plain, and the desks asking to join, each change
     signed by the key the operating system keeps, so nothing here carries a passphrase. */
  desks: (dir) => ipcRenderer.invoke("studio:desks", dir),
  /* A team made on its own, on the relay (findings 29 and 31): no catalog, no argument; the reply holds no path, address or relay team id. */
  teamNew: (name) => ipcRenderer.invoke("studio:team-new", name),
  /* A catalog with no team joins a sealed team this Studio leads (board 962 stage 5, T3 and T5): the project and the team id, the
     cover's third choice and the Teams screen's Add a catalog to this team the callers. */
  teamChoose: (dir, teamId) => ipcRenderer.invoke("studio:team-choose", dir, teamId),
  teamEnd: (teamId) => ipcRenderer.invoke("studio:team-end", teamId),
  teamLeave: (dir, teamId, catalog) => ipcRenderer.invoke("studio:team-leave", dir, teamId, catalog),
  teamLetGo: (dir, teamId) => ipcRenderer.invoke("studio:team-let-go", dir, teamId),
  teamHandover: (dir, why) => ipcRenderer.invoke("studio:team-handover", dir, why),
  memberRemove: (dir, team, member, confirm) => ipcRenderer.invoke("studio:member-remove", dir, team, member, confirm),
  adminRefusedSeen: (n) => ipcRenderer.invoke("studio:admin-refused-seen", n),
  teamExports: (dir, sealed) => ipcRenderer.invoke("studio:team-exports", dir, sealed),
  teamSharing: (dir, on) => ipcRenderer.invoke("studio:team-sharing", dir, on),
  teamRename: (dir, name) => ipcRenderer.invoke("studio:team-name", dir, name),
  /* For the IT department: the desk's Group Policy template saved, filled in with the lead's
     key, into a folder the shell asks for; or the value put on the clipboard by the shell. */
  policySave: (dir, title) => ipcRenderer.invoke("studio:policy-save", dir, title),
  policyCopy: (dir) => ipcRenderer.invoke("studio:policy-copy", dir),
  /* The catalog a joined desk has loaded (board 890): the lead asks for it, or takes the ask back.
     The pin is read in the shell. These two pass the folder and the desk through as they came. */
  catalogImport: (dir, desk) => ipcRenderer.invoke("studio:catalog-import", dir, desk),
  catalogWithdraw: (dir, desk) => ipcRenderer.invoke("studio:catalog-withdraw", dir, desk),
  /* A working copy the team does not list (board 962, stage 3). The shell judges the switch and the copy again. */
  copyImport: (dir, desk, ref) => ipcRenderer.invoke("studio:copy-import", dir, desk, ref),
  onTeamMoved: (fn) => ipcRenderer.on("studio:team-moved", (_e, folder) => fn(folder)),
  onCatalogMended: (fn) => ipcRenderer.on("studio:catalog-mended", (_e, dir) => fn(dir)),
  resetStudio: () => ipcRenderer.invoke("studio:reset"),
  resetAgain: () => ipcRenderer.invoke("studio:reset-again"),
  resetStop: () => ipcRenderer.invoke("studio:reset-stop"),
  /* The licence service (board 936, S6): what this Studio holds, and the quiet check at once. The shell signs and judges. */
  licence: () => ipcRenderer.invoke("studio:licence"),
  licenceCheck: () => ipcRenderer.invoke("studio:licence-check"),
  /* Sign-in (board 980): the provider's name alone; the shell opens the browser, and no token ever comes back here. */
  licenceSignIn: (provider) => ipcRenderer.invoke("studio:licence-signin", provider),
  licenceSignInStop: () => ipcRenderer.invoke("studio:licence-signin-stop"),
  licenceSignInAgain: () => ipcRenderer.invoke("studio:licence-signin-again"),
  /* The provider's page of the sign-in this page pressed, while it waits; the page takes only an https string (signInLinkTook). */
  onSignInLink: (fn) => ipcRenderer.on("studio:signin-link", (_e, link) => fn(link)),
  /* A company proxy's question for a user name and password, {id, host, port, again}; the open ones asked for as the page loads;
     the page's answer by id, an empty user name being "Not now". The shell judges each; nothing is kept on this side. */
  onProxyAsk: (fn) => ipcRenderer.on("studio:proxy-ask", (_e, q) => fn(q)),
  proxyAsks: () => ipcRenderer.invoke("studio:proxy-asks"),
  proxyAnswer: (id, username, password) => ipcRenderer.invoke("studio:proxy-answer", id, username, password),
  /* Settings, Account (board 980): sign out on this computer. */
  licenceSignOut: () => ipcRenderer.invoke("studio:licence-signout"),
  /* Another account signed in while editors hold changes: "go" once they are let go, "now" without waiting for a save, "stay" where its question is cancelled. */
  accountSwitch: (act) => ipcRenderer.invoke("studio:account-switch", act),
  /* The owner's lead seats (decision 15), each by the person's pseudonym, never a code (board 1017). */
  licenceSeats: () => ipcRenderer.invoke("studio:licence-seats"),
  licenceChoose: (ref) => ipcRenderer.invoke("studio:licence-choose", ref),
  licenceTransferCancel: (to, shown) => ipcRenderer.invoke("studio:licence-transfer-cancel", to, shown),
  licenceLapseDismiss: (lapse, shown) => ipcRenderer.invoke("studio:licence-lapse-dismiss", lapse, shown),
  licenceTake: (shown) => ipcRenderer.invoke("studio:licence-take", shown),
  /* The ownership asked for of an owner who does not sign in; and a line of what came of one, closed. */
  licenceOwnerRequest: (shown) => ipcRenderer.invoke("studio:licence-owner-request", shown),
  licenceToldClose: (note) => ipcRenderer.invoke("studio:licence-told-close", note),
  licenceCoadminWithdraw: (coadmin, shown) => ipcRenderer.invoke("studio:licence-coadmin-withdraw", coadmin, shown),
  /* The acts on one person: a co-administrator added ({person} or {address}) or removed; ownership transferred. Each administrative act
     carries `shown`, the licence the page showed, which the shell refuses where it no longer acts on it. */
  licenceCoadminAdd: (who, shown) => ipcRenderer.invoke("studio:licence-coadmin-add", who, shown),
  licenceCoadminRemove: (person, shown) => ipcRenderer.invoke("studio:licence-coadmin-remove", person, shown),
  licenceTransfer: (to, shown) => ipcRenderer.invoke("studio:licence-transfer", to, shown),
  /* The organisation for the Administration tab: its teams with the frame, and its people, each {org} or {people}, else {reason}. */
  licenceOrg: () => ipcRenderer.invoke("studio:licence-org"),
  licencePeople: () => ipcRenderer.invoke("studio:licence-people"),
  /* One part of an act on several people ("release", "remove", "signout") of the licence shown: {people, counts, reread}, {unknown}, or a refusal. */
  licencePeopleAct: (act, persons, licence) => ipcRenderer.invoke("studio:licence-people-act", act, persons, licence),
  /* The page's workbook of the people it lists, written where the shell's save dialog says: {file}, {cancelled}, or a refusal. */
  orgExport: (bytes, name, title, kind) => ipcRenderer.invoke("studio:org-export", bytes, name, title, kind),
  /* Team leaders, each on the licence shown: made, removed, a team's leader changed ("-" puts a waiting change back; `make` true where the page
     says `to` is not a team leader yet), a lapsed change dismissed. */
  licenceLeadMake: (person, licence) => ipcRenderer.invoke("studio:licence-lead-make", person, licence),
  licenceLeadStop: (person, licence) => ipcRenderer.invoke("studio:licence-lead-stop", person, licence),
  licenceOrgLeader: (team, to, licence, make) => ipcRenderer.invoke("studio:licence-org-leader", team, to, licence, make),
  licenceTeamLapseDismiss: (team, licence) => ipcRenderer.invoke("studio:licence-team-dismiss", team, licence),
  /* One part of an order on a team's people ("add", "move" from `team` to `into`, "off", "withdraw"): {people}, {unknown}, or a refusal. */
  licenceTeamPeople: (act, team, into, persons, licence) => ipcRenderer.invoke("studio:licence-team-people", act, team, into, persons, licence),
  /* The computers this account is signed in on (Account's Signed in on), and another one signed out after a fresh sign-in. */
  licenceKeys: () => ipcRenderer.invoke("studio:licence-keys"),
  licenceKeyEnd: (key) => ipcRenderer.invoke("studio:licence-key-end", key),
  /* The keys replaced: what the press is asked over, and the press, which also goes on with one that waits for a sign-in. */
  keysReplaceAbout: () => ipcRenderer.invoke("studio:keys-replace-about"),
  keysReplace: () => ipcRenderer.invoke("studio:keys-replace"),
  licenceTeam: () => ipcRenderer.invoke("studio:licence-team"),
  licenceSwitch: (on) => ipcRenderer.invoke("studio:licence-switch", on),
  licenceStatsPeople: (on, shown) => ipcRenderer.invoke("studio:licence-stats-people", on, shown),
  licenceInviteDomains: (typed, shown) => ipcRenderer.invoke("studio:licence-invite-domains", typed, shown),
  /* The lead's list of people who signed in, on a team's screen, each by pseudonym, and one admitted from the list (board 980, 1017). */
  peopleList: (dir) => ipcRenderer.invoke("studio:people-list", dir),
  peoplePictures: (view, had) => ipcRenderer.invoke("studio:people-pictures", view, had),
  personAdmit: (dir, person, from) => ipcRenderer.invoke("studio:person-admit", dir, person, from),
  /* Board 1017's member invitation: an address invited, withdrawn, and an unvouched Join confirmed or declined. */
  personInvite: (dir, address, list) => ipcRenderer.invoke("studio:person-invite", dir, address, list),
  personInviteWithdraw: (dir, invite) => ipcRenderer.invoke("studio:person-invite-withdraw", dir, invite),
  personConfirm: (dir, ask) => ipcRenderer.invoke("studio:person-confirm", dir, ask),
  personDecline: (dir, ask) => ipcRenderer.invoke("studio:person-decline", dir, ask),
  seatStay: (dir, codes) => ipcRenderer.invoke("studio:seat-stay", dir, codes),
  /* The update (board 991): what stands, one act by its name with at most Restart's yes or the step closed, and the release page
     asked by name. The page hands over no address, path or version. */
  updateState: () => ipcRenderer.invoke("studio:update-state"),
  updateAct: (name, arg) => ipcRenderer.invoke("studio:update-act", name, arg),
  updateOpen: () => ipcRenderer.send("studio:update-open"),
  /* Buy (board 1020), asked by name: the shell builds the address from what the service last said, so the page hands over none. */
  buyOpen: () => ipcRenderer.send("studio:buy-open"),
  onUpdate: (fn) => ipcRenderer.on("studio:update-changed", (_e, state) => fn(state)),
  /* Where each team on the relay stands past working inside its grant, and the steps not yet given as a notice (board 935, G2);
     the shell says when one is due, and the page then asks; a step counts as told once the lead closes its notice. */
  peopleOrders: () => ipcRenderer.invoke("studio:people-orders"),
  peopleOrdersSeen: (id) => ipcRenderer.invoke("studio:people-orders-seen", id),
  onPeopleOrders: (fn) => ipcRenderer.on("studio:people-orders-due", (_e, v) => fn(v)),
  relayLapse: () => ipcRenderer.invoke("studio:relay-lapse"),
  relayLapseSeen: (seen) => ipcRenderer.invoke("studio:relay-lapse-seen", seen),
  onRelayLapse: (fn) => ipcRenderer.on("studio:relay-lapse-due", (_e, v) => fn(v)),
  /* A revision that was still to be sent has been: {dir, edition}. */
  onPublishSent: (fn) => ipcRenderer.on("studio:publish-sent", (_e, v) => fn(v)),
  /* The catalogs on teams led by somebody else: what stands, an offer made (by its author, or by an administrator from one made), a team leader's
     answer, and each side's stop; the shell says when what stands has changed. */
  offers: (now) => ipcRenderer.invoke("studio:offers", now),
  offerMake: (dir, team) => ipcRenderer.invoke("studio:offer-make", dir, team),
  offerAlso: (offer, team) => ipcRenderer.invoke("studio:offer-also", offer, team),
  offerAnswer: (offer, say) => ipcRenderer.invoke("studio:offer-answer", offer, say),
  offerStop: (offer) => ipcRenderer.invoke("studio:offer-stop", offer),
  offerStopAll: (offer) => ipcRenderer.invoke("studio:offer-stop-all", offer),
  authorStop: (team, catalog, how) => ipcRenderer.invoke("studio:author-stop", team, catalog, how),
  /* An invitation this leader's role keeps them from taking: turned down, or its bubble closed. */
  inviteDecline: (id) => ipcRenderer.invoke("studio:invite-decline", id),
  inviteSeen: (id) => ipcRenderer.invoke("studio:invite-seen", id),
  onOffersHeard: (fn) => ipcRenderer.on("studio:offers-heard", (_e, v) => fn(v)),
  onRelaySyncNote: (fn) => ipcRenderer.on("studio:relay-sync-note", (_e, v) => fn(v)),
  proposalOpen: (dir, file, lang) => ipcRenderer.invoke("studio:proposal-open", dir, file, lang),
  proposalDecide: (dir, file, decisions, from, note, seen) => ipcRenderer.invoke("studio:proposal-decide", dir, file, decisions, from, note, seen),
  answerUndo: (dir, id) => ipcRenderer.invoke("studio:answer-undo", dir, id),
  /* THE SIBLING OF proposalDecide (604): the marked passages a person pressed, put back into
     the proposal before the ticks land. A list of {card, lang, marks}. */
  proposalRevert: (dir, file, reverts) => ipcRenderer.invoke("studio:proposal-revert", dir, file, reverts),
  flagKeep: (dir, id) => ipcRenderer.invoke("studio:flag-keep", dir, id),
  passOn: (dir, pick) => ipcRenderer.invoke("studio:pass-on", dir, pick),
  passBack: (dir, ids) => ipcRenderer.invoke("studio:pass-back", dir, ids),

  addTag: (dir, kind, text, topic) => ipcRenderer.invoke("studio:tag-add", dir, kind, text, topic),
  renameTag: (dir, id, text, from) => ipcRenderer.invoke("studio:tag-rename", dir, id, text, from),
  saveTag: (dir, id, patch, from) => ipcRenderer.invoke("studio:tag-save", dir, id, patch, from),
  moveTag: (dir, id, delta) => ipcRenderer.invoke("studio:tag-move", dir, id, delta),
  deleteTags: (dir, ids) => ipcRenderer.invoke("studio:tags-delete", dir, ids),

  addLang: (dir, code, label) => ipcRenderer.invoke("studio:lang-add", dir, code, label),
  moveLang: (dir, code, delta, confirm) => ipcRenderer.invoke("studio:lang-move", dir, code, delta, confirm),
  removeLang: (dir, code, confirm) => ipcRenderer.invoke("studio:lang-remove", dir, code, confirm),
  setCommentLang: (dir, code) => ipcRenderer.invoke("studio:comment-lang", dir, code),

  saveFacts: (dir, text, from) => ipcRenderer.invoke("studio:facts", dir, text, from),
  linkTag: (dir, id, what) => ipcRenderer.invoke("studio:tag-link", dir, id, what),
  putVariable: (dir, o) => ipcRenderer.invoke("studio:variable-put", dir, o),
  deleteVariable: (dir, name) => ipcRenderer.invoke("studio:variable-delete", dir, name),
  mendVariableName: (dir, lost, to) => ipcRenderer.invoke("studio:variable-mend", dir, lost, to),

  upgradePick: (title, kind) => ipcRenderer.invoke("studio:v1-pick", title, kind),
  bringPick: (title, all) => ipcRenderer.invoke("studio:bring-pick", title, all),
  upgradePlan: (file) => ipcRenderer.invoke("studio:v1-plan", file),
  upgradeLand: (file, name) => ipcRenderer.invoke("studio:v1-land", file, name),
  moveCopy: (move) => ipcRenderer.invoke("studio:move-copy", move),
  moveDismiss: (move) => ipcRenderer.invoke("studio:move-dismiss", move),

  addCard: (dir, shelf, title, body, shape, more) => ipcRenderer.invoke("studio:card-add", dir, shelf, title, body, shape, more),
  duplicateCard: (dir, id) => ipcRenderer.invoke("studio:card-duplicate", dir, id),
  deleteCard: (dir, id) => ipcRenderer.invoke("studio:card-delete", dir, id),
  retireCard: (dir, id) => ipcRenderer.invoke("studio:card-retire", dir, id),
  restoreCard: (dir, id) => ipcRenderer.invoke("studio:card-restore", dir, id),
  undoDelete: (dir) => ipcRenderer.invoke("studio:card-undo", dir),
  dismissLikely: (dir, id, phrase) => ipcRenderer.invoke("studio:card-not-promise", dir, id, phrase),
  dismissPair: (dir, from, to) => ipcRenderer.invoke("studio:pair-not-path", dir, from, to),
  returnPair: (dir, from, to) => ipcRenderer.invoke("studio:pair-back", dir, from, to),
  leaveFinding: (dir, id, why, reason) => ipcRenderer.invoke("studio:finding-left", dir, id, why, reason),
  dismissChangedNumber: (dir, id, key, from) => ipcRenderer.invoke("studio:number-dismiss", dir, id, key, from),
  cardHistory: (dir, id) => ipcRenderer.invoke("studio:card-history", dir, id),
  restoreText: (dir, id, edition, shown) => ipcRenderer.invoke("studio:card-restore-text", dir, id, edition, shown),

  findPlaces: (dir, o) => ipcRenderer.invoke("studio:find-places", dir, o),
  replacePlaces: (dir, o, keys) => ipcRenderer.invoke("studio:replace-places", dir, o, keys),
  retireCards: (dir, ids) => ipcRenderer.invoke("studio:cards-retire", dir, ids),
  moveCards: (dir, ids, shelf, before) => ipcRenderer.invoke("studio:cards-move", dir, ids, shelf, before),
  deleteCards: (dir, ids) => ipcRenderer.invoke("studio:cards-delete", dir, ids),
  undoBulk: (dir) => ipcRenderer.invoke("studio:cards-undo", dir),
  commitCards: (dir, ids) => ipcRenderer.invoke("studio:cards-commit", dir, ids),
  dismissMany: (dir, pairs) => ipcRenderer.invoke("studio:cards-not-promise", dir, pairs),
  changesSince: (dir) => ipcRenderer.invoke("studio:changes", dir),
  changedSince: (dir) => ipcRenderer.invoke("studio:changed-since", dir),
  undoChange: (dir, n, spot, sure, print) => ipcRenderer.invoke("studio:change-undo", dir, n, spot, sure, print),
  csvPick: (title) => ipcRenderer.invoke("studio:csv-pick", title),
  exportCards: (dir, ids, folder) => ipcRenderer.invoke("studio:csv-export", dir, ids, folder),
  draftsSave: (folder) => ipcRenderer.invoke("studio:drafts-save", folder),

  renameProject: (dir, name, from) => ipcRenderer.invoke("studio:rename", dir, name, from),
  changeFileName: (dir, name, from) => ipcRenderer.invoke("studio:file-name", dir, name, from),
  onLicenceChanged: (fn) => ipcRenderer.on("studio:licence-changed", (_e, v) => fn(v)),
  baseTake: (team, catalog) => ipcRenderer.invoke("studio:base-take", team, catalog),
  archive: (dir) => ipcRenderer.invoke("studio:archive", dir),
  archiveStory: (dir, edition) => ipcRenderer.invoke("studio:archive-story", dir, edition),
  diffEditions: (dir, a, b) => ipcRenderer.invoke("studio:diff", dir, a, b),
  /* `kind` is the file type's name in the dialog's list, in the interface's language, as
     importPick's `kinds` are: the shell has no table of its own. */
  exportPick: (title, name, kind) => ipcRenderer.invoke("studio:export-pick", title, name, kind),
  exportEdition: (dir, edition, file) => ipcRenderer.invoke("studio:export-edition", dir, edition, file),
  exportCatalogFile: (dir, file) => ipcRenderer.invoke("studio:export-catalog-file", dir, file),
  restoreEdition: (dir, edition, shown) => ipcRenderer.invoke("studio:edition-restore", dir, edition, shown),

  audit: (dir, edition) => ipcRenderer.invoke("studio:audit", dir, edition),
  auditPackPick: (title) => ipcRenderer.invoke("studio:audit-pack-pick", title),
  auditPack: (dir, edition, folder) => ipcRenderer.invoke("studio:audit-pack", dir, edition, folder),

  publishPlan: (dir) => ipcRenderer.invoke("studio:publish-plan", dir),
  publish: (dir, o) => ipcRenderer.invoke("studio:publish", dir, o),
  setStatsSpan: (dir, span) => ipcRenderer.invoke("studio:stats-span", dir, span),
  stats: (dir, who) => ipcRenderer.invoke("studio:stats", dir, who),
  statsExportPick: (title, name, kind) => ipcRenderer.invoke("studio:stats-export-pick", title, name, kind),
  statsExport: (dir, file, words, who) => ipcRenderer.invoke("studio:stats-export", dir, file, words, who),
  reveal: (dir) => ipcRenderer.invoke("studio:reveal", dir),

  /* THE OBJECT MENUS' VERBS (board 901): text to the clipboard, written by the shell because the page's own clipboard is
     refused; an item shown in the file manager, selected and never launched; and a project's folder to the Recycle Bin,
     only a project directly in Studio's projects folder (shell/main.js says which it refuses). */
  copy: (text) => ipcRenderer.invoke("studio:copy", text),
  show: (p) => ipcRenderer.invoke("studio:show", p),
  removeProject: (dir) => ipcRenderer.invoke("studio:project-remove", dir),

  /* THE CUSTOMER'S OWN AI SERVICE (board 992): Settings reads what is in force and never the key, saves the person's fields
     (a key typed once, "" to keep the one kept), and tests the connection with a fixed sentence and no catalog text. */
  aiSettings: () => ipcRenderer.invoke("studio:ai-settings"),
  aiSave: (provider, endpoint, model, key, forget) => ipcRenderer.invoke("studio:ai-save", provider, endpoint, model, key, forget),
  aiTest: () => ipcRenderer.invoke("studio:ai-test"),
  /* The drafting jobs (stage 4): the line the lead reads before a send, which sends nothing; the lead's Send; the drafts
     waiting; and the lead's Accept and Discard. */
  aiJobLine: (dir, job, card, lang, text, shelf) => ipcRenderer.invoke("studio:ai-job-line", dir, job, card, lang, text, shelf),
  aiJobSend: (dir, job, card, lang, text, shelf, stamp) => ipcRenderer.invoke("studio:ai-job-send", dir, job, card, lang, text, shelf, stamp),
  aiDrafts: (dir) => ipcRenderer.invoke("studio:ai-drafts", dir),
  aiDraftAccept: (dir, id, langs, titles, bodies, shelf, requests, over) => ipcRenderer.invoke("studio:ai-draft-accept", dir, id, langs, titles, bodies, shelf, requests, over),
  aiDraftDiscard: (dir, id) => ipcRenderer.invoke("studio:ai-draft-discard", dir, id),
  aiJobCancel: (dir, job) => ipcRenderer.invoke("studio:ai-job-cancel", dir, job),
  onAiImportProgress: (fn) => ipcRenderer.on("studio:ai-import-progress", (_e, v) => fn(v)),
});
