"use strict";
/* THE ADMINISTRATION PAGE: the whole organisation on one board, and whatever is chosen there opens its people beside it.
   The left panel holds the places (Organisation, People, Team leaders, Administrators), what needs a decision and the seats; the board
   stands every team by its name under its letter; the pane beside it holds the head of what is chosen and the People list
   (window.orgPeople, ui/org-people.js), which draws into the place it is given: orgPeople.draw(el, {org, people, unread, scope, ...}).
   What it shows is read by the shell's licenceOrg() and licencePeople(), each of which may fail alone; nothing here guesses a
   number either did not give. */
(window.STUDIO_SCREENS = window.STUDIO_SCREENS || {}).org = function (core) {
  const { $, API, I, S, T, adminOn, adminTabIn, bubbleModule, errOf, esc, onScreen, openHomeTeam, paint, saidOn, saidText, searchFold, switchAsking } = core;
  const ADM = core.admParts;

  const st = () => S.og || (S.og = { data: null, orgSaid: null, peopleSaid: null, view: "org", scope: null, full: false, cur: -1, q: "", act: null, notes: [], asked: new Set() });
  const N = (n) => window.STUDIO_T.N(n);
  const lang = () => (window.STUDIO_T.lang() === "pl" ? "pl" : "en-GB");
  const cssq = (v) => (window.CSS && CSS.escape ? CSS.escape(v) : String(v).replace(/["\\]/g, "\\$&"));
  const SEG = typeof Intl !== "undefined" && Intl.Segmenter ? new Intl.Segmenter(undefined, { granularity: "grapheme" }) : null;
  /* The first letter as a reader sees it; a plain letter followed by no mark, the common case, needs no segmenter. */
  const firstOf = (w) => { const c = w.charCodeAt(0); if (c < 0x2000 && !(c >= 0x300 && c < 0x370) && !(w.length > 1 && /[\u0300-\u036f\u1ab0-\u1aff\u200c\u200d\ufe00-\ufe0f]/.test(w[1]))) return w.charAt(0);
    return (SEG ? Array.from(SEG.segment(w), (x) => x.segment)[0] : Array.from(w)[0]) || ""; };
  const initials = (name) => String(name || "").trim().split(/\s+/).filter(Boolean).slice(0, 2).map(firstOf).join("").toUpperCase() || "@";
  /** A day the service gave in milliseconds, said as day and month in this Studio's language. */
  const dayMs = (ms) => window.STUDIO_T.D(ms, { utc: true });
  const dayYear = (ms) => window.STUDIO_T.D(ms, { utc: true });

  /* ---- WHO IS LOOKING ---------------------------------------------------------------------------------------------------------------
     The owner and a co-administrator act on anyone but the owner and themselves; the IT administrator of a licence that follows the
     company's Microsoft sign-in changes team leaders and signs people out, and everything else is changed there. A team leader who is
     neither sees no tab at all (adminOn). */
  const asOf = () => (st().data && st().data.org ? st().data.org.as : "");
  const managed = () => asOf() === "directory";
  const adminAs = () => asOf() === "owner" || asOf() === "coadmin";
  const isOwnerAs = () => asOf() === "owner";
  const adminsOf = () => (S.lic && Array.isArray(S.lic.administers) ? S.lic.administers : []);
  const shownLic = () => adminsOf().find((x) => x.licence === (S.lic && S.lic.adminLicence)) || null;
  const shownRef = () => (S.lic && typeof S.lic.adminLicence === "string" && S.lic.adminLicence ? S.lic.adminLicence : undefined);
  const orgName = () => { const on = shownLic(); return on ? on.name || T("Organisation not named") : (S.lic && S.lic.licence && S.lic.licence.org) || T("Organisation"); };

  /* ---- WHAT THE PAGE IS MADE OF -------------------------------------------------------------------------------------------------------
     The organisation as read: its teams by name, each person once with every team they are on, and who leads which. A team the
     service keeps no name for is called after its leader, as today's tab calls it; two that read alike carry the day each was
     first recorded. Built once a read, and again only when the read or the language changes. */
  let M = null;
  function model() {
    const d = st().data;
    if (!d || !d.org) return null;
    const ppl = Array.isArray(d.people) ? d.people : null, lg = lang();
    if (M && M.org === d.org && M.ppl === ppl && M.lg === lg) return M;
    const org = d.org, coll = new Intl.Collator(lg === "pl" ? "pl" : "en-GB").compare, P = new Map();
    (ppl || []).forEach((x) => {
      if (!x || !x.person) return;
      const name = typeof x.name === "string" ? x.name.trim() : "", address = typeof x.address === "string" ? x.address : "";
      P.set(x.person, { person: x.person, name, address, shown: name || address, seat: x.seat, proved: x.proved || null, teams: Array.isArray(x.teams) ? x.teams : [], orders: Array.isArray(x.orders) ? x.orders : [], leads: [],
        f: searchFold(name + " " + address.split("@")[0]), fn: searchFold(name || address), fa: searchFold(address) });
    });
    const live = Array.from(P.values()).sort((a, b) => coll(a.shown, b.shown) || (a.person < b.person ? -1 : 1));
    live.forEach((p, i) => { p.ord = i; });
    const coadmins = Array.isArray(org.coadmins) ? org.coadmins : [];
    const T0 = (Array.isArray(org.teams) ? org.teams : []).filter((t) => t && t.team).map((t) => {
      const lp = t.lead ? P.get(t.lead) : null, person = lp && lp.name ? lp.name : "";
      const known = typeof t.name === "string" && t.name.trim() ? t.name.trim() : "";
      const name = known || (person ? T("{PERSON}'s team", { PERSON: person }) : t.lead ? T("Team") : T("A team with no leader"));
      const label = known || (person ? T("{PERSON}'s team ##slot", { PERSON: person }) : name);
      const w = t.waiting && t.waiting.to ? { to: t.waiting.to, name: (P.get(t.waiting.to) || {}).shown || t.waiting.name || "", at: t.waiting.at } : null;
      const x = !w && t.lapsed && t.lapsed.to ? { to: t.lapsed.to, name: (P.get(t.lapsed.to) || {}).shown || t.lapsed.name || "", at: t.lapsed.at } : null;
      return { team: t.team, name, label, named: !!known, lead: t.lead || null, size: t.size | 0, on: t.size | 0, since: Number.isSafeInteger(t.since) && t.since > 0 ? t.since : 0, w, x, o: t.orders && t.orders.n > 0 ? t.orders : null, members: [], off: [] };
    });
    const byTeam = new Map(T0.map((t) => [t.team, t]));
    live.forEach((p) => p.teams.forEach((id) => { const t = byTeam.get(id); if (t) t.members.push(p.person); }));
    T0.forEach((t) => { if (t.lead && P.has(t.lead)) P.get(t.lead).leads.push(t.team); });
    /* `size` IS THE NUMBER OF PEOPLE A TEAM'S LIST SHOWS (org-people.js baseOf): its team leader and those leaving, until that Studio takes them off,
       are among them. The service's own number (`on`) leaves both out, and stands alone until the people are read. */
    if (ppl) {
      T0.forEach((t) => { t.size = 0; });
      P.forEach((p) => new Set(p.teams.concat(p.leads, p.orders.map((o) => o && o.team))).forEach((id) => { const t = byTeam.get(id); if (!t) return; t.size++; if (p.teams.indexOf(id) < 0 && t.lead !== p.person) t.off.push(p.person); }));
    }
    const alike = new Map();
    T0.forEach((t) => alike.set(t.name, (alike.get(t.name) || 0) + 1));
    T0.forEach((t) => { if (alike.get(t.name) > 1 && t.since) { const d1 = dayYear(t.since); t.name += " (" + d1 + ")"; t.label += " (" + d1 + ")"; } });
    T0.forEach((t) => { t.f = searchFold(t.name); });
    const teams = T0.slice().sort((a, b) => coll(a.name, b.name) || b.since - a.since || (a.team < b.team ? -1 : 1));
    const leaders = new Set(Array.isArray(org.leaders) ? org.leaders : []);
    M = { org, ppl, lg, coll, P, live, teams, byTeam, leaders, coadmins, owner: org.owner || null, you: org.you || null,
      held: org.counts ? Number(org.counts.held) : NaN, of: org.counts ? Number(org.counts.of) : NaN };
    return M;
  }
  const personOf = (m, p) => (p && m.P.get(p)) || null;
  const nameOf = (m, p) => { const x = personOf(m, p); return x ? x.shown : ""; };
  const teamsOf = (m, p) => { const x = personOf(m, p); if (!x) return []; return x.leads.concat(x.teams.filter((t) => x.leads.indexOf(t) < 0)); };
  const isCoadmin = (m, p) => m.coadmins.some((c) => c && c.person === p);
  const teamsKnown = () => !!model() && !st().orgSaid;
  const peopleKnown = () => !!(model() && model().ppl) && !st().peopleSaid;
  /** What the panel and the head say for a number not read. */
  const kn = (n, known) => (known ? N(n) : T("not known"));
  /** A frame of several counts each written {N}, filled in turn, each number bound to the word before it. */
  const inTurn = (frame, vals) => { let i = 0; return String(frame).replace(/([\p{L}:]) \{N\}|\{N\}/gu, (all, w) => { const v = String(vals[i++]); return w ? w + (/^\d/.test(v) ? "\u00a0" : " ") + v : v; }); };

  /* ---- WHAT WAITS FOR A DECISION --------------------------------------------------------------------------------------------------
     A licence with no owner, Who may take a seat asked once, more seats in use than bought, then each team with no leader, each whose
     change of leader lapsed and each with changes to its people waiting past 14 days, since the day they were asked for. The IT administrator decides about team leaders, so sees the teams among these. */
  const whoOn = () => !!(S.lic && S.lic.signinOwner === true && typeof S.lic.orgDesks === "boolean") && !managed() && (!shownLic() || shownLic().role === "owner");
  const asking = () => whoOn() && switchAsking();
  const over = (m) => Number.isFinite(m.held) && Number.isFinite(m.of) && m.held > m.of && !st().peopleSaid;
  function needs(m) {
    const a = [];
    if (!managed() && m.org.noOwner === true) a.push({ go: "admins", label: T("Ownership"), why: T("no owner"), say: T("This licence has no owner") });
    if (m.org.away && !m.org.request) a.push({ go: "admins", label: T("Ownership"), why: T("owner away"), say: T("The owner has not signed in for {N} days", { N: N(m.org.away.days) }) });
    if (asking()) a.push({ go: "people", label: T("Seats"), why: T("choose"), say: T("Who may take a seat") });
    if (!managed() && over(m)) a.push({ go: "people", label: T("Seats"), why: T("over"), say: T("More seats are in use than bought") });
    if (!teamsKnown()) return a;
    return a.concat(m.teams.filter((t) => !t.lead && !t.w).map((t) => ({ t, label: t.name, why: T("no leader") })),
      m.teams.filter((t) => (t.x || (t.o && t.o.lapsed)) && t.lead && !t.w).map((t) => (t.x ? { t, label: t.name, why: T("lapsed") }
        : { t, label: t.name, why: T("{N} waiting", { N: N(t.o.n) }), say: stillWaits(m, t) })));
  }
  /** Why a team's changes still wait past 14 days: its leader's Studio, or a free seat where nothing else is waited for. */
  function stillWaits(m, t) {
    const { seats, studio: o } = window.orgPeople.waitsOn(t.o, t.team, m.P);
    return o && (o.lapsed || !seats) ? T("Still waiting since {DATE}. {LEADER}'s Studio makes the changes when it next opens.", { DATE: dayMs(o.at), LEADER: nameOf(m, t.lead) }) : T("Not admitted: no seat is free");
  }

  /* ---- THE BOARD ----------------------------------------------------------------------------------------------------------------------
     Teams by their names under their letters, because a name is what a person looks for. A team leader of several teams stands once,
     where the first of their teams falls, with all of them beneath; each of the others keeps a faint line at its own letter that leads
     there. Teams with no team leader come first, team leaders with no team last. Set in columns like a printed register: what does not
     fit runs on sideways, and only the columns in sight, with one either side, are drawn. */
  const TEAM_H = 34, PAD = 8, SPX = 15, COL_MIN = 186;
  const HEAD = { letter: 1, gaph: 1, freeh: 1, lead: 1 }, STILL = { letter: 1, gaph: 1, freeh: 1 };
  const LETTER = new WeakMap();
  const letterOf = (t) => { let c = LETTER.get(t); if (c) return c; c = firstOf(String(t.name).normalize("NFD").replace(/[\u0300-\u036f]/g, "")).toUpperCase(); c = /^\p{L}$/u.test(c) ? c : "#"; LETTER.set(t, c); return c; };
  function boardItems(m) {
    const items = [];
    let b1 = -1, b2 = -1, after = false;
    const push = (o) => { o.idx = items.length; o.b1 = b1; o.b2 = b2; if (after && b2 < 0) o.after = true; after = false; items.push(o); return o; };
    const gap = m.teams.filter((t) => !t.lead);
    if (gap.length) { b1 = push({ k: "gaph" }).idx; items[b1].b1 = b1; gap.forEach((t) => push({ k: "team", t, amber: true })); }
    const led = new Map();
    for (const t of m.teams) if (t.lead) { if (!led.has(t.lead)) led.set(t.lead, []); led.get(t.lead).push(t); }
    const done = new Set();
    let L = "", head = null;
    for (const t of m.teams) {
      if (!t.lead) continue;
      const c = letterOf(t), mine = led.get(t.lead);
      if (c !== L) { L = c; b2 = -1; head = push({ k: "letter", L: c, n: 0 }); b1 = head.idx; head.b1 = b1; }
      head.n++;
      if (mine.length === 1) push({ k: "team", t });
      else if (!done.has(t.lead)) { done.add(t.lead); const h = push({ k: "lead", p: t.lead }); b2 = h.idx; h.b2 = b2; mine.forEach((x) => push({ k: "team", t: x, in: true })); b2 = -1; after = true; }
      else if (letterOf(mine[0]) !== c) push({ k: "xref", t });
    }
    const free = m.ppl ? Array.from(m.leaders).filter((p) => m.P.has(p) && !m.P.get(p).leads.length).sort((a, b) => m.P.get(a).ord - m.P.get(b).ord) : [];
    if (free.length) { b2 = -1; b1 = push({ k: "freeh" }).idx; items[b1].b1 = b1; free.forEach((p) => push({ k: "free", p })); }
    return items;
  }
  const rowH = (it) => (it.k === "letter" ? 30 : it.k === "gaph" || it.k === "freeh" ? 24 : it.k === "lead" ? 26 : it.k === "xref" || it.k === "free" || (it.in && !it.t.w) ? 22 : TEAM_H);
  function flow(items, colH) {
    const conts = [];
    let col = 0, y = 0;
    for (const it of items) {
      const head = !!HEAD[it.k], h = rowH(it), lift = y > 0 ? (it.k === "lead" ? 6 : head ? 12 : it.after ? 5 : 0) : 0;
      if (y > 0 && y + lift + h + (head ? TEAM_H : 0) > colH) { col++; y = 0; if (!head) { conts.push({ of: it.b2 >= 0 ? it.b2 : it.b1, col, y: 0, h: 22 }); y = 22; } }
      const up = y > 0 ? lift : 0;
      it.col = col; it.y = y + up; it.h = h; y += up + h;
      it.ny = head ? it.y + h / 2 : h === 22 ? it.y + 11 : it.y + 10.5;
    }
    return { cols: col + 1, conts };
  }
  /** The board's shape for the stage as it now stands: open cards for a small organisation, else the register's columns. */
  let B = null;
  function layBoard() {
    const m = model(), stage = $("#ogStage"), g = st();
    if (!stage) { B = null; return; }
    const fullW = stage.clientWidth - 2, colH = Math.max(120, stage.clientHeight - 2 - PAD * 2);
    B = { open: false, note: false, fullW, colH, items: [], conts: [], cols: 1, colW: COL_MIN, letters: new Map(), from: -1, to: -1 };
    if (!m || g.orgSaid) { B.open = true; B.note = true; return; }
    B.open = m.teams.length <= 8 && (!m.ppl || m.live.length <= 120);
    if (B.open) return;
    const items = boardItems(m), f = flow(items, colH), W = fullW - PAD * 2, vis = Math.max(1, Math.floor(W / COL_MIN));
    for (const x of items) if (x.k === "letter") B.letters.set(x.L, x);
    B.items = items; B.conts = f.conts; B.cols = f.cols;
    B.colW = f.cols <= vis ? Math.min(300, Math.floor(W / f.cols)) : Math.floor(W / vis);
    B.w = B.cols * B.colW + PAD * 2; B.roomy = B.w < fullW * 0.62;
    const sw = stage.clientWidth, k = Math.max(1, Math.floor((sw - 14 - 450 - 2 - PAD * 2) / B.colW)), pw = sw - 14 - (k * B.colW + PAD * 2 + 2);
    stage.style.setProperty("--pane-w", (f.cols > k && pw >= 430 && pw <= 700 ? pw : Math.max(450, Math.min(600, Math.round(sw * 0.46)))) + "px");
  }
  const nx = (it) => PAD + it.col * B.colW + SPX;
  /** The columns in sight, with one either side. */
  function inSight() {
    const bd = $("#ogBoard");
    if (!bd || !B || B.open) return [0, 0];
    const a = Math.floor((bd.scrollLeft - PAD) / B.colW) - 1, b = Math.ceil((bd.scrollLeft + bd.clientWidth) / B.colW) + 1;
    return [Math.max(0, a), Math.min(B.cols - 1, b)];
  }
  /** What waits on a team's people, on its line: how many, amber past 14 days. A change of its team leader stands there alone. */
  const pendHtml = (t, dot) => (t.o && t.lead && !t.w ? '<span class="pw ' + (t.o.lapsed ? "amber" : "violet") + '">' + dot + esc(T("{N} waiting", { N: N(t.o.n) })) + "</span>" : "");
  const avHtml = (m, p, cls, x, y, size, idx) => '<span class="bav' + cls + (p && p === m.owner ? " own" : "") + '" data-a="' + idx + '" aria-hidden="true" style="left:' + (x - size / 2) + "px;top:" + (y - size / 2)
    + "px;width:" + size + "px;height:" + size + 'px">' + window.STUDIO_FACES.in("org", p, esc(initials(nameOf(m, p)))) + "</span>";
  function drawBoard() {
    const bd = $("#ogBoard"), inn = $("#ogBoardIn"), m = model();
    if (!bd || !inn || !B) return;
    bd.classList.toggle("open", B.open); bd.classList.toggle("noted", !!B.note);
    if (B.open) return drawOpenBoard();
    const [c0, c1] = inSight();
    B.from = c0; B.to = c1;
    const Wd = B.w, Hh = B.colH + PAD * 2, it = B.items, cut = '<span class="nm cut">';
    let wires = "", dots = "", html = "", avs = "";
    /* One line per letter, drawn down each column it runs through. */
    const groups = new Map();
    for (const x of it) { if (!groups.has(x.b1)) groups.set(x.b1, []); groups.get(x.b1).push(x); }
    for (const [, gr] of groups) {
      const g0 = gr[0].col, g1 = gr[gr.length - 1].col, amber = gr[0].k === "gaph";
      for (let c = Math.max(g0, c0); c <= Math.min(g1, c1); c++) {
        const inC = gr.filter((x) => x.col === c && x.k !== "xref");
        if (!inC.length) continue;
        const firstN = inC.find((x) => x.k !== "gaph" && x.k !== "freeh") || inC[0], a = c > g0 ? 3 : firstN.ny, b = c < g1 ? B.colH - 1 : inC[inC.length - 1].ny, x = PAD + c * B.colW + SPX;
        if (b > a) wires += '<path class="w' + (amber ? " amber" : "") + '" d="M' + x + " " + (PAD + a) + "V" + (PAD + b) + '"/>';
      }
    }
    for (const x of it) {
      if (x.col < c0 || x.col > c1) continue;
      const st1 = 'style="left:' + (PAD + x.col * B.colW + 2) + "px;top:" + (PAD + x.y) + "px;width:" + (B.colW - 4) + "px;height:" + x.h + 'px"';
      const dot = (cls, r) => { dots += '<circle class="d ' + cls + '" data-d="' + x.idx + '" cx="' + nx(x) + '" cy="' + (PAD + x.ny) + '" r="' + r + '"/>'; };
      const tree = (lvl) => ' role="treeitem" aria-level="' + lvl + '" aria-selected="false"';
      if (x.k === "team") {
        const t = x.t;
        dot(t.lead ? "" : "amber", t.lead ? 3 : 4);
        const n = '<span class="n">' + N(t.size) + "</span>";
        if (x.in && !t.w) html += '<div class="bi team in act" data-i="' + x.idx + '" data-t="' + esc(t.team) + '" ' + st1 + tree(2) + ' title="' + esc(t.name) + '"><div class="l1">' + cut + esc(t.name) + "</span>" + pendHtml(t, "") + n + "</div></div>";
        else {
          const who = t.w ? '<span class="violet cut">' + esc(T("Waiting for {PERSON}", { PERSON: t.w.name || T("Team leader") })) + "</span>"
            : t.lead ? '<span class="cut who">' + esc(nameOf(m, t.lead)) + "</span>" + pendHtml(t, "\u00b7 ") : '<span class="amber cut">' + esc(T("No team leader")) + "</span>";
          html += '<div class="bi team' + (x.in ? " in" : "") + ' act" data-i="' + x.idx + '" data-t="' + esc(t.team) + '" ' + st1 + tree(x.in ? 2 : 1) + ' title="' + esc(t.name) + '"><div class="l1">' + cut + esc(t.name)
            + '</span></div><div class="l2">' + who + n + "</div></div>";
        }
      } else if (x.k === "xref") {
        const ln = nameOf(m, x.t.lead);
        html += '<div class="bi xref act" data-i="' + x.idx + '" data-t="' + esc(x.t.team) + '" ' + st1 + tree(1) + ' title="' + esc(T("{TEAM} stands with {LEADER}'s other teams", { TEAM: x.t.name, LEADER: ln })) + '"><div class="l1">'
          + cut + esc(x.t.name) + '</span><span class="xa" aria-hidden="true">' + window.STUDIO_FACES.in("org", x.t.lead, esc(initials(ln))) + "</span></div></div>";
      } else if (x.k === "free") {
        dot("free", 3.6);
        html += '<div class="bi free act" data-i="' + x.idx + '" data-p="' + esc(x.p) + '" ' + st1 + tree(1) + ' title="' + esc(nameOf(m, x.p)) + '"><div class="l1">' + cut + esc(nameOf(m, x.p)) + "</span></div></div>";
      } else if (x.k === "gaph" || x.k === "freeh") {
        html += '<div class="bi gaph' + (x.k === "freeh" ? " quiet" : "") + '" data-i="' + x.idx + '" ' + st1 + ' role="none"><span class="lbl' + (x.k === "gaph" ? " amber" : "") + '">'
          + esc(x.k === "gaph" ? T("No team leader") : T("Lead no team")) + "</span></div>";
      } else if (x.k === "letter") {
        avs += '<span class="bav let" data-a="' + x.idx + '" aria-hidden="true" style="left:' + (nx(x) - 10) + "px;top:" + (PAD + x.ny - 10) + 'px;width:20px;height:20px">' + esc(x.L) + "</span>";
        html += '<div class="bi letter" data-i="' + x.idx + '" ' + st1 + ' role="none"><div class="l1"><span class="lt">' + esc(T("teams: {N}", { N: N(x.n) })) + "</span></div></div>";
      } else {
        avs += avHtml(m, x.p, " sm", nx(x), PAD + x.ny, 16, x.idx);
        html += '<div class="bi h2 act" data-i="' + x.idx + '" data-p="' + esc(x.p) + '" ' + st1 + tree(1) + ' aria-expanded="true" title="' + esc(nameOf(m, x.p)) + '"><div class="l1">' + cut + esc(nameOf(m, x.p)) + "</span></div></div>";
      }
    }
    for (const c of B.conts) {
      if (c.col < c0 || c.col > c1) continue;
      const of = it[c.of], label = of.k === "gaph" ? T("No team leader") : of.k === "freeh" ? T("Lead no team") : of.k === "letter" ? of.L : nameOf(m, of.p);
      html += '<div class="bi cont" data-cont="' + c.of + '" role="none" style="left:' + (PAD + c.col * B.colW + 2) + "px;top:" + (PAD + c.y) + "px;width:" + (B.colW - 4) + "px;height:" + c.h
        + 'px"><div class="l1"><span class="nm cut">' + esc(T("{PERSON}, continued", { PERSON: label })) + "</span></div></div>";
    }
    inn.style.cssText = "width:" + Wd + "px;height:" + Hh + "px";
    inn.innerHTML = '<svg class="wires" width="' + Wd + '" height="' + Hh + '" aria-hidden="true">' + wires + '<g class="hl-g"></g>' + dots + "</svg>" + html + avs
      + '<svg class="curves" width="' + Wd + '" height="' + Hh + '" aria-hidden="true"><g class="cv"></g><g class="pv"></g></svg>';
    drawCurves(); paintSel(); paintFind(); wireBoard(); spy();
  }
  /* A change of team leader under way is a dashed curve from the person who is to take the team, to the team; out of sight of each
     other, a short hook at the team says someone is coming, and its row says who. */
  function curve(from, to) {
    if (!from || Math.abs(from.col - to.col) > 1) {
      const x = nx(to), y = PAD + to.ny, d = "M" + (x - 20) + " " + (y - 13) + "Q" + (x - 20) + " " + y + " " + (x - 7) + " " + y;
      return '<path class="c" d="' + d + '"/><path class="arrow" d="M' + (x - 12.5) + " " + (y - 4) + "L" + (x - 7) + " " + y + "L" + (x - 12.5) + " " + (y + 4) + '"/>';
    }
    const fy = PAD + from.ny, ty = PAD + to.ny, left = (q) => PAD + q.col * B.colW, dy = Math.abs(ty - fy);
    let d, ex, dir, sx;
    if (from.col === to.col) { const x = nx(to), out = Math.min(15, 7 + dy / 16); sx = x - 5; ex = x - 7; dir = 1; d = "M" + sx + " " + fy + "C" + (sx - out * 1.5) + " " + fy + " " + (ex - out * 1.5) + " " + ty + " " + ex + " " + ty; }
    else if (to.col > from.col) { sx = left(from) + B.colW - 5; ex = nx(to) - 7; dir = 1; const k = Math.max(22, (ex - sx) * 0.5); d = "M" + sx + " " + fy + "C" + (sx + k) + " " + fy + " " + (ex - k) + " " + ty + " " + ex + " " + ty; }
    else { sx = nx(from) - 5; ex = left(to) + B.colW - 5; dir = -1; const k = Math.max(22, (sx - ex) * 0.5); d = "M" + sx + " " + fy + "C" + (sx - k) + " " + fy + " " + (ex + k) + " " + ty + " " + ex + " " + ty; }
    return '<path class="c" d="' + d + '"/><circle class="from" cx="' + sx + '" cy="' + fy + '" r="2.2"/><path class="arrow" d="M' + (ex - dir * 5.5) + " " + (ty - 4) + "L" + ex + " " + ty + "L" + (ex - dir * 5.5) + " " + (ty + 4) + '"/>';
  }
  const itemOfPerson = (p) => (B && !B.open ? B.items.find((x) => (x.k === "lead" || x.k === "free") && x.p === p) || B.items.find((x) => x.k === "team" && x.t.lead === p) : null);
  const itemOfTeam = (id) => (B && !B.open ? B.items.find((x) => x.k === "team" && x.t.team === id) : null);
  function drawCurves() {
    const g = document.querySelector("#ogBoardIn .cv"), m = model();
    if (!g || !B || B.open || !m) return;
    let s = "";
    for (const t of m.teams) if (t.w) { const b = itemOfTeam(t.team); if (b && b.col >= B.from - 1 && b.col <= B.to + 1) s += curve(itemOfPerson(t.w.to), b); }
    g.innerHTML = s;
  }
  /** The curve a chosen team leader would draw, while the bubble that chooses them is open. */
  function drawPreview(team, p) {
    const g = document.querySelector("#ogBoardIn .pv");
    if (!g || !B || B.open) return;
    const b = team ? itemOfTeam(team) : null;
    g.innerHTML = b && p ? curve(itemOfPerson(p), b) : "";
  }
  /** The team or leader chosen, marked on the board with the line from a leader of several to the team. */
  function paintSel() {
    const inn = $("#ogBoardIn"), g = st();
    if (!inn || !B) return;
    if (B.open) return paintOpenSel();
    inn.querySelectorAll(".bi.sel,.bi.also").forEach((e) => { e.classList.remove("sel", "also"); if (e.hasAttribute("aria-selected")) e.setAttribute("aria-selected", "false"); });
    inn.querySelectorAll(".bav.hl").forEach((e) => e.classList.remove("hl"));
    inn.querySelectorAll(".d.hl-d").forEach((e) => e.classList.remove("hl-d"));
    const hl = inn.querySelector(".hl-g");
    if (!hl) return;
    hl.innerHTML = "";
    const sc = g.scope, s = sc && (sc.k === "team" ? itemOfTeam(sc.t) : sc.k === "lead" ? itemOfPerson(sc.p) : null);
    if (!s) return;
    inn.querySelectorAll('.bi[data-i="' + s.idx + '"],.bi[data-cont="' + s.idx + '"]').forEach((e) => { e.classList.add("sel"); if (e.hasAttribute("aria-selected")) e.setAttribute("aria-selected", "true"); });
    if (sc.k === "team") inn.querySelectorAll('.bi.xref[data-t="' + cssq(sc.t) + '"]').forEach((e) => e.classList.add("also"));
    if (s.k === "lead") B.items.forEach((x) => { if (x.b2 === s.idx && x !== s) { const e = inn.querySelector('.bi[data-i="' + x.idx + '"]'); if (e) e.classList.add("also"); } });
    const head = s.b2 >= 0 && s.b2 !== s.idx ? B.items[s.b2] : null;
    let d = "";
    if (head) for (let c = head.col; c <= s.col; c++) { const a = c > head.col ? 3 : head.ny, b = c < s.col ? B.colH - 1 : s.ny, x = PAD + c * B.colW + SPX; if (b > a) d += '<path class="hl" d="M' + x + " " + (PAD + a) + "V" + (PAD + b) + '"/>'; }
    hl.innerHTML = d;
    [s.b2, s.idx].forEach((i) => { const a = inn.querySelector('.bav[data-a="' + i + '"]'); if (a) a.classList.add("hl"); });
    const dot = inn.querySelector('.d[data-d="' + s.idx + '"]');
    if (dot) dot.classList.add("hl-d");
  }
  /** Brings an item's column into sight, drawing it first where it was not drawn. */
  function reveal(it) {
    const bd = $("#ogBoard");
    if (!it || !B || B.open || !bd) return;
    const vis = Math.max(1, Math.floor((bd.clientWidth - PAD) / B.colW)), first = Math.round(bd.scrollLeft / B.colW);
    const to = it.col < first || (bd.scrollLeft % B.colW > 2 && it.col === first) ? it.col : it.col > first + vis - 1 ? it.col - vis + 1 : first;
    if (Math.abs(to * B.colW - bd.scrollLeft) > 1) { bd.scrollLeft = to * B.colW; drawBoard(); }
  }
  /* THE SEARCH ON THE BOARD: from the second letter, what matches stands and the rest steps back; a team counts the people found on
     it. One letter would light nearly everything and say nothing. */
  let FOUND = null;
  function find(q) {
    const m = model(), f = searchFold(q), mail = f.indexOf("@") >= 0, b0 = [], b1 = [], b2 = [], per = new Map(), set = new Set();
    if (!m) return null;
    for (const p of m.live) {
      const k = p.fn.indexOf(f);
      if (k === 0) b0.push(p.person);
      else if (k > 0) (p.fn.charCodeAt(k - 1) === 32 || p.fn.charCodeAt(k - 1) === 45 ? b1 : b2).push(p.person);
      else if ((mail ? p.fa : p.f).indexOf(f) >= 0) b2.push(p.person);
      else continue;
      set.add(p.person);
    }
    for (const t of m.teams) { let n = 0; for (const x of t.members.concat(t.off)) if (set.has(x)) n++; if (n) per.set(t.team, n); }
    const teams = m.teams.filter((t) => t.f.indexOf(f) >= 0);
    return { q, people: b0.concat(b1, b2), per, set, teams };
  }
  const hiText = (text, f) => { if (!f) return esc(text); const i = searchFold(text).indexOf(f); return i < 0 ? esc(text) : esc(text.slice(0, i)) + "<mark>" + esc(text.slice(i, i + f.length)) + "</mark>" + esc(text.slice(i + f.length)); };
  function paintFind() {
    const bd = $("#ogBoard"), inn = $("#ogBoardIn"), m = model(), g = st();
    if (!bd || !inn || !B || !m) return;
    const f = g.q && g.q.length > 1 && FOUND ? searchFold(g.q) : "";
    bd.classList.toggle("finding", !!f);
    if (B.open) { inn.querySelectorAll(".pchip").forEach((e) => e.classList.toggle("miss", !!f && !FOUND.set.has(e.getAttribute("data-p")))); return; }
    inn.querySelectorAll(".bi.act").forEach((e) => {
      const x = B.items[+e.getAttribute("data-i")];
      if (!x) return;
      let hit = false;
      const nm = e.querySelector(".nm"), who = e.querySelector(".who"), n = e.querySelector(".n");
      if (x.k === "team" || x.k === "xref") {
        const t = x.t, real = x.k === "team", k = f && real ? FOUND.per.get(t.team) || 0 : 0, lead = real && !!t.lead && !!f && searchFold(nameOf(m, t.lead)).indexOf(f) >= 0, named = !!f && t.f.indexOf(f) >= 0;
        hit = named || lead || k > 0;
        if (nm) nm.innerHTML = hiText(t.name, named ? f : "");
        if (who) who.innerHTML = hiText(nameOf(m, t.lead), lead ? f : "");
        if (n && real) { n.textContent = N(k || t.size); n.classList.toggle("hit", k > 0); }
      } else { hit = !!f && searchFold(nameOf(m, x.p)).indexOf(f) >= 0; if (nm) nm.innerHTML = hiText(nameOf(m, x.p), hit ? f : ""); }
      const miss = !!f && !hit;
      e.classList.toggle("miss", miss);
      const av = inn.querySelector('.bav[data-a="' + x.idx + '"]');
      if (av) av.classList.toggle("miss", miss);
    });
  }
  /* THE SMALL ORGANISATION: there is room for everyone, so every team stands open, its people on the board. */
  function drawOpenBoard() {
    const bd = $("#ogBoard"), inn = $("#ogBoardIn"), m = model(), g = st();
    if (B.note) {
      inn.style.cssText = "";
      inn.innerHTML = !m && !g.orgSaid ? '<div class="bnote" data-og-reading><p>' + esc(T("Reading the licence's teams.")) + "</p></div>"
        : '<div class="bnote" data-og-unread><p><b>' + esc(T("The licence's teams could not be read.")) + "</b></p>"
          + '<button type="button" class="btn sm" data-act="og-again">' + esc(T("Try again")) + "</button></div>";
      return;
    }
    const W = bd.clientWidth, n = Math.max(1, Math.min(m.teams.length, Math.floor(W / 330))), gap = 14, cw = Math.floor((W - gap * (n - 1)) / n);
    let html = "";
    m.teams.forEach((t) => {
      const l = t.lead ? personOf(m, t.lead) : null;
      const sub = t.w ? '<small class="violet">' + esc(T("Waiting for {PERSON}", { PERSON: t.w.name || T("Team leader") })) + "</small>"
        : t.lead ? "<small>" + esc(l ? l.shown : T("Team leader")) + (t.o ? " " + pendHtml(t, "\u00b7 ") : "") + "</small>" : '<small class="amber">' + esc(T("No team leader")) + "</small>";
      const people = (t.lead ? [t.lead] : []).concat(t.members.filter((p) => p !== t.lead), t.off);
      html += '<div class="tcard" data-t="' + esc(t.team) + '" style="width:' + cw + 'px"><div class="th act" data-t="' + esc(t.team) + '" role="treeitem" aria-level="1" aria-selected="false" aria-expanded="true">'
        + (t.lead ? '<span class="si-av' + (t.lead === m.owner ? " own" : "") + '" aria-hidden="true">' + window.STUDIO_FACES.in("org", t.lead, esc(initials(l ? l.shown : ""))) + "</span>" : '<span class="ring big" aria-hidden="true"></span>')
        + '<span class="tt"><b>' + esc(t.name) + "</b>" + sub + '</span><span class="n">' + esc(T("people: {N}", { N: N(t.size) })) + '</span></div><div class="chips" role="group">'
        + people.map((p) => '<div class="pchip act" data-t="' + esc(t.team) + '" data-p="' + esc(p) + '" role="treeitem" aria-level="2" aria-selected="false"><span class="si-av s" aria-hidden="true">'
          + window.STUDIO_FACES.in("org", p, esc(initials(nameOf(m, p)))) + '</span><span class="cut">' + esc(nameOf(m, p)) + "</span></div>").join("") + "</div></div>";
    });
    inn.style.cssText = "width:" + W + "px";
    inn.innerHTML = html;
    const tops = new Array(n).fill(0);
    let maxH = 0;
    inn.querySelectorAll(".tcard").forEach((c) => { let k = 0; for (let j = 1; j < n; j++) if (tops[j] < tops[k] - 1) k = j; c.style.left = k * (cw + gap) + "px"; c.style.top = tops[k] + "px"; tops[k] += c.offsetHeight + gap; maxH = Math.max(maxH, tops[k]); });
    inn.style.height = maxH + "px";
    paintOpenSel(); paintFind(); wireBoard();
  }
  function paintOpenSel() {
    const inn = $("#ogBoardIn"), g = st();
    if (!inn) return;
    inn.querySelectorAll(".tcard.sel,.pchip.sel").forEach((e) => e.classList.remove("sel"));
    inn.querySelectorAll('[aria-selected="true"]').forEach((e) => e.setAttribute("aria-selected", "false"));
    if (g.scope && g.scope.k === "team") {
      const c = inn.querySelector('.tcard[data-t="' + cssq(g.scope.t) + '"]');
      if (c) { c.classList.add("sel"); c.querySelector(".th").setAttribute("aria-selected", "true"); }
      if (c && g.open) { const ch = c.querySelector('.pchip[data-p="' + cssq(g.open) + '"]'); if (ch) { ch.classList.add("sel"); ch.setAttribute("aria-selected", "true"); } }
    }
  }
  /** Which letters are in sight, and the board's edges where it runs on. */
  function spy() {
    const bd = $("#ogBoard");
    if (!bd || !B) return;
    const runs = !B.open && bd.scrollWidth > bd.clientWidth + 2;
    bd.classList.toggle("more-l", runs && bd.scrollLeft > 4);
    bd.classList.toggle("more-r", runs && bd.scrollLeft + bd.clientWidth < bd.scrollWidth - 4);
  }

  /* ---- THE KEYS AND THE POINTER ON THE BOARD (ui/row-walk.js) -----------------------------------------------------------------------
     Up and Down walk the register in its reading order, Left and Right go to the nearest row of the next column; walking chooses what
     is walked to, so its people open beside the board. Enter, or a double click, opens Change team leader on a team. */
  const rowsApi = () => window.StudioRows || null;
  function wireBoard() {
    const R = rowsApi(), inn = $("#ogBoardIn");
    if (!R || !inn || !B || B.note) return;
    R.wire(inn, { name: "og-board", rows: ".bi.act, .tcard .th.act, .pchip.act",
      key: (r) => r.getAttribute("data-i") ? "i" + (B.open ? "" : B.items[+r.getAttribute("data-i")].k) + ":" + (r.getAttribute("data-t") || r.getAttribute("data-p")) : (r.classList.contains("pchip") ? "c:" + r.getAttribute("data-t") + ":" + r.getAttribute("data-p") : "t:" + r.getAttribute("data-t")),
      choose: (r, why) => { if (why === "walk" || why === "menu") boardPick(r); },
      main: (r) => { const t = teamOfRow(r); return t && !r.classList.contains("pchip") ? () => leaderAsk(t.team, r) : null; },
      menu: (r) => boardMenu(r),
      edge: (k, r) => boardEdge(k, r) });
  }
  const teamOfRow = (r) => { const m = model(), id = r && r.getAttribute("data-t"); return m && id ? m.byTeam.get(id) || null : null; };
  /** A press or a walk onto a row of the board: its people beside it. */
  function boardPick(r) {
    const t = teamOfRow(r), p = r.getAttribute("data-p");
    if (r.classList.contains("xref")) return goTeam(t.team);
    if (r.classList.contains("pchip")) return setScope({ k: "team", t: t.team }, p);
    if (t) return setScope({ k: "team", t: t.team });
    if (p) return setScope({ k: "lead", p });
  }
  function boardEdge(k, r) {
    if (B.open || (k !== "ArrowLeft" && k !== "ArrowRight" && k !== "ArrowDown" && k !== "ArrowUp")) return null;
    const cur = B.items[+r.getAttribute("data-i")];
    if (!cur) return null;
    const ok = (x) => x && !STILL[x.k];
    let to = null;
    if (k === "ArrowLeft" || k === "ArrowRight") {
      const c = cur.col + (k === "ArrowRight" ? 1 : -1), inC = B.items.filter((x) => x.col === c && ok(x));
      to = inC.length ? inC.reduce((a, b) => (Math.abs(b.y - cur.y) < Math.abs(a.y - cur.y) ? b : a)) : null;
    } else {
      let i = cur.idx;
      do i += k === "ArrowDown" ? 1 : -1; while (i >= 0 && i < B.items.length && !ok(B.items[i]));
      to = ok(B.items[i]) ? B.items[i] : null;
    }
    if (!to) return null;
    reveal(to);
    if (to.col < B.from || to.col > B.to) { B.from = -2; drawBoard(); }
    return document.querySelector('#ogBoardIn .bi[data-i="' + to.idx + '"]');
  }

  /* ---- THE HEAD AND THE LEFT PANEL ------------------------------------------------------------------------------------------------- */
  function headHtml(m) {
    const g = st(), v = g.view, nk = !teamsKnown();
    const title = v === "people" ? T("People") : v === "leaders" ? T("Team leaders") : v === "admins" ? T("Administrators") : orgName();
    const pick = v === "org" && adminsOf().length > 1 ? '<button type="button" class="lic-pick" data-act="og-lic" aria-haspopup="listbox" aria-expanded="' + !!g.lics + '" aria-label="' + esc(T("Choose another licence"))
      + '" title="' + esc(T("Choose another licence")) + '">' + I("chevron-down") + "</button>" : "";
    const lede = !m ? "" : v === "org" ? inTurn(T("teams: {N} · team leaders: {N} · people: {N}"), [kn(m.teams.length, !nk), kn(m.leaders.size, !nk), kn(m.live.length, peopleKnown())])
      : v === "admins" ? orgName() + " · " + inTurn(T("co-administrators: {N} · invited: {N}"), [N(m.coadmins.filter((c) => c.person).length), N(m.coadmins.filter((c) => c.coadmin).length)])
        : orgName() + " · " + T("seats in use: {N} of {M}", { N: kn(m.held, Number.isFinite(m.held)), M: kn(m.of, Number.isFinite(m.of)) });
    const legend = v === "org" && m && B && !B.open ? '<span class="legend" aria-hidden="true">' + (m.teams.some((t) => !t.lead) ? '<span><span class="ring"></span>' + esc(T("no team leader")) + "</span>" : "")
      + (m.teams.some((t) => t.w) ? '<span><svg width="30" height="10" viewBox="0 0 30 10"><path d="M1 8C9 8 12 2 28 2" fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="5 4.5" stroke-linecap="round"/></svg>'
        + esc(T("change of team leader under way")) + "</span>" : "") + "</span>" : "";
    return '<header class="adm-head og-head"><div class="adm-title"><h2 id="ogTitle"><span class="og-tt">' + esc(title) + '</span>' + pick + "</h2>" + licsHtml() + '<p class="lede" data-og-lede' + (nk && v === "org" && m ? ' title="' + esc(T("The teams could not be read, so these numbers are not known.")) + '"' : "") + ">"
      + esc(lede) + '</p></div><div class="adm-side">' + legend + '<button type="button" class="btn sm" data-act="og-export"' + (canExport(m) ? "" : " disabled") + ">" + I("export") + esc(T("Export to Excel")) + "</button></div></header>";
  }
  /* THE LICENCE CHOOSER, with more than one licence administered: each by its name, the role held there and its seats. */
  const ROLE_WORDS = { owner: "Owner", coadmin: "Co-administrator", directory: "Directory administrator" };
  function licsHtml() {
    const all = adminsOf(), on = shownLic();
    if (all.length < 2 || !st().lics) return "";
    return '<ul class="adm-lics og-lics" role="listbox" aria-label="' + esc(T("Choose another licence")) + '">' + all.map((x) => "<li" + saidOn("option", on && on.licence === x.licence) + ' tabindex="0" data-act="og-lic-pick" data-v="' + esc(x.licence)
      + '"><span class="ax-tt"><b>' + esc(x.name || T("Organisation not named")) + "</b><small>" + esc(T(ROLE_WORDS[x.role] || "Owner")) + '</small></span><span class="dim">' + esc(T("{K} of {N}", { K: N(x.held), N: N(x.of) })) + "</span></li>").join("") + "</ul>";
  }
  function railHtml(m) {
    const g = st(), v = g.view, sc = g.scope, need = m ? needs(m) : [], selTeam = sc && sc.k === "team" ? sc.t : "";
    const onNeed = need.some((x) => x.t && x.t.team === selTeam);
    const place = (id, on, icon, label, n) => "<a" + saidOn("page", on) + ' tabindex="0" data-act="og-view" data-v="' + id + '"><span class="rl">' + I(icon) + esc(label) + "</span>" + (n === "" ? "" : '<span class="num">' + n + "</span>") + "</a>";
    const admins = m ? (m.owner ? 1 : 0) + m.coadmins.filter((c) => c.person).length : 0, notes = m ? (m.org.lapsed || []).length + (m.org.notes || []).length : 0;
    let h = '<div class="rail-in og-rail"><div class="grp">' + esc(T("Administration")) + "</div>"
      + place("org", v === "org" && !onNeed, "administration", T("Organisation"), m && teamsKnown() ? esc(N(m.teams.length)) : "")
      + place("people", v === "people", "user", T("People"), peopleKnown() ? esc(N(m.live.length)) : "")
      + place("leaders", v === "leaders", "key", T("Team leaders"), m && teamsKnown() ? esc(N(m.leaders.size)) : "")
      + (managed() ? "" : place("admins", v === "admins", "verified", T("Administrators"), m ? (notes ? '<i class="dot" aria-hidden="true"></i>' : "") + esc(N(admins)) : ""));
    if (managed()) h += '<p class="rail-note">' + esc(T("This licence follows your company's Microsoft sign-in. Seats and roles are shown here and changed there.")) + "</p>";
    if (need.length) h += '<div class="grp">' + esc(T("Needs a decision")) + "</div>" + need.map((x) => "<a" + saidOn("page", !!(x.t && x.t.team === selTeam), "need") + ' tabindex="0" data-act="og-need" data-v="' + esc(x.t ? x.t.team : x.go) + '"'
      + (x.say ? ' title="' + esc(x.say) + '"' : "") + '><span class="rl"><span class="ring" aria-hidden="true"></span><span class="cut">' + esc(x.label) + '</span></span><span class="why">' + esc(x.why) + "</span></a>").join("");
    const seen = m && Number.isFinite(m.held) && Number.isFinite(m.of), ov = m && over(m);
    h += '</div><div class="rail-foot"><a class="seats' + (ov ? " over" : "") + '" tabindex="0" data-act="og-view" data-v="people"><span class="rl">' + I("licence") + esc(T("Seats")) + '</span><span class="num">'
      + esc(seen ? T("{K} of {N}", { K: N(m.held), N: N(m.of) }) : m ? T("not known") : "") + '</span><span class="meter' + (ov ? " over" : "") + '" aria-hidden="true"><i style="width:' + (seen && m.of > 0 ? Math.min(100, (100 * m.held) / m.of).toFixed(1) : 0) + '%"></i></span></a></div>';
    return h;
  }
  function paintRail() {
    const rail = $("#rail");
    if (!rail) return;
    const was = rail.querySelector(".rail-in"), top = was ? was.scrollTop : 0;
    rail.innerHTML = railHtml(model());
    const inn = rail.querySelector(".rail-in");
    if (inn) inn.scrollTop = top;
    const R = rowsApi();
    if (R) R.wire(rail, { name: "og-rail", rows: "a[data-act]", key: (r) => r.getAttribute("data-act") + ":" + r.getAttribute("data-v"), main: (r) => () => r.click(), opens: () => true,
      edge: (k) => (k === "ArrowRight" ? (st().view === "org" ? $("#ogBoard [data-rw][tabindex=\"0\"]") : $("#ogList [tabindex=\"0\"]")) : null) });
  }

  /* ---- THE PANE: the head of what is chosen, then the People list -------------------------------------------------------------------- */
  const icon = (glyph, words, act) => '<button type="button" class="ibtn" data-act="' + act + '" title="' + esc(words) + '" aria-label="' + esc(words) + '">' + I(glyph) + "</button>";
  /** Whether the viewer may change this team's leader: "" yes, a sentence why not. */
  function leaderWhy(m, t) {
    if (!managed() && asOf() === "coadmin" && t.lead && t.lead === m.owner) return T("Only the owner changes the team leader of a team the owner leads.");
    return adminAs() || managed() ? "" : null;
  }
  /* THE OTHER DOMAINS AN INVITATION MAY BE EMAILED TO, one field, domains separated by commas, where the service gives the list (never where the
     seats follow Entra). Saved as the field is left or Enter pressed; what was typed stands until the service takes it. */
  function domainsHtml(m) {
    const g = st(), list = m.org.inviteDomains;
    if (!Array.isArray(list) || managed()) return "";
    return '<label class="lbl" for="ogDomains">' + esc(T("Other domains that can be invited")) + '</label><span class="dom"><input class="field" id="ogDomains" type="text" spellcheck="false" autocomplete="off" maxlength="4000" value="'
      + esc(g.domTyped != null ? g.domTyped : list.join(", ")) + '"' + (g.domBusy ? " disabled" : "") + "><small>" + esc(T("The organisation's own domains are always allowed.")) + "</small></span>";
  }
  async function domainsSave(el) {
    const g = st();
    if (!API || !API.licenceInviteDomains || g.domBusy) return;
    const typed = el.value;
    Object.assign(g, { domBusy: true, domSaid: null, domTyped: typed });
    redraw();
    let r = null;
    try { r = await API.licenceInviteDomains(typed, shownRef()); } catch (e) { r = { error: String((e && e.message) || e) }; }
    g.domBusy = false;
    if (r && !r.error) {
      g.domTyped = null;
      if (g.data && g.data.org) g.data.org.inviteDomains = r.inviteDomains;
    } else g.domSaid = errOf(r);
    redraw();
  }
  document.addEventListener("input", (e) => { if (e.target && e.target.id === "ogDomains") st().domTyped = e.target.value; });
  document.addEventListener("change", (e) => { if (e.target && e.target.id === "ogDomains") domainsSave(e.target); });
  /* WHOSE FIGURES TEAM LEADERS SEE, the licence shown's choice as org/teams gives it: everyone this page is for chooses it, the directory's
     administrator too. */
  function statsHtml(m) {
    if (typeof m.org.statsPeople !== "boolean") return "";
    const label = T("Statistics team leaders see"), each = T("Whole team and each person"), team = T("Whole team only"), on = m.org.statsPeople;
    const radio = (v, words) => '<span class="radio' + (v === on ? " on" : "") + '" role="radio" aria-checked="' + (v === on) + '" tabindex="' + (v === on ? "0" : "-1") + '" data-act="og-stats" data-v="' + (v ? "on" : "off") + '">' + esc(words) + "</span>";
    return '<span class="lbl">' + esc(label) + '</span><span role="radiogroup" class="who" data-og-stats aria-label="' + esc(label) + '">' + radio(true, each) + radio(false, team) + "</span>";
  }
  /* A choice shows at once as the service confirms it; refused, it stands as it was with why under it, and where no answer came it is read again. */
  async function statsSet(v) {
    const g = st(), m = model();
    if (!API || !API.licenceStatsPeople || !m || g.statsBusy || m.org.statsPeople === v) return;
    Object.assign(g, { statsBusy: true, statsSaid: null });
    let r = null;
    try { r = await API.licenceStatsPeople(v, shownRef()); } catch { r = null; } finally { g.statsBusy = false; }
    if (r && !r.error) {
      if (r.lic && !r.lic.error) { S.lic = r.lic; core.whoTurned(); }
      if (g.data && g.data.org) g.data.org = Object.assign({}, g.data.org, { statsPeople: r.statsPeople });
    } else if (!r || (r.said && r.said.why === "unknown")) g.statsSaid = (await readAfter(false)) ? ADM.notConfirmed("") : ADM.notRead();
    else g.statsSaid = errOf(r) || T("Cannot reach the licence service.");
    redraw();
    const now = document.querySelector('#main [data-og-stats] [aria-checked="true"]');
    if (now && (!document.activeElement || document.activeElement === document.body)) now.focus({ preventScroll: true });
  }
  /* WHO MAY TAKE A SEAT, and what waits on the seats, over everyone's list in the place the list leaves for the page: the list draws the
     seats line itself. */
  function whoHtml(m) {
    const ask = asking(), now = ask && (S.switchPick === "on" || S.switchPick === "off") ? S.switchPick : S.lic && S.lic.orgDesks ? "on" : "off";
    const radio = (v, words) => '<span class="radio' + (v === now ? " on" : "") + '" role="radio" aria-checked="' + (v === now) + '" tabindex="' + (v === now ? "0" : "-1") + '" data-act="' + (ask ? "switch-pick" : "lic-switch") + '" data-v="' + v + '">' + esc(words) + "</span>";
    /* Whom that choice leaves out, where the company's directory may hold others. */
    const guests = now === "on" && whoOn() && S.lic.signinDirectory === true;
    const who = managed() ? esc(T("Anyone your company's Microsoft sign-in allows"))
      : whoOn() ? '<span role="radiogroup" class="who" aria-label="' + esc(T("Who may take a seat")) + '">' + radio("off", T("People a team leader adds")) + radio("on", T("Anyone at the company")) + "</span>"
        : esc(S.lic && S.lic.orgDesks ? T("Anyone at the company") : T("People a team leader adds"));
    let h = '<div class="ph-lic" data-og-licence><span class="lbl">' + esc(T("Who may take a seat")) + "</span>" + (guests ? '<span class="dom">' + who + "<small data-og-guests>" + esc(T("Guests and people from other companies in the Microsoft directory get a seat once a team leader accepts them.")) + "</small></span>" : who) + domainsHtml(m) + statsHtml(m) + "</div>"
      + (st().domSaid ? '<p class="vb-said ph-note" data-domains-refused>' + esc(saidText(st().domSaid)) + "</p>" : "")
      + (S.licSwitchSaid ? '<p class="vb-said ph-note" data-switch-refused>' + esc(saidText(S.licSwitchSaid)) + "</p>" : "")
      + (st().statsSaid ? '<p class="vb-said ph-note" data-stats-refused>' + esc(saidText(st().statsSaid)) + "</p>" : "");
    if (over(m) && !managed()) h = '<div class="ph-fact amber" data-og-over><span class="ring" aria-hidden="true"></span><span class="tt"><b>' + esc(T("More seats are in use than bought: {N} of {M}", { N: N(m.held), M: N(m.of) }))
      + "</b><small>" + esc(T("Release {N} here, or buy more in Settings, Account. Otherwise the service keeps the owner, the people chosen to stay and then those seated longest.", { N: N(m.held - m.of) })) + "</small></span></div>" + h;
    if (ask) h += '<div class="ph-fact violet" data-og-ask><span class="ring v" aria-hidden="true"></span><span class="tt"><b>' + esc(T("Who may take a seat is asked once, when the licence arrives")) + "</b><small>"
      + esc(T("Choose above, or keep the choice as it stands. It can be changed at any time.")) + '</small></span><button type="button" class="btn sm go" data-act="switch-ask">' + esc(T("Keep this choice")) + "</button></div>";
    return h;
  }
  /* AN OWNER WHO DOES NOT SIGN IN, as the service tells a co-administrator alone: the button to ask for the ownership, or the request that stands,
     whose it is, when it passes and how its email went. */
  function awayHtml(o) {
    const q = o.request, day = (d) => ADM.dayOf(d).replace(/ /g, "\u00a0");
    if (!o.away || asOf() !== "coadmin") return "";
    const row = (b, small, act) => '<div class="ph-fact amber" data-og-away><span class="ring" aria-hidden="true"></span><span class="tt"><b>' + esc(b) + "</b><small>" + esc(small) + "</small></span>" + act + "</div>";
    const head = T("The owner has not signed in for {N} days", { N: N(o.away.days) });
    if (!q) return row(head, T("A co-administrator can ask for ownership. The owner then has 7 days to sign in and keep it."),
      '<button type="button" class="btn sm" data-act="og-act" data-v="request" data-og-anchor="request"' + (st().busy ? " disabled" : "") + ">" + esc(T("Request ownership")) + "</button>");
    const v = { PERSON: q.name || q.address || T("Co-administrator"), ASKED: day(q.asked), ENDS: day(q.ends) };
    /* An email still to go: no day to name, since the owner's days start once it does. */
    if (q.mail !== "sent") return row(head, (q.you ? T("This account asked for ownership on {ASKED}.", v) : T("{PERSON} asked for ownership on {ASKED}.", v)) + " "
      + T("The email to the owner may not have been sent, so the 7 days have not started. Etiuda tries again each day."), "");
    return row(head, (q.you ? T("This account asked for ownership on {ASKED}. It passes to this account after {ENDS}, unless the owner signs in first.", v)
      : T("{PERSON} asked for ownership on {ASKED}. It passes to them after {ENDS}, unless the owner signs in first.", v)) + " "
      + T("The owner was emailed."), "");
  }
  /* ADMINISTRATORS, over their list: a licence with no owner, what was taken over or lapsed, then Add a co-administrator. */
  function adminsHead(m) {
    const A1 = ADM, o = m.org;
    const lapsed = (Array.isArray(o.lapsed) ? o.lapsed : []).map((x) => {
      const said = x.to ? T("The transfer to {PERSON} lapsed: they did not open Studio within 30 days.", { PERSON: x.name || x.address || T("Co-administrator") })
        : x.address ? T("{ADDRESS} was not added: nobody signed in with it as a work account or Gmail within 30 days.", { ADDRESS: x.address })
          : x.coadmin && x.at ? T("A co-administrator address added on {DATE} lapsed: nobody signed in with it as a work account or Gmail within 30 days.", { DATE: A1.dayOf(x.at, -A1.ADDRESS_DAYS) }) : "";
      return said ? '<p class="ph-note og-box" data-og-lapsed="' + esc(x.lapse) + '"><span>' + esc(said) + '</span><button type="button" class="linkb" data-act="og-dismiss" data-v="' + esc(x.lapse) + '"' + (st().busy ? " disabled" : "") + ">" + esc(T("Close")) + "</button></p>" : "";
    }).join("");
    const notes = (Array.isArray(o.notes) ? o.notes : []).map((x) => '<p class="ph-note og-box" data-og-note="' + esc(x.note) + '"><span>'
      + esc(x.name || x.address ? A1.saidByDay((DATE) => T("{PERSON} took ownership of the licence on {DATE}, because the previous owner's account was deleted.", { PERSON: x.name || x.address, DATE }), x.at)
        : A1.saidByDay((DATE) => T("A co-administrator took ownership of the licence on {DATE}, because the previous owner's account was deleted.", { DATE }), x.at))
      + '</span><button type="button" class="linkb" data-act="og-dismiss" data-v="' + esc(x.note) + '"' + (st().busy ? " disabled" : "") + ">" + esc(T("Close")) + "</button></p>").join("");
    const take = o.noOwner === true && asOf() === "coadmin" ? '<div class="ph-fact amber" data-og-take><span class="ring" aria-hidden="true"></span><span class="tt"><b>' + esc(T("This licence has no owner")) + "</b><small>"
      + esc(T("The owner's account was deleted. Any co-administrator can take ownership.")) + '</small></span><button type="button" class="btn sm go" data-act="og-act" data-v="take" data-og-anchor="take"' + (st().busy ? " disabled" : "") + ">" + esc(T("Take ownership")) + "</button></div>" : "";
    const add = adminAs() ? '<div class="og-admin-btns"><button type="button" class="btn sm" data-act="og-act" data-v="co-add" data-og-anchor="co-add" aria-expanded="false">' + I("add") + esc(T("Add a co-administrator")) + "</button></div>" : "";
    return take + awayHtml(o) + notes + lapsed + add;
  }
  /** What the list is asked to show, by the brief's join: scope is null for everyone, "admins", a team id, "none" or a leader. */
  function listScope() {
    const g = st();
    if (g.view === "admins" && !g.q) return "admins";
    if (g.q || g.view !== "org") return null;
    const sc = g.scope;
    return !sc ? null : sc.k === "team" ? sc.t : sc.k === "lead" ? sc.p : sc.k === "none" ? "none" : null;
  }
  /** Whether the pane stands beside the board, or alone across the page; set before the board is laid, which measures what is left. */
  function frame(roomy) {
    const pane = $("#ogPane"), stage = $("#ogStage"), m = model(), g = st();
    if (!pane || !stage) return false;
    const shown = !!m && (g.view !== "org" || !!g.scope || !!g.q || !!roomy);
    pane.hidden = !shown;
    stage.classList.toggle("full", shown && (g.view !== "org" || g.full));
    return shown;
  }
  /** Lays the board for the stage as it stands, and again when a board that fills little of it leaves room for everyone's list. */
  function lay() {
    frame(false);
    layBoard();
    if (B && B.roomy && $("#ogPane").hidden) { frame(true); layBoard(); }
  }
  function paintPane() {
    const pane = $("#ogPane");
    if (!pane) return;
    const shown = frame(B && B.roomy);
    if (!shown) return;
    if (!$("#ogList")) pane.innerHTML = '<div class="og-list" id="ogList"></div>';
    drawList();
  }
  const listNow = () => window.orgPeople || null;
  /* The list keeps one element across redraws, so its rows keep focus and its scroll; the page fills the two places it leaves: what
     stands over everyone (who may take a seat), and the pane's own buttons. */
  function drawList() {
    const el = $("#ogList"), m = model(), g = st(), L = listNow();
    if (!el || !m || !L) return;
    const scope = listScope();
    const slots = L.draw(el, { org: m.org, people: m.ppl, unread: !!g.peopleSaid, scope, q: g.q, asked: g.asked, busy: !!g.busy, byDay: ADM.saidByDay, ownerName: isOwnerAs() && S.lic && typeof S.lic.accountName === "string" ? S.lic.accountName.trim() : "", act: listAct, open: listOpen, said: listSaid, place: g.view !== "org", face: (p, inner) => window.STUDIO_FACES.in("org", p, inner), faceVer: window.STUDIO_FACES.ver, listed: (n) => { const b = $('#main [data-act="og-export"]'); if (b && st().view !== "org") b.disabled = !n; }, save: API && API.orgExport ? listSave : undefined }) || {};
    /* Team leaders is everyone, filtered to them, through the list's own filter. */
    const want = g.view === "leaders" ? "leaders" : "all";
    if (L.model && (L.model.filter === "leaders") !== (want === "leaders")) L.filter(want);
    if (slots.head) slots.head.innerHTML = scope === "admins" ? adminsHead(m) : scope == null && !g.q ? whoHtml(m) : "";
    if (slots.tools) slots.tools.innerHTML = g.q ? icon("close", T("Clear the search"), "og-find-clear")
      : g.view === "org" && g.scope ? icon(g.full ? "collapse" : "expand", g.full ? T("Show the organisation beside the list") : T("Use the whole width"), "og-full") + icon("close", T("Close"), "og-close") : "";
  }
  let savedAt = null;
  /* Export through the shell's own save dialog: the name written is said, a cancelled dialog says nothing, a refusal is said as it came. */
  async function listSave(o) {
    let r = null;
    savedAt = pressed;
    try { r = await API.orgExport(o.bytes, o.name, T("Export to Excel"), T("Excel workbook")); } catch { r = null; }
    if (r && typeof r.file === "string" && !r.error) return r.file.split(/[\\/]/).pop();
    if (r && errOf(r)) note(saidText(errOf(r)), savedAt);
    return null;
  }
  function listSaid(o) { if (o && Number.isFinite(o.n)) note(o.n === 1 ? T("1 person written to {FILE}", { FILE: String(o.file || "") }) : T("{N} people written to {FILE}", { N: N(o.n), FILE: String(o.file || "") }), savedAt); }
  /* EXPORT TO EXCEL IN THE PAGE'S HEAD writes what the page shows: every team on Organisation, the administrators on theirs, and on People
     and Team leaders those listed, or those chosen among them. */
  const admins = (m) => (m.owner ? [m.owner] : []).concat(m.coadmins.filter((c) => c.person).map((c) => c.person));
  const canExport = (m) => !!m && (st().view === "org" ? teamsKnown() && m.teams.length > 0 : peopleKnown() && (st().view === "admins" ? admins(m) : m.live).length > 0);
  async function pageExport() {
    const m = model(), g = st(), L = listNow();
    if (!L || !canExport(m)) return;
    if (g.view === "people" || g.view === "leaders") return L.export();
    L.prepare({ org: m.org, people: m.ppl || [] });
    let label = T("Administrators"), rows = null, widths = null;
    if (g.view === "org") {
      label = T("Teams"); widths = [44, 32, 9, 34];
      const by = new Intl.Collator(lang() === "pl" ? "pl" : "en", { numeric: true });
      rows = [[T("Team"), T("Team leader"), T("People"), T("Change of team leader")]].concat(m.teams.slice().sort((a, b) => by.compare(a.label, b.label))
        .map((t) => [t.label, t.lead ? nameIs(t.lead) : "", t.size, t.w ? T("Waiting for {PERSON}", { PERSON: t.w.name || nameIs(t.w.to) }) : ""]));
    } else rows = L.model.exportRows(admins(m)).concat(m.coadmins.filter((c) => c.person && !m.P.has(c.person)).map((c) => [c.name || "", c.address || "", "", T("Co-administrator"), "", "", T("Uses no seat")]));
    const file = await listSave(L.book(label, rows, widths)), n = rows.length - 1;
    if (!file) return;
    if (g.view === "org") note(n === 1 ? T("1 team written to {FILE}", { FILE: file }) : T("{N} teams written to {FILE}", { N: N(n), FILE: file }), savedAt);
    else listSaid({ file, n });
  }

  /* ---- PAINTING ------------------------------------------------------------------------------------------------------------------- */
  function pageHtml() {
    const m = model(), g = st();
    const unread = g.orgSaid ? "" : g.peopleSaid && !g.view ? "" : "";
    return headHtml(m) + unread + '<div class="stage" id="ogStage"><div class="board" id="ogBoard" role="tree" aria-label="' + esc(T("Organisation")) + '"><div class="board-in" id="ogBoardIn"></div></div>'
      + '<aside class="pane" id="ogPane" hidden></aside></div><div id="ogLayer"></div><p class="og-said" id="ogSaid" aria-live="polite"></p>';
  }
  function orgPaint() {
    onScreen("admin");
    const main = $("#main");
    if (!main) return;
    const bd0 = $("#ogBoard"), left = bd0 ? bd0.scrollLeft : 0;
    main.innerHTML = pageHtml();
    lay();
    const bd = $("#ogBoard");
    if (bd) bd.scrollLeft = left;
    drawBoard(); paintPane(); paintRail(); paintAct();
  }
  /** The board, the head and the panel again for what was read, the pane with them. */
  function redraw() {
    if (S.screen !== "admin") return;
    if (!$("#ogStage")) return orgPaint();
    const head = $("#main .og-head");
    if (head) head.outerHTML = headHtml(model());
    lay(); drawBoard(); paintPane(); paintRail(); paintAct();
  }

  /* ---- MOVING ABOUT ----------------------------------------------------------------------------------------------------------------- */
  function setScope(sc, open) {
    const g = st();
    g.scope = sc; g.open = open || null;
    if (!sc && g.view === "org") g.full = false;
    const was = $("#ogPane") && $("#ogPane").hidden;
    if (was !== !frame(B && B.roomy)) { lay(); drawBoard(); } else paintSel();
    paintPane(); paintRail();
  }
  /** Organisation in front, its heading, panel and board drawn together, before a row on the board is shown. */
  function toBoard() {
    const g = st();
    if (g.q) findClear(true);
    if (g.view === "org" && !g.full) return;
    g.view = "org"; g.full = false; g.scope = null; g.open = null;
    redraw(); /* plant:og-board-whole */
  }
  function goTeam(id) {
    toBoard();
    const it = itemOfTeam(id);
    if (it) reveal(it);
    setScope({ k: "team", t: id });
    const row = it ? document.querySelector('#ogBoardIn .bi[data-i="' + it.idx + '"]') : document.querySelector('#ogBoardIn .th[data-t="' + cssq(id) + '"]');
    if (row && rowsApi()) rowsApi().stop(row);
  }
  function goLead(p) {
    toBoard();
    const it = itemOfPerson(p);
    if (it) reveal(it);
    setScope({ k: "lead", p });
  }
  function setView(v) {
    const g = st();
    if (g.q) findClear(true);
    g.view = v; g.full = v !== "org"; g.scope = null; g.open = null;
    redraw();
  }
  function findClear(keep) {
    const g = st();
    g.q = ""; FOUND = null;
    const q = $("#q");
    if (q) q.value = "";
    const box = document.querySelector("#chrome [data-bar]");
    if (box) { box.classList.remove("has"); const x = box.querySelector(".qclr"); if (x) x.disabled = true; }
    if (!keep) { paintFind(); paintPane(); }
  }
  /** The bar's words on the page: the board marks what matches, and the list beside it shows the people found. */
  function orgBarInput(v) {
    const g = st(), q = String(v || "").trim();
    g.q = q;
    FOUND = q ? find(q) : null;
    if (q && g.view === "admins") g.view = "people";
    paintFind(); paintPane(); paintRail();
    const said = $("#ogSaid");
    if (said) said.textContent = FOUND ? T("people: {N}", { N: N(FOUND.people.length) }) + " · " + T("teams: {N}", { N: N(FOUND.teams.length) }) : "";
    if (FOUND && B && !B.open && g.view === "org") { const hit = B.items.find((x) => !STILL[x.k] && ((x.t && (x.t.f.indexOf(searchFold(q)) >= 0 || FOUND.per.has(x.t.team))))); if (hit) { reveal(hit); paintFind(); } }
  }
  const barWords = () => st().q || "";

  /* ---- READING ---------------------------------------------------------------------------------------------------------------------
     The teams come first and the board stands on them; the people follow, and the counts and the list wait for them. Either may fail
     alone: what failed says so, and Try again reads it. Only the latest read lands. */
  let reads = 0;
  /* Whose reads the page holds: the licence shown, the way in and the account. What was read for another is never shown, even while reading. */
  const readKey = () => JSON.stringify([shownRef() || "", (S.lic && S.lic.by) || "", (S.lic && typeof S.lic.accountName === "string" && S.lic.accountName) || ""]);
  function keepFor() {
    const g = st(), k = readKey();
    if (g.key === k) return;
    Object.assign(g, { key: k, data: null, orgSaid: null, peopleSaid: null, scope: null, open: null, act: null, notes: [], q: "", asked: new Set(), view: "org", domTyped: null, domSaid: null, statsSaid: null });
    FOUND = null;
  }
  async function orgLoad(which) {
    keepFor();
    const n = ++reads, g = st();
    const ask = (call) => Promise.resolve().then(call).catch(() => null);
    const pp = which === "org" ? null : ask(() => (API && API.licencePeople ? API.licencePeople() : null));
    if (which !== "people") {
      const r = await ask(() => (API && API.licenceOrg ? API.licenceOrg() : null));
      if (n !== reads) return;
      if (r && r.org && !r.reason) { g.data = Object.assign({}, g.data, { org: r.org }); g.orgSaid = null; }
      else { g.orgSaid = (r && (r.said || r.reason || r.error)) || "unread"; if (!g.data) g.data = null; }
      redraw();
    }
    if (!pp) return;
    const t0 = performance.now(), q = await pp;
    if (n !== reads) return;
    if (q && Array.isArray(q.people) && !q.reason) { g.data = Object.assign({}, g.data, { people: q.people }); g.peopleSaid = null; }
    else g.peopleSaid = (q && (q.said || q.reason || q.error)) || "unread";
    if (g.q) FOUND = find(g.q);
    g.peopleMs = performance.now() - t0;
    redraw();
    /* Drawn whichever read is newest by then: what is kept is what the last list named. */
    window.STUDIO_FACES.load("org").then((changed) => { if (changed) redraw(); }); /* plant:faces-org-load */
    /* The list is indexed in the first idle moment where it is not shown yet, so the first search or People opens without it. */
    if (!$("#ogList") && !g.peopleSaid) (window.requestIdleCallback || setTimeout)(() => { const L = listNow(), m = model(); if (L && L.prepare && m && m.ppl && !$("#ogList")) L.prepare({ org: m.org, people: m.ppl }); });
  }

  /* ---- THE ACTS ----------------------------------------------------------------------------------------------------------------------
     Each is one violet bubble hung from what was pressed, as today's tab hangs it: Change team leader on a team, Sign out everywhere,
     Release seat and Remove from licence on one person or several, and the administrators' own acts. Each says before Confirm who it
     leaves out and why, and only the people it names are sent. On several people it goes in the parts the licence names, one after
     another; the bubble counts them, and can stop between two parts. */
  const busyTeam = (id) => !!(st().busyTeams && st().busyTeams[id]);
  const pOf = (p) => { const m = model(); return m ? personOf(m, p) : null; };
  const coOf = (p) => { const m = model(); return m ? m.coadmins.find((c) => c && c.person === p) || null : null; };
  const nameIs = (p) => { const x = pOf(p); if (x) return x.shown; const c = coOf(p); return c ? c.name || c.address || "" : ""; };
  const youAre = (p) => { const m = model(); return !!m && !!m.you && p === m.you; };
  /** Why an act leaves a person out, or "" where it may be done: the service keeps the same people, this only says so first. */
  function may(kind, p, team) {
    const m = model();
    if (!m) return "unread";
    if (TEAM_ACT[kind]) return mayTeam(m, kind, p, team);
    if (!(adminAs() || (managed() && kind === "signout"))) return "role";
    if (p === m.owner) return "owner";
    if (youAre(p)) return "you";
    if (kind === "remove" && isCoadmin(m, p)) return "coadmin";
    if (kind === "release") { const x = pOf(p); if (!x || x.seat !== "held") return "released"; }
    return "";
  }
  /* THE PEOPLE OF A LEADER'S TEAM. Each act is an order the service keeps and that team leader's Studio completes when it next opens. Someone is
     added only while on no team, and moved or taken off from the team named. A co-administrator changes no team the owner leads. */
  const TEAM_ACT = { "team-add": "add", "team-move": "move", "team-off": "off" };
  const orderAt = (x, team) => (x && x.orders.find((o) => o && o.team === team)) || null;
  const ownersAlone = (m, t) => asOf() === "coadmin" && !!t && !!t.lead && t.lead === m.owner;
  function mayTeam(m, kind, p, team) {
    const x = pOf(p), t = team ? m.byTeam.get(team) : null;
    if (!adminAs() && !managed()) return "role";
    if (!x) return "gone";
    if (asOf() === "coadmin" && p === m.owner) return "owner";
    if (kind === "team-add") return x.teams.length || x.leads.length ? "on-team" : "";
    if (!t || !t.lead || ownersAlone(m, t)) return "role";
    if (t.lead === p) return "leads";
    return orderAt(x, team) ? "waits" : x.teams.indexOf(team) < 0 ? "off-team" : "";
  }
  /** Names in a sentence: all of up to seven, else the first six and the count of the rest ("Ada Lark, Ben Moss and 4 more"), never "and 1 more". */
  const nameList = (all) => (all.length > 7 ? all.slice(0, 6).join(", ") + " " + T("and {N} more", { N: N(all.length - 6) }) : all.join(", "));
  /** Why the service or this page left people out of an order, each reason once with the names it holds for; "" where nobody was. The service has one
      word, on-team, for two things about a move into `into`; the person's teams, read again after the act, tell which. */
  function teamOutWords(kind, why, names, team, into) {
    const m = model(), by = new Map(), bits = [], to = m && kind === "team-move" && into ? m.byTeam.get(into) : null;
    const onTeam = (p) => { const on = (pOf(p) || {}).teams || []; return on.indexOf(into) >= 0 ? "on-into" : to.lead && on.some((id) => id !== team && (m.byTeam.get(id) || {}).lead === to.lead) ? "on-led" : ""; };
    why.forEach((r, p) => { const w = r === "on-team" && to ? onTeam(p) : r; by.set(w, (by.get(w) || []).concat(nameIs(p) || (names && names[p]) || T("Team member"))); });
    by.forEach((all, w) => {
      const PEOPLE = nameList(all), TEAM = teamLabel(team);
      bits.push(w === "gone" ? (all.length === 1 ? T("{PERSON} is no longer on this licence", { PERSON: PEOPLE }) : T("{N} are no longer on this licence", { N: N(all.length) }))
        : w === "owner" ? T("{PERSON} is the owner", { PERSON: PEOPLE })
        : w === "leads" ? T("{PEOPLE}: team leader of {TEAM}", { PEOPLE, TEAM })
        : w === "waits" ? T("{PEOPLE}: a change in {TEAM} is already waiting", { PEOPLE, TEAM })
        : w === "on-into" ? T("{PEOPLE}: already on {TEAM}", { PEOPLE, TEAM: to.label })
        : w === "on-led" ? T("{PEOPLE}: already on another team {LEADER} leads", { PEOPLE, LEADER: nameIs(to.lead) || T("Team leader") })
        : w === "on-team" ? T("{PEOPLE}: already on a team, so can only be moved", { PEOPLE })
        : w === "off-team" ? T("{PEOPLE}: no longer on {TEAM}", { PEOPLE, TEAM })
        : w === "done" ? T("{PEOPLE}: the change is already completed", { PEOPLE })
        : w === "since" ? T("{PEOPLE}: a later change has been made", { PEOPLE })
        : w === "moving" ? T("{PEOPLE}: the previous team is changing its team leader", { PEOPLE })
        : w === "ended" ? T("{PEOPLE}: the previous team no longer exists", { PEOPLE })
        : T("{PEOPLE}: the licence service did not make this change", { PEOPLE }));
    });
    return bits.length ? T("Left out: {LIST}.", { LIST: bits.join("; ") }) : "";
  }
  const outP = (words) => (words ? '<p class="vb-out vb-dim" data-og-left-out>' + esc(words) + "</p>" : "");
  /** "Left out: ..." for whom may() kept, and for those the service said are no longer on this licence. */
  function leftOutLine(kind, out, gone, names) {
    const m = model(), bits = [];
    if (m && out.indexOf(m.owner) >= 0) bits.push(T("{PERSON} is the owner", { PERSON: nameIs(m.owner) }));
    if (out.some((p) => youAre(p) && p !== (m && m.owner))) bits.push(T("this is your own account"));
    if (kind === "remove") out.filter((p) => may("remove", p) === "coadmin").forEach((p) => bits.push(T("{PERSON} is a co-administrator", { PERSON: nameIs(p) })));
    const rel = kind === "release" ? out.filter((p) => may("release", p) === "released").length : 0;
    if (rel) bits.push(rel === 1 ? T("1 seat is released already") : T("{N} seats are released already", { N: N(rel) }));
    if (gone && gone.length === 1) bits.push(T("{PERSON} is no longer on this licence", { PERSON: nameIs(gone[0]) || (names && names[gone[0]]) || T("Team member") }));
    else if (gone && gone.length > 1) bits.push(T("{N} are no longer on this licence", { N: N(gone.length) }));
    return bits.length ? '<p class="vb-out vb-dim" data-og-left-out>' + esc(T("Left out: {LIST}.", { LIST: bits.join("; ") })) + "</p>" : "";
  }
  /** How many may be signed out, or have their team changed, at once where Studio keeps no sign-in to the work account: the service's own number, or none. */
  const mostOf = (kind) => { const m = model(); return (kind === "signout" || kind === "team-withdraw" || TEAM_ACT[kind]) && managed() && m && Number.isFinite(m.org.most) && m.org.most > 0 ? m.org.most : 0; };
  const partOf = (kind) => { const m = model(), n = m && m.org.parts ? Number(m.org.parts[kind === "team-withdraw" || TEAM_ACT[kind] ? "people" : kind]) : NaN; return Number.isSafeInteger(n) && n > 0 ? n : 25; };
  const SEVERAL = { signout: 1, release: 1, remove: 1, "team-add": 1, "team-move": 1, "team-off": 1 };

  /** A control as a selector that finds it again once a paint has replaced it: the list's by its act, the page's by its act and whom it is on. */
  const keyOf = (el) => {
    const at = (n) => (el.hasAttribute(n) ? "[" + n + '="' + cssq(el.getAttribute(n)) + '"]' : "");
    return el.hasAttribute("data-op") && el.closest("#ogList") ? "#ogList " + at("data-op") + at("data-act-name") + at("data-team") + ":not([disabled])"
      : el.hasAttribute("data-act") && el.closest("#main") ? "#main " + at("data-act") + at("data-v") + at("data-p") + ":not([disabled])" : "";
  };
  /** An act opened on what was pressed: `from` is an anchor's key on this page, or the element pressed in the list. */
  function actOpen(kind, from, o) {
    const g = st();
    if (g.act && g.act.run) return;
    /* A note standing where another act opens waits its turn again. */
    const over = (next) => { if (g.act && g.act.kind === "note") g.notes.unshift(g.act); g.act = next; };
    const a = Object.assign({ kind, anchor: typeof from === "string" ? from : "", el: from && from.nodeType === 1 ? from : null, persons: [], team: "", pick: "", q: "", said: null, end: false, run: null }, o || {});
    if (a.el) a.elKey = keyOf(a.el);
    if (SEVERAL[kind]) {
      const ps = Array.from(new Set(a.persons.filter(Boolean)));
      /* Each name as it stood when asked, for a line about someone the service no longer has. */
      a.names = {};
      ps.forEach((p) => { a.names[p] = nameIs(p); });
      a.why = new Map(ps.map((p) => [p, may(kind, p, a.team)]).filter((x) => x[1] !== ""));
      a.keep = ps.filter((p) => !a.why.has(p)); a.out = Array.from(a.why.keys());
      const most = mostOf(kind);
      a.over = most && a.keep.length > most ? a.keep.length - most : 0;
      if (a.over) a.keep = a.keep.slice(0, most);
      /* Nobody left to act on: said in the bubble, and nothing sent. */
      if (!a.keep.length) { over(null); return note(TEAM_ACT[kind] ? teamOutWords(kind, a.why, a.names, a.team) : kind === "signout" ? T("The owner and your own account cannot be signed out here.") : kind === "release" ? T("None of the selected seats can be released.") : T("The owner, co-administrators and your own account cannot be removed here."), a); }
    }
    if (kind === "leader") { const t = model() && model().byTeam.get(a.team); if (!t) return; a.waiting = !!t.w; }
    over(a);
    paintAct();
    const q = document.querySelector("#ogActBub [data-og-act-q]") || document.querySelector("#ogActBub .vb-list li, #ogActBub .tour-actions .primary");
    if (q) q.focus({ preventScroll: true });
  }
  function actClose() {
    const g = st(), a = g.act;
    if (!a) return;
    if (a.run) { a.run.stop = true; paintAct(); return; }
    actEnd(a);
  }
  /** The bubble gone, and the hand back where it was: what opened it, the same control drawn again, the list's row in hand, or the
      place in the rail. Nothing moves while the hand is already somewhere else on the page. */
  function actEnd(a) {
    const g = st();
    if (g.act === a) { g.act = null; drawPreview(null); paintAct(); }
    const now = document.activeElement;
    if (now && now !== document.body && now.isConnected) return;
    const back = (a.el && a.el.isConnected && a.el) || (a.anchor && document.querySelector('#main [data-og-anchor="' + cssq(a.anchor) + '"]')) || (a.elKey && document.querySelector(a.elKey))
      || document.querySelector('#ogList [data-op-row][tabindex="0"]') || document.querySelector("#ogList [data-op-row]") || document.querySelector('#rail [aria-current="page"]');
    if (back && back.focus) back.focus({ preventScroll: true });
  }
  /** Said to a screen reader in the page's own live line, which stays in place so each new sentence is read. */
  function say(words) { const s = $("#ogSaid"); if (s && words) s.textContent = words; }
  /** What an act did, with the note that took its bubble's place, so neither is lost to the live line. */
  function sayDone(words) { const a = st().act; say(a && a.kind === "note" ? words + " " + saidText(a.said[0]) : words); }
  const teamLabel = (id) => { const m = model(), t = m && m.byTeam.get(id); return t ? t.label : T("Team"); };
  /* WHOM IT IS FOR, said in its title: one person by name, several by their number. */
  function actTitle(a) {
    const one = a.keep && a.keep.length === 1 ? nameIs(a.keep[0]) : "", n = a.keep ? a.keep.length : 0;
    switch (a.kind) {
      case "signout": return one ? T("Sign out {PERSON} everywhere", { PERSON: one }) : T("Sign {N} people out everywhere", { N: N(n) });
      case "release": return one ? T("Release {PERSON}'s seat", { PERSON: one }) : T("Release {N} seats", { N: N(n) });
      case "remove": return one ? T("Remove {PERSON} from the licence", { PERSON: one }) : T("Remove {N} people from the licence", { N: N(n) });
      case "team-add": return one ? T("Add {PERSON} to a team", { PERSON: one }) : T("Add {N} people to a team", { N: N(n) });
      case "team-move": return one ? T("Move {PERSON} from {TEAM}", { PERSON: one, TEAM: teamLabel(a.team) }) : T("Move {N} people from {TEAM}", { N: N(n), TEAM: teamLabel(a.team) });
      case "team-off": return one ? T("Remove {PERSON} from {TEAM}", { PERSON: one, TEAM: teamLabel(a.team) }) : T("Remove {N} people from {TEAM}", { N: N(n), TEAM: teamLabel(a.team) });
      case "co-add": return T("Add a co-administrator");
      case "co-remove": return nameIs(a.persons[0]);
      case "make": return T("Make {PERSON} a team leader", { PERSON: nameIs(a.persons[0]) });
      case "stop": return T("Remove {PERSON} as team leader", { PERSON: nameIs(a.persons[0]) });
      case "transfer": return T("Transfer ownership of {ORG}", { ORG: orgName() });
      case "take": return T("Take ownership of {ORG}", { ORG: orgName() });
      case "request": return T("Request ownership of {ORG}", { ORG: orgName() });
      default: { const t = model().byTeam.get(a.team); if (!t) return ""; return t.lead || t.w ? T("Change the team leader of {TEAM}", { TEAM: t.label }) : T("Give {TEAM} a team leader", { TEAM: t.label }); }
    }
  }
  const ownerSaid = (m) => nameIs(m.owner) || T("Owner");
  function actSub(a) {
    const m = model();
    if (a.run) return T("{N} of {M} done", { N: N(a.run.done), M: N(a.run.of) });
    if (a.kind === "signout" || a.kind === "remove" || TEAM_ACT[a.kind]) return a.keep.length > 1 ? TEAM_ACT[a.kind] ? "" : T("people: {N}", { N: N(a.keep.length) }) : (pOf(a.keep[0]) || {}).address || "";
    if (a.kind === "release") return T("seats in use: {N} of {M}", { N: kn(m.held, Number.isFinite(m.held)), M: kn(m.of, Number.isFinite(m.of)) });
    if (a.kind === "co-add") return T("takes effect at once · uses no seat");
    if (a.kind === "co-remove") { const c = coOf(a.persons[0]); return c && c.since ? T("co-administrator since {DATE}", { DATE: typeof c.since === "number" ? dayMs(c.since) : ADM.dayOf(c.since) }) : ""; }
    if (a.kind === "leader") { const t = m.byTeam.get(a.team); return t ? T("people: {N}", { N: N(t.size) }) : ""; }
    if (a.kind === "make" || a.kind === "stop") return (pOf(a.persons[0]) || {}).address || "";
    if (a.kind === "request" && m.org.away) return T("{OWNER} · last signed in {DATE}", { OWNER: ownerSaid(m), DATE: ADM.dayOf(m.org.away.since) });
    return "";
  }
  /* CHANGE TEAM LEADER: team leaders who lead no team first, then the team's own people; anyone with a seat is found by name, team leaders
     first. Where the licence follows the company's Microsoft sign-in, only its team leaders. The owner is not offered to a co-administrator,
     who may not give the owner a team. Six to start with, and up to thirty found. */
  const isLeader = (m, p) => m.leaders.has(p);
  function leaderRows(a) {
    const m = model(), t = m.byTeam.get(a.team), f = searchFold(a.q || ""), it = managed();
    if (!t || !m.ppl) return [];
    const ok = (p) => p !== t.lead && m.P.has(p) && !(asOf() === "coadmin" && p === m.owner) && (isLeader(m, p) || (!it && m.P.get(p).seat === "held"));
    let rows;
    if (f) {
      rows = m.live.filter((x) => ok(x.person) && (x.f.indexOf(f) >= 0 || x.fa.indexOf(f) >= 0)).map((x) => x.person)
        .sort((x, y) => (isLeader(m, x) ? 0 : 1) - (isLeader(m, y) ? 0 : 1) || m.P.get(x).ord - m.P.get(y).ord).slice(0, 30);
    } else {
      const free = Array.from(m.leaders).filter((p) => ok(p) && !m.P.get(p).leads.length).sort((x, y) => m.P.get(x).ord - m.P.get(y).ord);
      const mem = t.members.filter((p) => ok(p) && free.indexOf(p) < 0).sort((x, y) => m.P.get(x).ord - m.P.get(y).ord);
      const nf = Math.min(free.length, Math.max(3, 6 - mem.length));
      rows = free.slice(0, nf).concat(mem.slice(0, 6 - nf));
      if (rows.length < 6) rows = rows.concat(Array.from(m.leaders).filter((p) => ok(p) && rows.indexOf(p) < 0).sort((x, y) => m.P.get(x).ord - m.P.get(y).ord).slice(0, 6 - rows.length));
    }
    if (a.pick && rows.indexOf(a.pick) < 0 && m.P.has(a.pick)) rows.unshift(a.pick);
    return rows.map((p) => { const x = m.P.get(p), led = x.leads;
      return { v: p, name: x.shown, sub: !isLeader(m, p) ? (t.members.indexOf(p) >= 0 ? T("On this team, not a team leader yet") : T("Not a team leader yet"))
        : !led.length ? T("Leads no team") : led.length === 1 ? T("Leads {TEAM}", { TEAM: (m.byTeam.get(led[0]) || {}).label || "" }) : T("Teams led: {N}", { N: N(led.length) }) }; });
  }
  function coRows(a) {
    const m = model(), f = searchFold(a.q || "");
    if (a.kind === "transfer") return m.coadmins.filter((c) => c && c.person).map((c) => { const x = pOf(c.person), led = x ? x.leads.length : 0;
      return { v: c.person, name: c.name || c.address || "", sub: led ? T("Co-administrator · teams led: {N}", { N: N(led) }) : x ? T("Co-administrator") : T("Co-administrator · uses no seat") }; });
    if (f.length < 2 || !m.ppl) return a.pick && m.P.has(a.pick) ? [{ v: a.pick, name: m.P.get(a.pick).shown, sub: m.P.get(a.pick).address }] : [];
    const rows = m.live.filter((x) => x.person !== m.owner && !isCoadmin(m, x.person) && (x.f.indexOf(f) >= 0 || x.fa.indexOf(f) >= 0)).slice(0, 30)
      .map((x) => ({ v: x.person, name: x.shown, sub: x.address }));
    const addr = ADM.addressTyped(a.q);
    if (addr && !m.live.some((x) => x.address.toLowerCase() === addr.toLowerCase())) rows.push({ v: "@" + addr, name: addr, sub: "" });
    return rows;
  }
  /* A TEAM TO JOIN, found by its name or its team leader's; six to start with, a move's first those the same person leads, up to thirty found.
     One that can take nobody now is listed with why and cannot be chosen; one that none of these people could join is not listed. */
  function teamRows(a) {
    const m = model(), f = searchFold(a.q || ""), from = m.byTeam.get(a.team) || null;
    /* The service keeps a person on one team of a leader's alone, the team they leave aside. */
    const joins = (p, t) => { const x = m.P.get(p); return !!x && t.lead !== p && !orderAt(x, t.team) && !x.teams.some((id) => id === t.team || (t.lead && id !== a.team && (m.byTeam.get(id) || {}).lead === t.lead)); };
    const rows = m.teams.filter((t) => t !== from && !ownersAlone(m, t) && a.keep.some((p) => joins(p, t)) && (!f || t.f.indexOf(f) >= 0 || (t.lead && searchFold(nameIs(t.lead)).indexOf(f) >= 0)));
    if (from && !f) rows.sort((x, y) => (y.lead === from.lead) - (x.lead === from.lead));
    const some = rows.slice(0, f ? 30 : 6), on = a.pick ? m.byTeam.get(a.pick) : null;
    if (on && some.indexOf(on) < 0) some.unshift(on);
    return some.map((t) => ({ v: t.team, name: t.label, team: true, no: !t.lead || !!t.w,
      sub: !t.lead ? T("No team leader, so nobody can let them in") : t.w ? T("Waiting for {PERSON}", { PERSON: t.w.name || T("Team leader") }) : (nameIs(t.lead) || T("Team leader")) + " \u00b7 " + N(t.size) }));
  }
  const TEAM_ICON = '<svg width="14" height="14" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="7.3" cy="7.6" r="2.6"/><path d="M2.8 15.8c.5-2.6 2.2-4 4.5-4s4 1.4 4.5 4"/><circle cx="13.9" cy="8.4" r="2"/><path d="M13.4 12.2c2 .1 3.3 1.3 3.8 3.4"/></svg>';
  const picksTeam = (a) => a.kind === "team-add" || a.kind === "team-move";
  const rowsOf = (a) => (a.kind === "leader" ? leaderRows(a) : picksTeam(a) ? teamRows(a) : coRows(a));
  function rowsHtml(a) {
    return rowsOf(a).map((r) => { const on = a.pick === r.v;
      return "<li" + saidOn("option", on) + (r.no ? ' class="no" aria-disabled="true"' : ' tabindex="0" data-act="og-act-pick" data-v="' + esc(r.v) + '"') + '><span class="vb-av' + (r.team ? " sq" : "") + '" aria-hidden="true">' + (r.team ? TEAM_ICON : window.STUDIO_FACES.in("org", r.v, esc(r.v.charAt(0) === "@" ? "@" : initials(r.name))))
        + '</span><span class="ax-tt"><b>' + esc(r.name) + "</b>" + (r.sub ? "<small>" + esc(r.sub) + "</small>" : "") + "</span>" + (on ? I("accept").replace('class="ic"', 'class="ic tick"') : "") + "</li>"; }).join("");
  }
  function outHtml(a) {
    const m = model(), r = a.pick ? rowsOf(a).find((x) => x.v === a.pick) : null;
    if (a.kind === "leader") {
      const t = m.byTeam.get(a.team);
      if (!t) return "";
      if (!r) return managed() && a.q && !rowsOf(a).length ? '<p class="vb-out" data-og-it-none>' + esc(T("No team leader by that name. Team leaders are chosen in your company's Microsoft sign-in.")) + "</p>" : "";
      const old = t.lead ? nameIs(t.lead) || T("Team leader") : "";
      const first = old ? T("{NEW} becomes team leader once their Studio takes the team over. Until then {OLD} leads it.", { NEW: r.name, OLD: old })
        : T("{NEW} becomes team leader once their Studio takes the team over.", { NEW: r.name }) + " " + T("Until then the team has no team leader.");
      const keep = t.on > 0 ? T("The people on the team keep the catalogs they have. New revisions wait until {NEW} publishes one.", { NEW: r.name }) : "";
      /* Only where the page's data says they lead no team: the press then makes them one, and the shell is told so. */
      const makes = isLeader(m, r.v) ? "" : T("This makes {PERSON} a team leader.", { PERSON: r.name });
      const dim = [keep, makes].filter(Boolean).join(" ");
      return '<p class="vb-out" data-og-out>' + esc(first) + "</p>" + (dim ? '<p class="vb-out vb-dim"' + (makes ? " data-og-makes" : "") + ">" + esc(dim) + "</p>" : "");
    }
    if (!r) return "";
    if (picksTeam(a)) {
      const t = m.byTeam.get(a.pick), one = a.keep.length === 1, v = { PERSON: one ? nameIs(a.keep[0]) : "", TEAM: t.label, NEW: t.label, OLD: teamLabel(a.team), LEADER: nameIs(t.lead) || T("Team leader") };
      return '<p class="vb-out" data-og-out>' + esc(a.kind === "team-add" ? (one ? T("{PERSON} gets {TEAM}'s catalogs once {LEADER}'s Studio lets them in.", v) : T("They get {TEAM}'s catalogs once {LEADER}'s Studio lets them in.", v))
        : one ? T("{PERSON} gets {NEW}'s catalogs once its team leader's Studio lets them in, and leaves {OLD} once that team's Studio takes them off.", v)
        : T("They get {NEW}'s catalogs once its team leader's Studio lets them in, and leave {OLD} once that team's Studio takes them off.", v)) + "</p>";
    }
    if (a.kind === "transfer") return '<p class="vb-out" data-og-out>' + esc(T("{PERSON} becomes the owner when they next open Studio. Until then you remain the owner and can cancel; afterwards, a co-administrator.", { PERSON: r.name })) + "</p>";
    return '<p class="vb-out" data-og-out>' + esc(r.v.charAt(0) === "@" ? T("{ADDRESS} becomes a co-administrator on signing in with a work account or Gmail before {DATE}. Anyone with another account can be chosen from the list once they have a seat. No mail is sent, so tell them yourself.", { ADDRESS: r.name, DATE: ADM.dayOf(ADM.todayDay(), ADM.ADDRESS_DAYS) })
      : T("{NAME} can then act on anyone here except the owner, and add or remove co-administrators.", { NAME: r.name })) + "</p>";
  }
  /** Once `keep` lead nothing here: whether a change of team leader `t` waits for ends with them, and the teams left with no team leader, by name. One
   *  that waits for somebody else has its next leader chosen, and is none of these. */
  const changeEnds = (t, keep) => !!t.w && keep.indexOf(t.w.to) >= 0;
  const leftUnled = (m, keep) => m.teams.filter((t) => (t.lead ? keep.indexOf(t.lead) >= 0 : true) && (t.w ? changeEnds(t, keep) : !!t.lead)).map((t) => t.label);
  const changesHtml = (m, keep) => {
    const all = m.teams.filter((t) => changeEnds(t, keep)), kept = all.filter((t) => t.lead && keep.indexOf(t.lead) < 0), bare = all.filter((t) => kept.indexOf(t) < 0), names = (l) => nameList(l.map((t) => t.label));
    const say = (x) => '<p class="vb-out" data-og-changes>' + esc(x) + "</p>";
    return (!kept.length ? "" : say(kept.length === 1 ? T("The change of team leader for {TEAM} is withdrawn, and {LEADER} stays its team leader.", { TEAM: kept[0].label, LEADER: nameIs(kept[0].lead) })
      : T("The changes of team leader for {TEAMS} are withdrawn, and these teams keep their team leaders.", { TEAMS: names(kept) })))
      + (!bare.length ? "" : say(bare.length === 1 ? T("The change of team leader for {TEAM} is withdrawn.", { TEAM: bare[0].label }) : T("The changes of team leader for {TEAMS} are withdrawn.", { TEAMS: names(bare) })));
  };
  const gapsHtml = (gaps) => (gaps.length ? '<p class="vb-out" data-og-gaps><b>' + esc(T("{TEAMS} will have no team leader until one is chosen.", { TEAMS: nameList(gaps) })) + "</b></p>" : "");
  /** What ends for one person who leads, and what stops in the `n` teams left with no team leader. */
  const leadEnds = (m, keep, n) => {
    const one = keep.length === 1 && (n || m.teams.some((t) => t.lead === keep[0])) ? T("{PERSON}'s access as team leader ends at once.", { PERSON: nameIs(keep[0]) }) : "";
    const stops = !n ? "" : n === 1 ? T("Until a new team leader is chosen, nobody can join the team. Members keep the catalogs they have. Without a new team leader, sharing between them may stop in time.")
      : T("Until new team leaders are chosen, nobody can join these teams. Members keep the catalogs they have. Without a new team leader, sharing within a team may stop in time.");
    return one || stops ? '<p class="vb-out">' + esc([one, stops].filter(Boolean).join(" ")) + "</p>" : "";
  };
  function bodyHtml(a) {
    const m = model(), many = a.keep && a.keep.length > 1, p = '<p class="vb-out">', d = '<p class="vb-out vb-dim">';
    if (a.kind === "signout") return p + esc(managed() ? T("Etiuda asks them to sign in again within the hour, or the next time they go online. Signing in brings them back while your company's Microsoft sign-in still gives them access to Etiuda, so to keep them out, remove that access there. Nothing of theirs is deleted, and their seat stays.")
      : T("Etiuda asks them to sign in again within the hour, or the next time they go online. Signing in brings them back. To keep them out, use Remove from licence.")) + "</p>"
      + (managed() && m.org.signinKept !== true ? d + esc(T("You may first be asked to sign in in the browser.")) + "</p>" : "")
      + (a.over ? '<p class="vb-out" data-og-most>' + esc(T("At most 50 people can be signed out here at a time, because Studio does not keep your work account's sign-in.")) + "</p>" : "");
    /* A seat released takes the role with it, and signing in again does not give it back. */
    if (a.kind === "release") { const gaps = leftUnled(m, a.keep); return p + esc(many ? T("The seats are free at once, and Etiuda signs these people out at its next check. Their catalogs and teams stay where they are, and without a seat the synced copy of their work is kept for about 90 days.")
      : T("The seat is free at once, and Etiuda signs this person out at its next check. Their catalogs and teams stay where they are, and without a seat the synced copy of their work is kept for about 90 days.")) + "</p>"
      + changesHtml(m, a.keep) + gapsHtml(gaps) + leadEnds(m, a.keep, gaps.length)
      + d + esc(many ? T("Signing in takes a seat again, while one is free. To keep someone out, use Remove from licence.") : T("Signing in takes a seat again, while one is free. To keep this person out, use Remove from licence.")) + "</p>"; }
    if (a.kind === "remove") {
      return p + esc(many ? T("These people lose access to Etiuda, and their seats on the licence become available to others at once. Etiuda stops working on their computers within the hour, or the next time they go online. Their work stays on their computers, and its synced copy is kept on our service for about 90 days. The teams' catalogs do not change, and the licence's owner or an administrator can add them again.")
        : T("This person loses access to Etiuda, and their seat on the licence becomes available to someone else at once. Etiuda stops working on their computers within the hour, or the next time they go online. Their work stays on their computers, and its synced copy is kept on our service for about 90 days. The team's catalogs do not change, and the licence's owner or an administrator can add them again.")) + "</p>"
        + changesHtml(m, a.keep) + gapsHtml(leftUnled(m, a.keep));
    }
    if (a.kind === "team-off") {
      const t = m.byTeam.get(a.team), last = a.keep.filter((q) => { const x = pOf(q); return x && new Set(x.leads.concat(x.teams)).size === 1; }).length;
      const v = { PERSON: nameIs(a.keep[0]), LEADER: (t && nameIs(t.lead)) || T("Team leader") };
      return p + esc(many ? T("They stay on the licence and keep their seats. From now on the team's catalogs reach no new computer of theirs. Their computers keep what they have and get no new revision once {LEADER}'s Studio takes them off.", v)
        : T("{PERSON} stays on the licence and keeps the seat. From now on the team's catalogs reach no new computer of theirs. Their computers keep what they have and get no new revision once {LEADER}'s Studio takes them off.", v)) + "</p>"
        + (!last ? "" : d + esc(!many ? T("This is their only team: without a team, they receive no team catalogs.") : last === 1 ? T("1 of them is on no other team: without a team, they receive no team catalogs.")
          : T("{N} of them are on no other team: without a team, they receive no team catalogs.", { N: N(last) })) + "</p>");
    }
    if (a.kind === "make") return p + esc(T("{PERSON} can then be given teams to lead.", { PERSON: nameIs(a.persons[0]) })) + "</p>";
    if (a.kind === "stop") {
      const gaps = leftUnled(m, a.persons);
      return (m.teams.some((t) => t.lead === a.persons[0] || changeEnds(t, a.persons)) ? changesHtml(m, a.persons) + gapsHtml(gaps) + leadEnds(m, a.persons, gaps.length)
        : p + esc(T("{PERSON} leads no team, so no team is affected.", { PERSON: nameIs(a.persons[0]) })) + "</p>")
        + d + esc(T("They stay on the licence and on the teams they are a member of.")) + "</p>";
    }
    if (a.kind === "co-remove") return p + esc(youAre(a.persons[0]) ? T("You lose access to this tab at once. Your teams and work are unchanged.") : T("{PERSON} loses access to this tab at once. Their teams and work are unchanged.", { PERSON: nameIs(a.persons[0]) })) + "</p>";
    if (a.kind === "take") return p + esc(m.coadmins.filter((c) => c.person).length > 1 ? T("This account becomes the licence's owner at once. The other co-administrators keep their role and see the change in Administration.") : T("This account becomes the licence's owner at once.")) + "</p>";
    if (a.kind === "request") return p + esc(T("{OWNER} is emailed now. Unless they sign in within 7 days, ownership transfers to you.", { OWNER: ownerSaid(m) })) + "</p>";
    return "";
  }
  const mostOrders = () => T("Up to 50 people can be changed at a time with a work account.");
  /** Under an order: that a sign-in may come first and how many one sign-in allows, then whom the page left out. */
  const orderLines = (a) => (managed() && model().org.signinKept !== true ? '<p class="vb-out vb-dim">' + esc(T("You may first be asked to sign in in the browser.")) + "</p>" : "")
    + (a.over ? '<p class="vb-out" data-og-most>' + esc(mostOrders()) + "</p>" : "") + outP(teamOutWords(a.kind, a.why, a.names, a.team));
  function buttonsHtml(a, ready, words) {
    const said = a.said ? a.said.map((s) => '<p class="vb-said" data-og-act-said>' + esc(saidText(s)) + "</p>").join("") : "";
    if (a.end) return said + (a.left || "") + '<div class="tour-actions"><button type="button" class="btn sm primary" data-act="og-act-close">' + esc(T("Close")) + "</button></div>";
    if (a.run) return '<div class="tour-actions"><button type="button" class="btn sm" data-act="og-act-close"' + (a.run.stop ? " disabled" : "") + ">" + esc(T("Stop after this part")) + "</button></div>";
    return said + '<div class="tour-actions"><button type="button" class="btn sm tour-skip" data-act="og-act-close">' + esc(T("Cancel")) + "</button>"
      + '<button type="button" class="btn sm primary" data-act="og-act-go"' + (ready && !a.busy ? "" : " disabled") + ">" + esc(words || T("Confirm")) + "</button></div>";
  }
  function actHtml() {
    const a = st().act, m = model();
    if (a && a.kind === "note") return '<div class="bub adm-bub og-bub" id="ogActBub" tabindex="-1" role="dialog" aria-modal="false" aria-labelledby="ogActH" data-side="none" data-og-act="note">'
      + (a.title ? '<h3 id="ogActH">' + esc(a.title) + "</h3>" : "")
      + a.said.map((s, i) => '<p class="vb-out"' + (i || a.title ? "" : ' id="ogActH"') + " data-og-act-said>" + esc(saidText(s)) + "</p>").join("") + buttonsHtml(Object.assign({}, a, { said: null }), false) + "</div>";
    if (!a || !m) return "";
    const head = '<div class="bub adm-bub og-bub" id="ogActBub" tabindex="-1" role="dialog" aria-modal="false" aria-labelledby="ogActH" data-side="none" data-og-act="' + esc(a.kind) + '"><h3 id="ogActH">' + esc(actTitle(a)) + "</h3>"
      + (TEAM_ACT[a.kind] && !actSub(a) ? "" : '<p class="vb-sub" data-og-act-sub' + (a.run ? ' role="status"' : "") + ">" + esc(actSub(a)) + "</p>");
    if (a.end) return head + buttonsHtml(a, false) + "</div>";
    if (a.kind === "leader" && a.waiting) {
      const t = m.byTeam.get(a.team);
      return head + '<p class="vb-out" data-og-waiting>' + esc(T("Waiting for {NEW} to take the team over.", { NEW: (t && t.w && t.w.name) || T("Team leader") })) + "</p>" + buttonsHtml(a, !busyTeam(a.team), T("Withdraw the change")) + "</div>";
    }
    if (picksTeam(a) && a.run) return head + outHtml(a) + buttonsHtml(a, false) + "</div>";
    if (a.kind === "leader" || a.kind === "co-add" || a.kind === "transfer" || picksTeam(a)) {
      const ph = picksTeam(a) ? T("Find a team") : a.kind === "leader" ? (managed() ? T("Find another team leader") : T("Find anyone on the licence")) : T("Find a person");
      const field = a.kind === "transfer" ? "" : '<label class="field vb-q">' + I("search") + '<input data-og-act-q autocomplete="off" spellcheck="false" maxlength="254" placeholder="' + esc(ph) + '" aria-label="' + esc(ph) + '" value="' + esc(a.q || "") + '"></label>';
      const list = '<ul class="vb-list" role="listbox" id="ogActRows">' + rowsHtml(a) + "</ul>";
      return head + (a.kind === "leader" ? list + field : field + list) + '<div id="ogActOut">' + outHtml(a) + "</div>" + (picksTeam(a) ? orderLines(a) : "") + buttonsHtml(a, !!a.pick && !(a.kind === "leader" && busyTeam(a.team))) + "</div>";
    }
    return head + bodyHtml(a) + (a.kind === "team-off" ? orderLines(a) : a.out && a.out.length ? leftOutLine(a.kind, a.out, null) : "") + buttonsHtml(a, true, a.kind === "co-remove" ? T("Remove co-administrator") : "") + "</div>";
  }
  /* The bubble hung from what was pressed, to its freest side; a removal to the right where there is room, never over the rows it names. */
  let unhangAct = null;
  const actAnchor = () => {
    const a = st().act;
    if (!a) return null;
    if (a.el && a.el.isConnected) return a.el;
    const at = a.anchor ? document.querySelector('#main [data-og-anchor="' + cssq(a.anchor) + '"]') : null;
    return at || (a.elKey && document.querySelector(a.elKey)) || (a.team ? document.querySelector('#ogBoardIn [data-t="' + cssq(a.team) + '"]') : null) || $("#ogPane:not([hidden]) .ph") || $("#ogTitle");
  };
  function freest(r) { const room = { below: innerHeight - r.bottom, above: r.top, right: innerWidth - r.right, left: r.left }; return Object.keys(room).sort((x, y) => room[y] - room[x])[0]; }
  /* What had the hand inside the bubble, as a selector that finds it again after a paint. */
  const handKey = (e) => (e.hasAttribute("data-og-act-q") ? "[data-og-act-q]" : e.getAttribute("data-act") ? '[data-act="' + cssq(e.getAttribute("data-act")) + '"]' + (e.getAttribute("data-v") ? '[data-v="' + cssq(e.getAttribute("data-v")) + '"]' : "") + ":not([disabled])" : "");
  function paintAct() {
    const layer = $("#ogLayer"), g = st();
    if (!layer) return;
    if (!g.act && g.notes.length) g.act = g.notes.shift();
    const a = g.act;
    if (unhangAct) { unhangAct(); unhangAct = null; }
    const was = document.activeElement, inside = !!(was && layer.contains(was)), key = inside ? handKey(was) : "";
    document.querySelectorAll("#main [data-og-pressed]").forEach((e) => { e.removeAttribute("data-og-pressed"); if (e.hasAttribute("aria-expanded")) e.setAttribute("aria-expanded", "false"); });
    layer.innerHTML = a ? ADM.bindShortWords(actHtml) : "";
    if (!a) return;
    const el = $("#ogActBub"), at = actAnchor();
    if (el && (inside || document.activeElement === document.body)) {
      const to = (key && el.querySelector(key)) || el.querySelector(".tour-actions .primary:not([disabled])") || el.querySelector(".tour-actions button:not([disabled])") || el;
      if (inside || a.end) to.focus({ preventScroll: true });
    }
    if (el && (a.end || a.said)) say(Array.from(el.querySelectorAll(a.end ? "[data-og-act-said], [data-og-left-out]" : "[data-og-act-said]"), (x) => x.textContent).join(" "));
    if (!el || !at) return;
    at.setAttribute("data-og-pressed", "");
    if (at.hasAttribute("aria-expanded")) at.setAttribute("aria-expanded", "true");
    const wide = a.kind === "remove" ? 380 : 340, r = at.getBoundingClientRect(), roomR = innerWidth - r.right >= wide + 20;
    const prefer = (a.kind === "remove" || (at.closest && at.closest("#ogBoardIn"))) && roomR ? "right" : a.kind === "remove" ? "below" : freest(r);
    el.setAttribute("data-prefer", prefer);
    bubbleModule().then((mod) => { if (el.isConnected) unhangAct = mod.hangBubble(el, actAnchor, { width: wide, prefer }); }, () => {});
    if (a.kind === "leader") drawPreview(a.team, a.pick);
  }
  /** The list and the line below it follow the typing in place; the field is never rebuilt under the caret. */
  function actRedraw() {
    const a = st().act, rows = $("#ogActRows"), out = $("#ogActOut"), go = $('#ogActBub [data-act="og-act-go"]');
    if (!a) return;
    if (rows) rows.innerHTML = rowsHtml(a);
    if (out) out.innerHTML = ADM.bindShortWords(() => outHtml(a));
    if (go) go.disabled = !a.pick || !!a.busy;
    if (a.kind === "leader") drawPreview(a.team, a.pick);
  }
  document.addEventListener("input", (e) => {
    const el = e.target, a = st().act;
    if (!el || !el.hasAttribute || !el.hasAttribute("data-og-act-q") || !a) return;
    a.q = el.value; a.pick = "";
    actRedraw();
  });

  /* ---- SENDING ---------------------------------------------------------------------------------------------------------------------
     After any act the organisation is read once; everyone again only where the answer asks it or the teams are not the same teams. */
  const teamIds = () => { const m = model(); return m ? m.teams.map((t) => t.team).sort().join(",") : ""; };
  /** `both` after a refusal, an answer not known or an answer asking it: the organisation and everyone, each read once. */
  async function readAfter(both) {
    const g = st(), before = teamIds();
    if (both) { await orgLoad(); return !g.orgSaid && !g.peopleSaid; }
    await orgLoad("org");
    if (!g.orgSaid && teamIds() !== before) await orgLoad("people");
    return !g.orgSaid;
  }
  /** What the service answered for each person, kept on the page until it is read again: a seat released, someone removed, asked to sign in. */
  function patch(kind, done, counts) {
    const g = st(), d = g.data;
    if (!d) return;
    if (kind === "signout") { done.forEach((p) => g.asked.add(p)); return; }
    const set = new Set(done);
    if (Array.isArray(d.people)) g.data = Object.assign({}, d, { people: kind === "remove" ? d.people.filter((x) => !set.has(x.person)) : d.people.map((x) => (set.has(x.person) ? Object.assign({}, x, { seat: "released" }) : x)) });
    if (counts && g.data.org && Number.isFinite(counts.held) && Number.isFinite(counts.of)) g.data.org = Object.assign({}, g.data.org, { counts: { held: counts.held, of: counts.of } });
  }
  const doneWords = (kind, n) => (n === 1 ? (kind === "signout" ? T("1 person asked to sign in again") : kind === "release" ? T("1 seat released") : T("1 person removed from the licence"))
    : kind === "signout" ? T("{N} people asked to sign in again", { N: N(n) }) : kind === "release" ? T("{N} seats released", { N: N(n) }) : T("{N} people removed from the licence", { N: N(n) }));
  /* ONE PATH FOR SIGN OUT, RELEASE AND REMOVE, one person or ten thousand: the people cut into the licence's parts, each part sent and
     answered before the next; Stop after this part ends between two. A part with no answer is not sent again from here (the shell has
     repeated it once already); the lists are read again, and the parts not sent stay selected. */
  /* The licence the people on screen were read for, which the shell holds an act to; before the first read, the one chosen. */
  const readFor = () => { const m = model(); return (m && typeof m.org.licence === "string" && m.org.licence) || shownRef(); };
  async function peopleRun(a) {
    /* Every part names the licence these people were read for, so a licence changed meanwhile is sent none of the rest. */
    const g = st(), ref = readFor(), order = TEAM_ACT[a.kind], size = partOf(a.kind), all = a.keep.slice(), parts = [];
    for (let i = 0; i < all.length; i += size) parts.push(all.slice(i, i + size));
    a.run = { done: 0, of: all.length, stop: false };
    paintAct();
    const done = [], gone = [], kept = [], whys = new Map();
    let reread = false, unknown = 0, refused = null, sent = 0;
    for (const part of parts) {
      if (a.run.stop && sent) break;
      let r = null;
      try {
        r = order ? await API.licenceTeamPeople(order, a.kind === "team-add" ? a.pick : a.team, a.kind === "team-move" ? a.pick : "", part, ref) : await API.licencePeopleAct(a.kind, part, ref);
      } catch { r = null; }
      sent++;
      if (!r || r.unknown === true || (r.said && r.said.why === "unknown")) { unknown = part.length; break; }
      if (r.error || !Array.isArray(r.people)) { refused = r; break; }
      const did = [];
      for (const x of r.people) {
        if (!x || part.indexOf(x.person) < 0) continue; /* an answer counts only for those sent */
        if (x.did === "done" || x.did === "already") did.push(x.person);
        else if (order) whys.set(x.person, x.why || "");
        else if (x.why === "gone") gone.push(x.person); else kept.push(x.person);
      }
      done.push(...did);
      if (r.reread === true) reread = true;
      a.run.done += part.length;
      if (!order) patch(a.kind, did, r.counts);
      const sub = g.act === a ? document.querySelector("#ogActBub [data-og-act-sub]") : null;
      if (sub) sub.textContent = actSub(a);
    }
    const stopped = a.run.stop && a.run.done < a.run.of && !unknown && !refused;
    const left = all.slice(a.run.done + unknown);
    /* The count and a disabled Stop stand while the lists are read again, so Confirm is never offered twice for one act. */
    a.run.stop = true;
    if (a.kind === "remove" && done.indexOf(g.open) >= 0) g.open = null;
    const read = await readAfter(reread || !!order || !!unknown || !!refused);
    a.run = null;
    /* Those not sent stay selected; those done, or left out, are not. */
    const L = listNow();
    if (L && (stopped || unknown || refused)) L.choose(left);
    else if (L && typeof L.clear === "function") L.clear();
    const one = all.length === 1, said = [];
    if (refused) said.push(errOf(refused) || T("Cannot reach the licence service."));
    else if (unknown) said.push(one ? (a.kind === "signout" ? ADM.noTrace() : read ? ADM.notConfirmed(a.kind === "release" ? "release" : "") : ADM.notRead())
      : T("The licence service did not answer for {K} people. The list has been read again and shows who was done.", { K: N(unknown) }));
    else if (stopped) said.push(T("Stopped after {N} of {M}. The other {K} are still selected, and nothing was done to them.", { N: N(all.length - left.length), M: N(all.length), K: N(left.length) }));
    const doneSaid = () => (order ? T("{N} of {M} done", { N: N(done.length), M: N(all.length) }) : doneWords(a.kind, done.length));
    const lo = order ? outP(teamOutWords(a.kind, whys, a.names, a.team, a.pick)) : gone.length || kept.length ? leftOutLine(a.kind, kept, gone, a.names) : "";
    if (!said.length && !lo) { actEnd(a); sayDone(doneSaid()); return; }
    if (!said.length && !one) said.push(doneSaid());
    a.said = said; a.left = lo;
    /* A refusal of one person that trying again could change leaves the bubble open on it; anything else closes alone. */
    a.end = !(refused && one && !ADM.REFUSED_FOR_GOOD.has(refused.said ? refused.said.why : ""));
    if (g.act === a) paintAct();
  }
  /** WITHDRAW, on a person's team or on a team's head: the orders of exactly these people on this team, part by part and at once. What the rows
      then do not show is said at the button. */
  async function withdrawRun(team, persons, from) {
    const g = st(), ref = readFor(), at = { el: from || null, elKey: from ? keyOf(from) : "" }, names = {}, whys = new Map(), most = mostOf("team-withdraw"), size = partOf("team-withdraw");
    if (g.busy || !persons.length || !API || !API.licenceTeamPeople) return;
    g.busy = true;
    if (from) from.disabled = true;
    persons.forEach((p) => { names[p] = nameIs(p); });
    const all = most ? persons.slice(0, most) : persons;
    let unknown = 0, refused = null;
    for (let i = 0; i < all.length && !unknown && !refused; i += size) {
      const part = all.slice(i, i + size);
      let r = null;
      try { r = await API.licenceTeamPeople("withdraw", team, "", part, ref); } catch { r = null; }
      if (!r || r.unknown === true || (r.said && r.said.why === "unknown")) unknown = part.length;
      else if (r.error || !Array.isArray(r.people)) refused = r;
      else r.people.forEach((x) => { if (x && x.did === "kept" && part.indexOf(x.person) >= 0) whys.set(x.person, x.why || ""); });
    }
    g.busy = false;
    const read = await readAfter(true);
    if (from && from.isConnected) from.disabled = false;
    if (g !== st()) return;
    if (refused) note(saidText(errOf(refused)) || T("Cannot reach the licence service."), at);
    else if (unknown) note(all.length === 1 ? (read ? ADM.notConfirmed("") : ADM.notRead()) : T("The licence service did not answer for {K} people. The list has been read again and shows who was done.", { K: N(unknown) }), at);
    if (whys.size) note(teamOutWords("team-withdraw", whys, names, team), at);
    if (all.length < persons.length) note(mostOrders(), at);
    if (!g.act) { actEnd(at); if (!refused && !unknown && !whys.size) say(T("Withdrawn")); }
  }
  /** Change team leader and its Withdraw, one press per team at a time; the answer is the organisation read again. */
  /* `make` only where the page's data says `to` leads no team, as its bubble said; "not-leader" means the page read was out of date, so both
     lists are read again. */
  async function leaderRun(team, to, make) {
    const g = st(), busy = g.busyTeams || (g.busyTeams = {});
    if (busy[team] || !API || !API.licenceOrgLeader) return null;
    busy[team] = true; paintAct(); paintPane();
    let r = null;
    try { r = await API.licenceOrgLeader(team, to, readFor(), make === true && to !== "-"); } catch { r = null; } finally { delete busy[team]; }
    const why = r && r.said ? r.said.why : "", a = g.act && g.act.kind === "leader" && g.act.team === team ? g.act : null;
    const read = await readAfter(why === "not-leader");
    if (!r || r.error) {
      if (a && g.act === a) { a.said = [!r || why === "unknown" ? (read ? ADM.notConfirmed("") : ADM.notRead()) : errOf(r) || T("Cannot reach the licence service.")]; a.end = !r || why === "unknown" || ADM.REFUSED_FOR_GOOD.has(why); paintAct(); }
      else note(saidText(errOf(r)) || T("Cannot reach the licence service."), "leader:" + team);
      return r;
    }
    if (a) actEnd(a);
    return r;
  }
  /** Close on a team's lapsed change of leader, for whoever may change that team's leader; the organisation read again after. */
  function dismissLapse(team) {
    const m = model(), t = m && m.byTeam.get(team);
    if (!t || !t.x || leaderWhy(m, t) !== "" || !API || !API.licenceTeamLapseDismiss) return null;
    const g = st();
    if (g.busy) return null;
    const at = pressed;
    g.busy = true; paintPane();
    return Promise.resolve(API.licenceTeamLapseDismiss(team, readFor())).catch(() => null).then(async (r) => {
      g.busy = false;
      const read = await readAfter(false);
      if (!r || r.error) note(!r || (r.said && r.said.why === "unknown") ? (read ? ADM.notConfirmed("") : ADM.notRead()) : saidText(errOf(r)) || T("Cannot reach the licence service."), at);
      return r;
    });
  }
  /** The administrators' acts and what waits or lapsed: one at a time, the organisation read again after, a refusal said in the bubble. */
  async function adminRun(run, a) {
    const g = st(), at = a || pressed;
    if (g.busy) return;
    g.busy = true;
    if (a) { a.busy = true; paintAct(); } else paintPane();
    /* Named before the removal: the read after it may hold the person no longer. */
    const gone = a && a.kind === "co-remove" ? nameIs(a.persons[0]) : "";
    let r = null;
    try { r = await run(); } catch { r = null; } finally { g.busy = false; if (a) a.busy = false; }
    const why = r && r.said ? r.said.why : "", unknown = !r || why === "unknown";
    const read = await readAfter(false);
    if (!r || r.error) {
      const said = unknown ? (read ? ADM.notConfirmed(a ? a.kind : "") : ADM.notRead()) : errOf(r) || T("Cannot reach the licence service.");
      if (a && g.act === a) { a.said = [said]; a.end = unknown || ADM.REFUSED_FOR_GOOD.has(why); paintAct(); } else note(saidText(said), at);
      return;
    }
    if (a) actEnd(a);
    /* No row shows who the removed co-administrator had added, so it is said where the removal was pressed. */
    const added = [];
    if (a && r.withdrawn > 0) added.push(T("Co-administrator addresses added by {PERSON} and not yet used to sign in were removed too:\u00a0{N}.", { PERSON: gone, N: N(r.withdrawn) }));
    if (a && r.standing > 0) added.push(T("Co-administrators added by {PERSON} who still administer the licence:\u00a0{N}.", { PERSON: gone, N: N(r.standing) }));
    if (added.length) note(added, at, gone ? T("Co-administrator removed: {PERSON}", { PERSON: gone }) : "");
  }
  function actGo() {
    const g = st(), a = g.act;
    if (!a || a.busy || a.run || a.end || !API) return null;
    const shown = shownRef();
    if (picksTeam(a) && !a.pick) return null;
    if (SEVERAL[a.kind]) return (TEAM_ACT[a.kind] ? API.licenceTeamPeople : API.licencePeopleAct) ? peopleRun(a) : null;
    if (a.kind === "leader") {
      const t = model().byTeam.get(a.team);
      if (!t) return null;
      if (a.waiting) return leaderRun(t.team, t.lead || "-");
      const to = a.pick;
      return to ? leaderRun(t.team, to, !isLeader(model(), to)).then((r) => { if (r && !r.error) sayDone(T("Waiting for {PERSON} to take {TEAM} over", { PERSON: nameIs(to) || T("Team leader"), TEAM: t.label })); }) : null;
    }
    if (a.kind === "co-add" && a.pick) return adminRun(() => API.licenceCoadminAdd(a.pick.charAt(0) === "@" ? { address: a.pick.slice(1) } : { person: a.pick }, shown), a);
    if (a.kind === "co-remove") return adminRun(() => API.licenceCoadminRemove(a.persons[0], shown), a);
    if (a.kind === "make" && API.licenceLeadMake) return adminRun(() => API.licenceLeadMake(a.persons[0], readFor()), a);
    if (a.kind === "stop" && API.licenceLeadStop) return adminRun(() => API.licenceLeadStop(a.persons[0], readFor()), a);
    if (a.kind === "transfer" && a.pick) return adminRun(() => API.licenceTransfer(a.pick, shown), a);
    if (a.kind === "take") return adminRun(() => API.licenceTake(shown), a);
    if (a.kind === "request" && API.licenceOwnerRequest) return adminRun(() => API.licenceOwnerRequest(shown), a);
    return null;
  }

  /* ---- A FACT THE SCREEN DOES NOT SHOW: said in the act's bubble at what was pressed, its one line and Close. What an act leaves on the
     rows, a team's line or its head is said only in the live line, for a screen reader; nothing stands at the page's foot. ----------- */
  let pressed = null;
  const press = (at) => { if (at && at.closest && at.closest("#main") && !at.closest("#ogLayer")) pressed = { el: at, elKey: keyOf(at) }; };
  document.addEventListener("click", (e) => press(e.target && e.target.closest ? e.target.closest("button, [data-op], [data-act]") : null), true);
  document.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") press(document.activeElement); }, true);
  /** `at` is the anchor's key, the act or what was pressed ({el, elKey}); without it, what was last pressed on the page. `words` is one line
      or several, `title` a heading over them: whom they are about where no row shows it. A note waits while
      another bubble is open or the page is not in front; paintAct shows the next one once none is. */
  function note(words, at, title) {
    const g = st(), w = typeof at === "string" ? { anchor: at } : at || pressed || {};
    if (!words) return;
    const lines = [].concat(words);
    g.notes.push({ kind: "note", anchor: w.anchor || "", el: w.el || null, elKey: w.elKey || "", persons: [], team: "", title: title || "", said: lines, end: true, run: null });
    if (g.act || S.screen !== "admin") return;
    paintAct();
    const q = document.querySelector("#ogActBub .tour-actions .primary");
    if (q) q.focus({ preventScroll: true });
  }

  /* ---- WHERE AN ACT IS ASKED: the pane's buttons, the board's menus and the People list's callbacks ------------------------------- */
  /** Change team leader, or Withdraw where a change waits: never for a viewer who may not. */
  function leaderAsk(team, from) {
    const m = model(), t = m && m.byTeam.get(team);
    if (!t || leaderWhy(m, t) !== "") return;
    actOpen("leader", from || "leader:" + team, { team });
  }
  /** What the People list asks: the act's name, the people chosen, and the element it was pressed on. */
  function listAct(name, persons, from, what) {
    const ps = Array.isArray(persons) ? persons : [persons];
    if (name === "show-team") return goTeam((what && what.team) || ps[0]);
    if ((name === "leader" || name === "withdraw") && what && what.team) return leaderAsk(what.team, from);
    if (name === "retry") return orgLoad();
    if (name === "show-leader") return goLead(ps[0]);
    if ((name === "make-leader" || name === "stop-leader") && adminAs() && !managed() && ps[0]) return actOpen(name === "make-leader" ? "make" : "stop", from || "lead:" + ps[0], { persons: [ps[0]] });
    if (name === "dismiss-lapse" && what && what.team) return dismissLapse(what.team);
    if (name === "co-add" && adminAs()) return actOpen("co-add", from || "co-add", { pick: ps[0] || "" });
    if ((name === "co-remove" && adminAs()) || (name === "transfer" && isOwnerAs())) return actOpen(name, from || "co:" + ps[0], { persons: ps, pick: name === "transfer" && coOf(ps[0]) ? ps[0] : "" });
    if (name === "co-withdraw" && what && what.invited) return API && API.licenceCoadminWithdraw ? adminRun(() => API.licenceCoadminWithdraw(what.invited, shownRef())) : null;
    if (name === "transfer-cancel") { const m = model(), tr = m && m.org.transfer; return isOwnerAs() && tr && API && API.licenceTransferCancel ? adminRun(() => API.licenceTransferCancel(tr.to, shownRef())) : null; }
    if (name === "team-withdraw" && what && what.team) return withdrawRun(what.team, ps, from);
    if (SEVERAL[name]) return actOpen(name, from || "", { persons: ps, team: (TEAM_ACT[name] && what && what.team) || "" });
    return undefined;
  }
  function listOpen(p) { st().open = p || null; if (B && B.open) paintOpenSel(); }
  const copies = (name, address) => [[T("Copy the name ##person"), name || ""]].concat(address ? [[T("Copy the email address"), address]] : []);
  /** A person's acts, in the groups the menu gives them: Sign out everywhere and Release seat, their teams, their role, then Remove from licence last. `here` is
      the team they were pressed on, if any: only from there are they taken off by the menu. */
  function personActs(p, at, here) {
    const seat = [], teams = [], role = [], bad = [];
    if (may("signout", p) === "") seat.push({ label: T("Sign out everywhere"), run: () => actOpen("signout", at, { persons: [p] }) });
    if (!managed() && may("release", p) === "") seat.push({ label: T("Release seat"), run: () => actOpen("release", at, { persons: [p] }) });
    const m = model(), x = pOf(p);
    if (m && x) {
      const off = !!here && may("team-off", p, here) === "", from = off ? [here] : x.teams.filter((t) => may("team-move", p, t) === "");
      if (may("team-add", p) === "") teams.push({ label: T("Add to a team"), run: () => actOpen("team-add", at, { persons: [p] }) });
      from.forEach((t) => teams.push({ label: T("Move from {TEAM} to another team", { TEAM: teamLabel(t) }), run: () => actOpen("team-move", at, { persons: [p], team: t }) }));
      if (off) teams.push({ label: T("Remove from {TEAM}", { TEAM: teamLabel(here) }), run: () => actOpen("team-off", at, { persons: [p], team: here }) });
    }
    if (adminAs() && !managed() && m && x) {
      if (isLeader(m, p)) { if (p !== m.owner) role.push({ label: T("Remove as team leader"), run: () => actOpen("stop", at, { persons: [p] }) }); }
      else if (x.seat === "held" || x.seat === "lapsed") role.push({ label: T("Make team leader"), run: () => actOpen("make", at, { persons: [p] }) });
    }
    if (!managed() && may("remove", p) === "") bad.push({ label: T("Remove from licence"), run: () => actOpen("remove", at, { persons: [p] }), danger: true });
    return window.StudioRows.groups([seat, teams, role, bad]);
  }
  const ledTab = (team) => (Array.isArray(S.teams) ? S.teams : []).findIndex((t) => t && t.led === true && t.id === team);
  function boardMenu(r) {
    const m = model(), t = teamOfRow(r), p = r.getAttribute("data-p");
    if (r.classList.contains("pchip") || (!t && p)) { const x = pOf(p); return x ? { copy: copies(x.shown, x.address), acts: personActs(p, r, t ? t.team : "") } : null; }
    if (!t) return null;
    const acts = [], can = leaderWhy(m, t) === "";
    if (t.w && can) acts.push({ label: T("Withdraw the change of team leader"), run: () => leaderAsk(t.team, r), main: true });
    else if (can) acts.push({ label: t.lead ? T("Change team leader") : T("Choose a team leader"), run: () => leaderAsk(t.team, r), main: true });
    acts.push({ label: T("Show its people"), run: () => goTeam(t.team) });
    const i = ledTab(t.team);
    if (i >= 0) acts.push({ label: T("Open the Team page"), run: () => { S.teamTab = i; return openHomeTeam(); } });
    return { copy: [[T("Copy the team's name"), t.name]], acts };
  }
  /* Escape closes the bubble, or stops after the part being sent; a press elsewhere on the page closes a bubble that is not sending. */
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || S.screen !== "admin" || S.cover || !st().act) return;
    e.preventDefault(); actClose();
  });
  document.addEventListener("mousedown", (e) => {
    const a = S.screen === "admin" ? st().act : null, t = e.target;
    if (!a || a.run || (t && t.closest && (t.closest("#ogActBub") || t.closest("[data-og-pressed]")))) return;
    actClose();
  }, true);

  const ORG_ACTS = {
    "og-view": (el) => setView(el.getAttribute("data-v")),
    "og-need": (el) => {
      const v = el.getAttribute("data-v"), m = model();
      if (v === "people" || v === "admins") return setView(v);
      const t = m && m.byTeam.get(v);
      if (!t) return;
      goTeam(t.team);
      if (!t.w && leaderWhy(m, t) === "") leaderAsk(t.team, $('#ogPane [data-act-name="leader"]')); /* plant:og-need-anchor */
    },
    "og-close": () => { st().scope = null; st().full = false; redraw(); },
    "og-full": () => { const g = st(); g.full = !g.full; lay(); drawBoard(); paintPane(); },
    "og-find-clear": () => { findClear(); const q = $("#q"); if (q) q.focus(); },
    "og-again": () => orgLoad(),
    "og-lic": () => { st().lics = !st().lics; redraw(); },
    "og-lic-pick": async (el) => {
      const v = el.getAttribute("data-v"), g = st();
      g.lics = false;
      let r = null, lost = false;
      try { r = API && API.licenceChoose ? await API.licenceChoose(v) : null; } catch { lost = true; }
      /* A rejected choice: which licence is held is read, not assumed. */
      if (lost) { let l = null; try { l = await API.licence(); } catch { l = null; } if (l && !l.error) S.lic = l; }
      if (r && !r.error && S.lic) { S.lic.administers = r.administers; S.lic.adminLicence = r.adminLicence; }
      g.data = null; g.orgSaid = null; g.peopleSaid = null; g.scope = null; g.view = "org"; g.act = null; g.notes = []; g.q = ""; FOUND = null;
      orgPaint();
      await orgLoad();
      if (lost) note(g.orgSaid ? ADM.notRead() : ADM.notConfirmed(""), { elKey: '#main [data-act="og-lic"]' });
    },
    "og-export": () => pageExport(),
    "og-leader": (el) => leaderAsk(el.getAttribute("data-v"), el),
    "og-withdraw": (el) => leaderAsk(el.getAttribute("data-v"), el),
    "og-act": (el) => { const a = st().act, k = el.getAttribute("data-v"); if (a && a.el === el) return actClose(); actOpen(k, el); },
    "og-act-pick": (el) => { const a = st().act; if (!a) return; a.pick = el.getAttribute("data-v"); actRedraw(); const li = document.querySelector('#ogActRows [data-v="' + cssq(a.pick) + '"]'); if (li) li.focus(); },
    "og-act-close": () => actClose(),
    "og-act-go": () => actGo(),
    "og-stats": (el) => statsSet(el.getAttribute("data-v") === "on"),
    "og-dismiss": (el) => (API && API.licenceLapseDismiss ? adminRun(() => API.licenceLapseDismiss(el.getAttribute("data-v"), shownRef())) : null),
  };
  /* Opening the tab, from the menu or its key; the page reads afresh each time it comes to the front. */
  ORG_ACTS["to-admin"] = async () => {
    if (!adminOn()) return;
    keepFor();
    adminTabIn();
    core.leave();
    S.screen = "admin"; S.err = null;
    const g = st(), a = g.act;
    /* A question not yet sent is let go; what is being sent, or says something, stands as it was left. */
    if (a && !a.run && !a.busy && !a.said && !(a.kind === "leader" && busyTeam(a.team))) g.act = null;
    paint();
    await orgLoad();
  };

  /* The board scrolls sideways under the wheel, and draws the columns that come into sight. */
  let scrollAsked = false;
  document.addEventListener("scroll", (e) => {
    if (S.screen !== "admin" || !e.target || e.target.id !== "ogBoard" || scrollAsked) return;
    scrollAsked = true;
    requestAnimationFrame(() => { scrollAsked = false; const [a, b] = inSight(); if (B && (a < B.from || b > B.to)) drawBoard(); else spy(); });
  }, { capture: true, passive: true });
  document.addEventListener("wheel", (e) => {
    const bd = e.target && e.target.closest ? e.target.closest("#ogBoard") : null;
    if (!bd || !B || B.open || bd.scrollWidth <= bd.clientWidth || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    e.preventDefault(); bd.scrollLeft += e.deltaY;
  }, { passive: false });
  document.addEventListener("click", (e) => {
    if (S.screen !== "admin") return;
    const r = e.target && e.target.closest ? e.target.closest("#ogBoardIn .bi.act, #ogBoardIn .th.act, #ogBoardIn .pchip.act") : null;
    if (r) boardPick(r);
  });
  document.addEventListener("dblclick", (e) => {
    if (S.screen !== "admin") return;
    const r = e.target && e.target.closest ? e.target.closest("#ogBoardIn .bi.team, #ogBoardIn .th.act") : null, t = teamOfRow(r);
    if (t && !t.w && leaderWhy(model(), t) === "") leaderAsk(t.team, r);
  });
  let rz = 0;
  addEventListener("resize", () => { if (S.screen !== "admin") return; clearTimeout(rz); rz = setTimeout(() => { lay(); drawBoard(); paintPane(); }, 60); });

  return { ORG_ACTS, orgPaint, orgRail: paintRail, orgBarInput, orgBarWords: barWords, orgLoad, orgModel: model, orgFind: find };
};
