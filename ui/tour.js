"use strict";
/* THE TOUR: 31 steps over the live page, as the desk's is built (src/modules/tour.js of the engine). A bubble beside what a step points at,
   nothing dimmed, and a click anywhere else moves nothing. A step asks for one click at most: a "click" step is done by that click on the
   real control, or by Next, which makes that click for the person; the others ask for Next alone. What the tour itself opens for a step
   (a list, the preview, a fold, the import page, the find strip) it opens as a person would, and gives back when the step ends, however it
   ends. The tour saves, publishes and sends nothing by itself: the one thing written is the click on Save in step 8, and the click on Undo
   in step 22 takes that change out again.

   THE STEPS ARE DATA (STEPS below). A step names where it stands (`at`), whether it is on now (`on`), how the page is made ready (`stand`),
   what it rings (`ring`) and what Next presses (`press`); the words are in lang.js under the same strings.

   The placer is the pinned engine's own (core.tourPlace) and the panel's look its bubble.css. One function of the names of ui/app.js it
   reads, called once by ui/app.js before the other screens, which read the tour's state through the names it returns. */
(window.STUDIO_SCREENS = window.STUDIO_SCREENS || {}).tour = function (core) {
  const { $, ACTS, API, S, T, esc, onScreen, paint, samePath, tourPlace } = core;

  /* ---- what the shell keeps: offered, taken, the step it resumes on, and whether a tour was running ---------------------------- */
  const TOUR_KEYS = { offered: false, taken: false, at: 0, on: false, change: 0, reply: "" };
  const tourState = () => Object.assign({}, TOUR_KEYS, (S.host && S.host.tour) || {});
  async function tourSet(patch) {
    const next = Object.assign(tourState(), patch);
    if (S.host) S.host.tour = next;
    if (API && API.tour) await API.tour(next);
    return next;
  }

  /* ---- reading the page --------------------------------------------------------------------------------------------------------- */
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const all = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  const vis = (el) => !!el && el.isConnected && !el.closest("[hidden]") && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== "hidden";
  const first = (sel, root) => all(sel, root).find(vis) || null;
  async function waitFor(cond, ms) {
    const until = Date.now() + (ms || 2500);
    for (;;) {
      let v = false;
      try { v = await cond(); } catch (_) { v = false; }
      if (v) return v;
      if (Date.now() >= until) return false;
      await sleep(40);
    }
  }
  /** An element standing for the one an act reads its attributes from. */
  const faked = (attrs) => ({ getAttribute: (k) => (attrs && attrs[k] != null ? String(attrs[k]) : null), closest: () => null });
  const act = (name, attrs) => ACTS[name](faked(attrs));

  const practice = () => (S.projects || []).find((p) => p && p.practice) || null;
  const practiceTab = () => {
    const p = practice();
    return p ? all('#tabs .tab[data-act="to-project"]').find((t) => samePath(t.getAttribute("data-dir"), p.dir)) || null : null;
  };
  const practiceFront = () => { const p = practice(); return !!p && S.screen === "project" && !!S.open && samePath(S.open.dir, p.dir); };
  /** The row of the catalogs list the practice catalog stands in: its Open button. */
  const openButton = () => {
    const p = practice();
    return p ? all('#main button[data-act="open"]').find((b) => vis(b) && samePath(b.getAttribute("data-dir"), p.dir)) || null : null;
  };
  /** The card windows on screen, and the one step 3 opened: the very window, by its id, and none where step 3 fronted a reply that was already open. */
  const cardWindows = () => all('.edw[data-kind="card"]').filter(vis);
  /** The practice catalog where it has a team or has ever been published: someone's real catalog, which the tour changes and decides nothing in. */
  const real = () => {
    const p = practice();
    if (!p) return false;
    const open = S.open && samePath(S.open.dir, p.dir) ? S.open : null;
    return !!(p.team || (p.editions | 0) > 0 || p.published || (open && open.project && open.project.sealedTeam));
  };
  const editor = () => { const w = run.win ? document.getElementById(run.win) : null; return w && vis(w) ? w : null; };
  /** Inside the tour's own window. */
  const inEditor = (sel) => { const w = editor(); return w ? first(sel, w) : null; };
  const rail = (v) => first('#rail a[data-act="section"][data-v="' + v + '"]');
  const settingsOpen = () => S.screens.indexOf("settings") >= 0;

  async function showSection(v) {
    if (S.screen !== "project") return;
    if (S.section !== v) { act("section", { "data-v": v }); await waitFor(() => S.section === v, 3000); }
    if (S.q) ACTS["bar-clear"]();
  }
  async function showCatalogs() {
    if (S.screen === "projects" && S.home === "library") return;
    S.home = "library";
    if (S.screen !== "projects") await act("to-projects"); else paint();
    await waitFor(() => S.screen === "projects", 3000);
  }

  /* ---- what the tour has opened, and gives back ------------------------------------------------------------------------------- */
  const run = { loans: [], reply: "", win: "", before: null, had: false, clickedAt: 0, saved: false, editFrom: 0, inserted: false, change: 0, settingsMine: false, busy: false, settling: false, moving: false, away: false, adding: false, decided: "", resumePending: false, noteOff: null };
  const lend = (undo) => run.loans.push(undo);
  function giveBack() {
    const loans = run.loans.splice(0).reverse();
    loans.forEach((undo) => { try { undo(); } catch (_) { /* a loan that cannot be returned is already gone */ } });
  }
  const pvOpener = () => inEditor('[data-act="pv-open"]');
  const foldHead = (k) => inEditor('[data-act="ce-fold"][data-v="' + k + '"]');
  /* The word typed into the search box for the find strip, so that matches show: the interface's own word for an order. */
  const FIND_WORD = { en: "order", pl: "zamówienie" };

  /* ---- the steps ------------------------------------------------------------------------------------------------------------------ */
  /** The change step 8 saved: one of the journal's, on the reply the tour opened, made since the tour opened it, not undone; none unless the tour's own Save made it. */
  const onReply = (e) => !!e && e.n > 0 && Array.isArray(e.cards) && e.cards.some((c) => c && c.id === run.reply) && Date.parse(e.at) >= run.editFrom - 1500;
  const changeOf = () => {
    const p = practice(), list = p && S.chg && samePath(S.chg.dir, p.dir) && Array.isArray(S.chg.list) ? S.chg.list : [];
    if (!run.saved) return null;
    /* by its number only where that entry is still a change to the tour's reply: a journal begun anew can give the number to another */
    const e = run.change ? list.find((x) => x && x.n === run.change && onReply(x)) : list.find((x) => onReply(x) && !x.off);
    return e && !e.off ? e : null;
  };
  /** The change the tour's Save made, kept by its number as soon as it is written: the first on that reply since the tour opened it.
   *  What the person changes on it later is never taken for it, after a close and a resume too. */
  async function pinChange() {
    const p = practice();
    if (!run.saved || run.change || !p || !API || typeof API.changesSince !== "function") return;
    const r = await Promise.resolve(API.changesSince(p.dir)).catch(() => null);
    const e = r && Array.isArray(r.list) ? r.list.filter(onReply).sort((a, b) => a.n - b.n)[0] : null;
    if (e && !run.change) { run.change = e.n; await tourSet({ change: e.n, reply: run.reply }); }
  }
  /** The text box the editor's Insert variable button writes into. */
  const replyBox = () => {
    const b = inEditor('[data-act="vr-insert"]');
    return b ? inEditor('textarea[data-f="body"][data-l="' + (b.getAttribute("data-l") || "") + '"]') : null;
  };
  /** The agent's name, where the list has it, though the text may hold it already; else the first variable the text does not hold, a template (words by gender or hour) passed over. */
  const freeVariable = () => {
    const items = all('.vr-insm [data-act="vr-ins"]').filter(vis), box = replyBox(), text = box ? box.value : "";
    const agent = items.find((b) => b.getAttribute("data-v") === "AGENT");
    return agent || items.find((b) => !/^(GENDER|DAYPART)$/.test(b.getAttribute("data-v")) && text.indexOf("{" + b.getAttribute("data-v") + "}") < 0) || items[0] || null;
  };
  const noticeOpen = () => S.cover === "pr-noteam" || S.cover === "publish";
  const undoButton = () => { const e = changeOf(); return e ? first('#dlg [data-act="pr-undo"][data-n="' + e.n + '"]') : null; };
  /** The Mark as a commitment button of Review's card in hand, where that card is a possible commitment. */
  const decisionButton = () => {
    const c = first(".rvw-row.hand");
    return c && /^check:[^:]*:comm/.test(c.getAttribute("data-key") || "") ? first('[data-act="stk-a"][data-a="yes"]', c) : null;
  };
  const REAL_WELCOME = "Studio is where one person keeps the replies a whole team sends. This tour shows it on the practice catalog, and changes and publishes nothing there.";
  const NOTE_IMPORT = "The tour would close the open import. Finish or cancel the import first, then start the tour.";
  const INVITE = "How one person keeps the wording the whole team sends. About\u00a030\u00a0short steps, and the tour can be left at any point.";
  const BACK = { title: "The practice catalog", body: "The next steps are about this catalog. Click its tab to carry on." };

  const STEPS = [
    { id: "welcome", title: "Welcome to Etiuda Studio", body: "Studio is where one person keeps the replies a whole team sends. This tour works on a practice catalog, so nothing here reaches a team.", ask: "next", ring: () => first(".brand"),
      words: () => (real() ? { title: "Welcome to Etiuda Studio", body: REAL_WELCOME } : null) },
    { id: "catalogs", title: "Catalogs", body: "Every catalog this Studio holds, with the state of its draft and its findings. Click <b>Open</b> beside {NAME}, the practice catalog: it opens in a tab of its own.", ask: "click",
      /* The practice catalog removed: Add it; already open: its tab, with the step back's words; else its Open on the catalogs list. */
      words: () => (!practice() ? { title: "Catalogs", body: "Every catalog this Studio holds, with the state of its draft and its findings. The tour needs the practice catalog. Click <b>Add the practice catalog</b>." } : practiceTab() ? BACK : null),
      stand: async () => {
        if (practice() && practiceTab()) return;
        await showCatalogs();
        if (!practice()) { S.practiceAsk = true; paint(); lend(() => { S.practiceAsk = false; }); }
      },
      ring: () => (!practice() ? first('[data-act="practice-add"]') : practiceTab() || openButton()),
      adds: () => !practice(),
      landed: () => practiceFront() },
    { id: "replies", title: "Replies", body: "One row for each reply: its title, its category, and a mark for each language it is written in. Click the pencil to open this one.", at: "practice", ask: "click",
      stand: () => showSection("cards"),
      ring: () => first('#main tr.pick[data-list="cards"] [data-act="card-edit"]'),
      click: (el) => {
        run.reply = el.getAttribute("data-id") || ""; run.editFrom = Date.now(); run.inserted = false; run.saved = false; run.change = 0; run.win = "";
        run.before = new Set(cardWindows().map((w) => w.id)); run.clickedAt = Date.now();
        /* The editors' own record, not the page: a window for this reply that is minimised or put away is raised by the press, and is not the tour's. */
        run.had = !!core.ceKeyOf(run.reply);
      },
      /* The window that stands now and did not before is the tour's; where none comes (the reply was open already, its window only
         fronted, raised or restored) the tour has no editor and steps 4 to 8 are passed over, so no other window is ever acted on. */
      landed: () => {
        if (run.had) return true;
        const n = cardWindows().find((w) => !run.before.has(w.id));
        if (n) run.win = n.id;
        return !!n || Date.now() - run.clickedAt > 1500;
      } },
    { id: "language", title: "One reply, every language", body: "A reply holds its text in each of the catalog's languages, and a team member sends the one the customer writes in. Click the other language.", at: "practice", ask: "click", editor: true, prefer: "right",
      on: () => !!editor() && !!inEditor('[data-act="ce-tab"]:not(.on)'),
      ring: () => inEditor('[data-act="ce-tab"]:not(.on)') },
    { id: "variables", title: "Variables", body: "A greeting for the hour, the customer's name, the agent's name: the desk fills them in as the reply is copied. Click this one to put it into the text.", at: "practice", ask: "click", editor: true, prefer: "left",
      on: () => !!editor() && !real(),
      stand: async () => {
        /* The variable goes in at the end of the text, so what is written stays whole. */
        const box = replyBox();
        if (box && box.setSelectionRange) box.setSelectionRange(box.value.length, box.value.length);
        const mine = !first(".vr-insm");
        if (mine) { const b = inEditor('[data-act="vr-insert"]'); if (b) b.click(); await waitFor(() => first(".vr-insm"), 1500); }
        if (mine) lend(() => { const b = inEditor('[data-act="vr-insert"]'); if (first(".vr-insm") && b) b.click(); });
      },
      keep: () => { if (editor() && !first(".vr-insm")) { const b = inEditor('[data-act="vr-insert"]'); if (b) b.click(); } },
      ring: () => freeVariable(),
      press: () => (run.inserted ? null : freeVariable()),
      /* The variable follows a space where the text does not end in one, so the example reads as a person would write it; the undo takes both out. */
      click: () => {
        run.inserted = true;
        const box = replyBox();
        if (box && box.value && !/\s$/.test(box.value)) { box.value += " "; box.dispatchEvent(new Event("input", { bubbles: true })); }
      } },
    { id: "preview", title: "Preview", body: "The reply as a customer would receive it, with the variables filled in. <b>Another customer</b> tries a different name.", at: "practice", ask: "next", editor: true, prefer: "right",
      on: () => !!editor(),
      stand: async () => {
        const mine = !first(".pv-bub");
        if (mine) { const b = pvOpener(); if (b) b.click(); await waitFor(() => first(".pv-bub"), 1500); }
        if (mine) lend(() => { const b = pvOpener(); if (first(".pv-bub") && b) b.click(); });
      },
      ring: () => first(".pv-bub") },
    { id: "shape", title: "Alternatives and steps", body: "A reply can be one text, several alternatives to choose from, or steps sent one after another.", at: "practice", ask: "next", editor: true, prefer: "left",
      on: () => !!editor(),
      stand: async () => {
        const h = foldHead("adv");
        if (!h || h.getAttribute("aria-expanded") === "true") return;
        h.click();
        await waitFor(() => inEditor('[data-act="rp-shape"]'), 1500);
        lend(() => { const g = foldHead("adv"); if (g && g.getAttribute("aria-expanded") === "true") g.click(); });
      },
      /* Where the tour skips Save (a catalog in real use) it leaves the window it opened as it found it: closed, nothing written. */
      leave: () => { const c = real() ? inEditor('[data-act="ce-cancel"]') : null; if (c) c.click(); },
      ring: () => { const s = inEditor('[data-act="rp-shape"]'); return s ? s.parentElement : null; } },
    { id: "save", title: "Save or Cancel", body: "<b>Save</b> keeps the change in the draft, where it can be undone later. <b>Cancel</b> closes the window without it, and Undo still offers it back. Click <b>Save</b>.", at: "practice", ask: "click", editor: true, prefer: "right",
      on: () => !!editor() && !real(),
      ring: () => inEditor('[data-act="ce-save"]'),
      click: () => { run.saved = true; },
      landed: () => { const t = inEditor(".tw-saved"); return !editor() || !!(t && t.textContent.trim()); },
      /* Save keeps the window open: the tour closes it, as the person would. */
      after: async () => { const x = inEditor('[data-act="ed-x"]'); if (x) x.click(); await pinChange(); } },
    { id: "newreply", title: "A new reply", body: "<b>+</b> opens the same kind of window, empty. A title, a category and a text are enough, and nothing is written until <b>Create</b>.", at: "practice", ask: "next", prefer: "left", ring: () => first("#discNew") },
    { id: "import", title: "Import", body: "Brings in many replies at once, pasted from OneNote, Word or Google Docs, or from a file. Studio splits the text into replies, and they wait in Review.", at: "practice", ask: "next", padTop: 2,
      stand: async () => {
        /* An import of the person's own, begun since the tour started, is rung and left as it is. */
        const mine = !S.wiz;
        if (mine) ACTS.import();
        await waitFor(() => first("#wizPaste"), 2500);
        if (mine) lend(() => { if (S.wiz) ACTS["wiz-cancel"](); });
      },
      ring: () => first("#wizPaste") },
    { id: "find", title: "Find and replace", body: "Changes a word across reply titles, texts and Quick facts. Every match starts ticked, and any can be unticked first.", at: "practice", ask: "next",
      stand: async () => {
        /* A find strip of the person's own is rung and left, with its search. */
        if (S.find && first("#findStrip")) return;
        const own = S.q;
        await showSection("cards");
        ACTS["find-open"]();
        await waitFor(() => first("#findStrip"), 2500);
        const box = $("#q");
        if (box) { box.value = FIND_WORD[window.STUDIO_T.lang() === "pl" ? "pl" : "en"]; box.dispatchEvent(new Event("input", { bubbles: true })); }
        lend(() => {
          if (S.find) ACTS["find-close"]();
          const b = $("#q");
          if (own && b) { b.value = own; b.dispatchEvent(new Event("input", { bubbles: true })); } else if (S.q) ACTS["bar-clear"]();
        });
      },
      ring: () => first("#findStrip") },
    { id: "scenarios", title: "Scenarios", body: "A scenario is what the customer came about. Team members pick one, and the replies that answer it come forward. <b>Categories</b>, just below, are where replies are filed. Click <b>Scenarios</b>.", at: "practice", ask: "click", pad: 4, prefer: "right", ring: () => rail("intents"), landed: () => S.section === "intents" },
    { id: "paths", title: "Paths", body: "Which reply usually follows which. Once a reply is sent, the desk offers the next ones. Click <b>Paths</b>.", at: "practice", ask: "click", pad: 4, prefer: "right", ring: () => rail("paths"), landed: () => S.section === "paths" },
    { id: "path", title: "A path", body: "Each row is a reply that leads to others. Click this one to see its path as a map.", at: "practice", ask: "click", padTop: 2, prefer: "left",
      stand: () => showSection("paths"),
      ring: () => first('#main tr[data-act="paths-show"]') },
    { id: "facts", title: "Quick facts", body: "One page the whole team has to hand: opening hours, prices, deadlines, who does what. Click <b>Quick facts</b>.", at: "practice", ask: "click", alignBottom: true, pad: 4, prefer: "right", ring: () => rail("facts"), landed: () => S.section === "facts" },
    { id: "ownvars", title: "The team's own variables", body: "Beside Etiuda's own, a team can make its own: a name, and rules that choose its words. Click <b>Variables</b>.", at: "practice", ask: "click", pad: 4, prefer: "right", ring: () => rail("variables"), landed: () => S.section === "variables" },
    { id: "details", title: "Catalog details", body: "The catalog's languages and folder, and its file name and team once it has them. Click <b>Catalog details</b>.", at: "practice", ask: "click", pad: 4, prefer: "right", ring: () => rail("settings"), landed: () => S.section === "settings" },
    { id: "linked", title: "A linked copy", body: "A copy of this catalog for a second team, with its own edits. It can take the original's published changes when asked, and each is decided in Review.", at: "practice", ask: "next", padTop: 2, prefer: "left",
      stand: () => showSection("settings"),
      ring: () => { const b = first('#main [data-act="link-copy"]'); return b ? b.closest(".kv") || b.closest(".row2, .row") || b.parentElement : null; } },
    { id: "review", title: "Review", body: "Everything that waits for a decision: changes team members propose, imported replies, a model's drafts, flagged replies, and findings, which are what Studio's own checks would put right. Click <b>Review</b>.", at: "practice", ask: "click", pad: 4, prefer: "right", ring: () => rail("proposals"), landed: () => S.section === "proposals" },
    { id: "decision", title: "A decision", body: "This reply promises the customer something. Marked as a commitment, it shows the team that it binds the firm. Click <b>Mark as a commitment</b>.", at: "practice", ask: "click",
      on: () => !!decisionButton() && !real(),
      stand: () => showSection("proposals"),
      ring: () => decisionButton(),
      /* The decision this step makes is the tour's own, and is the only one it takes back (giveDecision). */
      click: (el) => { const c = el.closest(".rvw-row"); run.decided = c ? c.getAttribute("data-key") || "" : ""; },
      /* Given back at once: the answer is written, and Publish after this shows the person's one change. */
      after: () => giveDecision() },
    { id: "publish", title: "Publish ##tour", body: "Everything so far is a draft that only this Studio sees. Publishing sends it to a team. Click <b>Publish</b> to look; nothing goes out.", at: "practice", ask: "click", prefer: "left",
      ring: () => first("#discPublish"),
      landed: () => noticeOpen() },
    { id: "changes", title: "What would go out", body: "Every change not yet published; here, the variable you added. <b>Undo</b> takes out that one change alone. Click <b>Undo</b>.", at: "practice", ask: "click", over: true, prefer: "right",
      on: () => noticeOpen() && !!changeOf(),
      stand: async () => {
        for (const k of ["n", "c", "r", "o"]) {
          if (undoButton()) break;
          const b = first('#dlg .pwc-cnt[data-k="' + k + '"]');
          if (b && b.getAttribute("aria-expanded") !== "true") { b.click(); await waitFor(() => undoButton(), 700); }
        }
      },
      ring: () => undoButton(),
      landed: () => !undoButton() },
    { id: "cancel", title: "With a team", body: "The practice catalog has no team, so the window asks for one. With a team it shows the checks, and <b>Confirm</b> sends the revision to every team member. The first one asks before it loads; later ones load by themselves, between conversations. Click <b>Cancel</b>.", at: "practice", ask: "click", over: true,
      on: () => noticeOpen(),
      words: () => (S.cover === "publish" ? { title: "With a team", body: "With a team it shows the checks, and <b>Confirm</b> sends the revision to every team member. The first one asks before it loads; later ones load by themselves, between conversations. Click <b>Cancel</b>." } : null),
      ring: () => first('#dlg [data-act="cover-close"]'),
      landed: () => !S.cover },
    { id: "archive", title: "Archive", body: "Keeps every published revision, to compare two or bring one back to the draft. It is empty until the first publish. Click <b>Archive</b>.", at: "practice", ask: "click", pad: 4, prefer: "right", ring: () => rail("archive"), landed: () => S.section === "archive" },
    { id: "stats", title: "Statistics", body: "Once a team uses the catalog: which replies are sent, which never are, and who has the newest revision. Click <b>Statistics</b>.", at: "practice", ask: "click", pad: 4, prefer: "right", ring: () => rail("stats"), landed: () => S.section === "stats" },
    { id: "overview", title: "Overview", body: "Shows open catalogs on the left, teams on the right, and a line from each catalog to the team it is published to. A dashed line means edits not yet published. Click <b>Repertoire</b>.", ask: "click", prefer: "below",
      stand: () => { S.home = "overview"; },
      ring: () => first('#tabs .tab[data-act="to-projects"]'),
      landed: () => S.screen === "projects" },
    { id: "team", title: "Team", body: "The people who receive a catalog. <b>Make a team</b> starts one; a name or an email address then invites a person, and <b>Admit</b> lets them in once they accept. Click <b>Team</b>.", ask: "click", pad: 4, prefer: "right",
      stand: async () => {
        if (S.screen !== "projects") { S.home = "overview"; await act("to-projects"); await waitFor(() => S.screen === "projects", 3000); }
      },
      ring: () => first('#rail a[data-act="home"][data-v="team"]'),
      landed: () => S.screen === "projects" && S.home === "team" },
    { id: "settings", title: "Settings", body: "The language, the look, keyboard shortcuts, notifications, teams and licence. It opens in a tab of its own. Click <b>Settings</b>.", ask: "click", pad: 4, prefer: "right",
      stand: async () => {
        if (S.screen === "settings" && run.settingsMine) { await act("close-screen", { "data-v": "settings" }); await waitFor(() => S.screen !== "settings", 3000); run.settingsMine = false; }
        if (S.screen !== "projects" && S.screen !== "project") return;
        if (!first('#rail a[data-act="settings"]')) {
          /* The rail's row is hidden in a narrow window: the Menu's row stands in. */
          const mine = !S.menu;
          if (mine) ACTS.menu();
          await waitFor(() => first('#menuList [data-act="settings"]'), 1500);
          if (mine) lend(() => { if (S.menu) ACTS.menu(); });
        }
      },
      /* A press anywhere (Next included) shuts the Menu: it is opened again where its row stands in for the rail's. */
      keep: () => { if (!first('#rail a[data-act="settings"]') && !S.menu && (S.screen === "projects" || S.screen === "project")) ACTS.menu(); },
      ring: () => first('#rail a[data-act="settings"]') || first('#menuList [data-act="settings"]'),
      click: () => { run.settingsMine = !settingsOpen(); },
      landed: () => S.screen === "settings" },
    { id: "ai", title: "The organisation's own AI model", body: "Optional. It can split an import, draft a missing language, or draft a reply from a description. Studio shows what would be sent and where, and waits for <b>Send</b>. Click <b>AI service</b>.", ask: "click", pad: 4, prefer: "right",
      on: () => S.screen === "settings" && !!first('.sx-nav a[data-act="sx-sec"][data-v="ai"]'),
      ring: () => first('.sx-nav a[data-act="sx-sec"][data-v="ai"]') },
    { id: "maintenance", title: "Maintenance", body: "Studio's own health: catalogs, the signing key, the connection to Etiuda's servers. The place to look when something is wrong.", ask: "next", pad: 4, prefer: "right",
      on: () => S.screen === "settings" && !!first('.sx-nav-link[data-v="maintenance"]'),
      ring: () => first('.sx-nav-link[data-v="maintenance"]'),
      leave: () => closeSettings() },
    { id: "ready", title: "Ready for the first catalog", body: "<b>+</b> makes one: empty, from a file, or as a linked copy. <b>Open a catalog file…</b> in the Repertoire brings in one made elsewhere. <b>Show tour</b> brings this tour back.", ask: "finish", width: 420, prefer: "below",
      ring: () => first("#tabs .tab.add") },
  ];

  /** The decision step 20's click made, taken back through Review's own Undo; never one the person gave before or beside it. */
  function giveDecision() {
    const key = run.decided;
    run.decided = "";
    return key ? Promise.resolve(act("stk-unanswer", { "data-key": key })).catch(() => { /* Review holds it no longer */ }) : null;
  }
  /** Settings, closed again where the tour is what opened it. */
  async function closeSettings() {
    if (run.settingsMine && settingsOpen()) await act("close-screen", { "data-v": "settings" });
    run.settingsMine = false;
  }

  /* The words the bubble shows now, and what it rings. A step away from the practice catalog's tab asks the person back to it. */
  function model() {
    const step = STEPS[S.tour];
    if (!step) return null;
    if (step.at === "practice" && !practiceFront()) {
      return { step, away: true, title: BACK.title, body: BACK.body, ring: () => practiceTab() || openButton(), adds: false, editor: false };
    }
    const w = step.words ? step.words() : null;
    return { step, away: false, title: w ? w.title : step.title, body: w ? w.body : step.body, ring: step.ring,
      adds: !!(step.adds && step.adds()), prefer: step.prefer, over: !!step.over, pad: step.pad, padTop: step.padTop, width: step.width, alignBottom: !!step.alignBottom, editor: !!step.editor };
  }

  /* ---- showing a step ------------------------------------------------------------------------------------------------------------- */
  async function stepOn(i) {
    const s = STEPS[i];
    if (!s) return false;
    try { return s.on ? !!(await s.on()) : true; } catch (_) { return false; }
  }
  async function onFrom(i, dir) {
    for (let j = i; j >= 0 && j < STEPS.length; j += dir) if (await stepOn(j)) return j;
    return -1;
  }
  async function go(j, dir) {
    if (j < 0) { if (dir > 0) await tourClose(true); return; }
    await show(j, dir);
  }
  /** On to the next step that is on, or the end. Once at a time: a click's follow-up and a lapsed page's both ask. */
  async function advance() {
    if (run.moving || S.tour == null) return;
    run.moving = true;
    try { await go(await onFrom(S.tour + 1, 1), 1); } finally { run.moving = false; }
  }

  async function show(i, dir) {
    run.busy = true;
    try {
      const was = S.tour;
      if (was != null && was !== i && STEPS[was] && STEPS[was].leave && dir > 0) { try { await STEPS[was].leave(); } catch (_) { /* the page is as it is */ } }
      giveBack();
      S.tour = i;
      const step = STEPS[i];
      run.away = step.at === "practice" && !practiceFront();
      if (run.away) { if (!practiceTab() && !openButton()) await showCatalogs(); }
      else if (step.stand) await step.stand();
      const found = run.away ? await waitFor(() => practiceTab() || openButton(), 2500) : await waitFor(() => (step.ring ? step.ring() : true), 2500);
      if (!found) { giveBack(); run.busy = false; return await go(await onFrom(i + (dir || 1), dir || 1), dir || 1); }
      renderCard();
      await tourSet({ at: i, offered: true, on: true });
      await tourPaint();
      try { $("#tourNext").focus({ preventScroll: true }); } catch (_) { /* no focus to give */ }
    } finally { run.busy = false; }
  }

  function renderCard() {
    const m = model();
    if (!m) return;
    const root = $("#tourRoot"), card = $("#tourCard");
    onScreen("tour");
    $("#tourInvite").hidden = true;
    root.hidden = false; root.classList.add("on"); root.removeAttribute("aria-hidden");
    root.classList.toggle("over", !!m.over);
    /* The words are written only where they have changed, so a body being read keeps its place. */
    const sig = [m.step.id, m.away ? 1 : 0, m.title, m.body].join("|");
    if (card.getAttribute("data-sig") !== sig) {
      card.setAttribute("data-sig", sig);
      card.setAttribute("data-step", m.step.id);
      card.setAttribute("data-away", m.away ? "1" : "");
      $("#tourStep").textContent = T("Tour {N} / {TOTAL}", { N: String(S.tour + 1), TOTAL: String(STEPS.length) });
      /* The words go through the page's binding of Polish one-letter words, so no line ends in one; the catalog's name is a person's text. */
      const p = practice(), name = p ? esc(p.name || "") : "";
      window.STUDIO_T.bound(() => {
        $("#tourTitle").textContent = T(m.title);
        $("#tourBody").innerHTML = T(m.body, { NAME: name });
      });
      $("#tourBody").scrollTop = 0;
    }
    root.classList.toggle("in-editor", !!m.editor);
    /* Finish ends the tour, so the last step has no Skip tour. */
    $("#tourSkip").hidden = !m.away && m.step.ask === "finish";
    $("#tourSkip").textContent = T("Skip tour");
    $("#tourPrev").textContent = T("Back");
    $("#tourPrev").hidden = S.tour === 0;
    $("#tourNext").textContent = !m.away && m.step.ask === "finish" ? T("Finish") : T("Next");
    const extra = $("#tourExtra");
    extra.hidden = m.away || m.step.ask !== "finish" || !practiceTab();
    extra.textContent = T("Close the practice catalog");
    onScreen("chrome");
  }

  /** Places the ring and the bubble against what the step rings now. `scroll` false places again without moving the page. */
  async function tourPaint(scroll) {
    const root = $("#tourRoot");
    if (!root || S.tour == null) return null;
    const m = model();
    if (!m) return null;
    const card = $("#tourCard"), hole = $("#tourHole");
    const el = m.ring ? m.ring() : null;
    if (el && scroll !== false) { try { el.scrollIntoView({ block: "nearest", inline: "nearest" }); } catch (_) { /* a hidden box */ } }
    const b = el ? el.getBoundingClientRect() : null;
    const seen = !!(el && b && b.width > 0 && b.height > 0 && getComputedStyle(el).visibility !== "hidden");
    if (!seen) {
      hole.style.display = "none";
      const r = await tourPlace(card, { top: innerHeight / 2, left: innerWidth / 2, width: 0, height: 0 }, { width: 360 });
      return { key: m.step.id, side: "none", hole: null, card: r };
    }
    const pad = m.pad != null ? m.pad : 8;
    const padT = m.padTop != null ? m.padTop : pad;
    const rect = { top: Math.max(0, b.top - padT), left: Math.max(0, b.left - pad), width: Math.min(innerWidth, b.width + pad * 2), height: Math.min(innerHeight, b.height + padT + pad) };
    if (rect.left + rect.width > innerWidth) rect.width = Math.max(40, innerWidth - rect.left);
    if (rect.top + rect.height > innerHeight) rect.height = Math.max(32, innerHeight - rect.top);
    hole.style.display = "block";
    hole.style.top = rect.top + "px"; hole.style.left = rect.left + "px";
    hole.style.width = rect.width + "px"; hole.style.height = rect.height + "px";
    const r = await tourPlace(card, rect, { width: m.width || 360, gap: 12, prefer: m.prefer && m.prefer !== "below" ? m.prefer : undefined });
    /* Beside the ring, the bubble's lower edge may stand level with the ring's, so that what lies above the ring is not covered. */
    if (m.alignBottom && (r.side === "left" || r.side === "right")) {
      const h = card.offsetHeight, top = Math.max(8, rect.top + rect.height - 8 - h);
      card.style.top = top + "px";
      const tip = card.querySelector(":scope > .bub-tip");
      if (tip) tip.style.top = Math.max(12, Math.min(h - 24, rect.top + rect.height / 2 - top - 6)) + "px";
    }
    return { key: m.step.id, side: r.side, hole: rect, card: r };
  }

  /** A paint of the page: the bubble is placed again where its target now is. */
  function tourRepaint() {
    if (S.tour == null) return;
    /* An account switch holds the page until Studio starts again: the tour is over. */
    if (S.soBusy) { tourAway(); return; }
    if (run.busy) return;
    watch();
  }
  let watching = 0;
  /* A step whose condition has lapsed (the editor closed, the window gone) is done once it has stayed lapsed; one that holds a list open
     for the person opens it again where a click outside shut it; one asking the person back to the practice catalog goes on when they are. */
  function watch() {
    clearTimeout(watching);
    watching = setTimeout(async () => {
      if (S.tour == null || run.busy || run.settling || run.moving) return;
      const i = S.tour, step = STEPS[i];
      if (run.away) { if (practiceFront()) { run.moving = true; try { await show(i, 1); } finally { run.moving = false; } } else await tourPaint(false); return; }
      if (step.at === "practice" && !practiceFront()) { run.moving = true; try { await show(i, 1); } finally { run.moving = false; } return; }
      if (!(await stepOn(i))) { await advance(); return; }
      if (step.keep) step.keep();
      if (S.tour === i && !run.busy) { renderCard(); await tourPaint(false).catch(() => { /* the placer failed to load: the bubble stays where it was */ }); }
    }, 350);
  }

  /* ---- the person's act, and Next, Back, Skip, Finish ------------------------------------------------------------------------------ */
  document.addEventListener("click", (e) => {
    if (S.tour == null || run.busy) return;
    if (e.target.closest && e.target.closest("#tourRoot")) return;
    const m = model();
    if (!m) return;
    const el = m.ring ? m.ring() : null;
    const hit = !!el && (el === e.target || el.contains(e.target));
    if (!hit || m.away || m.adds || m.step.ask !== "click") { watch(); return; }
    if (m.step.click) { try { m.step.click(el); } catch (_) { /* the page still gets its click */ } }
    afterClick(S.tour, m.step);
  }, true);

  async function afterClick(i, step) {
    if (run.settling || run.moving) return;
    run.settling = true;
    try {
      await sleep(350);
      if (S.tour !== i) return;
      await waitFor(() => (step.landed ? step.landed() : true), 4000);
      if (S.tour !== i) return;
      if (step.after) await step.after();
    } finally { run.settling = false; }
    if (S.tour === i) await advance();
  }

  async function tourNext() {
    if (S.tour == null || run.busy || run.settling || run.moving) return;
    const m = model(), step = m.step;
    if (m.away || step.ask === "click") {
      /* The press on Next was a click outside a list the step holds open, which shut it: it is open again before the step's own press. */
      if (!m.away && step.keep) { step.keep(); await waitFor(() => (step.press ? step.press() : step.ring()), 800); }
      const el = !m.away && step.press ? step.press() : (m.ring ? m.ring() : null);
      if (el && vis(el)) { el.click(); return; }
      if (m.away) return;
    }
    if (step.ask === "finish") return tourClose(true);
    await advance();
  }
  async function tourPrev() {
    if (S.tour == null || run.busy || run.settling || run.moving) return;
    const j = await onFrom(S.tour - 1, -1);
    if (j < 0) return;
    run.moving = true;
    try { await go(j, -1); } finally { run.moving = false; }
  }

  document.addEventListener("keydown", (e) => {
    const card = $("#tourCard");
    if (S.tour == null || !card || !card.contains(document.activeElement)) return;
    if (e.key === "Escape") { e.preventDefault(); tourClose(false); return; }
    const walk = e.key === "Tab" ? (e.shiftKey ? -1 : 1) : e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!walk) return;
    e.preventDefault();
    const btns = ["#tourSkip", "#tourPrev", "#tourExtra", "#tourNext"].map($).filter((b) => b && !b.hidden);
    const at = btns.indexOf(document.activeElement);
    const to = at < 0 ? btns.length - 1 : (at + walk + btns.length) % btns.length;
    if (btns[to]) btns[to].focus({ preventScroll: true });
  }, true);
  addEventListener("resize", () => {
    if (S.tour != null) tourRepaint();
    else if ($("#tourInvite") && !$("#tourInvite").hidden) tourInvitePaint();
  });
  /* A floating list, the preview or a window opening or closing moves what a step rings: the bubble follows. */
  if (typeof MutationObserver === "function") {
    new MutationObserver((list) => {
      if (S.tour == null || run.busy) return;
      if (list.every((m) => m.target.closest && m.target.closest("#tourRoot"))) return;
      watch();
    }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "hidden", "aria-expanded"] });
  }

  /** The tour ended by a sign-out or an account switch (ui/app.js signedOutHome, and every paint while the page is held): what it opened is
   *  given back where it can still be, nothing is left of it over the sign-in screen, and nothing of it is written. */
  function tourAway() {
    if (S.tour == null) return;
    S.tour = null;
    run.away = false; run.moving = false; run.settling = false; run.busy = false;
    giveBack();
    giveDecision();
    closeSettings();
    if (run.noteOff) run.noteOff();
    const root = $("#tourRoot");
    root.hidden = true; root.classList.remove("on"); root.classList.remove("over"); root.classList.remove("in-editor"); root.setAttribute("aria-hidden", "true");
    /* Nothing of it is written (the shell is not asked while nobody is signed in): what the shell keeps is as it was, so a tour a sign-out
       ended is found where a closed Studio would leave it, and this page does not resume it. */
    if (S.host && S.host.tour) S.host.tour = Object.assign({}, S.host.tour, { on: false });
  }

  /** Takes the tour off the screen, giving back what it opened. `taken` is set by Finish alone, `offered` by either. */
  async function tourClose(taken) {
    S.tour = null;
    run.away = false;
    run.busy = true;
    try {
      giveBack();
      giveDecision();
      await closeSettings();
    } finally { run.busy = false; }
    const root = $("#tourRoot");
    root.hidden = true; root.classList.remove("on"); root.classList.remove("over"); root.setAttribute("aria-hidden", "true");
    await tourSet(taken ? { offered: true, taken: true, at: 0, on: false, change: 0, reply: "" } : { offered: true, on: false });
    paint();
  }

  /** Starts or resumes the tour on the step it stood at, or the next one that is on. */
  async function tourRun(from) {
    if (run.moving) return;
    /* Nor with nobody signed in, nor while an account switch holds the page. */
    if (core.studioDoorState(S).state !== "none" || S.soBusy) return;
    /* The tour does not start over an import that is open: landing on a step would drop it. Asked for, it says why, at what was pressed. */
    if (S.wiz) { if (from) tourNote(from); return; }
    if (S.cover) { S.cover = null; S.plan = null; paint(); }
    const st = tourState();
    run.settingsMine = false; run.win = ""; run.before = null; run.had = false;
    /* A RESUME PAST THE REPLY THE TOUR OPENED KEEPS WHAT IT SAVED THERE, so the step that takes it out again still finds it */
    if ((st.at | 0) <= STEPS.findIndex((s) => s.id === "replies")) {
      run.reply = ""; run.saved = false; run.inserted = false; run.editFrom = 0; run.change = 0;
      if (S.host && S.host.tour) S.host.tour = Object.assign({}, S.host.tour, { change: 0, reply: "" });
    } else if (!run.change && st.change > 0 && st.reply) { run.saved = true; run.change = st.change; run.reply = st.reply; run.editFrom = 0; } /* a resume after a restart */
    run.moving = true;
    try {
      const j = await onFrom(Math.max(0, Math.min(STEPS.length - 1, st.at | 0)), 1);
      await go(j < 0 ? 0 : j, 1);
    } finally { run.moving = false; }
  }
  /** A tour that was running when Studio closed is running when it opens again, once the sign-in is complete. */
  function tourResume() {
    if (!tourState().on || S.tour != null || core.studioDoorState(S).state !== "none") return Promise.resolve(null);
    /* Not while a cover stands (it waits for the cover to go, on the paints that follow) and not over an import: that waits for the next start. */
    if (S.cover) { run.resumePending = true; return Promise.resolve(null); }
    run.resumePending = false;
    return tourRun();
  }

  /* ---- the note a start asked over an open import gets, hung from what was pressed ------------------------------------------------- */
  function tourNote(from) {
    const box = $("#tourNote");
    if (!box) return;
    /* The Menu closes on the press and takes its rows with it: the note hangs from the button that opened it. */
    const at = from && (!from.isConnected || (from.closest && from.closest("#menuList"))) ? $("#btnMenu") : from;
    if (!at || !at.getBoundingClientRect) return;
    onScreen("tour");
    $("#tourNoteBody").textContent = T("The tour would close the open import. Finish or cancel the import first, then start the tour.");
    onScreen("chrome");
    box.hidden = false;
    const b = at.getBoundingClientRect();
    tourPlace(box, { top: b.top, left: b.left, width: b.width, height: b.height }, { width: 320 });
    if (run.noteOff) run.noteOff();
    /* It goes as Studio's other bubbles go: on a press elsewhere, or Escape. */
    const off = () => { box.hidden = true; document.removeEventListener("click", away, true); document.removeEventListener("keydown", key, true); run.noteOff = null; };
    const away = (e) => { if (!box.contains(e.target)) off(); };
    const key = (e) => { if (e.key === "Escape") off(); };
    run.noteOff = off;
    setTimeout(() => { document.addEventListener("click", away, true); document.addEventListener("keydown", key, true); }, 0);
  }

  /* ---- the invite: offered only where the tour can run ---------------------------------------------------------------------------- */
  function tourInvitePaint() {
    const inv = $("#tourInvite");
    if (!inv) return false;
    if (run.resumePending && !S.cover) { run.resumePending = false; tourResume(); }
    const st = tourState();
    const can = S.projects.length > 0 || S.tabs.length > 0;
    const signedIn = core.studioDoorState(S).state === "none";
    if (st.offered || st.taken || !can || !signedIn || S.tour != null) { inv.hidden = true; return false; }
    onScreen("tour");
    $("#tourInviteTitle").textContent = T("New here?");
    $("#tourInviteBody").textContent = T("How one person keeps the wording the whole team sends. About\u00a030\u00a0short steps, and the tour can be left at any point.");
    $("#tourNotNow").textContent = T("Not now");
    $("#tourStart").textContent = T("Show tour");
    inv.hidden = false;
    const b = $("#btnMenu").getBoundingClientRect();
    tourPlace(inv, { top: b.top, left: b.left, width: b.width, height: b.height }, { width: 300 });
    return true;
  }

  const TOUR_ACTS = {
    "tour-next": () => { tourNext(); },
    "tour-prev": () => { tourPrev(); },
    "tour-skip": () => { tourClose(false); },
    "tour-start": (el) => { tourRun(el); },
    "tour-not-now": async () => { await tourSet({ offered: true }); tourInvitePaint(); },
    "tour-show": (el) => { tourRun(el); },
    /* Step 31's second button: the tour ends, and the practice catalog's tab closes. */
    "tour-close-practice": async () => {
      const p = practice();
      await tourClose(true);
      if (p) await act("close-tab", { "data-dir": p.dir });
    },
    /* "Add the practice catalog": the pinned sample lands where none with its id stands, and the list is read again. */
    "practice-add": async () => {
      if (!API || !API.practiceAdd || run.adding) return;
      run.adding = true;
      try {
        const r = await API.practiceAdd();
        if (r && r.error) { S.err = core.errOf(r); paint(); return; }
        S.err = null;
        await core.loadProjects();
        paint();
      } finally { run.adding = false; }
    },
  };

  /* THE STEPS' OWN WORDS, PUBLISHED: `T(step.title)` and `T(step.body)` are calls whose argument is not a literal, so the source scan cannot
     see them; what is published here is what the tour would ask for, and tests/tour-words.mjs holds every one against ui/lang.js. */
  window.STUDIO_TOUR = {
    count: STEPS.length,
    keys: STEPS.map((s) => s.id),
    asks: STEPS.map((s) => s.ask),
    strings: STEPS.map((s) => s.title).concat(STEPS.map((s) => s.body), [BACK.title, BACK.body, REAL_WELCOME, NOTE_IMPORT, INVITE, "Catalogs", "Every catalog this Studio holds, with the state of its draft and its findings. The tour needs the practice catalog. Click <b>Add the practice catalog</b>.", "With a team", "With a team it shows the checks, and <b>Confirm</b> sends the revision to every team member. The first one asks before it loads; later ones load by themselves, between conversations. Click <b>Cancel</b>.", "Add the practice catalog", "Close the practice catalog"]),
  };

  return { TOUR: STEPS, TOUR_ACTS, tourState, tourAway, tourClose, tourInvitePaint, tourRepaint, tourResume, tourRun, tourSet };
};
