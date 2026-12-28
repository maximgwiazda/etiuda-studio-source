"use strict";
/* THE TEAM PAGE: the teams this Studio leads, their people and computers, invitations, handovers and the team covers, and the
   acts their markup writes. One function of the names of ui/app.js it reads, called once by ui/app.js before boot; the names it
   returns are bound there under their own, and TEAM_ACTS joins the act table. */
(window.STUDIO_SCREENS = window.STUDIO_SCREENS || {}).team = function (core) {
  const {
    $, ACTS, API, I, S, SELECTS, T, acctWhen, addressShaped, bubbleModule, chooseTeams, chosenAll, chosenDrop, chosenOf, chosenPaint, chosenPrune,
    ctxCopy, ctxStub, edsUp, emptyIcon, errOf, errBoxHtml, errText,
    esc, fullNamed, hasRev, joinedSaid, knownName, personLine, lapseSaid, loadProjects, localDay, motionOff, newComputerHtml, newerOut, onRelay, onScreen, onTeamDir, onlyOf,
    openHomeTeam, openUpgradePlan, ownerOn, paint, paintCover, paintMain, personShown, refreshHeld, rowHeld, saidText, samePath,
    saveTeamTyped, searchFold, seg, selectedSaid, sentLine, signDay, signInBeside, signedIn, teamName, teamNewName, teamOwnName, teamProjects, teamTakes, tell, tickCell,
    tierMs
  } = core;

  /* THE DESKS A HANDOVER FOR A KEY IN OTHER HANDS LEFT BEHIND (the ruling), named once the team's keys
     have changed since, in the copywriter's words; the shell says when every one has taken the change, once. */
  function reinviteLine(d) {
    const r = d && d.reinvite;
    if (!r) return "";
    if (Array.isArray(r.names) && r.names.length) /* plant:lb-page-names */
      return '<p class="lede alert" data-reinvite>' + esc(T("These team members have not taken the change and will need a new invitation: {NAMES}.", { NAMES: r.names.map((n) => personLine(n, n)).join(", ") })) + "</p>";
    return r.none ? '<p class="lede" data-reinvite-none>' + esc(T("Every team member has taken the change, so none needs a new invitation.")) + "</p>" : "";
  }
  /* A TEAM WITH NO CATALOG that this Studio leads is its own place: invited to, and read, by its id, where a catalog's place is its folder
     (the ruling: an invitation belongs to the team, not to a catalog). */
  const teamBare = (t) => teamTakes(t) && !!t.relay && !teamProjects(t).length; /* plant:tib-bare */
  /* END IS OFFERED ONLY WHERE IT STRANDS NOBODY (board 974, H1). A catalog, or a teammate besides this Studio, would be
     left with a lead who can no longer publish, remove a desk or move the key. This Studio is the lead and is not a
     roster row, so any teammate row is someone else. The press is not offered there. A team gone from the relay has nobody to
     strand, whatever this computer's copy still names. */
  const teamGone = (t) => (S.relayStand || []).concat(S.desks && S.desks.lapse ? S.desks.lapse : []).some((x) => x && x.team === t.id && x.step === "taken"); /* plant:te-page-gone */
  const teamEnds = (t) => teamTakes(t) && (teamGone(t) || teamEmpty(t));
  const teamEmpty = (t) => !(Array.isArray(t.catalogs) && t.catalogs.some((id) => id))
    && !teamProjects(t).length
    && !(Array.isArray(t.teammates) && t.teammates.some((m) => m && (m.id || m.name)));

  function teamTargetDir() {
    if (S.teamPickDir) return S.teamPickDir;
    const teams = S.teams || [];
    if (teams.length) {
      const idx = Math.max(0, Math.min(S.teamTab || 0, teams.length - 1));
      const t = teams[idx];
      /* A catalog on several teams names no one of them, so such a team is asked for by its own id. */
      if (teamTakes(t) && t.relay && teamProjects(t).some((x) => { const p = (S.projects || []).find((y) => y && x && y.dir === x.dir); return p && (p.teams || []).length > 1; })) return t.id; /* plant:ct-team-by-id */
      const ps = teamProjects(t).filter((x) => x && x.dir);
      if (S.teamDir && ps.some((x) => samePath(x.dir, S.teamDir))) return S.teamDir;
      if (S.open && ps.some((x) => samePath(x.dir, S.open.dir))) return S.open.dir;
      return ps[0] ? ps[0].dir : teamBare(t) ? t.id : ""; /* plant:tib-place-dir */
    }
    if (S.teamDir) return S.teamDir;
    if (S.desks && S.open && S.open.dir && !S.desksLoadedFor) return S.open.dir;
    return "";
  }

  function teamProjectInfo(dir) {
    if (!dir) return null;
    if (S.open && samePath(S.open.dir, dir)) return S.open;
    const p = (S.projects || []).find((x) => x && x.dir && samePath(x.dir, dir)) || null;
    const arch = S.teamArch && S.teamArch[dir];
    if (!p) return arch ? { dir, editions: arch, project: { rev: arch.length } } : null;
    const eds = arch || (Array.isArray(p.editions) ? p.editions : []);
    return { dir: p.dir, name: p.name, fileName: p.fileName || "", editions: eds,
      project: { id: p.id, title: p.name, rev: p.rev | 0, folder: p.folder || null, fileName: p.fileName || "" } };
  }

  /* ---- THE TEAM PAGE: ROWS THAT OPEN (the owner's choice of treatment A; the product designer's design of record) -------------------
   * The team's name is the heading, with its menu of the other teams where there are several, and the head's acts at the right; under
   * it the team's catalogs as chips, each a link to its row in the Library. Then two columns: Team members, one row a person (a face
   * with its state dot, the name, the state as a dot and a word, the catalog in use as a chip, the chevron), each row opening in place
   * to show the catalogs on that person's computers, what Studio knows of them and the acts on them; and beside it a column that stays
   * in place while the list scrolls: Waiting (only while someone waits), Team status (the bar and the counted states, each a filter of
   * the list) and Team settings (four rows that open in place). Under 1160 px the columns stack. Nothing on this page acts on a
   * catalog: the Library is every catalog act's one home.
   * ONE ROW A PERSON: Studio's roster is a list of computers. A computer's seat certificate names its person by a pseudonym (the
   * shell's personOfDesk, handed as `person` in the seat book), so computers naming the same person are one row; a computer with no
   * certificate yet has no person and is its own row until it signs in. Every count here counts people.
   * WHAT THE OPENED ROW SHOWS IS ONLY WHAT STUDIO HOLDS: the desk's own list of its Library (in-use.ec's `library`, names only, never a
   * Private one), the catalog in use as the in-use file names it, the working copies the desk sealed to this team leader, when the
   * desk last wrote to the team (the reader's lastHeard), its Etiuda version, and the join Studio kept with a time. */
  /* A seat released, no seat free and a refused sign-in are one state, the copywriter's "Cannot sign in"; why is said
     once, in the person's opened row (TP_WHY). */
  /* The state that stands for a person: a removal under way, else signed in where any computer of theirs is. A computer that is not says so on
     its own line in the opened row. */
  const TP_RANK = { waitrm: 3, ok: 2, cannot: 1, nosign: 0 };
  const TP_CANNOT = { freed: 1, full: 1, refused: 1 }; /* plant:tp-one-cannot */
  const tpStateWord = (k) => (k === "ok" ? T("Signed in") : k === "waitrm" ? T("Removal pending")
    : k === "cannot" ? T("Cannot sign in") : k === "away" ? T("Admitted, no computer yet") : k === "unsure" ? T("Admitted, computer not known") : T("Not signed in ##team"));
  /* The copywriter's three reasons. */
  const TP_WHY = (w) => (w === "freed" ? T("Their seat was released. Signing in again takes a seat while one is free.")
    : w === "refused" ? T("The sign-in was refused.")
    : T("Every desk seat on the licence is taken."));
  const tpTone = (k) => (k === "ok" ? "" : k === "nosign" || k === "away" || k === "unsure" ? " off" : " look");
  /** A day as the opened row says it: "12 Mar", "12 mar"; the year only where it is not this year. */
  function tpDay(ms) {
    if (!Number.isFinite(ms)) return "";
    return window.STUDIO_T.D(ms);
  }
  /** When a computer was last seen: the date and the time, "1 Dec, 22:10"; the year only where it is not this year. */
  function tpWhen(ms) {
    if (!Number.isFinite(ms) || !ms) return "";
    return window.STUDIO_T.D(ms, { time: true }); /* plant:tp-seen-written */
  }
  /* ONE STATE A COMPUTER, by the design's precedence: its removal, its seat, then whether it is signed in. Green means
     admitted and holding a seat; Studio has no live presence, so nothing here says online. Where this team leader is not signed in
     the seat book is not shown, and an admitted computer counts as signed in, since a desk joins only once it is. */
  function tpDeskState(d, r) {
    if (r.waiting === true) return "waitrm";
    const seats = d && d.seats && d.seats.signedIn ? d.seats : null;
    const st = seats && seats.desks && seats.desks[r.id] ? String(seats.desks[r.id].state || "") : "";
    if (st === "freed" || st === "stale") return "freed";
    if (st === "full") return "full";
    if (st === "no-licence" || st === "token" || st === "bad") return "refused";
    if (seats) return st === "seated" || st === "sending" ? "ok" : "nosign";
    return r.admitted ? "ok" : "nosign";
  }
  /** The catalog a computer has loaded, as its row shows it, or null: {k, name} with k team, old, own, personal or unread. */
  function tpInUse(c) {
    const u = c.u, mate = c.mate;
    if (u && u.unread) return { k: "unread", name: "" };
    if (!u || !u.kind) return null;
    const here = teamProjectInfo(teamTargetDir()), title = (mate && mate.catalog && mate.catalog.title) || u.title || (u.kind === "edition" && here && here.name) || "";
    if (u.kind === "own") return { k: "own", name: u.title || title };
    if (u.kind === "edition" || u.kind === "team" || u.kind === "library") return { k: c.older ? "old" : "team", name: u.kind === "edition" ? title : (u.title || title), rev: hasRev(u.rev) ? +u.rev : (u.n || "") };
    return { k: "personal", name: u.title || title };
  }
  /* THE PEOPLE OF THE TEAM, each {key, desks (newest first), name, state, ...}, in the roster's order of their first computer. A desk's
     catalogs and figures come from three reads the screen already holds: the Desks answer (`d`: roster, seats, uses), and the
     team's own row (S.teams: each teammate's lastHeard and whether its catalog is behind). */
  function tpPeople(d, team) {
    const roster = d && d.team && Array.isArray(d.team.roster) ? d.team.roster : [];
    const uses = Array.isArray(d && d.uses) ? d.uses : [];
    const mates = team && Array.isArray(team.teammates) ? team.teammates : [];
    const seatsAll = d && d.seats && d.seats.desks ? d.seats.desks : {};
    const known = S.people && Array.isArray(S.people.list) ? S.people.list : [];
    const byKey = new Map(), out = [];
    roster.forEach((r) => {
      const seat = seatsAll[r.id] || null, mate = mates.find((m) => m && m.id === r.id) || null;
      const person = seat && typeof seat.person === "string" && seat.person ? seat.person : ""; /* plant:tp-group */
      const key = person ? "p:" + person : "d:" + r.id;
      const seen = Date.parse((mate && mate.lastHeard) || "") || Date.parse((uses.find((x) => x.id === r.id) || {}).asOf || "") || 0;
      const fine = tpDeskState(d, r), why = TP_CANNOT[fine] ? fine : "";
      const c = { id: r.id, r, seat, mate, u: uses.find((x) => x.id === r.id) || null, seen, why,
        older: !!(mate && mate.catalog && !mate.catalog.foreign && mate.catalog.behind), state: why ? "cannot" : fine };
      /* Newest only on a report of it: silence, a file that does not open and a personal or changed catalog are not known. */
      const got = mate && mate.catalog, held = tpInUse(c);
      c.newest = !!got && !got.foreign && got.current === true && hasRev(got.rev) && +got.rev > 0 && !(held && /^(own|personal|unread)$/.test(held.k));
      let p = byKey.get(key);
      if (!p) { p = { key, person, desks: [] }; byKey.set(key, p); out.push(p); }
      p.desks.push(c);
    });
    out.forEach((p) => {
      /* each computer's number is its place in the roster, the order the computers joined, as Studio's other screens number it */
      p.desks.forEach((c, k) => { c.n = k + 1; });
      p.desks.sort((a, b) => b.seen - a.seen);
      /* what a computer nobody is signed in on held last is not what the person uses */
      const live = p.desks.filter((c) => c.state !== "nosign"), used = live.length ? live : p.desks;
      const top = p.desks[0], said = p.person ? known.find((x) => x && x.person === p.person) : null;
      p.state = p.desks.reduce((s, c) => (TP_RANK[c.state] > TP_RANK[s] ? c.state : s), "nosign"); /* plant:tp-any-signed */
      p.why = p.desks.map((c) => c.why).filter((w, k, a) => w && a.indexOf(w) === k);
      p.name = knownName(said && said.name) || (top.r.name === top.r.id ? "" : knownName(top.r.name));
      p.address = (said && said.address) || "";
      p.older = used.some((c) => c.older); /* plant:tp-every-computer */
      p.current = used.every((c) => c.newest); /* plant:tm-newest */
      p.chip = tpInUse(used[0]);
      if (p.chip && p.older && p.chip.k === "team") p.chip.k = "old";
      const joins = p.desks.map((c) => c.seat && Number.isFinite(c.seat.joined) ? c.seat.joined : NaN).filter(Number.isFinite);
      p.joined = joins.length ? Math.min.apply(null, joins) : NaN;
      p.door = top.r.door === "invitation" ? "invitation" : top.r.door ? "request" : "";
    });
    /* Someone on the team with no computer on it yet: a row with nothing on it but who they are and Remove. Where the person of some computer on the team is not
       known, it may be theirs, and the row says that none is known. */
    const away = d && d.team && team && d.team.id === team.id ? tpAway() : [];
    away.filter((x) => !byKey.has("p:" + x.person)).forEach((x) => out.push({ key: "p:" + x.person, person: x.person, desks: [], state: S.people.unnamed ? "unsure" : "away", why: [], name: knownName(x.name), /* plant:tp-away */
      address: x.address || "", older: false, chip: null, joined: NaN, door: "" }));
    return out;
  }
  /** The people read as on the team on screen with no computer on it, {person, name, address, removal}. */
  const tpAway = () => (S.people && Array.isArray(S.people.away) && samePath(S.people.dir, teamTargetDir()) ? S.people.away : []);
  /** What a removal of person `p` names: a computer of theirs, or the pseudonym of one who has none. */
  const tpId = (p) => (p.desks.length ? p.desks[0].id : p.person);
  /** What the shell says a removal of `id` does (removalShown), or null. */
  function removalFacts(id) {
    const s = S.desks && S.desks.seats, away = tpAway().find((x) => x.person === id);
    return s && s.signedIn && s.removal && s.removal[id] ? s.removal[id] : (away && away.removal) || null;
  }
  /** `people` are off the team: no row of theirs is drawn from what was read before, and the list is read again. */
  function awayDrop(people) {
    if (!S.people || !people.some((x) => x)) return;
    Object.assign(S.people, { away: (S.people.away || []).filter((x) => people.indexOf(x.person) < 0) });
    peopleLoad(S.people.dir);
  }
  const nameOfRow = (id) => { const row = S.desks && S.desks.team && (S.desks.team.roster || []).find((r) => r.id === id) || tpAway().find((x) => x.person === id); return knownName(row && row.name); };
  const tpInitials = (name) => String(name || "").trim().split(/\s+/).filter(Boolean).slice(0, 2).map((w) => Array.from(w)[0]).join("").toUpperCase();
  /** A member as a list names them: the name, else that it is not known, with the day they joined. */
  const tpNamed = (p) => p.name || (joinedSaid(p.joined) ? T("Name not known, joined {DATE}", { DATE: joinedSaid(p.joined) }) : T("Name not known"));
  /** THE FACE, Studio's own: a round with the person's picture, else their initials (a person's glyph where no name is known yet), and its state dot. */
  const tpFace = (name, k, person) => '<span class="pface' + tpTone(k) + '" aria-hidden="true">' + window.STUDIO_FACES.in("team", person, esc(tpInitials(name)) || I("user")) + "</span>";
  /** THE STATE, Studio's own: a 7 px dot and one word, in ink when it is good. */
  const tpState = (k, word) => '<span class="pstate' + tpTone(k) + '"><i></i>' + esc(word || tpStateWord(k)) + "</span>";
  /** THE BADGE, Studio's own: a pill with its dot; `off` hollow. */
  const tpBadge = (word, off) => '<span class="badge' + (off ? " off" : "") + '"><i></i>' + esc(word) + "</span>";
  /** AN ACT WITH ITS GLYPH, Studio's own small button; `go` is the filled act a group wants. */
  const tpBtn = (glyph, label, act, attrs, cls) => '<button class="btn sm' + (cls ? " " + cls : "") + '" data-act="' + act + '"' + (attrs || "") + ">"
    + I(glyph) + esc(label) + "</button>";
  /** THE CATALOG CHIP, Studio's own: the catalog glyph and the name; an older edition ringed, a changed copy or a personal catalog
      on the amber ground, the mark after the name where both fit (else the chip's colour and its tooltip say it). */
  function tpChip(c, link) {
    if (!c) return "";
    if (c.k === "unread") return '<span class="n">' + esc(T("unknown")) + "</span>";
    const mark = c.k === "old" ? T("older revision") : c.k === "own" ? T("changed copy") : c.k === "personal" ? T("personal") : (c.mark || "");
    return '<span class="cchip' + (c.k === "old" ? " old" : c.k === "own" || c.k === "personal" ? " own" : "") + '"' + (link || "")
      + ' title="' + esc(c.name + (mark ? " · " + mark : "")) + '">' + I("catalog") + "<span>" + esc(c.name) + "</span>" + (mark ? "<em>" + esc(mark) + "</em>" : "") + "</span>";
  }
  /* A COMPUTER'S CATALOGS, one line each: every name in its Library (the one loaded marked in use), each working copy it sealed to this
     team leader, and the act that line offers. One act a line, named for what it does: Import on the loaded catalog asks the desk for
     it; Import on a working copy lands the copy Studio holds; Withdraw takes back an ask that waits; Open opens what landed. */
  function tpLinesOf(c, team) {
    const u = c.u || {}, inUse = tpInUse(c), teamNames = teamProjects(team).map((x) => String((x && x.name) || "")).filter(Boolean);
    const landedDir = u.landed ? ((S.projects || []).find((p) => p && p.dir && String(p.dir).replace(/[\\/]+$/, "").split(/[\\/]/).pop() === u.landed) || {}).dir || "" : "";
    const loadedLine = (name) => {
      if (!inUse || inUse.k === "unread") return null;
      const st = u.waiting ? "wait" : u.landed ? "in" : (u.refused || u.lapsed || u.unopened) ? "not" : ""; /* plant:tp-imp-not */
      return { name: name || inUse.name, cat: (c.mate && c.mate.catalog && c.mate.catalog.id) || "", k: inUse.k, rev: inUse.rev, loaded: true, st, date: u.askedAt, desk: c.id,
        act: st === "wait" ? "withdraw" : st === "in" ? (landedDir ? "open" : "") : u.importable ? "import" : "", dir: landedDir };
    };
    const lines = [];
    const lib = Array.isArray(u.library) ? u.library : null;
    if (lib) {
      lib.forEach((x) => {
        if (x.loaded) { const l = loadedLine(x.name); if (l) { lines.push(l); return; } }
        lines.push({ name: x.name, k: teamNames.indexOf(x.name) >= 0 ? "team" : "personal", desk: c.id });
      });
      if (!lib.some((x) => x.loaded)) { const l = loadedLine(""); if (l) lines.unshift(l); }
    } else { const l = loadedLine(""); if (l) lines.push(l); }
    (!u.copiesLocked && Array.isArray(u.copies) ? u.copies : []).forEach((cp) => {
      const done = !!(S.copiesImported && S.copiesImported.has(c.id + ":" + cp.ref));
      const at = lines.find((l) => l.name === cp.title && (l.k === "personal" || l.k === "own"));
      const into = at || { name: cp.title || "", k: "personal", desk: c.id };
      into.wc = true;
      if (!into.st || into.st === "not") { into.st = done ? "in" : into.st; into.act = done ? "" : "copy"; into.ref = cp.ref; }
      if (!at) lines.push(into);
    });
    return lines;
  }
  /* WHAT IS THE SAME ON EVERY COMPUTER IS LISTED ONCE; what differs carries its computer's number (the order they joined). */
  function tpLines(p, team) {
    const desks = p.desks.filter((c) => c.state !== "nosign").sort((a, b) => a.n - b.n), per = desks.map((c) => tpLinesOf(c, team));
    if (per.length < 2) return p.desks.length < 2 ? per[0] || [] : (per[0] || []).map((l) => Object.assign({}, l, { pc: desks[0].n }));
    const key = (l) => [l.name, l.k, l.rev || "", l.loaded ? 1 : 0, l.wc ? 1 : 0, l.st || ""].join("|");
    const keys = per.map((ls) => ls.map(key));
    const shared = per[0].filter((l) => keys.every((ks) => ks.indexOf(key(l)) >= 0)), sk = shared.map(key);
    return shared.concat(...per.map((ls, k) => ls.filter((l) => sk.indexOf(key(l)) < 0).map((l) => Object.assign({}, l, { pc: desks[k].n }))));
  }
  /** The way to a person's figures, on each of the team's catalogs, where the organisation shows them: the catalog by its id where the computer
   *  says it, else by its name where the team has one of that name. `led` are the catalogs an earlier line led to. */
  function tpStats(l, p, team, led) {
    const on = !!(S.desks && S.desks.seats && S.desks.seats.statsPeople === true); /* plant:sp-team-page */
    if (!on || !p.person || (l.k !== "team" && l.k !== "old")) return "";
    const all = teamProjects(team).filter((x) => x && x.dir), named = all.filter((x) => x.name === l.name);
    const to = (l.cat && all.find((x) => String(x.id) === String(l.cat))) || (named.length === 1 ? named[0] : null);
    if (!to || led.has(to.dir)) return "";
    led.add(to.dir);
    return tpBtn("statistics", T("Statistics"), "stats-who-see", ' data-dir="' + esc(to.dir) + '" data-v="' + esc(p.person) + '"');
  }
  function tpLineHtml(l, p, team, led) {
    const nb = (s) => String(s).replace(/ /g, "\u00a0");
    const what = l.st === "wait" ? nb(T("requested {DATE}", { DATE: tpDay(Date.parse(l.date || "") || NaN) || window.STUDIO_T.D(l.date || "") })) + " · " + nb(T("arrives when their desk next starts"))
      : [l.k === "team" ? (l.loaded && l.rev !== "" && l.rev != null ? T("rev {N} ##short", { N: l.rev }) : "")
        : l.k === "old" ? T("rev {N} ##short", { N: l.rev }) + " · " + T("older revision")
        : l.k === "own" ? T("changed copy") : T("personal catalog"),
        l.wc ? T("draft") : "", l.st === "in" ? T("imported") : l.st === "not" ? T("not imported") : ""].filter(Boolean).join(" · ");
    const act = l.act === "withdraw" ? tpBtn("undo", T("Withdraw"), "catalog-withdraw", ' data-id="' + esc(l.desk) + '"')
      : l.act === "open" ? tpBtn("open-project", T("Open"), "open", ' data-dir="' + esc(l.dir) + '"')
      : l.act === "copy" || l.act === "import" ? tpBtn("import", T("Import ##catalog"), "desk-import", ' data-id="' + esc(l.desk)
        + '"' + (l.act === "copy" ? ' data-ref="' + esc(l.ref) + '"' : "")) : "";
    return '<div class="cline' + (l.k === "team" ? "" : l.k === "old" ? " ring" : " own") + (l.st === "wait" ? " wait" : "") + '" data-tp-line>' + I("catalog")
      + '<span class="ct"><b>' + esc(l.name) + "</b>" + (what ? "<small>" + esc(what) + "</small>" : "") + "</span>"
      + '<span class="ba">' + (l.pc ? '<span class="pcn">' + l.pc + "</span>" : "") + (l.loaded ? tpBadge(T("in use")) : "") + act + tpStats(l, p, team, led) + "</span></div>";
  }
  /* WHAT STUDIO KNOWS, one strip: when they joined (where this Studio kept it), last seen, the Etiuda version, the computers. For a
     person on several computers each computer keeps its numbered line. A computer with no person shows only when it joined. */
  function tpFacts(p) {
    const top = p.desks[0], parts = [];
    if (Number.isFinite(p.joined)) parts.push(["calendar", p.door === "request" ? T("Joined {DATE}, on request", { DATE: tpDay(p.joined) }) : T("Joined {DATE}, by invitation", { DATE: tpDay(p.joined) }), ""]);
    if (p.state !== "nosign" && top) {
      if (p.desks.length > 1) {
        parts.push(["desk", T("Computers with Desk: {N} of 3", { N: p.desks.length }), ""]);
        p.desks.slice().sort((a, b) => a.n - b.n).forEach((c) => parts.push(["#" + c.n, T("Last seen {WHEN} · Etiuda Desk {V}", { WHEN: c.seen ? tpWhen(c.seen) : "", V: c.r.version || "" })
          + (c.state === p.state ? "" : " · " + tpStateWord(c.state)), ""]));
      } else {
        if (top.seen) parts.push(["clock", T("Last seen {WHEN}", { WHEN: tpWhen(top.seen) }), ""]);
        if (top.r.version) parts.push(["info", /* plant:p5-page-version */ T("Etiuda Desk {V}", { V: top.r.version }), ""]);
        if (p.person) parts.push(["desk", T("Computers with Desk: {N} of 3", { N: 1 }), ""]);
      }
    }
    if (!parts.length) return "";
    return '<div class="fstrip">' + parts.map(([g, t, cls]) => '<span' + (cls ? ' class="' + cls + '"' : "") + ">"
      + (g.charAt(0) === "#" ? '<span class="pcn">' + g.slice(1) + "</span>" : I(g)) + esc(t) + "</span>").join("") + "</div>";
  }
  /** A PERSON OPENED: the label and the catalogs, the strip, the removal's note while it waits, and the foot with the address and Remove. */
  function tpPartHtml(p, team) {
    const lines = p.state === "nosign" ? [] : tpLines(p, team), led = new Set();
    /* A desk whose copies sealed to this team leader do not open on this computer says so, and shows nothing of them (board 962, stage 3). */
    const locked = p.state === "nosign" ? false : p.desks.some((c) => c.u && c.u.copiesLocked);
    /* A computer whose catalog Studio could not open says so and why, with its number where there are several. */
    const shut = p.state === "nosign" ? [] : p.desks.filter((c) => c.u && (c.u.unread || c.u.unopened)).sort((a, b) => a.n - b.n); /* plant:tp-shut */
    const shutSaid = (u) => window.STUDIO_T.bound(() => u.unread ? T("Studio could not open this team member's catalog file, so which catalog it uses is not known.")
      : T("This team member's copy came back, but Studio could not open it as a catalog file, so nothing was imported.") + (u.why ? " " + T("What stopped it: {WHY}", { WHY: saidText(u.why) }) : ""));
    return '<div class="oin">'
      + shut.map((c) => '<p class="n" data-tp-shut="' + esc(c.id) + '">' + (p.desks.length > 1 ? '<span class="pcn">' + c.n + "</span> " : "") + esc(shutSaid(c.u)) + "</p>").join("")
      + (locked ? '<p class="n" data-copies-locked>' + esc(T("This desk keeps copies of unlisted catalogs, but they cannot be opened on this computer, so nothing of them is shown.")) + "</p>" : "")
      + (lines.length ? '<div><p class="lab">' + esc(p.desks.length > 1 ? T("Catalogs on their computers") : T("Catalogs on this desk")) + '</p><div class="clines">'
        + lines.map((l) => tpLineHtml(l, p, team, led)).join("") + "</div></div>" : "")
      + (p.state !== "waitrm" && p.why.length ? '<div class="hint" data-tp-why>' + I("info") + "<span>" + esc(window.STUDIO_T.bound(() => p.why.map(TP_WHY).join(" "))) + "</span></div>" : "")
      + tpFacts(p)
      + (p.state === "waitrm" ? '<div class="hint" data-member-waiting="' + esc(p.desks[0].id) + '">' + I("clock") + "<span>" + esc(window.STUDIO_T.bound(() => T("Takes effect once this computer is online and up to date with the team."))) + "</span></div>" : "") /* plant:rmo-row-page */
      + (p.address ? '<div class="ofoot"><span class="n">' + esc(p.address) + "</span></div>" : "") + "</div>";
  }
  /* WHO WAITS, a sentence for each kind and a row a person beside it: an address nobody vouched for asks Admit or Decline, an invitation
     not yet accepted offers Withdraw. Rows are selected, several at once; a desk's request joins by itself and shows nothing. */
  function tmWaitRow(key, line, acts, attrs, sub, name, face) {
    const on = chosenOf("waiting").ids.has(key);
    return '<div class="tm-w' + (on ? " sel" : "") + '" data-act="row-pick" data-list="waiting" data-id="' + esc(key) + '"' + attrs + ">"
      + tickCell(on, name, "tick", ' data-of="waiting" data-id="' + esc(key) + '"') + (face || "")
      + '<div class="t"><b>' + esc(name) + "</b><small>" + line + "</small>" + (sub || "") + '</div><div class="a">' + acts + "</div></div>";
  }
  /* WHERE AN INVITATION STANDS, in one place: its row's line and what the row offers. Its email went, or did not, or the service says
     nothing of one. */
  /* "off" is a service that emails nobody; "unsure" may still arrive, so neither is offered again. */
  const tmUnsent = (x) => !x.declined && !!x.mail && x.mail !== "sent" && x.mail !== "off" && x.mail !== "unsure";
  const TM_MAIL_WHY = { held: () => T("Etiuda does not email this address yet."), listed: () => T("Etiuda does not email this address. The message can be copied and sent by hand.") };
  function tmInviteState(x, off) {
    const unsent = tmUnsent(x), why = TM_MAIL_WHY[x.mail] ? TM_MAIL_WHY[x.mail]() : "", at = ' data-v="' + esc(x.invite) + '"';
    const first = unsent ? '<span class="tm-unsent"' + (why ? ' title="' + esc(why) + '"' : "") + ">" + esc(T("Email not sent")) + "</span>"
      : x.mail === "sent" && Number.isFinite(x.mailAt) ? esc(T("email sent {DATE}", { DATE: tpDay(x.mailAt) }))
        : Number.isFinite(x.at) ? esc(T("invited {DATE}", { DATE: tpDay(x.at) })) : "";
    const again = !unsent || x.mail === "listed" ? "" : x.mail === "limit" ? '<small class="tm-lim">' + esc(T("Today's limit is reached. It can be sent tomorrow.")) + "</small>"
      : tpBtn("sync", T("Send again"), "person-invite-again", at + (off || (S.tmSending === x.invite ? " disabled" : "")));
    /* One turned down says the word and never why, and no email is offered again. */
    if (x.declined) return { line: esc([Number.isFinite(x.at) ? T("invited {DATE}", { DATE: tpDay(x.at) }) : "", T("declined ##invitation")].filter(Boolean).join(" \u00b7 ")),
      acts: tpBtn("undo", T("Withdraw"), "person-invite-withdraw", at + off, "quiet") };
    return { line: [first, x.elsewhere ? esc(T("On another team until they join.")) : ""].filter(Boolean).join(" · "),
      acts: again + (unsent ? tpBtn("copy", T("Copy message"), "person-invite-copy", at, "quiet") : "")
        + tpBtn("undo", T("Withdraw"), "person-invite-withdraw", at + off, "quiet") };
  }
  /* THE MESSAGE TO COPY, for a leader to send by their own means: the email's own words (service/licence/mail.mjs), without its footer. */
  function tmMessage(address) {
    /* As the email quotes them: a mark that could close the quotation is an apostrophe. */
    const quotable = (s) => String(s).replace(/["\p{Pi}\p{Pf}\u201a\u201e\u2033\u02ee\u05f4\u301d-\u301f\uff02]/gu, "'").replace(/'{2,}/g, "'");
    const teams = S.teams || [], team = quotable(teamName(teams[Math.max(0, Math.min(S.teamTab || 0, teams.length - 1))]));
    const name = S.lic && typeof S.lic.accountName === "string" ? quotable(S.lic.accountName.trim()) : "";
    return [T("Invitation to a team in Etiuda: “{TEAM}”.", { TEAM: team }), ""].concat(
      name ? [T("“{NAME}” invites you to the team “{TEAM}”.", { NAME: name, TEAM: team }), ""] : [], [
      T("The team's ready replies to customers are in Etiuda Desk, a program for your computer."), "",
      "1. " + T("Install Etiuda Desk from etiuda.dev. If your company installs programs for you, ask its IT department."),
      "2. " + T("Sign in with this address: {ADDRESS}.", { ADDRESS: address }), "3. " + T("Press Join on the invitation."), ""],
      S.people && S.people.managed ? [] : [T("With some accounts, such as a personal Microsoft account, your team leader also has to confirm you after you press Join."), ""], [
      "https://etiuda.dev", "", T("Not expecting this? You can ignore it. Nobody joins unless they sign in with this address and press Join.")]).join("\n");
  }
  const tmInvite = (key) => (S.people && (S.people.invites || []).find((x) => x.invite === key)) || null;
  /* SEND AGAIN: the invitation made over, for the email it did not send. The row says what came of it, and nothing else is said. */
  async function tmSendAgain(key) {
    const dir = teamTargetDir(), x = tmInvite(key);
    if (!dir || !x || !x.address || !API || !API.personInvite || S.tmSending || waitRunning) return;
    S.tmSending = key;
    paint();
    let r = null;
    try { r = await API.personInvite(dir, x.address); } catch (e) { r = { error: String((e && e.message) || e) }; }
    if (onTeamDir(dir) && S.people && samePath(S.people.dir, dir)) {
      S.people.said = !r || r.error ? Object.assign({}, S.people.said, { [key]: errOf(r) }) : {};
      await peopleLoad(dir);
    }
    S.tmSending = null;
    paint();
  }
  /* The account a person signed in with, by the provider's own name, then what it says: a work account's verified domain beside the name. */
  const TM_PROVIDERS = { microsoft: "Microsoft", google: "Google", lab: "Lab" };
  function tmAccount(c) {
    const who = [c.name || "", c.account === "work" && c.domain ? c.domain : ""].filter(Boolean).join(", "), prov = TM_PROVIDERS[c.provider];
    if (!who) return "";
    return prov ? T("{PROVIDER} account: {WHO}", { PROVIDER: prov, WHO: who }) : T("Account: {WHO}", { WHO: who });
  }
  function tmWaiting(d, led) {
    const P = S.people && samePath(S.people.dir, teamTargetDir()) ? S.people : null;
    if (!P) return "";
    /* A people list not read whole shows no row, count or seat line from it, and says so. */
    if (P.unread) return tmRow("unread", esc(T("Who is waiting could not be read just now.")), tpBtn("sync", T("Try again"), "people-again", P.reading ? " disabled" : ""), "", " data-people-unread"); /* plant:tp-waiting-unread */
    const run = waitDoneHere(), gone = new Set(run ? run.rows.filter((r) => r.state === "done").map((r) => r.key) : []), off = waitRunning ? " disabled" : "", none = tmNone();
    const said = (k) => (P.said && P.said[k] ? '<small class="tm-no" data-person-refused>' + esc(saidText(P.said[k])) + "</small>" : "");
    const asked = (P.confirms || []).filter((c) => !gone.has(c.ask)), confirms = asked.filter((c) => c.again !== true), again = asked.filter((c) => c.again === true), out = [];
    /* Those whose email did not go stand first. */
    const invites = (P.invites || []).filter((x) => !gone.has(x.invite)).sort((a, b) => tmUnsent(b) - tmUnsent(a));
    if (none && led) {
      const of = Number(tmPool().of), say = of === 1 ? T("No seat is free: the <b>{K}</b> seat on the licence is taken. Only people who already have a seat can join until one is free or added.", { K: num(of) })
        : T("No seat is free: all <b>{K}</b> on the licence are taken. Only people who already have a seat can join until one is free or added.", { K: num(of) });
      out.push(tmRow("seats", say, S.lic && S.lic.buy && S.lic.buy.pays && S.lic.buy.pays.portal ? tpBtn("external-link", T("Add seats…"), "buy-open", " data-buy-open")
        : ownerOn() ? tpBtn("licence", T("Licence…"), "licence", "") : '<p class="tm-dim">' + esc(T("The licence's owner can add seats.")) + "</p>"));
    }
    const askRow = (c) => tmWaitRow(c.ask,
      esc([Number.isFinite(c.at) ? tpDay(c.at) : "", tmAccount(c)].filter(Boolean).join(" · ")), /* plant:tp-unverified */
      tpBtn("accept", T("Admit ##person"), "person-confirm", ' data-v="' + esc(c.ask) + '"' + off) + tpBtn("close", T("Decline"), "person-decline", ' data-v="' + esc(c.ask) + '"' + off, "quiet"),
      ' data-person-confirm="' + esc(c.ask) + '"', (Number(c.claimants) > 1 ? '<small class="tm-no" data-person-several>' + esc(T("More than one person accepted this invitation, so confirm only the person you invited.")) + "</small>" : "") + said(c.ask),
      c.address || c.name || "", c.name ? tpFace(c.name, "nosign", c.person) : ""); /* plant:faces-join-named */
    if (confirms.length) {
      const n = confirms.length, v = { K: num(n) }, form = window.STUDIO_T.form(n);
      const say = n === 1 ? T("<b>{K}</b> person has accepted an invitation, but the address is not verified. Admit the person if you know them.", v)
        : form === "few" ? T("<b>{K}</b> people have accepted an invitation, but the address is not verified. Admit each person you know. ##few", v)
        : T("<b>{K}</b> people have accepted an invitation, but the address is not verified. Admit each person you know.", v);
      out.push(tmRow("confirms", say, tmFew("confirms", confirms, askRow, FEW)));
    }
    if (again.length) {
      const n = again.length, v = { K: num(n) };
      out.push(tmRow("again", n === 1 ? T("<b>{K}</b> person who left the team has asked to join again.", v)
        : window.STUDIO_T.form(n) === "few" ? T("<b>{K}</b> people who left the team have asked to join again. ##few", v)
        : T("<b>{K}</b> people who left the team have asked to join again.", v), tmFew("again", again, askRow, FEW)));
    }
    if (invites.length) {
      const n = invites.length, v = { K: num(n) };
      out.push(tmRow("invites", n === 1 ? T("<b>{K}</b> invitation has not been accepted yet.", v) : T("<b>{K}</b> invitations have not been accepted yet.", v),
        tmFew("invites", invites, (x) => { const is = tmInviteState(x, off);
          return tmWaitRow(x.invite, is.line, is.acts, ' data-person-invited="' + esc(x.invite) + '"' + (x.elsewhere ? " data-person-elsewhere" : "") + (tmUnsent(x) ? " data-person-unsent" : ""), said(x.invite), x.address); }, FEW)));
    }
    return out.join("");
  }
  /* ---- SEVERAL SELECTED on this page, Team members or Waiting, never both at once: selecting in one lets go of the other. The acts take
     only the rows shown (SELECTS' `seen`), and a change of team lets go of everything (teamPageHtml). */
  const tpNow = () => (S.desks && S.desks.team ? tpPeople(S.desks, (S.teams || []).find((t) => t && t.id === S.desks.team.id) || null) : []);
  /** Whether a person's row can be selected: its one act for several is the removal, so not where a removal already waits. */
  const tpCanGo = (p) => p.state !== "waitrm"; /* plant:tp-can-go */
  function letGoOf(list) {
    if (!chosenOf(list).ids.size) return;
    const whole = !!onlyOf(list);
    chosenDrop(list);
    if (whole) paint(); else chosenPaint(list);
  }
  SELECTS.members = { said: selectedSaid, head: selectedSaid, seen: true, press: () => letGoOf("waiting"),
    acts: (keys) => [{ label: T("Remove from team"), glyph: I("remove"), run: () => membersAsk(keys), danger: true, bar: "sel-act" }] };
  SELECTS.waiting = { said: selectedSaid, head: selectedSaid, seen: true, press: () => letGoOf("members"), acts: (keys) => waitActs(keys) };
  /** Admit, Decline and Withdraw, each only where every row selected takes it. */
  function waitActs(keys) {
    const P = S.people || {}, of = (list, k) => keys.every((x) => (Array.isArray(list) ? list : []).some((r) => r && r[k] === x));
    const act = (verb, glyph, label, danger) => ({ label, glyph: I(glyph), run: () => waitMany(verb, keys), danger, bar: "sel-act" });
    if (waitRunning || !keys.length) return [];
    return of(P.confirms, "ask") ? [act("person-confirm", "accept", T("Admit ##person"), false), act("person-decline", "close", T("Decline"), true)]
      : of(P.invites, "invite") ? [act("person-invite-withdraw", "undo", T("Withdraw"), true)] : [];
  }
  /* ONE AFTER ANOTHER, through the call one person's button makes: the service takes one person a request. The first that gets no answer
     ends it, and it and those after it are marked so; Try again sends only those it can help. What became of each stands over the rows until the
     next such act. S.waitDone is {dir, act, rows: [{key, name, state, why, said}]}, state "done", "full", "no" (refused, `why` the
     service's reason) or "unanswered". */
  let waitRunning = false, personTurn = Promise.resolve(), personKey = "";
  const waitDoneHere = () => (S.waitDone && samePath(S.waitDone.dir, teamTargetDir()) ? S.waitDone : null);
  const waitCall = (act) => (API ? { "person-confirm": API.personConfirm, "person-decline": API.personDecline, "person-invite-withdraw": API.personInviteWithdraw }[act] : null);
  const waitListed = (key) => { const P = S.people || {}; return (P.confirms || []).find((c) => c && c.ask === key) || (P.invites || []).find((x) => x && x.invite === key) || null; };
  async function waitMany(act, keys, again) {
    const dir = teamTargetDir(), call = waitCall(act);
    if (waitRunning || !dir || !keys.length || typeof call !== "function") return;
    if (keys.length === 1 && !again) { chosenDrop("waiting"); return ACTS[act](ctxStub({ "data-v": keys[0] })); }
    waitRunning = true;
    /* one row's own press still on its way is let finish, and that person is never sent a second time */
    const turn = personTurn, todo = keys.filter((key) => key !== personKey).map((key) => ({ key, name: (again && again.find((r) => r.key === key) || {}).name || (waitListed(key) || {}).address || "", state: "", said: null }));
    const kept = again ? again.filter((r) => keys.indexOf(r.key) < 0) : [];
    const run = S.waitDone = { dir, act, rows: kept.concat(todo) };
    chosenDrop("waiting");
    try {
      paint();
      await turn;
      let stopped = false;
      for (const r of todo) {
        if (stopped) { r.state = "unanswered"; continue; } /* plant:wait-stop */
        let a = null;
        try { a = await call(dir, r.key); } catch { a = null; }
        const said = a && a.error ? errOf(a) : null, why = said && typeof said === "object" ? said.why : "";
        if (a && !a.error) r.state = "done";
        else if (!a || why === "unreached") { r.state = "unanswered"; stopped = true; }
        else if (why === "seat-full") r.state = "full";
        else { r.state = "no"; r.why = why; r.said = said; }
        if (onTeamDir(dir)) paint();
      }
    } finally { waitRunning = false; }
    if (!onTeamDir(dir) || S.waitDone !== run) return;
    await peopleLoad(dir);
    if (onTeamDir(dir) && S.waitDone === run) waitSettle(run);
    if (!onTeamDir(dir)) return;
    tmTold(run);
    paint();
    await tmAfter();
    if (act === "person-confirm" && onTeamDir(dir)) await desksLoad(dir);
  }
  /** A request with no answer whose person a whole read no longer lists as waiting may have landed: it leaves the outcome rather than be
   *  counted as not done. Nothing is settled from a read that failed. */
  function waitSettle(run) {
    if (!S.people || S.people.reading || S.people.unread) return false;
    run.rows = run.rows.filter((r) => !waitHelps(r) || waitListed(r.key));
    return true;
  }
  /** Try again: the list read first, so nobody already off it is sent again; one not read sends nothing. */
  async function waitAgain() {
    const run = waitDoneHere(), dir = teamTargetDir();
    if (!run || waitRunning) return;
    waitRunning = true;
    try { paint(); await peopleLoad(dir); } finally { waitRunning = false; }
    if (!onTeamDir(dir) || S.waitDone !== run || !waitSettle(run)) { paint(); return; }
    const keys = run.rows.filter(waitHelps).map((r) => r.key); /* plant:wait-again */
    if (!keys.length) { paint(); return; }
    return waitMany(run.act, keys, run.rows);
  }
  /* THE REFUSALS, each the copywriter's words; a reason not named here is the service not accepting it. */
  function waitNo(r) {
    switch (r.why) {
      case "removed": return T("Not done: this person is no longer on the licence");
      case "administrator": return T("Not done: this person is already a co-administrator");
      case "team-unled": return T("Not done: the team has no active leader");
      case "no-seat": return T("Not done: the account signed in here is not a team leader with a seat");
      case "no-team": return T("This catalog has no team, so nobody is waiting to join. Give it a team on the Team page first.");
      case "no-signin": return T("Not done: no one is signed in to Studio");
      case "signin": return T("Not done: this computer must sign in again");
      case "no-signing": return T("Not done: this computer cannot sign for the team");
      case "managed": return T("Not done: seats follow the roles the IT department assigns");
      case "slow-down": return T("Not done: too many tries in the last hour; try again later");
      case "stale": return T("Not done: this computer's clock is wrong; correct it, then try again");
      default: return T("Not done: the licence service did not accept this");
    }
  }
  /** Whether trying again can help: no answer, too many tries, the clock, or nobody signed in. */
  const waitHelps = (r) => r.state === "unanswered" || (r.state === "no" && ["slow-down", "stale", "no-signin"].indexOf(r.why) >= 0);
  /** Whether what kept a person waiting is about everyone alike, not about that person. */
  const waitShared = (r) => r.state !== "no" || ["no-team", "team-unled", "no-seat", "signin", "no-signin", "no-signing", "managed", "slow-down", "stale"].indexOf(r.why) >= 0;
  /** What became of each, over the rows of Waiting; one reason that held for several and is nobody's own is said once, under the count. */
  function waitDoneHtml() {
    const run = waitDoneHere(), rows = run ? run.rows.filter((r) => r.state) : [];
    if (!rows.length) return "";
    const n = rows.filter((r) => r.state === "done").length, m = rows.length - n;
    const head = run.act === "person-confirm" ? T("Admitted: {N}. Not admitted: {M}.", { N: n, M: m }) : run.act === "person-decline" ? T("Declined: {N}.", { N: n }) : T("Withdrawn: {N}.", { N: n });
    const word = (r) => (r.state === "done" ? (run.act === "person-confirm" ? T("Admitted") : run.act === "person-decline" ? T("Declined") : T("Withdrawn"))
      : r.state === "full" ? T("Not admitted: no seat is free") : r.state === "unanswered" ? T("Not done: Etiuda's servers did not answer") : waitNo(r));
    const not = rows.filter((r) => r.state !== "done"), once = not.length > 1 && not.every((r) => waitShared(r) && word(r) === word(not[0]));
    return '<div class="wdone" data-waiting-done><p class="wd-h">' + esc(head) + "</p>"
      + (once ? '<p class="n" data-waiting-one="' + not[0].state + '" data-n="' + not.length + '">' + esc(word(not[0])) + "</p>" : "")
      + rows.filter((r) => !once || r.state === "done").map((r) => '<p class="n" data-waiting-one="' + r.state + '"><b>' + esc(r.name) + "</b> " + esc(word(r)) + "</p>").join("")
      + (waitRunning ? "" : '<div class="a">' + (rows.some(waitHelps) ? tpBtn("sync", T("Try again"), "waiting-again", "") : "") + tpBtn("close", T("Close"), "waiting-dismiss", "") + "</div>") + "</div>";
  }
  /* REMOVE SEVERAL FROM THE TEAM: asked once, with what will happen to exactly the people it names, and sent as one removal of all of them
     (studio:member-remove with a list: one new key, together or not at all). A person who left, joined on another computer or took a seat
     since the question was drawn makes it be asked again, not sent. */
  /** What a removal says where a computer left on the team may be one of those removed (the shell's `unnamed`), or null where every computer's person is known. */
  const unnamedSaid = (r) => (r && Array.isArray(r.unnamed) && r.unnamed.length ? T("Studio does not know whose these computers are: {COMPUTERS}. If one belongs to someone removed, remove it too.",
    { COMPUTERS: r.unnamed.map((x) => knownName(x.name) || T("Name not known")).filter((x, k, a) => a.indexOf(x) === k).join(", ") }) : null); /* plant:tp-unnamed-said */
  let membersBusy = false;
  const membersGoing = () => tpNow().filter((p) => (S.membersGoing || []).indexOf(p.key) >= 0 && tpCanGo(p));
  const removalOf = (p) => removalFacts(tpId(p));
  const membersSig = (people) => JSON.stringify(people.map((p) => [p.key, p.desks.map((c) => c.id).sort(), removalOf(p), ownerOn()]));
  function membersAsk(keys) {
    if (!S.desks || !S.desks.team) return;
    S.membersGoing = keys.slice();
    const people = membersGoing();
    if (people.length < 2) { S.membersGoing = null; return people.length ? ACTS["member-remove"](ctxStub({ "data-id": tpId(people[0]) })) : null; }
    S.memberGoing = ""; S.memberName = ""; S.teamWant = "remove"; S.cover = "team"; S.err = null;
    paint();
  }
  /** The one Confirm of a removal, of one person or of several (words-studio wd6b). */
  const removeConfirm = () => '<button class="btn solid" data-act="do-member-remove">' + I("remove") + esc(T("Confirm")) + "</button>";
  function membersCoverHtml() {
    const people = membersGoing(), n = people.length, line = (s, attr) => '<p class="lede" ' + (attr || "data-removal") + ">" + s + "</p>";
    S.membersShown = membersSig(people);
    /* Who may not be removed from here (leadStaysOf, adminStaysOf) ends the question: the sentence under each name, and only Cancel. */
    const stays = people.filter((p) => leadStaysOf(tpId(p)) || adminStaysOf(tpId(p)));
    const of = (p) => removalOf(p) || {}, each = people.map((p) => (p.desks.length ? Math.max(p.desks.length, Number(of(p).computers) || 1) : 0)), computers = each.reduce((s, c) => s + c, 0);
    const kept = people.filter((p) => of(p).scope === "kept" || of(p).scope === "team").length;
    const leads = ownerOn() ? people.filter((p) => of(p).scope === "licence" && of(p).lead === true).length : 0;
    const body = stays.length ? stays.map((p) => line("<b>" + esc(tpNamed(p)) + "</b><br>" + esc(adminStaysOf(tpId(p))
        ? T("{NAME} is a co-administrator of this licence, so nothing was changed. Only the licence's owner or another administrator can do this.", { NAME: p.name || T("This person") })
        : T("This team member is a team leader. Only the licence owner can remove a team leader from the team.")), "data-member-stays")).join("")
      : (each.some((c) => c > 1) ? line(esc(T("They leave the team on all their computers in it at once. Computers leaving: {C}.", { C: computers }))) : "")
        + (kept ? line(esc(T("Keeping their seat on the licence: {K}. They leave this team only, and return to it by joining again or by being admitted.", { K: kept }))) : "")
        + (leads ? line(esc(T("Seats that become available on the licence: {L}.", { L: leads }))) : "");
    const err = S.err ? '<div class="kv" data-err><span class="n">' + esc(errText()) + signInBeside() + "</span></div>" : "";
    /* Who: the names as the list writes them, since the list behind is blurred. */
    const who = '<ul class="rm-names" data-removal-names>' + people.map((p) => "<li>" + esc(tpNamed(p)) + "</li>").join("") + "</ul>";
    return "<h2>" + esc(T("Remove {N} from the team?", { N: n })) + '</h2><div class="body">' + who + body + err + "</div>"
      + '<div class="foot"><span class="spacer"></span><button class="btn" data-act="cover-close">' + esc(T("Cancel")) + "</button>"
      + (stays.length || !n ? "" : removeConfirm()) + "</div>";
  }
  async function membersRemove() {
    const t = S.desks && S.desks.team, dir = teamTargetDir(), people = membersGoing(), n = people.length;
    if (!t || membersBusy) return;
    if (!n || membersSig(people) !== S.membersShown || people.some((p) => leadStaysOf(tpId(p)) || adminStaysOf(tpId(p)))) { S.err = null; paintCover(); return; }
    membersBusy = true;
    let r = null;
    try { r = await API.memberRemove(dir, t.id, people.reduce((all, p) => all.concat(p.desks.length ? p.desks.map((c) => c.id) : [p.person]), []), true); }
    finally { membersBusy = false; }
    if (!onTeamDir(dir)) return;
    if (!(r && r.resealOwed && r.said)) {
      if (!r || r.error) { S.err = errOf(r); paintCover(); return; }
      if (r.removed === false) { S.err = r.said || r.refused || null; paintCover(); return; }
    }
    S.cover = null; S.err = null; S.teamWant = ""; S.membersGoing = null;
    people.forEach((p) => chosenOf("members").ids.delete(p.key));
    S.dkNote = [r.resealOwed && r.said ? saidText(r.said) : r.pending ? { wait: T("The removal ({N}) waits until Studio is connected and up to date, and then applies by itself.", { N: n }) }
      : unnamedSaid(r) ? T("No longer admitted to the team: {NAMES}.", { NAMES: people.map(tpNamed).join(", ") }) : T("Removed from the team: {N}.", { N: n })];
    if (unnamedSaid(r)) S.dkNote.push({ look: unnamedSaid(r) });
    if (!r.pending && typeof r.catchUpSaid === "string" && r.catchUpSaid) S.dkNote.push(T(r.catchUpSaid));
    if (r.team && Array.isArray(r.team.roster)) { S.desks = r; S.desksLoadedFor = dir; }
    else if (Array.isArray(r.removed) && Array.isArray(t.roster)) t.roster = t.roster.filter((m) => r.removed.indexOf(m.id) < 0);
    awayDrop(people.map((p) => p.person));
    paint();
    tmAfter();
  }
  /* THE PARTS OF THE PAGE: the state of the team in sentences, each with what it rests on beside it; the members, whoever needs a look
     first; and the settings, each with its control in sight. No sentence stands unless it is true. */
  const TP_LINES = ["ok", "older", "cannot", "waitrm", "nosign", "away", "unsure"];
  const TP_TONE = { ok: "ok", older: "old", cannot: "look", waitrm: "look", nosign: "off", away: "off", unsure: "off" };
  /* A person on an older revision is signed in; "ok" here is signed in and not known to be on an older one. */
  const tpIn = (p, f) => (f === "older" ? !!p.older && p.state === "ok" : f === "ok" ? p.state === "ok" && !p.older : p.state === f);
  const num = (n) => window.STUDIO_T.N(n);
  const FEW = 3, FIRST = 12;
  const tmAll = () => S.tmAll || (S.tmAll = {});
  /* One seat pool: the owner's is the licence's one count {held, of}; a team leader's, what studio:licence-team gives. */
  const tmPool = () => (S.licSeatsCounts && Number.isFinite(Number(S.licSeatsCounts.of)) ? S.licSeatsCounts : (S.licTeam && S.licTeam.desks) || null); /* plant:tp-pool-one */
  const tmNone = () => { const p = tmPool(); return !!p && Number(p.of) > 0 && Number(p.held) >= Number(p.of); };
  /* The seats, read when a team is first shown and after every act that takes or gives one. */
  async function tmSeats() {
    const own = ownerOn(), read = API && (own ? API.licenceSeats : API.licenceTeam);
    if (typeof read !== "function") return;
    let r = null;
    try { r = await read(); } catch { return; }
    if (!r || r.error) return;
    if (own) { if (r.counts && typeof r.counts === "object") S.licSeatsCounts = r.counts; }
    else if (r.team !== undefined) S.licTeam = r;
  }
  const tmAfter = () => tmSeats().then(teamsRead);
  /* What the last act did, under the first sentence; a removal that waits and a computer left unnamed are not said as done. */
  const tmNote = () => (S.dkNote || []).map((x) => {
    const said = typeof x === "string" ? x : x.wait || x.look, tone = typeof x === "string" ? "" : x.wait ? " wait" : " look";
    return '<span class="tm-note' + tone + '" role="status">' + I(tone === " wait" ? "clock" : tone ? "info" : "accept") + "<span>" + esc(said) + "</span></span>";
  }).join("");
  /** Several answered at once: how many went through, in one line. */
  function tmTold(run) {
    const k = run && run.rows.filter((x) => x.state === "done").length;
    if (!k || run.rows.length < 2) return;
    const v = { N: num(k) };
    S.dkNote = [run.act === "person-confirm" ? T("Admitted: {N}.", v) : run.act === "person-decline" ? T("Declined: {N}.", v) : T("Invitations withdrawn: {N}.", v)];
  }
  const tmRow = (key, say, beside, cls, attrs) => '<div class="tm-row' + (cls ? " " + cls : "") + '" data-tm="' + key + '"' + (attrs || "") + '><p class="tm-say">' + say
    + (key === "people" ? tmNote() : "") + '</p><div class="tm-ev">' + (beside || "") + "</div></div>";
  const tmShowAll = (key, n, all) => '<button type="button" class="btn sm" data-act="tm-all" data-v="' + key + '">' + esc(all ? T("Show fewer") : T("Show all: {N}", { N: num(n) })) + "</button>";
  /** A list's first few, then "Show all". */
  const tmFew = (key, list, html, few) => {
    const all = tmAll()[key] || list.length <= few + 1;
    return (all ? list : list.slice(0, few)).map(html).join("") + (all ? "" : '<div class="tm-more">' + tmShowAll(key, list.length) + "</div>");
  };

  /* When the team was made and under which account, by what is known, "" where neither is. The person's name stands beside the address only
     where Studio knows it: the signed-in person's own, or a member it lists. */
  function tpMadeSaid(d, team) {
    const m = d && d.made && d.team && team && d.team.id === team.id ? d.made : null;
    if (!m) return "";
    const date = m.at ? tpDay(m.at) : "", by = String(m.by || "");
    const listed = by && !m.name ? tpPeople(d, team).find((p) => p.name && String(p.address).toLowerCase() === by.toLowerCase()) : null;
    const name = m.name || (listed ? listed.name : ""), who = by ? (name ? name + ", " + by : by) : "";
    return date && who ? T("Created {DATE} by {PERSON}", { DATE: date, PERSON: who }) : date ? T("Created {DATE}", { DATE: date })
      : who ? T("Created by {PERSON}", { PERSON: who }) : "";
  }
  /* TEAM SETTINGS, each with its control in sight: what a member's export does, sharing cards, the plain copy, the IT department's
     template, and ending the team. Each shows where the team offers it today. */
  function tpSettingsHtml(d, dir, team, why) {
    /* With no read of the team yet, or none it can give, only ending it can be offered. */
    const t = d && d.team, rows = [], asBare = !d || !!d.asBare, led = team.led !== false; /* plant:tib-bare-body */
    const projInfo = teamProjectInfo(dir) || S.open, eds = projInfo && Array.isArray(projInfo.editions) ? projInfo.editions : [], last = eds.length ? eds[eds.length - 1] : "";
    const add = (glyph, name, line, control, attrs) => rows.push('<div class="tm-set"' + (attrs || "") + ">" + I(glyph) + "<div><b>" + esc(name) + "</b><small>" + esc(line) + '</small></div><div class="c">' + control + "</div></div>");
    const sharingOn = !(t && t.sharing === "off"); /* plant:sharing-off-read */
    if (t && t.sealed && !why && !asBare && led) add("lock", T("Files a team member exports"), T("Sealed files open only inside the team."),
      seg("team-exports", [["plain", T("Plain ##team")], ["sealed", T("Sealed")]], t.exportsSealed ? "sealed" : "plain"));
    if (t && !why && onRelay(d.folder) && !asBare && led) add("cards", T("Sharing replies between team members"),
      d.teamUnsent === true /* plant:sharing-pending */ ? (sharingOn ? T("On here; the desks offer it once the next publish reaches them.") : T("Off here; the desks stop offering it once the next publish reaches them."))
        : T("Team members can send individual replies to named colleagues."), seg("team-sharing", [["off", T("Off")], ["on", T("On")]], sharingOn ? "on" : "off"));
    if (!asBare) {
      const n = hasRev(projInfo && projInfo.project && projInfo.project.rev) ? +projInfo.project.rev : last, rev = last ? T("rev {N} ##short", { N: n }) : "";
      add("export", T("Plain copy of the latest revision"), last ? (projInfo.name ? projInfo.name + ", " : "") + rev : T("never published"),
        last ? tpBtn("export", T("Export…"), "arch-export", ' data-e="' + esc(last) + '"') : "");
    }
    if (t && !asBare) add("licence", T("For your IT department"), T("A policy template that ties every desk to this team leader."),
      tpBtn("export", T("Save the template…"), "policy-save", "") + tpBtn("copy", T("Copy the values"), "policy-copy", ""), " data-it");
    /* End is offered only where ending strands nobody; elsewhere it stands dim, with why. */
    if (led) {
      const ends = teamEnds(team);
      add("delete", T("Ending the team"), ends ? T("Nobody is on it and no catalog reaches it.") : T("Possible once nobody is on it and no catalog reaches it."),
        tpBtn("delete", T("End team…"), "team-end", ' data-team="' + esc(team.id) + '"' + (ends ? "" : " disabled")));
    }
    const made = tpMadeSaid(d, team);
    return rows.length ? '<div class="gcard tm-sets" data-tp-settings><div class="ch"><span>' + esc(T("Team settings")) + "</span>"
      + (made ? '<small class="tm-made" data-tp-made>' + esc(made) + "</small>" : "") + '</div><div class="tm-grid">' + rows.join("") + "</div></div>" : "";
  }
  /* THE HEAD: the team's name, its menu of the other teams where there are several, then Rename…, New team… and Add people…, the one
     filled act. Ending a team stands with its settings. */
  /** A team as the page heads it: its own name or default, else its catalogs, else "Team"; never its id, which is Settings' Technical details' to show. */
  const tpTeamName = (t) => teamOwnName(t) || teamProjects(t).map((x) => String((x && x.name) || "")).filter(Boolean).join(", ") || T("Team");
  const tmGap = (t) => !!(t && t.move && t.move.ended && t.move.ended.old === null);
  function tpHeadHtml(teams, idx, cur) {
    const many = teams.length > 1, led = !!cur && cur.led !== false; /* plant:team-strip-one */
    const people = (t) => {
      if (S.desks && S.desks.team && S.desks.team.id === t.id) return tpPeople(S.desks, t).length;
      const s = new Set(); (t.teammates || []).forEach((m) => s.add(m.person ? "p:" + m.person : "d:" + m.id)); return s.size;
    };
    /* The one thing that team needs, where this Studio knows it: who waits to be admitted is read for the team on screen. */
    const needs = (t) => {
      if (tmGap(t)) return T("no team leader");
      const P = S.people, here = S.desks && S.desks.team && S.desks.team.id === t.id && P && !P.reading && Array.isArray(P.confirms) ? P.confirms.length : 0;
      if (here && t.led !== false) return T("to admit: {N}", { N: num(here) });
      return (t.teammates || []).some((m) => m && m.catalog && m.catalog.behind) ? T("On an older revision") : "";
    };
    const menu = many && S.tpMenu ? '<div class="menu-list tp-menu tm-menu" role="menu" data-tp-menu>'
      + (teams.length > 8 ? '<input class="field" id="tmFind" type="text" autocomplete="off" spellcheck="false" placeholder="' + esc(T("Search teams")) + '" aria-label="' + esc(T("Search teams")) + '">' : "")
      + '<div class="tm-teams">' + teams.map((t, i) => {
        const look = needs(t);
        return '<button class="mi" role="menuitem" data-act="team-tab" data-i="' + i + '" tabindex="-1"' + (i === idx ? ' aria-current="true"' : "") + ">" + (i === idx ? I("accept") : '<span class="ic"></span>')
          + "<span>" + esc(tpTeamName(t)) + "</span>" + (look ? '<em class="tm-look">' + esc(look) + "</em>" : "") + "<small>" + num(people(t)) + "</small></button>";
      }).join("") + "</div></div>" : "";
    const switcher = many ? '<button class="btn sm icon" data-act="tp-team-menu" aria-haspopup="menu" aria-expanded="' + !!S.tpMenu + '" aria-label="' + esc(T("Teams")) + '">' + I("chevron-down") + "</button>" : ""; /* plant:team-strip-two */
    return '<div class="tp-head"><h1>' + esc(tpTeamName(cur)) + "</h1>" + switcher + '<span class="tm-acts">'
      + (led ? tpBtn("rename", T("Rename…"), "team-rename", "") : "") /* plant:ui-rename-btn */
      + tpBtn("add", T("New team…"), "team-new", "") /* plant:team-another-btn */
      + (led ? tpBtn("user", T("Add people…"), "team-add", "", "go") : "") + "</span>" + menu + "</div>";
  }
  /* A MOVE OF MEMBERS, ON THE TEAM'S OWN ROW, in the agreed wording and no control of its own: on the team the members move into, how many have
     moved while any is to come and the switched-off desks' line beside it, then the catalog's coming line until its hand-up is taken up and its
     arrival line after; on the team they left, the one line that stands (the agreed heading where the service names no new leader), or, where the change was put back or
     ran out, the two lines that say so. `team.move` is src/move.mjs teamView, which the shell puts on each team; a team made for a move the service has not yet taken says so once the asking has failed five times, and goes when the service takes it. */
  function moveLinesHtml(team) {
    const v = team && team.move;
    if (!v) return "";
    const own = tpTeamName(team), line = (key, said) => '<p class="lede" data-move-' + key + ">" + esc(said) + "</p>";
    /* The team's default would name the wrong leader here, so a team never renamed is "this team". */
    const typed = typeof team.name === "string" ? team.name : "";
    const led = v.gone && v.gone.to ? { NEW: v.gone.to, TEAM: typed, DATE: signDay(localDay(v.gone.at)) } : null;
    const gone = led ? line("gone", typed ? T("{NEW} has led {TEAM} since {DATE}. The catalog stays here, but no longer reaches the team.", led) /* plant:mv-line-gone */
      : T("{NEW} has led this team since {DATE}. The catalog stays here, but no longer reaches the team.", led))
      : v.gone ? line("gone", typed ? T("{TEAM} has a new team leader", { TEAM: typed }) : T("This team has a new team leader")) : ""; /* plant:mv-line-gone-nameless */
    const ins = (Array.isArray(v.ins) ? v.ins : []).map((m) => {
      const from = m.from || own;
      if (m.stuck) return line("stuck", T("The members of {TEAM} are waiting for the licence service to accept the team. If this lasts, the licence owner or the organisation's IT can check that this account is still a team leader and has a seat.", { TEAM: from })); /* plant:mv-line-stuck */
      return (m.moving ? line("moving", T("team members moved: {K} of {N}", { K: m.K, N: m.N })) + line("moving-sub", T("Desks that are switched off move when next opened.")) : "") /* plant:mv-line-moving */
        + (m.catalog === "coming" ? line("coming", T("{TEAM} is now led from here. Its catalog is on its way: it arrives once a team member's computer is online, usually within minutes.", { TEAM: from })) /* plant:mv-line-coming */
          : m.catalog === "came" ? line("came", T("The catalog for {TEAM} has arrived.", { TEAM: from })) : "")
        + newerLine(m.newer);
    }).join("");
    /* A change of team leader that ended without effect: what happened, then where the team stands, together (src/move.mjs endedOf). */
    const e = v.ended;
    const ended = !e ? "" : line("ended", e.kind === "lapsed" ? T("The change of team leader lapsed: the new team leader's Studio did not take the team over.") : T("The change of team leader was withdrawn.")) /* plant:mv-line-ended */
      + (e.old ? line("ended-stands", T("{OLD} stays team leader.", { OLD: e.old })) : ""); /* plant:mv-line-stands */
    return gone + ins + ended;
  }
  /* A NEWER REVISION LEFT OUT (src/move.mjs teamView `newer`): it came from a member's computer after the catalog taken up was changed here,
     so it was not taken in; where this Studio has since published that revision or a later one it is not called newer. Where its catalog
     is kept, one act lands it as a separate catalog, a new id of its own, through the cover any catalog file takes, and the other sends it to
     the Recycle Bin; the line stands until one of them is done. With none kept the line is only closed. The line sits on the team's own row, so it names no team. */
  function newerLine(n) {
    if (!n) return "";
    const said = n.published /* plant:mv-line-published */
      ? T("Revision {REV} came from a team member's computer after revision {HERE} was published here, so it was not taken in.", { REV: n.rev, HERE: n.here })
      : T("A newer revision came from a team member's computer after the catalog was changed here, so it was not taken in.");
    return '<p class="lede" data-move-newer>' + esc(said) /* plant:mv-line-newer */
      + (n.copy ? " " + tpBtn("add", T("Add as a separate catalog"), "tp-move-copy", ' data-move="' + esc(n.move) + '"') : "")
      + " " + tpBtn(n.copy ? "delete" : "close", n.copy ? T("Delete this copy") : T("Close"), "tp-move-dismiss", ' data-move="' + esc(n.move) + '"') + "</p>"; /* plant:mv-line-dismiss */
  }
  /* INVITATIONS PASTED AS A LIST. The field takes one address as it always did, or several, one a line or parted by commas, semicolons
     or spaces; "Name <address>" gives its address. A text with no "@" is a name, never a list. The addresses go to the service one
     after another, each through the one-person call, and the outcome of each is a row that stays, one list a team (S.piLists), until it is
     cleared or a new invitation is made on that team; the servers silent once, or a refusal true of every address, nothing more is sent. */
  const piRunning = new Set();
  const piKey = (dir) => String(dir == null ? "" : dir).replace(/\\/g, "/").toLowerCase();
  const piListAt = (dir) => (S.piLists && S.piLists[piKey(dir)]) || null;
  const piKeep = (dir, L) => { S.piLists = Object.assign({}, S.piLists); if (L) S.piLists[piKey(dir)] = L; else delete S.piLists[piKey(dir)]; };
  const PI_STOPS = ["stale", "signin", "person-lead-invite", "no-signing", "no-relay", "untrusted", "signature"];
  /* Try again takes the rows never asked, whatever stopped the list, and the one row a clock refused. */
  const piAgain = (o) => !!o && (o.k === "unsent" || o.k === "limit" || (o.k === "stopped" && o.again === true));
  const piBusyAt = (dir) => piRunning.has(piKey(dir));
  /* Confirm in Add people admits and invites before and beside a list's own run. */
  let piAdding = 0;
  /** Whether people are being admitted or invited, of any team. */
  const piSending = () => piAdding > 0 || piRunning.size > 0; /* plant:up-invites */
  function piParse(text) {
    const t = String(text == null ? "" : text), out = [];
    if (t.indexOf("@") < 0) return out;
    const clean = (v) => String(v).trim().replace(/^["'(]+|["')]+$/g, "");
    t.split(/[\r\n;]+/).forEach((seg) => {
      const named = seg.indexOf("<") >= 0;
      const re = /<([^<>]*)>|,|[^\s,<>]+/g;
      let m, name = [];
      /* What stands directly before <address>, with no comma between, is the contact's name, whatever it looks like, and is dropped. */
      const flush = () => { name.forEach((v) => { if (!named || v.indexOf("@") >= 0) out.push(v); }); name = []; };
      while ((m = re.exec(seg))) {
        if (m[0] === ",") { flush(); continue; }
        const v = clean(m[1] !== undefined ? m[1] : m[0]);
        if (m[1] === undefined) { if (v) name.push(v); continue; }
        name = [];
        if (v) out.push(v);
      }
      flush();
    });
    return out;
  }
  /** The rows a list starts with: what needs no request is decided here, what is left waits (`o` null) to be sent. */
  function piRowsOf(tokens) {
    const P = S.people, seen = new Set();
    const mine = new Set(P && !P.unread && Array.isArray(P.invites) ? P.invites.filter((x) => x && !x.declined).map((x) => String(x && x.address || "").toLowerCase()).filter(Boolean) : []);
    const there = new Set(P && Array.isArray(P.members) ? P.members.map((a) => String(a).toLowerCase()) : []); /* not the roster's: there a person removed still has a computer */
    return tokens.map((address) => {
      const low = address.toLowerCase();
      if (!addressShaped(address)) return { address, o: { k: "bad" } };
      if (seen.has(low)) return { address, o: { k: "dup" } };
      seen.add(low);
      return { address, o: there.has(low) ? { k: "team" } : mine.has(low) ? { k: "mine" } : null };
    });
  }
  /** What one answer of the invitation call comes to. The refusal's `why` is the shell's name for its sentence. */
  function piOutcome(r) {
    /* `unmailed`: on the list, its email met the day's limit; its row under Waiting says so, and it is not counted as invited. */
    if (r && !r.error) return r.mail === "limit" ? { k: "invited", unmailed: true } : { k: "invited" };
    const said = errOf(r), why = said && typeof said === "object" ? said.why : "";
    if (why === "already-invited-named") return { k: "held", name: said.vars && said.vars.NAME };
    if (why === "already-invited") return { k: "held" };
    if (why === "invite-several") return { k: "several" };
    if (why === "invite-not-signed-in") return { k: "nosignin" };
    if (why === "invite-gone") return { k: "gone" };
    if (why === "invite-domain" || why === "invite-public-domain") return { k: "domain", said };
    if (why === "lead-name-address") return { k: "bad" };
    if (why === "unreached") return { k: "unsent" };
    if (why === "slow-down") return { k: "limit" };
    /* A refusal true of every address stops the list, its sentence said once; about one address, the list goes on, but two odd ones in a row stop it. */
    if (PI_STOPS.indexOf(why) >= 0) return { k: "stopped", said, again: why === "stale" };
    return { k: "said", said, odd: why === "unknown" || why === "malformed" };
  }
  function piWords(o) {
    switch (o && o.k) {
      case "invited": return T("Invited");
      case "held": return o.name ? T("Already invited by {NAME}", { NAME: o.name }) : T("Already invited by another team leader");
      case "mine": return T("Already invited, waiting for an answer");
      case "team": return T("Already on the team");
      case "dup": return T("More than once in the list, counted once");
      case "bad": return T("Not an email address");
      case "several": return T("Several accounts use this address, so no one was invited");
      case "nosignin": return T("No recent sign-in to Etiuda with this address");
      case "gone": return T("Can no longer be invited");
      case "unsent": return T("Not sent: Etiuda's servers did not answer");
      case "limit": return T("Not sent: the limit for one hour has been reached");
      case "stopped": return T("Not sent");
      case "domain": case "said": return saidText(o.said);
      default: return "";
    }
  }
  /** What a press says at once where every address it sent met the day's limit; "" otherwise. */
  const piUnmailed = (rows) => {
    const n = rows.filter((x) => x.o && x.o.unmailed).length;
    return n && !rows.some((x) => x.o && x.o.k === "invited" && !x.o.unmailed)
      ? T("Not emailed today: {N}.", { N: num(n) }) + " " + T("Today's limit is reached. The emails can be sent tomorrow.") : "";
  };
  /** A list sent, row by row: each waiting row goes through the one-person call after the last answered; the servers silent once, the rest is not sent. */
  async function piRun(L) {
    const dir = L.dir, at = piKey(dir);
    if (piRunning.has(at)) return;
    piRunning.add(at);
    L.busy = true;
    const show = () => { if (onTeamDir(dir)) paint(); };
    show();
    let sent = false, halt = null, odd = 0;
    L.stop = null;
    try {
      for (const row of L.rows) {
        if (row.o) continue;
        if (halt) { row.o = Object.assign({}, halt, { again: true }); continue; }
        let r;
        try { r = await API.personInvite(dir, row.address, true); } catch (e) { r = { error: String((e && e.message) || e) }; }
        row.o = piOutcome(r);
        if (row.o.k === "invited") sent = true;
        odd = row.o.odd ? odd + 1 : 0;
        if (row.o.k === "unsent" || row.o.k === "limit") halt = { k: row.o.k };
        else if (row.o.k === "stopped") { halt = { k: "stopped", again: row.o.again }; L.stop = row.o.said; }
        else if (odd >= 2) halt = { k: "stopped", again: false };
        show();
      }
    } finally { L.busy = false; piRunning.delete(at); }
    if (!onTeamDir(dir)) return;
    if (sent) await peopleLoad(dir);
    show();
  }
  /* WHAT AN ADMINISTRATOR CHANGED IN A TEAM (src/people-orders.mjs), done by this Studio with nobody pressing. Each person's row says it for a week
     (`d.orders`, the shell's rowsOf), and one bubble says it once. The bubble takes no focus and stands only while nothing else is on screen; Close or
     Show tells it as read, and the rows Show led to stay marked until the page is left. The designer's and the copywriter's. */
  const ordRows = (d) => new Map((d && Array.isArray(d.orders) ? d.orders : []).map((r) => [r.person, r]));
  const ordName = (r) => r.name || T("Name not known");
  const ordNew = (r) => (S.ordDue || []).some((n) => n.id === r.notice) || (S.ordTint || []).some((n) => n.id === r.notice);
  /** Someone who joined another team: the bubble's sentence, and their row's second half; on its leader's invitation, the team's name, its leader's, or
     neither, as the service gave them; `moved`, that they moved and no more; `left`, that they left the team themselves. */
  const ordMoved = (m) => { const PERSON = m.name || T("Name not known"), NEW = m.to, NEWLEAD = m.by;
    return m.left ? T("{PERSON} left the team.", { PERSON }) : m.moved ? T("{PERSON} moved to another team.", { PERSON }) : NEW && NEWLEAD ? T("{PERSON} moved to {NEW}, invited by {NEWLEAD}.", { PERSON, NEW, NEWLEAD }) : NEW ? T("{PERSON} moved to {NEW} by invitation.", { PERSON, NEW })
      : NEWLEAD ? T("{PERSON} moved to {NEWLEAD}'s team by invitation.", { PERSON, NEWLEAD }) : T("{PERSON} moved to another team by invitation.", { PERSON }); };
  const ordInto = (r) => (r.moved ? T("to another team") : r.to ? T("to {NEW}", { NEW: r.to }) : r.by ? T("to {NEWLEAD}'s team", { NEWLEAD: r.by }) : "");
  /** A changed person's state: what was done, and who asked it where the service gave a name. */
  function ordState(r) {
    const seat = r.kind === "seat", DATE = tpDay(r.at);
    if (r.invited || r.moved) return '<span class="pstate po-state"><span><b>' + esc(T("Moved {DATE}", { DATE })) + "</b>" + (ordInto(r) ? " \u00b7 " + esc(ordInto(r)) : "") + "</span></span>";
    const what = seat ? T("Not admitted: no seat is free") : r.kind === "on" ? T("Admitted {DATE}", { DATE }) : r.left ? T("Left {DATE}", { DATE }) : T("Taken off {DATE}", { DATE });
    const by = !r.by ? "" : r.kind === "off" ? T("by {ADMIN}", { ADMIN: r.by }) : T("added by {ADMIN}", { ADMIN: r.by });
    return '<span class="pstate po-state' + (seat ? " po-seat" : r.kind === "on" ? " po-on" : "") + '"><span><b>' + esc(what) + "</b>" + (by ? " \u00b7 " + esc(by) : "") + "</span></span>";
  }
  const ordMark = (r) => ' data-order="' + esc(r.notice) + '"';
  /** The changed people with no computer on the team: taken off, let in and not here yet, or waiting for a seat. A row of these opens nothing. */
  function ordRowsHtml(d, people, want) {
    return Array.from(ordRows(d).values()).filter((r) => !people.some((p) => p.person === r.person) && (!want || searchFold(r.name || "").indexOf(want) >= 0)).sort((a, b) => b.at - a.at)
      .map((r) => '<div class="prow tm-p po-row' + (ordNew(r) ? " po-new" : "") + '"' + ordMark(r) + "><span></span>" + tpFace(r.name, r.kind === "seat" ? "cannot" : "nosign", r.person)
        + '<b class="pn">' + esc(ordName(r)) + "</b>" + ordState(r) + "<span></span><span></span></div>").join("");
  }
  /** What the shell has done and the leader has not closed; asked as the page starts and at each nudge. */
  async function ordersAsk() {
    const r = API && API.peopleOrders ? await API.peopleOrders() : null;
    if (!r || r.error || !Array.isArray(r.due)) return;
    const was = JSON.stringify(S.ordDue || []);
    S.ordDue = r.due;
    if (was === JSON.stringify(r.due)) return;
    if (S.screen === "projects" && S.home === "team" && !S.cover) await desksLoad(); else ordersPaint();
  }
  const ordTeam = (n) => (S.teams || []).findIndex((t) => t && t.id === n.team);
  /** `show`: whether the bubble offers Show, which it does not where every changed row is in sight. */
  function ordBubbleHtml(n, show) {
    const TEAM = teamName((S.teams || [])[ordTeam(n)]), names = (l) => l.map((x) => x || T("Name not known")).join(", ");
    const btn = (act, word, main) => '<button type="button" class="btn sm' + (main ? " primary" : "") + '" data-act="' + act + '" data-v="' + esc(n.id) + '">' + esc(word) + "</button>";
    const acts = '<div class="tour-actions">' + (show ? btn("orders-show", T("Show ##orders")) : "") + btn("orders-close", T("Close"), true) + "</div>";
    if (n.seat) return '<h3 id="ordH">' + esc(n.seat.name ? T("{NAME} could not be let in", { NAME: n.seat.name }) : T("Not admitted: no seat is free")) + "</h3>"
      + (n.seat.by ? '<p class="vb-out">' + esc(T("Added to {TEAM} by {ADMIN}, and no seat is free.", { TEAM, ADMIN: n.seat.by })) + "</p>" : "")
      + acts;
    const said = n.asked.map((g) => [g.by ? T("{ADMIN}'s changes are done.", { ADMIN: g.by }) : "", g.on.length ? T("Admitted: {NAMES}.", { NAMES: names(g.on) }) : "",
      g.off.length ? T("Taken off: {NAMES}.", { NAMES: names(g.off) }) : ""].filter(Boolean).join(" ")).concat((n.moved || []).map(ordMoved));
    return '<h3 id="ordH">' + esc(T("{TEAM}'s people changed", { TEAM })) + "</h3>" + said.map((x) => '<p class="vb-out">' + esc(x) + "</p>").join("")
      + acts;
  }
  const ordHere = (team) => S.screen === "projects" && S.home === "team" && !S.teamPickDir && ((S.teams || [])[S.teamTab || 0] || {}).id === team;
  const ordDom = (id) => Array.from(document.querySelectorAll("#main [data-order]")).filter((r) => r.getAttribute("data-order") === id);
  /** Whether `el` stands whole inside the page's own area. */
  function ordInSight(el) {
    const r = el.getBoundingClientRect(), m = $("#main").getBoundingClientRect();
    return r.height > 0 && r.top >= Math.max(0, m.top) && r.bottom <= Math.min(innerHeight, m.bottom);
  }
  /** Whether every row of the notice `n` is in sight on its team's page; one a search or a filter hides is not. */
  function ordSeen(n) {
    const d = S.desks;
    if (!ordHere(n.team) || !d || !d.team || d.team.id !== n.team) return false;
    const rows = ordDom(n.id);
    return rows.length === (d.orders || []).filter((r) => r.notice === n.id).length && rows.every(ordInSight);
  }
  /* Where the bubble points: down at the Team members heading on its team's page, else at Team in the left panel, where Show leads, else at the Menu
     button. With the changed rows in sight and no room over the heading it keeps to the panel's width, so it covers no row. */
  const ordHang = { width: 340, prefer: "below" };
  function ordAt() {
    if (!ordShown) return null;
    const head = ordHere(ordShown.team) ? document.querySelector("#main [data-tp-heading]") : null;
    if (head && ordInSight(head) && head.getBoundingClientRect().top - (ordEl ? ordEl.offsetHeight : 0) > 24) return Object.assign(ordHang, { width: 340, prefer: "above" }), head;
    const row = document.querySelector('#rail [data-act="home"][data-v="team"]'), r = row && row.getBoundingClientRect();
    if (!r || !r.height || r.top < 0 || r.bottom > innerHeight) return Object.assign(ordHang, { width: 340, prefer: "below" }), $("#btnMenu");
    const seen = ordSeen(ordShown);
    return Object.assign(ordHang, { width: seen ? Math.round(r.width) : 340, prefer: seen ? "below" : "right" }), row;
  }
  /* Anything a person is in the middle of holds it back: a window, the tour, a menu, another bubble, an open editor, the Import page. */
  const bubHeld = (own) => !!(S.cover || S.tour != null || S.places || (S.screen === "project" ? S.section : S.home) === "import" || S.naming || S.menu || S.acctPop || S.tabList || S.ctx || edsUp())
    || Array.from(document.querySelectorAll(".bub")).some((b) => b.id !== own && b.getClientRects().length > 0);
  let ordShown = null, ordEl = null, ordUnhang = null, ordWired = false, ordGoing = false;
  function ordersPaint() {
    if (S.ordTint && !ordGoing) S.ordTint = S.ordTint.filter((x) => ordHere(x.team));
    const due = (S.ordDue || []).find((x) => ordTeam(x) >= 0) || null, n = due && signedIn() && !bubHeld("ordBub") ? due : null;
    if (due && !ordWired) {
      ordWired = true;
      ["pointerup", "keyup"].forEach((t) => document.addEventListener(t, () => { if ((S.ordDue || []).length) setTimeout(ordersPaint, 0); })); /* what held it back may close with no paint */
      let raf = 0;
      ["scroll", "resize"].forEach((t) => window.addEventListener(t, () => { if (ordShown && !raf) raf = requestAnimationFrame(() => { raf = 0; ordersPaint(); }); }, { passive: true, capture: true }));
    }
    ordShown = n;
    if (!n) { if (ordUnhang) { ordUnhang(); ordUnhang = null; } if (ordEl) { ordEl.remove(); ordEl = null; } return; }
    const html = ordBubbleHtml(n, !ordSeen(n));
    let el = ordEl;
    if (!el) {
      el = ordEl = document.createElement("div");
      el.id = "ordBub"; el.className = "bub adm-bub";
      el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "false"); el.setAttribute("aria-labelledby", "ordH"); el.setAttribute("data-side", "none");
      el.style.visibility = "hidden";
      document.body.appendChild(el);
    }
    if (el.__said !== html) { el.innerHTML = html; el.__said = html; if (ordUnhang) { ordUnhang(); ordUnhang = null; } }
    el.style.visibility = "";
    if (!ordUnhang) bubbleModule().then((m) => { if (el.isConnected && !ordUnhang) ordUnhang = m.hangBubble(el, ordAt, ordHang); }, () => {});
  }
  /* THE STATE: a sentence about the people with a bar beside it, which is the filter, then who waits, what did not go through, the catalogs
     the team receives, and the lines that stand about the team itself. */
  /* Up to date is said only where a catalog reaches the team and each person signed in is known to hold its newest or an older revision. */
  const tmExact = (people, cats) => !!cats && !people.some((p) => p.state === "ok" && !p.older && !p.current);
  function tmPeopleRow(people, cats) {
    const n = (k) => people.filter((p) => tpIn(p, k)).length, N = people.length, ok = n("ok"), older = n("older"), f = S.tpFilter || "";
    if (!N) return tmRow("people", esc(T("Nobody is on this team yet.")), "");
    const exact = tmExact(people, cats);
    const said = exact ? ok : people.filter((p) => p.state === "ok").length, v = { N: num(N), K: num(said) };
    const say = cats && older === N && N > 1 ? T("All <b>{N}</b> people are signed in, with an older revision.", v)
      : said === N && N === 1 ? (exact ? T("<b>1</b> person, signed in and up to date.") : T("<b>1</b> person, signed in."))
      : said === N ? (exact ? T("All <b>{N}</b> people are signed in and up to date.", v) : T("All <b>{N}</b> people are signed in.", v))
      : N === 1 ? (exact ? T("<b>{K}</b> of 1 person is signed in and up to date.", v) : T("<b>{K}</b> of 1 person is signed in.", v))
      : said === 1 ? (exact ? T("<b>{K}</b> of {N} people is signed in and up to date.", v) : T("<b>{K}</b> of {N} people is signed in.", v))
      : exact ? T("<b>{K}</b> of {N} people are signed in and up to date.", v) : T("<b>{K}</b> of {N} people are signed in.", v);
    const bar = '<div class="tm-bar" aria-hidden="true">' + TP_LINES.map((k) => { const c = n(k); return c ? '<i class="' + TP_TONE[k] + '" style="flex:' + c + '"></i>' : ""; }).join("") + "</div>";
    const key = ok === N ? "" : '<div class="tm-key">' + TP_LINES.map((k) => {
      const c = n(k);
      return c ? '<button type="button" class="' + (f === k ? " on" : "") + '" data-act="tp-filter" data-v="' + k + '" aria-pressed="' + (f === k) + '"><i class="' + TP_TONE[k] + '"></i>'
        + esc(tmWord(k, exact)) + "<b>" + num(c) + "</b></button>" : ""; /* plant:tp-status-count */
    }).join("") + "</div>";
    return tmRow("people", say, bar + key);
  }
  const tmWord = (k, exact) => (k === "older" ? T("On an older revision") : k === "ok" && exact ? T("Up to date") : tpStateWord(k));
  /** What did not go through: several answered at once, or people added together. What went through is in the rows above. */
  function tmOutcome(dir) {
    const run = waitDoneHere(), out = [];
    if (run && run.rows.some((r) => r.state && r.state !== "done")) out.push(tmRow("done", esc(T("Not everyone could be answered.")), waitDoneHtml()));
    const L = piListAt(dir);
    if (L && L.busy) out.push(tmRow("sending", T("Inviting: <b>{K}</b> of {N}.", { K: num(L.rows.filter((x) => x.o).length), N: num(L.rows.length) }), ""));
    const no = L && !L.busy ? L.rows.filter((x) => x.o && x.o.k !== "invited" && x.o.k !== "dup") : [];
    if (no.length) {
      const v = { K: num(no.length), N: num(L.rows.length) };
      out.push(tmRow("not", L.rows.length === 1 ? T("<b>{K}</b> of 1 person was not added.", v) : T("<b>{K}</b> of {N} people were not added.", v),
        (L.stop ? '<p class="tm-dim" data-invite-stop>' + esc(saidText(L.stop)) + "</p>" : "")
        + tmFew("not", no, (x) => '<div class="tm-w plain" data-invite-row="' + L.rows.indexOf(x) + '" data-outcome="' + esc(x.o.k) + '"><div class="t"><b>' + esc(x.address) + "</b><small>" + esc(piWords(x.o)) + "</small></div></div>", FEW)
        + '<div class="tm-more">' + (no.some((x) => piAgain(x.o)) ? tpBtn("refresh", T("Try again"), "invite-list-retry", "") : "") + tpBtn("close", T("Clear the list"), "invite-list-dismiss", "", "quiet") + "</div>",
        "", " data-invite-list"));
    }
    return out.join("");
  }
  /** The catalogs the team receives, each a link to its row under Catalogs; a catalog not among this Studio's keeps the one act that takes it off. */
  function tmCatalogs(cur) {
    const cats = (Array.isArray(cur.catalogs) ? cur.catalogs : []).filter(Boolean), ps = teamProjects(cur), beside = [], links = [];
    /* A catalog the team lists that is not among this Studio's is named by a teammate's catalog of that id, else by the titles teammates use
       that no catalog here carries, in turn, else by its id. */
    const knownTitles = new Set(ps.map((p) => p && (p.name || p.title)).filter(Boolean));
    const unused = (cur.teammates || []).map((m) => m && m.catalog && m.catalog.title).filter((x) => x && !knownTitles.has(x));
    cats.filter((id) => !core.ctWrites(cur.id, id)).forEach((cid) => {
      /* The Library's row first, as it carries the catalog's name where the team's own entry carries none. */
      const pr = (S.projects || []).find((p) => p && p.dir && (p.id === cid || ps.some((x) => x && x.id === cid && x.dir && samePath(x.dir, p.dir))))
        || ps.find((p) => p && p.id === cid);
      if (pr && pr.dir) {
        links.push('<button type="button" class="tm-link" data-act="tp-lib" data-dir="' + esc(pr.dir) + '">' + esc(pr.name || pr.title || cid) + "</button>, " /* plant:sm25-receives */
          + esc(hasRev(pr.rev) && +pr.rev ? T("rev {N} ##short", { N: +pr.rev }) : T("not published yet")));
        return;
      }
      const mate = (cur.teammates || []).find((m) => m && m.catalog && (m.catalog.id === cid || m.catalog.catalogId === cid));
      const title = mate && mate.catalog.title ? mate.catalog.title : unused.shift() || "";
      beside.push('<p class="tm-dim tp-orphan">' + esc(title ? T("{TITLE}, not among this Studio's catalogs", { TITLE: title }) : T("catalog {ID}, not among this Studio's catalogs", { ID: cid }))
        + (teamTakes(cur) ? " " + tpBtn("remove", T("Take off this team"), "team-catalog-leave", ' data-dir="" data-team="' + esc(cur.id) + '" data-cat="' + esc(cid) + '"') : "") + "</p>");
    });
    const authors = core.ctAuthorRows(cur.id).map((r) => tmRow(r.key, r.say, r.beside, r.look ? "look" : "", " data-tm-author")).join("");
    if (!links.length && !beside.length) return authors || tmRow("catalogs", esc(T("No catalog reaches this team yet.")), tpBtn("catalog", T("Choose one under Catalogs"), "tp-lib", ' data-dir=""'));
    const last = links.length > 1 ? links.pop() : "";
    const say = !links.length ? "" : last ? T("The team receives {LIST} and {LAST}.", { LIST: links.join("; "), LAST: last }) : T("The team receives {LIST}.", { LIST: links[0] });
    return tmRow("catalogs", say, beside.join("")) + authors;
  }
  function tmSayHtml(d, dir, team, people, banners) {
    const led = team.led !== false, gap = tmGap(team), P = S.people && samePath(S.people.dir, dir) ? S.people : null, rows = [];
    if (gap) {
      /* A team with no leader says so first, and takes an administrator to the choice. */
      const admin = ownerOn() || !!(S.lic && Array.isArray(S.lic.administers) && S.lic.administers.length);
      rows.push(tmRow("leader", esc(T("This team has no team leader. Its people keep the catalogs they have, but nobody can be added or removed.")),
        '<p class="tm-dim">' + esc(team.move.ended.kind === "lapsed" ? T("The change of team leader lapsed: the new team leader's Studio did not take the team over.") : T("The change of team leader was withdrawn.")) + "</p>"
        + (admin ? tpBtn("administration", T("Choose a team leader…"), "tm-leader", ' data-team="' + esc(team.id) + '"', "go") : '<p class="tm-dim">' + esc(T("An administrator of the licence chooses one.")) + "</p>"), "look"));
    }
    if (d && d.team) rows.push(tmPeopleRow(people, (Array.isArray(team.catalogs) ? team.catalogs : []).filter(Boolean).length), tmWaiting(d, led), tmOutcome(dir));
    rows.push(tmCatalogs(team));
    /* A person who left this team for a licence of their own, and the trial's people the licence bought had no seat for. */
    const left = P && Array.isArray(P.left) ? P.left.map((x) => '<p class="lede" data-person-left>'
      + esc(T("{PERSON} is no longer on {TEAM}: they bought their own licence.", { PERSON: x.name, TEAM: teamName(team) })) + "</p>").join("") : "";
    const noSeat = P && Array.isArray(P.noSeat) && P.noSeat.length ? '<p class="lede" data-trial-no-seat>'
      + esc(T("The licence you bought has fewer seats than the trial had people. Left without a seat: {NAMES}. Adding seats or admitting them again brings them back.", { NAMES: P.noSeat.join(", ") })) + "</p>" : ""; /* plant:tp-no-seat */
    const lines = (gap ? "" : moveLinesHtml(team)) + (banners || "") + left + noSeat + (P ? tpReductionHtml(P) : "");
    return '<div class="gcard tm-state">' + rows.join("") + (lines ? '<div class="tm-lines">' + lines + "</div>" : "") + "</div>";
  }
  /* THE PEOPLE: whoever needs a look first, then by name. What is well is not written on the row; a press opens it, its box, Ctrl and Shift
     select it, and Remove from team stands on it. */
  const TM_ORDER = { cannot: 0, waitrm: 1, nosign: 2, away: 3, unsure: 3, ok: 5 };
  const TM_WHY = (w) => (w === "freed" ? T("seat released") : w === "refused" ? T("sign-in refused") : T("no seat free"));
  const tmState = (p) => (p.state === "ok" ? "" : tpState(p.state,
    tpStateWord(p.state) + (p.state === "cannot" && p.why.length ? ": " + TM_WHY(p.why[0]) : "")));
  function tmMembers(d, team, people) {
    const led = team.led !== false, only = onlyOf("members"), chosen = chosenOf("members").ids, f = S.tpFilter;
    /* THE BAR SEARCHES THE TEAM'S MEMBERS by name, address and the catalog in use. */
    const want = searchFold(S.q || ""), coll = new Intl.Collator(window.STUDIO_T.lang() === "pl" ? "pl" : "en-GB");
    const said = (p) => searchFold([p.name, p.address, p.chip && p.chip.name].filter(Boolean).join(" ")).indexOf(want) >= 0;
    const rank = (p) => (p.state === "ok" && p.older ? 4 : TM_ORDER[p.state]); /* plant:tm-order */
    const list = people.filter((p) => (only ? only.has(p.key) : (!f || tpIn(p, f)) && (!want || said(p)))).sort((a, b) => rank(a) - rank(b) || coll.compare(a.name, b.name));
    const narrowed = !!only || !!f || !!want, whole = narrowed || tmAll().people || list.length <= FIRST + 3, shown = whole ? list : list.slice(0, FIRST);
    const goes = (p) => led && tpCanGo(p), can = shown.filter(goes).map((p) => p.key);
    /* What an administrator changed is said in place of the state while its bubble or its mark stands, and after that only until a computer of
       theirs is signed in, which gives the state and the catalog back. Trouble keeps its own state, on a marked row. */
    const changed = ordRows(d), theirs = (p) => (p.person && changed.get(p.person)) || null, fresh = (p) => !!theirs(p) && ordNew(theirs(p));
    const told = (p) => ((p.state === "ok" || p.state === "nosign" || p.state === "away" || p.state === "unsure") && (fresh(p) || !p.desks.some((c) => c.state === "ok")) ? theirs(p) : null);
    const row = (p) => {
      /* Someone with no computer has nothing to open. */
      const open = S.tpOpen === p.key, opens = p.desks.length > 0;
      return '<div class="prow orow tm-p' + (told(p) ? " po-row" : "") + (fresh(p) ? " po-new" : "") + (open ? " open" : "") + (chosen.has(p.key) ? " sel" : "")
        + (S.cover === "team" && S.teamWant === "remove" && S.memberGoing === tpId(p) ? " going" : "") + '"' + (theirs(p) ? ordMark(theirs(p)) : "")
        + (opens ? ' data-act="tp-row" role="button" aria-expanded="' + open + '"' : "") + ' tabindex="0" data-v="' + esc(p.key) + '"'
        + ' data-ctx="desk" data-name="' + esc(p.name) + '" data-address="' + esc(p.address || "") + '"'
        + (goes(p) ? ' data-desk="' + esc(tpId(p)) + '" data-list="members" data-id="' + esc(p.key) + '"' : "") + ">"
        + (goes(p) ? tickCell(chosen.has(p.key), tpNamed(p), "tick", ' data-of="members" data-id="' + esc(p.key) + '"') : "<span></span>") + tpFace(p.name, p.state, p.person)
        + '<b class="pn">' + esc(p.name || T("Name not known")) + (!p.name && joinedSaid(p.joined) ? ' <span class="n">' + esc(T("joined {DATE}", { DATE: joinedSaid(p.joined) })) + "</span>" : "") + "</b>"
        + (told(p) ? ordState(told(p)) : '<span class="tm-c">' + tpChip(p.chip) + '</span><span class="tm-s">' + tmState(p) + "</span>")
        + '<span class="tm-go">' + (led && p.state !== "waitrm" ? tpBtn("remove", T("Remove from team"), "member-remove", ' data-id="' + esc(tpId(p)) + '" data-name="' + esc(p.name) + '"') : "") + "</span>"
        + (opens ? '<span class="chev">' + I("chevron-down") + "</span>" : "<span></span>") + "</div>"
        + (opens ? '<div class="opart' + (open ? " shown" : "") + '" data-tp-part="' + esc(p.key) + '"><div>' + (open ? tpPartHtml(p, team) : "") + "</div></div>" : "");
    };
    const fWord = f ? tmWord(f, tmExact(people, (team.catalogs || []).filter(Boolean).length)) : "";
    const ordered = ordRowsHtml(d, people, want);
    return '<div class="gcard tm-members" data-tp-members><div class="ch">' + (can.length ? tickCell(chosenAll("members", can), T("Team members"), "tick-all", ' data-of="members"') : "<span></span>")
      + "<span data-tp-heading>" + esc(T("Team members")) + '</span><span class="count" data-tp-count>' + esc(narrowed ? T("{K} of {N}", { K: num(list.length), N: num(people.length) }) : num(people.length)) + "</span>"
      + (f ? '<span class="cchip tp-flt" data-act="tp-filter" data-v="" role="button" tabindex="0" title="' + esc(fWord) + '">' + esc(fWord) + I("close") + "</span>" : "") + "</div>"
      + (narrowed && !want ? "" : ordered) + shown.map(row).join("")
      + (whole ? (tmAll().people && !narrowed && people.length > FIRST + 3 ? '<div class="tm-foot">' + tmShowAll("people", list.length, true) + "</div>" : "") : '<div class="tm-foot">' + tmShowAll("people", list.length) + "</div>")
      + (want && !shown.length && !ordered ? '<p class="tm-foot tm-dim" data-tp-none>' + esc(T("No team member matches this search.")) + "</p>" : "") + "</div>";
  }
  let tmSought = "";
  /** THE PAGE. `d` the Desks answer for the team's place, `team` its row in S.teams; `banners` the lines that stand about the team. */
  function teamPageHtml(d, dir, team, banners) {
    const people = d && d.team ? tpPeople(d, team) : [];
    /* Another team's page starts with nothing selected: one person may be on both. A row that went, or whose removal now waits, is let go. */
    if (team && S.tpChosenFor !== team.id) { chosenDrop("members"); chosenDrop("waiting"); S.tpChosenFor = team.id; } /* plant:tp-sel-team */
    if (d && d.team) chosenPrune("members", (k) => people.some((p) => p.key === k && tpCanGo(p)));
    if (S.people && !S.people.reading) chosenPrune("waiting", (k) => !S.people.unread && !!waitListed(k));
    if (S.tpOpen && !people.some((p) => p.key === S.tpOpen)) S.tpOpen = "";
    if (!(TP_LINES.indexOf(S.tpFilter) >= 0 && people.some((p) => tpIn(p, S.tpFilter)))) S.tpFilter = "";
    if (d && d.team && S.tmSeatsFor !== team.id) { S.tmSeatsFor = team.id; tmSeats().then(() => { if (onTeamDir(dir) && !S.cover) paint(); }); }
    /* While a search stands, who was found comes first, at the top of the page. */
    if ((S.q || "") !== tmSought) { tmSought = S.q || ""; setTimeout(() => { const m = $("#main"); if (m) m.scrollTop = 0; }, 0); }
    const members = people.length ? tmMembers(d, team, people) : "", state = tmSayHtml(d, dir, team, people, banners);
    return '<div class="tp tm" data-team-page data-team="' + esc((team && team.id) || "") + '">' + tpHeadHtml(S.teams || [], Math.max(0, (S.teams || []).indexOf(team)), team)
      + (S.q ? members + state : state + members) + ((d && d.team) || teamEnds(team) ? tpSettingsHtml(d, dir, team, (d && d.why) || "") : "") + "</div>";
  }
  /* ADDING PEOPLE: one bubble for one address, a pasted list, or a colleague found by name; what stands in the way is said before Confirm. */
  const tmAdd = () => S.tmAdd || (S.tmAdd = { text: "", picks: [], err: "" });
  /** What was typed: names (no "@"), and the addresses the invitation list reads, shaped or not. */
  function tmTyped(text) {
    const parts = String(text || "").split(/[\r\n;]+/).map((x) => x.trim()).filter(Boolean);
    const names = [].concat(...parts.filter((x) => x.indexOf("@") < 0).map((x) => x.split(",").map((n) => n.trim()).filter(Boolean)));
    const found = piParse(parts.filter((x) => x.indexOf("@") >= 0).join("\n"));
    return { names, found, good: found.filter(addressShaped), bad: found.filter((x) => !addressShaped(x)) };
  }
  /* The colleagues who signed in and are on no seat here yet; the last name typed narrows them, by a word of the name or the address. */
  const tmColleagues = () => ((S.people && !S.people.unread && S.people.list) || []).filter((p) => !p.seated);
  function tmPickHtml() {
    const A = tmAdd(), q = tmTyped(A.text).names, last = searchFold(q[q.length - 1] || ""), all = tmColleagues();
    if (!all.length) return "";
    const hit = all.filter((p) => A.picks.indexOf(p.person) >= 0 || !last || searchFold(p.name || "").indexOf(last) === 0
      || searchFold((p.name || "") + " " + (p.address || "")).split(/[\s.@_-]+/).some((w) => w.indexOf(last) === 0)); /* plant:tp-search-local */
    return '<p class="tm-lab">' + esc(T("Colleagues who have already signed in need no invitation:")) + '</p><div class="tm-pick" data-people>'
      + (hit.length ? hit.map((p) => '<label data-person="' + esc(p.person) + '"><input type="checkbox" data-tm-pick="' + esc(p.person) + '"' + (A.picks.indexOf(p.person) >= 0 ? " checked" : "") + "><span><b>"
        + esc(p.name || p.address || "") + "</b>" + (p.name && p.address ? " " + esc(p.address) : "")
        + (p.waiting === true ? ' · <span data-person-waiting>' + esc(T("waiting for a free seat")) + "</span>" : "") /* plant:seat-wait-ui-tag */
        + "</span></label>").join("") : "<p>" + esc(T("Nobody by that name has signed in.")) + "</p>") + "</div>";
  }
  function tmCountHtml() {
    const A = tmAdd(), t = tmTyped(A.text), p = tmPool(), free = p ? Math.max(0, Number(p.of) - Number(p.held)) : Infinity, n = t.good.length + A.picks.length, out = [];
    [].concat(A.err || []).forEach((e) => out.push(esc(e)));
    if (t.bad.length) out.push(esc(T("Not an email address: {LIST}", { LIST: t.bad.slice(0, 3).join(", ") })) + (t.bad.length > 3 ? " +" + (t.bad.length - 3) : ""));
    if (t.good.length > 1 || (t.good.length && A.picks.length)) out.push(T("To be added: <b>{N}</b>", { N: num(n) }));
    if (free < Math.max(1, n)) out.push(free ? T("Seats free on the licence: <b>{N}</b>. Beyond that, people who have no seat join as seats are freed or added.", { N: num(free) })
      : esc(T("No seat is free, so anyone added now who has no seat joins once one is.")));
    return out.map((x) => "<p>" + x + "</p>").join("");
  }
  const tmCan = () => { const A = tmAdd(), t = tmTyped(A.text); return !piBusyAt(teamTargetDir()) && t.good.length + A.picks.length + t.names.length > 0; };
  function tmAddHtml() {
    const t = (S.teams || [])[Math.max(0, Math.min(S.teamTab || 0, (S.teams || []).length - 1))];
    const label = T("Email addresses, one or a whole list, or a colleague's name"); /* plant:invite-words */
    return "<h2>" + esc(T("Add people to {TEAM}", { TEAM: teamName(t) })) + '</h2><div class="body tm-add"><label for="tmAddText">' + esc(label) + "</label>"
      + '<textarea id="tmAddText" rows="3" spellcheck="false" maxlength="20000">' + esc(tmAdd().text) + '</textarea><div data-tm-picks>' + tmPickHtml() + '</div><div data-tm-count>' + tmCountHtml() + "</div><p>"
      + esc(S.people && S.people.mailing ? T("Each person gets an email with the steps. The invitation waits in Etiuda Desk until they sign in with that address.")
        + (S.people.mailFrom ? " " + T("The email shows your sign-in address: {ADDRESS}.", { ADDRESS: S.people.mailFrom }) : "")
        : T("No email is sent. The invitation appears in Etiuda Desk when the person signs in with that address.")) + "</p></div>"
      + '<div class="foot"><span class="spacer"></span><button class="btn" data-act="cover-close">' + esc(T("Cancel")) + "</button>"
      + '<button class="btn solid" data-act="tm-add-go"' + (tmCan() ? "" : " disabled") + ">" + esc(T("Confirm")) + "</button></div>";
  }
  /* The bubble's lines as the field stands, painted in place so the caret stays. */
  function tmAddTold(picks) {
    const c = document.querySelector("#dlg [data-tm-count]"), go = document.querySelector('#dlg [data-act="tm-add-go"]'), p = document.querySelector("#dlg [data-tm-picks]");
    if (c) c.innerHTML = tmCountHtml();
    if (go) go.disabled = !tmCan();
    if (picks && p) {
      const box = p.querySelector(".tm-pick"), y = box ? box.scrollTop : 0;
      p.innerHTML = tmPickHtml();
      const b = p.querySelector(".tm-pick");
      if (b) b.scrollTop = y;
    }
  }
  /* A LICENCE THAT SHRINKS (the sign-in bug hunt's finding 9): from the day it shrinks the seats of those not chosen are not renewed, so
     the licence's owner chooses who keeps a seat, each person by a tick, and saves it; a co-lead sees each staying person marked. */
  function tpReductionHtml(P) {
    const red = P && P.reduction && typeof P.reduction === "object" ? P.reduction : null;
    if (!red) return "";
    const list = P.list || [];
    const isOwner = (p) => p.owner === true; /* plant:seat-team-ui-owner */
    const stayOrder = Array.isArray(P.stayOrder) ? P.stayOrder : list.filter((p) => p.stays === true && !isOwner(p)).map((p) => p.person);
    const kept = new Set(stayOrder), staying = (p) => isOwner(p) || kept.has(p.person);
    const choosesStays = !!(S.lic && S.lic.signinOwner === true); /* plant:seat-team-ui-colead */
    const rows = list.map((p) => '<div class="wrow" data-person="' + esc(p.person) + '">' + tpFace(p.name, "nosign", p.person) + '<div class="t"><b>' + esc(p.name || p.address || "") + "</b>"
      + (p.name && p.address ? "<small>" + esc(p.address) + "</small>" : "") + "</div>"
      + (staying(p) ? '<span class="tag" data-person-stays>' + esc(T("stays")) + "</span>" : "")
      + (!isOwner(p) && choosesStays ? '<label class="row2">' + tickCell(staying(p), T("Keeps a seat"), "person-stay", ' data-v="' + esc(p.person) + '"') + "<span>" + esc(T("Keeps a seat")) + "</span></label>" : "") + "</div>").join("");
    const redLine = '<p class="n" data-people-reduction>' /* plant:seat-team-ui-line */
      + esc(T("From {DATE}, seats on this licence: {COUNT}. Seated now: {SEATED}.", { DATE: signDay(red.at), COUNT: String(red.seats), SEATED: String(red.seated) })) + "</p>";
    return redLine + '<p class="n" data-people-reduction-rest>' + esc(T("From {DATE}, the seats of those not chosen are not renewed: each of their desks and Studios works until its last confirmation runs out, then stops.", { DATE: signDay(red.at) })) + "</p>"
      + (rows ? '<div class="tp-hits tp-stay">' + rows + "</div>" : "")
      + (choosesStays ? '<div class="strip"><button class="btn sm" data-act="seat-stay-save">' + esc(T("Save who stays")) + "</button>"
        + (P.staySaved ? '<span class="n" data-seat-stay-saved>' + esc(T("Who stays is saved.")) + "</span>"
          : P.staySaid ? '<span class="n" data-seat-stay-refused>' + esc(saidText(P.staySaid)) + "</span>" : "") + "</div>" : "");
  }
  /* ROWS THAT OPEN, MOVING (the design of record's Motion): one member open at a time. The opened part grows from the row to its height
     on a grid row animated from 0fr to 1fr over --m-resize, clipped while it grows, the rows below pushed in the same time; what is
     inside fades in and rises 6 px a beat later; closing is shorter (--m-move, the inside gone over --m-dismiss). Another row pressed
     while one is open closes that one and opens this in one movement, the pressed row held under the hand. Every length is a tier,
     so html.e-still and reduced motion make the change instant; the one scroll is told to jump there too. */
  let tpMoving = 0;
  function tpOpenPart(key) { return document.querySelector('#main [data-tp-part="' + (window.CSS && CSS.escape ? CSS.escape(key) : key) + '"]'); }
  function tpToggle(key, focusRow) {
    const main = $("#main"), people = S.desks && S.desks.team ? tpPeople(S.desks, (S.teams || []).find((t) => t && S.desks.team && t.id === S.desks.team.id) || null) : [];
    const was = S.tpOpen || "", next = was === key ? "" : key, still = motionOff();
    const rowOf = (k) => document.querySelector('#main [data-act="tp-row"][data-v="' + (window.CSS && CSS.escape ? CSS.escape(k) : k) + '"]');
    const pressed = rowOf(key), topBefore = pressed ? pressed.getBoundingClientRect().top : 0;
    S.tpOpen = next;
    if (was) {
      const r = rowOf(was), part = tpOpenPart(was);
      if (r) { r.classList.remove("open"); r.setAttribute("aria-expanded", "false"); }
      if (part) {
        part.classList.remove("shown");
        const inner = part.firstElementChild;
        const clear = () => { if (S.tpOpen !== was && inner) inner.innerHTML = ""; };
        if (still) clear(); else setTimeout(clear, tierMs("--m-move") + 40);
      }
    }
    if (next) {
      const r = rowOf(next), part = tpOpenPart(next), p = people.find((x) => x.key === next);
      const team = (S.teams || []).find((t) => t && S.desks.team && t.id === S.desks.team.id) || null;
      if (r && part && p) {
        part.firstElementChild.innerHTML = tpPartHtml(p, team);
        r.classList.add("open"); r.setAttribute("aria-expanded", "true");
        if (still) part.classList.add("shown");
        else { void part.offsetHeight; part.classList.add("shown"); }
      }
    }
    if (focusRow && pressed) pressed.focus({ preventScroll: true });
    if (!main || !pressed) return;
    /* THE PRESSED ROW IS THE ANCHOR: the list around it takes up the difference while the heights change, and an opened part that would
       end below the window is scrolled into view (or the row brought to the top where the part is taller than the window), in the same
       movement; it never scrolls when the part already fits. */
    const t0 = performance.now(), ms = still ? 0 : tierMs("--m-resize"), id = ++tpMoving;
    const box = main.getBoundingClientRect(), part = next ? tpOpenPart(next) : null;
    const full = part && part.firstElementChild ? part.firstElementChild.scrollHeight : 0;
    const over = next ? topBefore + pressed.offsetHeight + full - (box.bottom - 12) : 0;
    const reveal = over > 0 ? Math.max(0, Math.min(over, topBefore - box.top - 8)) : 0; /* plant:tp-reveal */
    const curve = (x) => { /* --m-ease, cubic-bezier(.2,.7,.3,1), read at x by bisection */
      const bx = (t) => 3 * (1 - t) * (1 - t) * t * 0.2 + 3 * (1 - t) * t * t * 0.3 + t * t * t;
      const by = (t) => 3 * (1 - t) * (1 - t) * t * 0.7 + 3 * (1 - t) * t * t + t * t * t;
      let lo = 0, hi = 1;
      for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; if (bx(m) < x) lo = m; else hi = m; }
      return by((lo + hi) / 2);
    };
    const step = () => {
      if (id !== tpMoving || !pressed.isConnected) return;
      const gone = performance.now() - t0, x = ms ? Math.min(1, gone / ms) : 1;
      const wantTop = topBefore - reveal * curve(x), now = pressed.getBoundingClientRect().top;
      if (Math.abs(now - wantTop) > 0.5) main.scrollTop += now - wantTop;
      if (ms && gone < ms + 80) requestAnimationFrame(step);
    };
    step();
  }

  /* THE LINES THAT STAND ABOUT THE TEAM, each only while its state holds: the key not here yet, joins waiting on a
     paused licence, the relay's lapse and sync note, the members the standing list lacks, a hand-over's end, an erasure, the licence
     this computer lacks, the desks a hand-over left behind, an invitation used twice and the publishing states of the team file. The removal's own waiting is said by its row ("Removal pending"), not here. */
  /* The shell keeps each refused removal's line until the page says it was painted: told once per Desks answer, after this paint. */
  /* The ids of the lines this paint draws, told to the shell once the Desks screen holds them (adminRefusedAck), each id once. */
  let adminRefusedDrawn = [];
  const adminRefusedAcked = new Set();
  function adminRefusedAck() {
    const ids = adminRefusedDrawn.filter((id) => !adminRefusedAcked.has(id));
    adminRefusedDrawn = [];
    if (!ids.length || !API.adminRefusedSeen) return;
    ids.forEach((id) => adminRefusedAcked.add(id));
    API.adminRefusedSeen(ids); /* plant:tp-admin-ack */
  }
  function teamBannersHtml(d, dir) {
    const t = d.team, asks = d.requests || [];
    const why = !d.signing ? T("Sign in again to restore signing")
      : d.file === "theirs" ? T("The team file in this folder is not this Studio's own, so it is left as it is.")
      : d.file === "older" ? T("The team file in this folder is older than one this Studio has already seen, so it is left as it is.")
      : d.file === "broken" ? T("The team file in this folder does not read whole, so it is left as it is.")
      : "";
    const said = why ? ""
      : t && t.sealed && !d.keyHeld ? T("This Studio does not hold the team's current key, so a sealed publish waits for it.") /* plant:rw3 */
      : "";
    const lost = !d.signing && !!d.lead;
    const line = (inner, attrs) => '<p class="lede"' + (attrs || "") + ">" + inner + "</p>";
    const publishing = lost ? line('<span class="n">' + esc(T("Sign in again to restore signing")) + "</span>")
      : !d.signing ? line(esc(why))
      : d.file === "theirs" && d.lead ? line(esc(why) + (d.canHandover ? ' <button class="btn sm" data-act="team-handover">' + esc(T("Hand the team to the new signing key")) + "</button>" : ""))
      : why ? line(esc(why))
      : said ? line(esc(said))
      : "";
    const needsLicence = onRelay(d.folder) && (d.relayLicence === "none" || d.relayLicence === "nokey") && keyMade(S.host && S.host.signing);
    const keepWords = T("This Studio holds no licence yet, so it cannot work with the team. Once it is signed in with an account that holds the licence, from the Menu, under Settings, then Account, this computer works with the team as the first one does."); /* plant:h2-licence */
    return ""
      + (d.keyToRestore ? '<p class="lede alert" data-key-restore>' + esc(T("This computer cannot open the team's newest file until Studio is signed in to the account that leads the team. Until then it cannot publish or change the team's members.")) + "</p>" : "") /* plant:rmo-key-restore-page */
      + (d.lapse && d.lapse.step ? '<p class="lede" data-lapse="' + esc(d.lapse.step) + '">' + esc(lapseSaid(d.lapse)) + "</p>" : "") /* plant:g2s-page-desks */
      + (d.syncNote ? '<p class="lede" data-sync-note="' + esc(d.syncNote) + '">' + esc(syncNoteSaid(d.syncNote)) + "</p>" : "") /* plant:rs932-page */
      /* A Remove whose withdrawal the service refused as a co-administrator's (MU5): said by the person's name, or without one where none was
         kept, until this screen has painted it (adminRefusedAck, by its id). */
      + (Array.isArray(d.adminRefused) ? d.adminRefused.map((x) => (adminRefusedDrawn.push(x.id), x.name)).map((n) => '<p class="lede" data-admin-refused>' + esc(n ? T("{NAME} is a co-administrator of this licence, so nothing was changed. Only the licence's owner or another administrator can do this.", { NAME: n }) /* plant:tp-admin-unnamed */
        : T("A removal was refused because that person is a co-administrator of this licence, so nothing was changed. Only the licence's owner or another administrator can do this.")) + "</p>").join("") : "") /* plant:tp-admin-refused */
      /* The relay refused a trial's grant over the team's running paid licence: the team stays on it until that grant runs out. */
      + (d.licenceHeld === true ? '<p class="lede" data-licence-held>' + esc(T("The team keeps working on its paid licence until the paid time it already holds runs out, within 45 days.")) + "</p>" : "") /* plant:trial-held-page */
      /* The members the standing list lacks (the ruling), the one line that names the people to admit again. */
      + (Array.isArray(d.addedElsewhere) && d.addedElsewhere.length ? '<p class="lede" data-added-elsewhere>'
        + esc(T("The current list of team members lacks people added on one of the computers this team is led from. They wait to be admitted again: {NAMES}.", { NAMES: d.addedElsewhere.map((id) => personLine((d.addedNames || {})[id], id)).join(", ") })) + "</p>" : "")
      /* A thing of the team changed differently on two of the leader's computers at once: one sentence under the other. */
      + twiceSaid(d).map((s) => '<p class="lede" data-changed-twice>' + esc(s) + "</p>").join("")
      + (d.handoverEnded ? '<p class="lede" data-handover-ended>' + esc(T(d.handoverEnded)) + "</p>" : "")
      /* Desks an erasure took off (section 13; the ruling). The copywriter's words. */
      + (d.erasedLeft ? '<p class="lede" data-erased-left>' + esc(T("A person on this team asked for their data to be deleted from Etiuda, so their desks were taken off the team: {N}.", { N: d.erasedLeft })) + "</p>" : "")
      + (S.handoverDone && dir && samePath(S.handoverDone, dir) ? '<p class="lede" data-handover-done>' + esc(T("The team now uses this Studio.")) + "</p>" : "")
      /* The catalogs a handover could not sign again under the new lead, kept on the team until each is published again. */
      + (Array.isArray(d.unsigned) && d.unsigned.length
        ? '<p class="lede" data-handover-unsigned>' + esc(T("Desks can open these catalogs again once they are published: {NAMES}.", { NAMES: d.unsigned.join(", ") })) + "</p>" : "")
      + (needsLicence ? '<p class="lede" data-licence-needed>' + esc(keepWords) + "</p>" : "")
      + reinviteLine(d) + publishing;
  }
  /* What stands between this account's teams and this computer (shell/main.js leadStoreShown `teams`): their keys not here yet, or led with
     another key; and the press that replaces the keys, which mends either. */
  function leadKeysHtml() {
    const s = S.lic && S.lic.store && typeof S.lic.store === "object" ? S.lic.store : {};
    const apart = s.teams === "apart", said = s.teams === "unsent" ? T("This account leads teams, but their keys have not reached this computer. Open Etiuda Studio on the computer the teams were last led from and sign in there, so that it sends them. If that computer is gone, replace the keys.")
      : apart ? T("This account's other teams are led with another key, from another computer. This computer keeps its own key and the teams made here, and the others cannot be led from it.") : "";
    return said ? '<p class="lede" data-lead-keys="' + s.teams + '">' + esc(said) + "</p>"
      + (apart ? '<p class="lede" data-lead-keys-how>' + esc(T("To lead all of them from either computer, replace the keys: every team of this account then comes under one new key. The teams' members need to do nothing, and the other computer signs in again.")) + "</p>" : "")
      + '<p class="lede"><button class="btn sm" data-act="keys-replace-ask"' + (S.signing || S.keysAsking ? " disabled" : "") + ">" + esc(T("Replace the keys…")) + "</button></p>" : "";
  }
  /** Whether the team file stops the settings that write it: no signing key, or a file this Studio does not lead. */
  const teamFileWhy = (d) => !d.signing || d.file === "theirs" || d.file === "older" || d.file === "broken";

  /* ONE PAGE SHAPE (the owner's ruling): a team with no catalog shows the page a team with one shows, its roster empty
     and the invitation field in it, never a separate summary panel. The relay and the team's id are in Settings, Teams and keys,
     Technical details (sxTechGroup), for support. A catalog on no team, opened here from its own side, keeps its page offering the
     teams to put it on (teamlessHtml). */
  function paintTeams() {
    onScreen("desks");
    adminRefusedDrawn = [];
    const teams = S.teams || [];
    const tabIdx = Math.max(0, Math.min(S.teamTab || 0, Math.max(0, teams.length - 1)));
    const curTeam = !S.teamPickDir && teams.length ? teams[tabIdx] : null;
    const dir = teamTargetDir();
    const toast = S.teamToast ? '<div class="after" data-toast style="margin-bottom:12px">' + esc(S.teamToast) + "</div>" : "";
    const desksMatch = !!S.desks && (dir ? (!S.desksLoadedFor || samePath(S.desksLoadedFor, dir)) : (!curTeam && !S.desksLoadedFor));
    let body = "", page = false;
    const unlisted = desksMatch && !!S.desks.team && !teams.some((t) => t && t.id === S.desks.team.id);
    if (!teams.length && !dir) {
      /* A TEAM IS MADE ON ITS OWN (findings 29 and 31): with no team the screen offers New team… and asks for no catalog. */
      body = '<div class="dashed empty" data-no-team>' + emptyIcon("team") + '<span class="empty-t">' + esc(T("This Studio leads no team yet.")) + "</span><p>"
        + esc(T("A catalog is published to a team and reaches everyone on it.")) + "</p>"
        + '<button class="btn go" data-act="team-new">' + I("add") + esc(T("New team…")) + "</button></div>"; /* plant:ton-empty */
    } else if (curTeam && !unlisted) {
      page = true;
      const d0 = desksMatch && S.desks.team && S.desks.team.id === curTeam.id ? S.desks : null;
      const d = d0 ? Object.assign({}, d0, { asBare: teamBare(curTeam), why: teamFileWhy(d0) }) : null; /* plant:tib-bare-page */
      body = teamPageHtml(d, dir, curTeam, d ? teamBannersHtml(d, dir) : "");
    } else if (unlisted) {
      /* A team the teams list has not named yet (read on the way in, before the list): drawn from the Desks answer alone, its catalog
         the one whose place was read. */
      page = true;
      const d = Object.assign({}, S.desks, { why: teamFileWhy(S.desks) }), info = teamProjectInfo(dir);
      const stand = { id: d.team.id, name: d.team.name, relay: true, sealed: d.team.sealed === true, led: true, teammates: [],
        catalogs: info && info.project && info.project.id ? [info.project.id] : [], projects: info && info.dir ? [{ id: info.project && info.project.id, name: info.name, dir: info.dir, rev: info.project && info.project.rev }] : [] };
      body = teamPageHtml(d, dir, stand, teamBannersHtml(d, dir));
    } else {
      body = desksMatch ? desksBodyHtml(S.desks, dir) : "";
    }
    $("#main").innerHTML = newerOut('<div class="pad desks-screen">' + (page ? "" : "<h1>" + esc(T("Team")) + "</h1>")
      + toast + newComputerHtml("lede") + leadKeysHtml() + body
      + sentLine(S.sent)
      + errBoxHtml()
      + "</div>");
    adminRefusedAck(); /* plant:tp-admin-ack-painted */
    const menu = document.querySelector ? document.querySelector("#main [data-tp-menu]") : null, at = document.querySelector ? document.querySelector('#main [data-act="tp-team-menu"]') : null;
    if (menu && at && at.getBoundingClientRect) { const r = at.getBoundingClientRect(); menu.style.top = Math.round(r.bottom + 6) + "px"; menu.style.left = Math.round(r.left) + "px"; }
  }

  /* The signing key stays out of sight; keyMade checks whether the host has a valid signing key. */
  const keyMade = (sign) => !!(sign && sign.keyId && !sign.problem);
  /* What two computers of the leader changed differently at once (src/team.mjs editsAgain), a sentence for each, the copywriter's words.
     A setting is named as its row on this page names it; what has no row here, sealed catalogs and team sign-in, is left out. */
  const twiceRow = (what) => (what === "exportsSealed" ? T("Files a team member exports") : what === "sharing" ? T("Sharing replies between team members") : "");
  function twiceSaid(d) {
    const c = d && d.changedTwice, here = !!c && c.kept === "here"; /* plant:twice-kept */
    const person = (id) => {
      const p = tpPeople(d, (S.teams || []).find((t) => t && d.team && t.id === d.team.id)).find((x) => x.desks.some((k) => k.id === id));
      return (p && p.name) || T("This person ##details");
    };
    const said = (c && Array.isArray(c.both) ? c.both : []).map((b) => b.what === "name"
      ? (here ? T("The team's name was changed on this computer and on another at about the same time. The name given here stands. The other computer gave “{NAME}”.", { NAME: b.lost })
        : T("The team's name was changed on this computer and on another at about the same time. The other computer's name stands. The name given here was “{NAME}”.", { NAME: b.lost }))
      : b.what === "member"
        ? (here ? T("{PERSON}'s details were changed on this computer and on another at about the same time. The change made here stands, and the other computer's was not kept.", { PERSON: person(b.id) })
          : T("{PERSON}'s details were changed on this computer and on another at about the same time. The other computer's change stands, and the one made here was not kept.", { PERSON: person(b.id) }))
        : twiceRow(b.what)
          ? (here ? T("“{WHAT}” was changed on this computer and on another at about the same time. The change made here stands, and the other computer's was not kept.", { WHAT: twiceRow(b.what) })
            : T("“{WHAT}” was changed on this computer and on another at about the same time. The other computer's change stands, and the one made here was not kept.", { WHAT: twiceRow(b.what) }))
          : "");
    return said.filter((s, i) => s && said.indexOf(s) === i);
  }
  /* A background sync the relay refused (board 932, condition 6), said under the team's relay on the Desks screen.
     `kind` is the shell's syncNote. The words are the copywriter's, character for character. */
  function syncNoteSaid(kind) {
    if (kind === "team-full") return T("This team has more than 1,000 computers, the most a team can have. Those added last cannot sync until others are removed.");
    if (kind === "team-size") return T("Sync did not complete: the team's storage is full (4096 files). Write to us through etiuda.dev.");
    if (kind === "out-of-step") return T("This computer's latest upload did not match the team's current state. Studio sends it again within a few minutes.");
    if (kind === "out-of-step-3") return T("This computer's uploads were refused three times in a row as not matching the team's current state, so the team does not yet have its latest changes. A newer version of Studio may resolve this. See etiuda.dev, and write to us there if it continues.");
    if (kind === "rate") return T("Too many uploads in a short time. Studio sends again shortly.");
    /* The lead's other computer behind (the ruling): the copywriter's words, in place
       of the out-of-step line for this case. */
    if (kind === "behind") return T("This computer is loading the team's newest file. Until then it cannot publish or change the team's members."); /* plant:rmo-behind-words */
    /* A team the Test Service build made on Etiuda's test service, held by a build that does not reach it (src/relay.mjs
       relayReached): the copywriter's sentence and her second line. */
    if (kind === "elsewhere") return T("This team is on Etiuda's test service, made there by the Test Service build; this build does not reach it, so it will not answer here.") + " " + T("Its data is kept, and nothing is sent."); /* plant:rts-elsewhere-words */
    const m = /^refused:(\d+)(?::(.*))?$/.exec(String(kind || ""));
    if (m) {
      const status = Number(m[1]), error = m[2];
      if (error) {
        return T("Sync did not complete, for a reason Studio does not recognise. Studio retries within a few minutes. If it continues, write to us through etiuda.dev with this answer: {STATUS} {ERROR}.", { STATUS: status, ERROR: error });
      }
      return T("Sync did not complete, and no reason was given. Studio retries within a few minutes. If it continues, write to us through etiuda.dev with this answer: {STATUS}.", { STATUS: status });
    }
    return "";
  }
  /** One press on an invitation or a Join waiting, `call(dir, key)` the shell's channel: the list read again, or the refusal on that row. */
  function peopleAct(el, call, admits) {
    if (waitRunning) return Promise.resolve(); /* an act on several is on its way (waitMany) */
    const key = personKey = el.getAttribute("data-v") || "", turn = peopleActOnce(el, call, admits);
    personTurn = turn.catch(() => {}).then(() => { if (personKey === key) personKey = ""; });
    return turn;
  }
  async function peopleActOnce(el, call, admits) {
    const key = el.getAttribute("data-v"), dir = teamTargetDir();
    if (!key || !dir || typeof call !== "function") return;
    if (waitDoneHere()) S.waitDone.rows = S.waitDone.rows.filter((x) => x.key !== key);
    const r = await call(dir, key);
    if (!onTeamDir(dir) || !S.people || !samePath(S.people.dir, dir)) return;
    if (!r || r.error) { S.people.said = Object.assign({}, S.people.said, { [key]: fullNamed(errOf(r), personShown(key)) }); paint(); return; } /* plant:full-named-row */
    S.people.said = {};
    /* What a removal or a withdrawal answered is said by the list itself; an admission is named. */
    const who = admits ? (waitListed(key) || {}) : null;
    S.dkNote = who ? [T("Admitted: {NAME}.", { NAME: who.name || who.address || "" })] : null;
    await peopleLoad(dir);
    paint();
    /* An admission takes a seat and puts a computer on the team: both are read again. */
    if (who) { await tmAfter(); if (onTeamDir(dir)) await desksLoad(dir); }
  }
  /** The people of the team, for a signed-in lead: each by pseudonym, the invitations and Joins waiting. What was read before stays drawn until the
   *  answer comes, and only the latest read's is taken. */
  let peopleTurns = 0, peopleNow = null;
  function peopleLoad(dir, quiet) { return (peopleNow = peopleRead(dir, quiet)); }
  /* THE LIST GROWS OLD AS THE PAGE DOES, so it is read again with the page's own data, but no sooner than this after the last: the service answers one
     leader's list sixty times an hour, and the watch asks for it too. */
  const PEOPLE_AGAIN_MS = 120000;
  const peopleOld = () => !!S.people && !S.people.reading && Date.now() - (S.people.at || 0) >= PEOPLE_AGAIN_MS;
  /** `quiet`, a read nobody pressed for: one that fails leaves a list already read as it stands. */
  async function peopleRead(dir, quiet) {
    if (!signedIn() || !API || !API.peopleList || !S.desks || !S.desks.team) return;
    const turn = ++peopleTurns, was = S.people && samePath(S.people.dir, dir) ? S.people : null;
    S.people = was ? Object.assign(was, { reading: true }) : { dir, reading: true, away: [], list: [], reduction: null, stayOrder: null, staysKept: [], staySaved: false, staySaid: null, invites: [], confirms: [], said: {}, left: [], noSeat: [] };
    let r = null;
    try { r = await API.peopleList(dir); } catch { r = null; }
    if (turn !== peopleTurns) return peopleNow;
    if (!onTeamDir(dir) || !S.people || !samePath(S.people.dir, dir)) return;
    const known = !!was && was.at > 0 && was.unread === false;
    Object.assign(S.people, { reading: false, at: Date.now() });
    /* A list the shell could not read whole (the service refused a page, or the read failed) is said as such, never drawn as an empty team. */
    const unread = !r || !!r.error || (typeof r.reason === "string" && r.reason !== ""); /* plant:tp-people-unread */
    if (unread && quiet && known) return;
    S.people.unread = unread;
    const whole = !!r && !S.people.unread;
    /* One not read leaves the rows of people with no computer as last read, so nobody drops off the page with it. */
    if (whole) {
      S.people.away = Array.isArray(r.away) ? r.away.filter((p) => p && typeof p.person === "string") : [];
      S.people.unnamed = Array.isArray(r.unnamed) && r.unnamed.length > 0;
    }
    S.people.list = whole && Array.isArray(r.people) ? r.people.filter((p) => p && typeof p.person === "string") : [];
    S.people.reduction = whole && r.reduction && typeof r.reduction === "object" ? r.reduction : null;
    S.people.staysKept = whole && Array.isArray(r.staysKept) ? r.staysKept.filter((x) => typeof x === "string" && /^[0-9a-f]{64}$/.test(x)) : [];
    S.people.invites = whole && Array.isArray(r.invites) ? r.invites : [];
    S.people.mailing = whole && r.mailing === true;
    S.people.managed = whole && r.managed === true;
    S.people.mailFrom = S.people.mailing && typeof r.mailFrom === "string" ? r.mailFrom : "";
    S.people.confirms = whole && Array.isArray(r.confirms) ? r.confirms : [];
    /* Who left this team for a licence of their own, each by the name the shell gives (studio:people-list's `left`). */
    S.people.left = whole && Array.isArray(r.left) ? r.left.filter((x) => x && typeof x.name === "string" && x.name) : []; /* plant:left-tp-load */
    /* The trial's people the licence bought had no seat for, by name (studio:people-list's `noSeat`, the owner's alone). */
    S.people.members = whole && Array.isArray(r.members) ? r.members.filter((x) => typeof x === "string" && x) : [];
    S.people.noSeat = whole && Array.isArray(r.noSeat) ? r.noSeat.filter((x) => typeof x === "string" && x) : [];
    S.people.relay = r && !r.error && typeof r.relay === "boolean" ? r.relay : null;
    window.STUDIO_FACES.load("team").then((changed) => { if (changed && S.screen === "projects" && S.home === "team") paint(); }); /* plant:faces-team-load */
    /* Who stays, chosen and not yet saved, is kept. */
    if (!S.people.stayTouched || !S.people.reduction) S.people.stayOrder = S.people.reduction ? S.people.list.filter((p) => p.stays === true && p.owner !== true).map((p) => p.person) : null;
    if (S.screen === "projects" && S.home === "team") paint();
  }

  /* A CATALOG ON NO TEAM PUBLISHES NOWHERE, and its page says so: each team this Studio leads is offered to put it on, and New team…
     stands beside them, on its own. */
  function teamlessHtml(dir) {
    const mine = chooseTeams();
    const rows = mine.map((x) => '<div class="row2" data-team-add-row><span class="v spacer">' + esc(teamName(x)) + "</span>"
      + '<button class="btn sm" data-act="team-add-pick" data-dir="' + esc(dir) + '" data-team="' + esc(x.id) + '"' + (S.teamAddBusy ? " disabled" : "") + ">"
      + esc(T("Add to this team")) + "</button></div>").join("");
    return '<p class="lede" data-no-team>' + esc(T("This catalog is on no team, so it publishes nowhere yet. Put it on a team, or make one first.")) + "</p>" /* plant:ton-teamless */
      + (rows ? '<div class="kv" data-team-add>' + rows + "</div>" : "")
      + (S.err ? '<span class="n" data-err>' + esc(errText()) + signInBeside() + "</span>" : "")
      + '<div class="row2"><button class="btn ' + (rows ? "sm" : "solid") + '" data-act="team-new">' + I("add") + esc(T("New team…")) + "</button></div>";
  }

  /* A CATALOG'S OWN TEAM PAGE WITH NO TEAM TO DRAW (paintTeams draws every team with teamPageHtml): a project naming a team whose keys
     this Studio does not hold, a team file this Studio cannot take, or no team file at all, where the page offers the teams to put the
     catalog on (teamlessHtml). */
  function desksBodyHtml(d, dir) {
    if (!d) return "";
    if (d.team) return "";
    /* A PROJECT THAT NAMES A TEAM THIS STUDIO HOLDS NO KEYS FOR (the facts' letGo: no row for it in teams.json) says so, and offers to let
       go of it. */
    const letGoNow = !!d.letGo; /* plant:letgo-shown */
    if (letGoNow) return '<p class="lede">' + esc(T("This catalog belongs to a team whose keys are not in this Studio, so it cannot be published from here. Disconnecting it leaves the draft as it is, and the catalog can then be given a team again."))
      + ' <button class="btn sm" data-act="team-letgo-ask">' + esc(T("Disconnect from the team…")) + "</button></p>";
    /* A team file this Studio does not lead, or a key it does not hold, is a state of a team and says it; with no team file at all
       the catalog is on no team, and its page says so. */
    const noTeamFile = !d.lead && (!d.file || d.file === "none");
    if (noTeamFile) return teamlessHtml(dir);
    const note = (S.dkNote || []).map((x) => esc(typeof x === "string" ? x : x.wait || x.look)).join("<br>");
    return teamBannersHtml(d, dir) + (note ? '<p class="lede">' + note + "</p>" : "");
  }

  function paintDesks() {
    return paintTeams();
  }

  /* Read on the way in, as the inbox and the statistics are: a team file changes while Studio is open. */
  async function desksLoad(dirOverride) {
    S.sent = "";
    const dir = dirOverride || teamTargetDir();
    if (!dir) { S.desks = null; S.desksLoadedFor = ""; paint(); return false; }
    if (!API || typeof API.desks !== "function") { S.desks = null; S.desksLoadedFor = dir; paint(); return false; }
    const r = await API.desks(dir);
    if (!onTeamDir(dir)) return false;
    if (!r || r.error) { S.desks = null; S.desksLoadedFor = dir; S.err = errOf(r); paint(); return true; }
    if (!r.file && !r.folder && !r.team) { S.desks = null; S.desksLoadedFor = dir; S.err = null; paint(); return true; }
    /* A handover a restore set going that ended after the restore replied (board 984): its ending, by the press's own flag. */
    if (r.handoverDone) S.handoverDone = r.handoverDone;
    S.desks = r; S.desksLoadedFor = dir; S.err = null;
    if (API && typeof API.archive === "function" && !/^t-[0-9a-f]{16}$/.test(dir) && (!S.open || !samePath(S.open.dir, dir))) {
      try {
        const ar = await API.archive(dir);
        if (ar && !ar.error && Array.isArray(ar.editions)) {
          S.teamArch = Object.assign({}, S.teamArch || {}, { [dir]: ar.editions.filter((e) => !e.elsewhere && !e.unsent) });
        }
      } catch {}
    }
    paint();
    if (!S.people || !samePath(S.people.dir, dir)) await peopleLoad(dir);
    else if (peopleOld()) peopleLoad(dir, true);
    return true;
  }

  /* WHILE A DESK HAS YET TO ANSWER ITS OPENING the screen reads the folder again every two seconds, keeping the codes typed;
     an open cover waits for its own close. */
  /* plant:fd4-wanted stood on teamTrialWanted, which is gone with the trial offer on the team cover; the mark stays until the plant guard has a way to retire one. */
  /* THE TEAMS THIS STUDIO LEADS, read again when a first team's cover opens (board 962 stage 5, T5): the third choice lists them,
     and what the library last read may be older than this window's last seal. Where they cannot be read the cover keeps its list. */
  async function teamsRead() {
    if (!API || typeof API.teams !== "function") return;
    let r = null;
    try { r = await API.teams(); } catch (e) { r = null; }
    if (!r || r.error || !Array.isArray(r.teams)) return;
    S.teams = r.teams;
    if (S.screen === "projects" && S.home === "team" && !S.cover) paint();
  }
  /* WHAT REMOVE WILL DO, SAID BEFORE IT IS DONE (decision 27; the chief of staff's test: "Remove does what a lead would expect of the
     word, and nothing happens unseen"). From the shell's removalShown, to a lead that signed in: how many computers of the person
     leave the team with this one (b), whether this lead's admission of them to the licence goes or stays (a), and, to the owner,
     that a co-lead's lead seat is freed with it (c), the seat known by the shell's seat/list or the owner's own list. A desk whose
     person is not known leaves alone. The words are the copywriter's. */
  function removalSaid(id, own) {
    const name = knownName(own) || T("This person");
    const seats = (S.desks && S.desks.seats) || null;
    if (!seats || !seats.signedIn) return "";
    const rm = removalFacts(id);
    const line = (s) => '<p class="lede" data-removal>' + esc(s) + "</p>";
    if (!rm) return "";
    const n = Number(rm.computers) || 1;
    const leadSeat = rm.scope === "licence" && ownerOn() && rm.lead === true;
    /* The ordinary case says nothing: one computer, the admission this Studio gave withdrawn with it. What differs is said: several
       computers leaving at once, and, to the owner, a co-lead's seat freed with it. */
    const computers = n > 1 ? T("{NAME} leaves the team on all their computers in it at once. Computers leaving: {N}.", { NAME: name, N: n }) : ""; /* plant:tp-rm-computers */
    /* The admission this lead gave stays where the person is in another of its teams; a seat that is not this lead's admission (their
       organisation's or another team leader's) stays, and they can still sign in. Both differ from the ordinary case, so both are said. */
    /* On a relay team a person still in another team is taken off this one at the service (board 1017's B; the condition 2 on
       person/withdraw's team, 2026-11-22): then that is the line said in place of the admission's. */
    const unplace = rm.scope === "kept" && rm.unplace === true /* plant:jd-ui-unplace */
      ? T("{NAME} is taken off this team only, wherever you lead it from; their place in their other team stays. They come back to this team only by joining it again or by your admitting them.", { NAME: name }) : "";
    const licence = unplace ? unplace : rm.scope === "kept" ? T("{NAME} is still in another of this Studio's teams, so your admission of them to the licence stays.", { NAME: name })
      : rm.scope === "team" ? T("{NAME} holds a seat through their organisation or another team leader, not this team, and keeps it. {NAME} leaves this team and rejoins only if accepted again.", { NAME: name })
      : ""; /* plant:tp-rm-scope */
    const lead = !leadSeat ? "" : knownName(own) ? T("{NAME}'s seat on the licence becomes available too.", { NAME: name })
      : T("This person's seat on the licence becomes available too.");
    return (computers ? line(computers) : "") + (licence ? line(licence) : "") + (lead ? line(lead) : "");
  }
  /* A LEAD STAYS (decision 29 (b), the words: "A lead who is not the owner cannot remove another lead, from the team or
     the licence: the screen says the co-lead stays and that only the licence's owner can take a lead out, and it does nothing
     else"). True where this Studio is not the owner and the shell's seat/list names the desk's person as holding a lead seat. */
  function leadStaysOf(id) {
    const rm = removalFacts(id);
    return !!rm && rm.lead === true && !ownerOn();
  }
  /* AN ADMINISTRATOR STAYS (MU5: a team leader does not act on an administrator): true where this Studio is not the owner and the shell's
     seat/list marks the desk's person a co-administrator. */
  function adminStaysOf(id) {
    const rm = removalFacts(id);
    return !!rm && rm.admin === true && !ownerOn(); /* plant:tp-admin-stays */
  }
  function teamCoverHtml() {
    onScreen("team");
    if (S.teamWant === "remove" && S.membersGoing) return membersCoverHtml();
    if (S.teamWant === "remove") {
      const id = S.memberGoing;
      const name = nameOfRow(id) || knownName(S.memberName), shown = name || T("This person");
      const stays = "<h2>" + esc(name ? T("Remove {NAME} from the team", { NAME: name }) : T("Remove this person from the team?")) + "</h2>";
      /* The designer's sentence in the confirmation's place, and only Cancel: nothing is sent. */
      if (adminStaysOf(id)) return stays
        + '<div class="body"><p class="lede" data-admin-stays>' + esc(T("{NAME} is a co-administrator of this licence, so nothing was changed. Only the licence's owner or another administrator can do this.", { NAME: shown })) + "</p>"
        + (S.err ? '<div class="kv" data-err><span class="n">' + esc(errText()) + "</span></div>" : "") + "</div>"
        + '<div class="foot"><span class="spacer"></span><button class="btn" data-act="cover-close">' + esc(T("Cancel")) + "</button></div>";
      /* The confirmation's place holds the one line, and nothing can be pressed but Cancel (the copywriter's words). */
      if (leadStaysOf(id)) return stays
        + '<div class="body"><p class="lede" data-lead-stays>' + esc(T("This team member is a team leader. Only the licence owner can remove a team leader from the team.")) + "</p>"
        + (S.err ? '<div class="kv" data-err><span class="n">' + esc(errText()) + "</span></div>" : "") + "</div>"
        + '<div class="foot"><span class="spacer"></span><button class="btn" data-act="cover-close">' + esc(T("Cancel")) + "</button></div>";
      /* ONE SHORT CONFIRMATION (the complication sweep's F, the chief of staff): the person's name, Remove from team and Cancel, and
         only the lines that differ from the ordinary case. Remove ends someone's access, so it is confirmed once; a second press is asked
         only where a removal came out partial (the shell's stillOn, said in the cover). */
      const said = removalSaid(id, name);
      return "<h2>" + esc(name ? T("Remove from the team: {NAME}?", { NAME: name }) : T("Remove this person from the team?")) + "</h2>"
        + (said || S.err ? '<div class="body">' + said
          + (S.err ? '<div class="kv" data-err><span class="n">' + esc(errText()) + signInBeside() + "</span></div>" : "") + "</div>" : "")
        + '<div class="foot"><span class="spacer"></span>'
        + '<button class="btn" data-act="cover-close">' + esc(T("Cancel")) + "</button>"
        + removeConfirm() + "</div>";
    }
    /* HANDING A TEAM TO THE NEW SIGNING KEY (board 931 (7)): hands the team to this Studio's new key. */
    if (S.teamWant === "handover") {
      const isRelay = !!(S.desks && S.desks.relay);
      const title = T("Move the team to this Studio?");
      const body = isRelay
        ? T("The team moves to this Studio and keeps its paid time. Team members' desks follow automatically. If the earlier computer may be compromised, start a new team instead.")
        : T("The team moves to this Studio. Team members' desks follow automatically. If the earlier computer may be compromised, start a new team instead.");
      /* THE HANDOVER ASKS WHY (the ruling), in the copywriter's words: the answer decides whether the team
         keeps its lead box, and the line under it says what that means. Nothing is handed over until one is chosen. */
      const why = S.handoverWhy === "new-computer" || S.handoverWhy === "other-hands" ? S.handoverWhy : "";
      const ask = '<div class="kv" data-handover-why><span class="k">' + esc(T("Why is the team moving to the new key?")) + "</span>"
        + '<div class="row2">' + seg("handover-why", [["new-computer", T("A new computer")], ["other-hands", T("The old key may be in other hands")]], why, "",
          T("Why is the team moving to the new key?")) + "</div></div>"
        + (why === "new-computer" ? '<p class="lede" data-handover-why-line="new-computer">' + esc(T("The team now uses this Studio. Every team member's desk updates automatically, including any that are off.")) + "</p>"
          : why === "other-hands" ? '<p class="lede" data-handover-why-line="other-hands">' + esc(T("Studio guards the team's keys anew, so once they next change, the old key opens nothing published after that. A team member switched off across the handover and that change will need a new invitation, and Studio names each one. The old key can still sign, so if it is surely in other hands, a new team is the safe way.")) + "</p>" : "");
      return "<h2>" + esc(title) + "</h2>"
        + '<div class="body"><p class="lede">' + esc(body) + "</p>"
        + ask
        + (S.handoverBusy ? '<p class="lede" data-handover-progress>' + esc(T("Handing the team to the new signing key. If Studio closes before this ends, it carries on from where it stopped when it next starts.")) + "</p>" : "")
        + (S.err ? '<div class="kv" data-err><span class="n">' + esc(errText()) + signInBeside() + "</span></div>" : "")
        + "</div>"
        + '<div class="foot"><span class="spacer"></span>'
        + '<button class="btn" data-act="cancel">' + esc(T("Cancel")) + "</button>"
        + '<button class="btn solid" data-act="do-team-handover"' + (why ? "" : " disabled") + ">" + esc(T("Confirm")) + "</button></div>";
    }
    /* A NEW TEAM is asked for its name with the default already written; left as it is, no name is sent, so it goes on following the language. A refusal
       is said here, where the press was. */
    /* "Replace the keys…" takes its place beside Cancel where the teams are led with another key, and where the servers no longer hold the keys. */
    if (S.teamWant === "add") return tmAddHtml();
    if (S.teamWant === "new") {
      const again = S.err && S.err.why === "signin-again" && signedIn()
        ? '<button class="btn" data-act="sign-again" data-v="' + esc(S.lic.provider) + '"' + (S.signing ? " disabled" : "") + ">" + esc(T("Sign in again")) + "</button>" : "";
      return "<h2>" + esc(T("New team")) + "</h2>"
        + '<div class="body"><div class="kv"><span class="k">' + esc(T("Team name")) + "</span>"
        + '<input class="field" id="teamNewName" data-team-name spellcheck="false" maxlength="80" value="' + esc(S.teamNameTyped || "") + '"></div>'
        + (S.err ? '<div class="kv" data-err><span class="n">' + esc(errText()) + signInBeside() + "</span></div>" : "") + "</div>"
        + '<div class="foot"><span class="spacer"></span>'
        + '<button class="btn" data-act="cover-close">' + esc(T("Cancel")) + "</button>" + again
        + '<button class="btn solid" data-act="do-team-new"' + (S.teamNewBusy ? " disabled" : "") + ">" + esc(T("Confirm")) + "</button></div>"; /* plant:ton-cover */
    }
    /* END: asked in a bubble from End team…, the only press that ends; the act's refusal is said here, where the press was. The
       order of every Studio confirmation: Cancel first, Confirm last. */
    if (S.teamWant === "end") {
      const ending = (S.teams || []).find((t) => t && t.id === S.teamEnding), endName = ending ? teamName(ending) : "";
      return "<h2>" + esc(endName ? T("End {TEAM}?", { TEAM: endName }) : T("End the team?")) + "</h2>"
        + '<div class="body"><p class="lede">' + esc(T("This cannot be undone. ##team")) + "</p>"
        + (S.err ? '<div class="kv" data-err><span class="n">' + esc(errText()) + signInBeside() + "</span></div>" : "") + "</div>"
        + '<div class="foot"><span class="spacer"></span>'
        + '<button class="btn solid" data-act="cover-close">' + esc(T("Cancel")) + "</button>"
        + '<button class="btn" data-act="do-team-end"' + (S.teamEndBusy ? " disabled" : "") + ">" + esc(T("Confirm")) + "</button></div>";
    }
    /* RENAME: the team's own name, signed into its file and carried to the desks at once, as typed and never translated. A team with
       none shows its default as the field's placeholder, so nothing is stored until something is typed. */
    if (S.teamWant === "rename") {
      const teams = S.teams || [], cur = teams[Math.max(0, Math.min(S.teamTab || 0, teams.length - 1))];
      const shown = cur && !(typeof cur.name === "string" && cur.name) ? teamOwnName(cur) : ""; /* plant:ui-rename-default */
      return "<h2>" + esc(T("Rename the team")) + "</h2>"
        + '<div class="body"><div class="kv"><span class="k">' + esc(T("Team name")) + "</span>"
        + '<input class="field" id="teamRenameName" data-team-name spellcheck="false"' + (shown ? ' placeholder="' + esc(shown) + '"' : "") + ' value="' + esc(S.teamNameTyped || "") + '"></div>'
        + (S.err ? '<div class="kv" data-err><span class="n">' + esc(errText()) + signInBeside() + "</span></div>" : "")
        + "</div>"
        + '<div class="foot"><span class="spacer"></span>'
        + '<button class="btn" data-act="cover-close">' + esc(T("Cancel")) + "</button>"
        + '<button class="btn solid" data-act="do-team-rename"' + (S.teamNewBusy ? " disabled" : "") + ">" + esc(T("Confirm")) + "</button></div>"; /* plant:ui-rename-cover */
    }
    return "";   /* no other want has a bubble; the caller sets the text as markup */
  }

  /* THE QUESTION OF LETTING GO OF A TEAM THIS STUDIO HOLDS NO KEYS FOR (Team screen). The facts it carries are the copywriter's: what the
     team's members keep, what this Studio can no longer do, and that the draft stays. */
  function teamLetGoCoverHtml() {
    onScreen("team");
    return "<h2>" + esc(T("Stop publishing this catalog to the team?")) + "</h2>"
      + '<div class="body"><p class="lede">' + esc(T("Team members keep the revision they have.")) + "</p>"
      + (S.err ? '<div class="kv" data-err><span class="n">' + esc(errText()) + signInBeside() + "</span></div>" : "")
      + "</div>"
      + '<div class="foot"><span class="spacer"></span>'
      + '<button class="btn solid" data-act="cover-close">' + esc(T("Cancel")) + "</button>"
      + '<button class="btn" data-act="do-team-letgo">' + esc(T("Confirm")) + "</button></div>";
  }

  /* THE ACTS THE TEAM PAGE WRITES, joined to ui/app.js's ACTS. Each is looked up by name when pressed. */
  /* CONFIRM IN ADD PEOPLE: colleagues found by name are admitted, addresses invited, one as it always went and a list row by row; then only
     those not added are listed, and the others stand among the invitations and the members. */
  async function tmAddGo() {
    const A = tmAdd(), t = tmTyped(A.text), dir = teamTargetDir();
    if (S.cover !== "team" || S.teamWant !== "add" || !dir || piBusyAt(dir) || !tmCan()) return;
    if (t.names.length) { A.err = T("“{NAME}” is neither an email address nor a ticked name.", { NAME: t.names[0] }); tmAddTold(false); return; }
    const picks = tmColleagues().filter((p) => A.picks.indexOf(p.person) >= 0);
    /* One address goes to the service as it is, which says in its own words why not; a list is read against what this page knows first. */
    const rows = t.found.length === 1 && !t.bad.length ? [{ address: t.found[0], o: null }] : piRowsOf(t.found);
    const L = { dir, rows, busy: true };
    S.cover = null; S.teamWant = ""; S.dkNote = null; S.tmAdd = null; piKeep(dir, null); paint();
    let admitted = 0;
    const no = [];
    piAdding++;
    try {
      for (const p of picks) {
        let r = null;
        try { r = await API.personAdmit(dir, p.person, "list"); } catch { r = null; }
        if (!onTeamDir(dir)) return;
        if (!r || r.error) { no.push({ address: p.name || p.address || T("Name not known"), o: { k: "said", said: fullNamed(errOf(r), personShown(p.person)) } }); /* plant:full-named-list */ continue; }
        admitted++;
        /* On the team from now on: a member's row at once, with Remove, before the list or a computer of theirs says so. */
        if (S.people) S.people.away = (S.people.away || []).filter((x) => x.person !== p.person).concat([{ person: p.person, name: p.name || "", address: p.address || "", removal: r.removal || null }]); /* plant:tp-admit-row */
      }
      /* The rows of those admitted stand at once, not after the next read. */
      if (admitted) paint();
      if (rows.length) {
        piKeep(dir, L);
        if (rows.length === 1 && !rows[0].o) {
          paint();
          let r;
          try { r = await API.personInvite(dir, rows[0].address); } catch (e) { r = { error: String((e && e.message) || e) }; }
          rows[0].o = piOutcome(r);
        }
        L.busy = false;
        await piRun(L);
      }
    } finally { piAdding--; }
    L.busy = false;
    /* An address at a domain not allowed goes back to the field with why, once the others have gone through. */
    const refused = rows.filter((x) => x.o && x.o.k === "domain");
    L.rows = no.concat(rows.filter((x) => !refused.includes(x)));
    const left = L.rows.some((x) => x.o && x.o.k !== "invited" && x.o.k !== "dup");
    piKeep(dir, left ? L : null);
    const sent = rows.filter((x) => x.o && x.o.k === "invited" && !x.o.unmailed).length;
    const note = [sent ? T("Invited: {N}.", { N: num(sent) }) : piUnmailed(rows), admitted ? T("Admitted: {N}.", { N: num(admitted) }) : ""].filter(Boolean).join(" ");
    /* Where the field cannot take them back, they stay on the list with why rather than being lost. */
    const listThem = () => { if (refused.length) { L.rows = L.rows.concat(refused); piKeep(dir, L); } };
    if (!onTeamDir(dir)) return listThem();
    S.dkNote = note ? [note] : null;
    await peopleLoad(dir);
    paint();
    await tmAfter();
    if (!refused.length) return;
    if (S.cover || !onTeamDir(dir)) { listThem(); paint(); return; }
    S.tmAdd = { text: refused.map((x) => x.address).join("\n"), picks: [], err: [...new Set(refused.map((x) => saidText(x.o.said)))] };
    S.teamWant = "add";
    S.cover = "team";
    paint();
  }
  const TEAM_ACTS = {
    "team-rename": async () => {
      const teams = S.teams || [], t = teams[Math.max(0, Math.min(S.teamTab || 0, teams.length - 1))];
      if (!t) return;
      S.teamWant = "rename"; S.err = null; S.cover = "team"; S.teamNameTyped = typeof t.name === "string" ? t.name : ""; paint();
    },
    "do-team-rename": async () => {
      if (S.cover !== "team" || S.teamWant !== "rename" || S.teamNewBusy) return;
      const typed = $("#teamRenameName") ? $("#teamRenameName").value : (S.teamNameTyped || "");
      S.teamNameTyped = typed;
      const dir = teamTargetDir();
      S.teamNewBusy = true; S.err = null; paintCover();
      let r = null;
      try { r = await API.teamRename(dir, typed); } catch (e) { r = null; }
      S.teamNewBusy = false;
      if (!r || r.error) { S.err = errOf(r); paintCover(); return; }
      S.cover = null; S.err = null; S.teamWant = ""; S.teamNameTyped = "";
      if (onTeamDir(dir)) { S.desks = r; S.desksLoadedFor = dir; }
      await loadProjects();
      paint();
    },
    /* The team is made with the name typed; the default as it was written, or an empty field, sends none (it stands until Rename…). */
    "do-team-new": async () => {
      if (S.teamNewBusy) return;
      const typed = $("#teamNewName") ? $("#teamNewName").value : (S.teamNameTyped || ""), name = String(typed || "").trim();
      S.teamNameTyped = typed;
      S.teamNewBusy = true; S.teamWant = "new"; S.err = null; paintCover();
      let r = null;
      try { r = await (name && name !== teamNewName() ? API.teamNew(name) : API.teamNew()); } catch (e) { r = null; } /* plant:ui-new-name-sent */
      S.teamNewBusy = false;
      if (r && r.signing && S.host) S.host.signing = r.signing;
      if (!r || r.error) { S.err = errOf(r); S.cover = "team"; paint(); return; } /* plant:ton-refused */
      S.cover = null; S.err = null; S.teamWant = ""; S.teamNameTyped = "";
      /* Made from the publish step of a catalog on no team: the catalog goes on the new team, and publishing comes back to its step. */
      if (S.prMake && r.team && r.team.id) {
        const d = S.prMake;
        S.prMake = "";
        let c = null;
        try { c = API.teamChoose ? await API.teamChoose(d, r.team.id) : null; } catch (e) { c = null; }
        if (c && !c.error) { await core.prBackTo(d); return; } /* plant:pr-make-back */
        S.err = errOf(c);
      }
      await loadProjects();
      const idx = (S.teams || []).findIndex((x) => x && r.team && x.id === r.team.id);
      if (idx >= 0) S.teamTab = idx;
      S.tmAll = {}; S.dkNote = null; S.tmSeatsFor = "";
      if (S.screen === "projects" && S.home === "team") {
        S.desks = null; S.desksLoadedFor = "";
        /* A catalog's own page stays the catalog's, now listing the new team to put it on. */
        if (S.teamPickDir) await desksLoad(S.teamPickDir); /* plant:ton-pick-stay */
        else { S.teamDir = ""; paint(); await desksLoad(); }
      } else await openHomeTeam();
      /* A team just made has nobody on it: the next act is at hand. */
      const add = document.querySelector ? document.querySelector('#main [data-act="team-add"]') : null;
      if (add && add.focus) add.focus();
    },
    "team-tab": async (el) => {
      /* THE TEAM PAGE'S MENU OF TEAMS USES THIS ACT (the arrow beside the team's name, tpHeadHtml): a press there swaps the page to that
         team. Off the Team screen, where no strip is painted since the Overview became the canvas, a press only switches
         the tab and repaints. */
      if (!(S.screen === "projects" && S.home === "team")) {
        S.teamTab = +(el.getAttribute("data-i") || el.getAttribute("data-tab")) || 0;
        paint();
        return;
      }
      saveTeamTyped();
      const fromMenu = !!(el.closest && el.closest("[data-tp-menu]"));
      S.teamTab = +(el.getAttribute("data-i") || el.getAttribute("data-tab")) || 0;
      S.teamPickDir = ""; S.teamDir = "";
      S.dkNote = null; S.people = null;
      S.tpOpen = ""; S.tpFilter = ""; S.tmAll = {}; S.tmSeatsFor = ""; S.tpMenu = false;
      S.desks = null; S.desksLoadedFor = "";
      await desksLoad();
      /* A team chosen from the arrow's menu hands the hand back to the arrow, which the repaint drew afresh. */
      const arrow = fromMenu && document.querySelector ? document.querySelector('#main [data-act="tp-team-menu"]') : null;
      if (arrow && arrow.focus) arrow.focus();
    },
    /* THE TEAM PAGE'S OWN ACTS: a person's row opens and shuts in place, as a settings row does; a line of Team status filters the
       list, and the lit line or the chip's cross clears it; the arrow by the team's name lists the other teams; a catalog's chip opens
       the Library at that catalog. */
    "tp-row": (el) => (rowHeld(el) ? undefined : tpToggle(el.getAttribute("data-v") || "", true)),
    "waiting-again": () => waitAgain(),
    "people-again": async () => { const dir = teamTargetDir(); if (!S.people || S.people.reading || !samePath(S.people.dir, dir)) return; const p = peopleLoad(dir); paint(); await p; },
    "waiting-dismiss": () => { S.waitDone = null; paint(); },
    "tp-filter": (el) => {
      const v = el.getAttribute("data-v") || "";
      S.tpFilter = !v || S.tpFilter === v ? "" : v; /* plant:tp-filter-act */
      S.tpOpen = "";
      paint();
      /* A part of the bar pressed with the list below the window brings it up. */
      const list = S.tpFilter && document.querySelector ? document.querySelector("#main .tm-members") : null;
      if (list && list.getBoundingClientRect && list.getBoundingClientRect().top > window.innerHeight * 0.6) list.scrollIntoView({ block: "start", behavior: motionOff() ? "auto" : "smooth" });
    },
    "tp-team-menu": () => {
      S.tpMenu = !S.tpMenu;
      paint();
      const first = S.tpMenu ? document.querySelector('#tmFind') || document.querySelector('#main [data-tp-menu] [role="menuitem"]') : null;
      if (first) first.focus();
    },
    "tm-all": (el) => { const k = el.getAttribute("data-v"); tmAll()[k] = !tmAll()[k]; paint(); },
    /* The choice of a team leader lives under Administration: opened there at this team, the question asked at once. */
    "tm-leader": async (el) => { const id = el.getAttribute("data-team"); await ACTS["to-admin"](el); if (S.screen === "admin" && ACTS["og-need"]) ACTS["og-need"](ctxStub({ "data-v": id })); },
    "team-add": () => {
      S.tmAdd = { text: "", picks: [], err: "" }; S.err = null; S.teamWant = "add"; S.cover = "team"; S.tpMenu = false; paint(); /* plant:tm-add */
      /* The seats may have gone since the page was read: what stands in the way is said before Confirm. */
      tmSeats().then(() => { if (S.cover === "team" && S.teamWant === "add") tmAddTold(false); });
    },
    "tm-add-go": () => tmAddGo(),
    "tp-move-copy": async (el) => {
      const r = await API.moveCopy(el.getAttribute("data-move") || "");
      if (!r || r.error || !r.file) { if (r && r.error) { S.err = errOf(r); paint(); } return; }
      await openUpgradePlan(r.file); /* plant:mv-copy-act */
    },
    "orders-show": async (el) => {
      const n = (S.ordDue || []).find((x) => x.id === el.getAttribute("data-v")), i = n ? ordTeam(n) : -1;
      if (i < 0) return;
      S.ordDue = S.ordDue.filter((x) => x.id !== n.id);
      S.ordTint = (S.ordTint || []).concat([{ id: n.id, team: n.team }]);
      S.teamTab = i; S.tpFilter = "";
      ordGoing = true;
      try { await openHomeTeam(); } finally { ordGoing = false; }
      const rows = ordDom(n.id);
      if (rows.length) { rows[rows.length - 1].scrollIntoView({ block: "nearest" }); rows[0].scrollIntoView({ block: "nearest" }); }
      ordersPaint();
      if (API && API.peopleOrdersSeen) await API.peopleOrdersSeen(n.id);
    },
    "orders-close": async (el) => {
      const id = el.getAttribute("data-v");
      S.ordDue = (S.ordDue || []).filter((x) => x.id !== id);
      paint();
      if (API && API.peopleOrdersSeen) await API.peopleOrdersSeen(id);
    },
    "tp-move-dismiss": async (el) => {
      const r = await API.moveDismiss(el.getAttribute("data-move") || "");
      if (!r || r.error) { S.err = errOf(r); paint(); return; }
      await teamsRead(); /* plant:mv-dismiss-act */
    },
    "tp-lib": async (el) => {
      const dir = el.getAttribute("data-dir") || "";
      S.home = "library"; S.teamPickDir = ""; S.tpMenu = false;
      if (S.screen !== "projects") await ACTS["to-projects"](el); else paint();
      if (!dir) return;
      const row = Array.from(document.querySelectorAll('#main tr[data-ctx="project"]')).find((r) => samePath(r.getAttribute("data-dir") || "", dir));
      if (row) { row.scrollIntoView({ block: "center" }); row.focus({ preventScroll: true }); }
    },
    "team-handover": () => { if (S.desks) { S.teamWant = "handover"; S.handoverWhy = ""; S.cover = "team"; S.err = null; paint(); } },
    "handover-why": (el) => {
      if (S.cover !== "team" || S.teamWant !== "handover" || S.handoverBusy) return;
      const v = el.getAttribute("data-v");
      S.handoverWhy = v === "new-computer" || v === "other-hands" ? v : ""; S.err = null; paintCover();
    },
    "do-team-handover": async () => {
      if (S.cover !== "team" || S.teamWant !== "handover") return;
      const why = S.handoverWhy === "new-computer" || S.handoverWhy === "other-hands" ? S.handoverWhy : "";
      if (!why) return; /* plant:lb-page-why */
      const dir = teamTargetDir();
      if (!dir) return;
      S.handoverBusy = true; S.err = null; paintCover();
      const r = await API.teamHandover(dir, why);
      S.handoverBusy = false;
      if (!onTeamDir(dir)) return;
      if (!r || r.error) { S.err = errOf(r); paintCover(); return; }
      S.cover = null; S.err = null; S.teamWant = ""; S.handoverDone = dir;
      await desksLoad(dir);
    },
    /* ADD A CATALOG TO THIS TEAM, from the Teams screen (T5): the row's list opens and closes, and a press adds that catalog. */
    /* ADD A CATALOG TO THIS TEAM, from the Team screen (T5): the row's list opens and closes, and a press adds that catalog. */
    /* END TEAM… ASKS FIRST: the press opens the bubble, and only its Confirm ends the team. A refusal stays in the
       bubble: said on the page's head it was drawn nowhere, and the press read as doing nothing. */
    "team-end": (el) => {
      const id = (el && el.getAttribute && el.getAttribute("data-team")) || "";
      if (!id) return;
      S.teamWant = "end"; S.teamEnding = id; S.teamEndBusy = false; S.err = null; S.cover = "team"; paint();
    },
    "do-team-end": async () => {
      if (S.cover !== "team" || S.teamWant !== "end" || S.teamEndBusy) return;
      const id = S.teamEnding || "";
      if (!id || !API || typeof API.teamEnd !== "function") return;
      S.teamEndBusy = true; S.err = null; paintCover();
      let r = null;
      try { r = await API.teamEnd(id); } catch (e) { r = null; }
      if (!r || r.error) {
        /* The refusal names what came in from another computer as shown on the page, so the page is drawn from it first. */
        await teamsRead(); /* plant:te-page-redrawn */
        const now = teamTargetDir();
        if (now) await desksLoad(now); else paintMain();
        S.teamEndBusy = false; S.err = errOf(r); paintCover(); return;
      }
      S.teamEndBusy = false;
      S.cover = null; S.teamWant = ""; S.teamEnding = ""; S.err = null; paintCover();
      S.teamDir = ""; S.teamPickDir = ""; S.desks = null; S.desksLoadedFor = "";
      await teamsRead();
      S.teamTab = Math.max(0, Math.min(S.teamTab || 0, Math.max(0, (S.teams || []).length - 1)));
      if (S.screen === "projects" && S.home === "team") {
        const nextDir = teamTargetDir();
        if (nextDir) await desksLoad(nextDir);
        else paintTeams();
      }
    },
    "team-add-pick": async (el) => {
      const dir = el.getAttribute("data-dir") || "", team = el.getAttribute("data-team") || S.teamAdding;
      if (!dir || !team || S.teamAddBusy) return;
      S.teamAddBusy = true; S.err = null; paintMain();
      let r = null;
      try { r = await API.teamChoose(dir, team); } catch (e) { r = null; }
      S.teamAddBusy = false;
      if (!r || r.error) { S.err = errOf(r); paintMain(); return; }
      S.teamAdding = ""; S.err = null;
      await loadProjects();
      if (S.screen === "projects" && S.home === "team") await desksLoad();
      else paint();
    },
    "do-team-catalog-leave": async () => {
      if (!S.teamLeave || S.teamLeaveBusy) return;
      const { dir, teamId, catId, others, teamName: name } = S.teamLeave;
      if (!teamId || !catId) return;
      S.teamLeaveBusy = true;
      const res = API && API.teamLeave ? await API.teamLeave(dir, teamId, catId) : { error: "No API" };
      S.teamLeaveBusy = false;
      if (!res || res.error) {
        S.err = errOf(res);
        if (API && API.teams) {
          try {
            const tr = await API.teams();
            if (tr && tr.teams) S.teams = tr.teams;
          } catch {}
        }
        await refreshHeld(dir);
        paintCover();
        const said = errText();
        if (said) tell(said);
        return;
      }
      S.cover = null;
      S.teamLeave = null;
      S.err = null;
      S.teamToast = core.ctLeftSaid(others, name);
      tell(S.teamToast);
      if (API && API.teams) {
        try {
          const tr = await API.teams();
          if (tr && tr.teams) S.teams = tr.teams;
        } catch {}
      }
      if (API && API.projects) {
        try {
          const pr = await API.projects();
          if (pr && pr.projects) S.projects = pr.projects;
        } catch {}
      }
      if (S.teamDir && samePath(S.teamDir, dir)) S.teamDir = "";
      await refreshHeld(dir);
      if (S.screen === "projects" && S.home === "team") await desksLoad();
      else paint();
    },
    /* LETTING GO OF A TEAM THIS STUDIO HOLDS NO KEYS FOR: the question, then the shell once; the screen is read again either way. */
    "team-letgo-ask": () => {
      if (!S.desks || !S.desks.letGo) return;
      S.cover = "team-letgo"; S.err = null; paint();
    },
    "do-team-letgo": async () => {
      if (S.cover !== "team-letgo" || S.letGoBusy) return;
      const dir = teamTargetDir();
      if (!dir) return;
      S.letGoBusy = true; S.err = null; paintCover();
      const res = API && API.teamLetGo ? await API.teamLetGo(dir, (S.desks && S.desks.team && S.desks.team.id) || "") : { error: "No API" };
      S.letGoBusy = false;
      if (!res || res.error) { S.err = errOf(res); paintCover(); return; }
      S.cover = null; S.err = null;
      if (API && API.projects) {
        try { const pr = await API.projects(); if (pr && pr.projects) S.projects = pr.projects; } catch {}
      }
      await refreshHeld(dir);
      paint();
    },
    /* A desk's export, Plain or Sealed: one press writes the team file, no cover, and the segment shows what the team file says. */
    "team-exports": async (el) => {
      const v = el.getAttribute("data-v"), t = S.desks && S.desks.team;
      if (!t || v === (t.exportsSealed ? "sealed" : "plain")) return;   /* already as asked */
      const dir = teamTargetDir();
      const r = await API.teamExports(dir, v === "sealed");
      if (!onTeamDir(dir)) return;   /* as deskAsk */
      if (!r || r.error) { S.err = errOf(r); paint(); return; }
      S.desks = r; S.desksLoadedFor = dir; S.err = null;
      paint();
    },
    /* The lead's switch for sharing cards: one press writes the team file, no cover, since nothing is lost either way. */
    "team-sharing": async (el) => {
      const v = el.getAttribute("data-v"), t = S.desks && S.desks.team;
      if (!t || (v === "off") === (t.sharing === "off")) return;   /* already as asked */
      const dir = teamTargetDir();
      const r = await API.teamSharing(dir, v === "on");
      if (!onTeamDir(dir)) return;   /* as deskAsk */
      if (!r || r.error) { S.err = errOf(r); paint(); return; }
      S.desks = r; S.desksLoadedFor = dir; S.err = null;
      paint();
    },
    /* FOR THE IT DEPARTMENT: the template saved where the shell's folder dialog says, or the value on the clipboard. */
    "policy-save": async () => {
      const dir = teamTargetDir();
      const r = await API.policySave(dir, T("Where to save the Group Policy template"));
      if (!onTeamDir(dir)) return;
      if (!r || r.error) { S.err = errOf(r); paint(); return; }
      if (r.canceled) return;
      S.err = null; S.dkNote = [T("The template is in {FOLDER}, laid out as a PolicyDefinitions folder holds it.", { FOLDER: r.folder })]; paint();
    },
    "policy-copy": async () => {
      const dir = teamTargetDir();
      const r = await API.policyCopy(dir);
      if (!onTeamDir(dir)) return;
      if (!r || r.error) { S.err = errOf(r); paint(); return; }
      S.err = null; S.dkNote = [T("Team leader key copied to the clipboard.")]; paint();
    },
    "member-remove": (el) => {
      if (!S.desks || !S.desks.team) return;
      S.membersGoing = null;
      S.memberGoing = el.getAttribute("data-id");
      S.memberName = el.getAttribute("data-name") || "";
      S.teamWant = "remove";
      S.cover = "team";
      S.err = null;
      paint();
    },
    "do-member-remove": async () => {
      if (S.cover !== "team" || S.teamWant !== "remove") return;
      if (S.membersGoing) return membersRemove();
      const id = S.memberGoing, t = S.desks && S.desks.team;
      if (!t || !id || leadStaysOf(id) || adminStaysOf(id)) return; /* plant:tp-admin-no-send */
      const name = nameOfRow(id) || knownName(S.memberName) || T("This person"), who = (tpNow().find((p) => p.person && (p.person === id || p.desks.some((c) => c.id === id))) || {}).person || "";
      const dir = teamTargetDir();
      const r = await API.memberRemove(dir, t.id, id, true);
      if (!onTeamDir(dir)) return;
      /* The desks that came off in this press, the pressed one alone where the shell names none (shell/main.js gone). */
      const gone = r && Array.isArray(r.gone) && r.gone.length ? r.gone : [id];
      const dropGone = () => { if (Array.isArray(t.roster)) t.roster = t.roster.filter((one) => gone.indexOf(one.id) < 0); };
      /* Some of the person's computers came off and one or more did not (tau 2 of the review of 2026-11-22). The cover
         stays with the shell's sentence, how many are still on the team, and no note that the person is off; it stands on a
         computer still there, so Remove pressed again takes the rest off. */
      if (r && Array.isArray(r.stillOn) && r.stillOn.length && r.said) {
        S.memberName = name;
        S.memberGoing = String(r.stillOn[0]); /* plant:rmtau2-going */
        S.err = r.said;
        if (r.team && Array.isArray(r.team.roster)) { S.desks = r; S.desksLoadedFor = dir; }
        else dropGone();
        paint();
        tmAfter();
        return;
      }
      /* The team file landed and one catalog's reseal is still owed (board 978). The cover stays, and it says the
         teammate is removed; the note is the same one a removal that went through cleanly leaves. */
      if (r && r.resealOwed && r.said) {
        S.memberName = name;
        S.err = r.said;
        S.dkNote = [T("{NAME} is no longer on the team.", { NAME: name })];
        if (typeof r.catchUpSaid === "string" && r.catchUpSaid) S.dkNote.push(T(r.catchUpSaid));
        if (r.team && Array.isArray(r.team.roster)) { S.desks = r; S.desksLoadedFor = dir; }
        else dropGone();
        paint();
        tmAfter();
        return;
      }
      if (!r || r.error) { S.err = errOf(r); paintCover(); return; }
      if (r.removed === false) { S.err = r.said || r.refused || null; paintCover(); return; }
      /* The removal waits (offline, this computer behind, or its move refused as a fork): the Desks screen says so, by name, until it
         is applied; never "no longer on the team" before the relay holds it. */
      if (r.pending) {
        S.cover = null; S.err = null; S.teamWant = ""; S.memberGoing = "";
        S.dkNote = unnamedSaid(r) ? [unnamedSaid(r)] : [];
        S.desks = r; S.desksLoadedFor = dir;
        awayDrop([who]); /* drawn from the roster now, waiting */
        paint();
        tmAfter();
        return;
      }
      S.cover = null; S.err = null; S.teamWant = ""; S.memberGoing = "";
      S.dkNote = unnamedSaid(r) ? [T("No longer admitted to the team: {NAMES}.", { NAMES: name }), unnamedSaid(r)] : [T("{NAME} is no longer on the team.", { NAME: name })];
      if (typeof r.catchUpSaid === "string" && r.catchUpSaid) S.dkNote.push(T(r.catchUpSaid)); /* plant:rs-catch-said */
      S.desks = r; S.desksLoadedFor = dir;
      awayDrop([who]);
      paint();
      tmAfter();
    },
    /* Try again sends only what was not sent; Clear the list, or Close, lets the list go. */
    "invite-list-retry": async () => {
      const dir = teamTargetDir(), L = piListAt(dir);
      if (!L || L.busy || !API || !API.personInvite) return;
      const again = L.rows.filter((x) => piAgain(x.o));
      again.forEach((x) => { x.o = null; });
      await piRun(L);
      const said = onTeamDir(dir) ? piUnmailed(again) : "";
      if (said) { S.dkNote = [said]; paint(); }
    },
    "invite-list-dismiss": () => {
      const dir = teamTargetDir(), L = piListAt(dir);
      if (!L || L.busy) return;
      piKeep(dir, null); paint();
    },
    /* Withdraw, Confirm and admit, and Decline on the rows under the field: at once, then the list again; a refusal is said on its row. */
    "person-invite-withdraw": async (el) => peopleAct(el, API && API.personInviteWithdraw),
    "person-invite-again": async (el) => tmSendAgain(el.getAttribute("data-v")),
    "person-invite-copy": async (el) => { const x = tmInvite(el.getAttribute("data-v")); if (x && x.address) await ctxCopy(tmMessage(x.address)); },
    "person-confirm": async (el) => peopleAct(el, API && API.personConfirm, true),
    "person-decline": async (el) => peopleAct(el, API && API.personDecline),
    "person-stay": (el) => {
      const code = el.getAttribute("data-v"), dir = teamTargetDir();
      if (!code || !dir || !S.people || !samePath(S.people.dir, dir) || !S.people.reduction || !(S.lic && S.lic.signinOwner === true)) return;
      const isOwner = (p) => p.owner === true;
      const row = S.people.list.find((p) => p.person === code);
      if (!row || isOwner(row)) return;
      const cur = Array.isArray(S.people.stayOrder) ? S.people.stayOrder.slice()
        : S.people.list.filter((p) => p.stays === true && !isOwner(p)).map((p) => p.person);
      S.people.stayTouched = true;
      S.people.stayOrder = cur.indexOf(code) >= 0 ? cur.filter((c) => c !== code) : cur.concat([code]);
      S.people.staySaved = false;
      S.people.staySaid = null;
      paint();
    },
    "seat-stay-save": async () => {
      const dir = teamTargetDir();
      if (!dir || !API || !API.seatStay || !S.people || !samePath(S.people.dir, dir) || !S.people.reduction) return;
      if (!(S.lic && S.lic.signinOwner === true)) return; /* only the owner chooses who stays (peopleHtml's choosesStays) */
      const isOwner = (p) => p.owner === true;
      const shown = Array.isArray(S.people.stayOrder) ? S.people.stayOrder.slice()
        : S.people.list.filter((p) => p.stays === true && !isOwner(p)).map((p) => p.person);
      const kept = Array.isArray(S.people.staysKept) ? S.people.staysKept : [];
      const chosen = kept.concat(shown); /* plant:seat-team-ui-kept */
      const r = await API.seatStay(dir, chosen); /* plant:seat-team-ui-save */
      if (!onTeamDir(dir) || !S.people || !samePath(S.people.dir, dir)) return;
      if (!r || r.error) { S.people.staySaid = errOf(r); S.people.staySaved = false; paint(); return; }
      S.people.staySaid = null;
      S.people.staySaved = true; S.people.stayTouched = false;
      S.people.stayOrder = shown;
      S.people.list = S.people.list.map((p) => Object.assign({}, p, { stays: isOwner(p) || shown.indexOf(p.person) >= 0 }));
      paint();
    },
  };

  /* THE ADD PEOPLE BUBBLE AS IT IS TYPED IN, and the team menu's search. A colleague ticked takes the name that found them out of the field. */
  if (document && document.addEventListener) {
    document.addEventListener("input", (e) => {
      const el = e.target;
      if (!el || !el.id) return;
      if (el.id === "tmAddText") { tmAdd().text = el.value; tmAdd().err = ""; tmAddTold(true); }
      if (el.id === "tmFind") {
        const w = searchFold(el.value);
        document.querySelectorAll("#main .tm-teams .mi").forEach((b) => { b.hidden = !!w && searchFold(b.children[1].textContent).indexOf(w) < 0; });
      }
    });
    document.addEventListener("change", (e) => {
      const k = e.target && e.target.getAttribute && e.target.getAttribute("data-tm-pick");
      if (!k) return;
      const A = tmAdd(), names = tmTyped(A.text).names, name = names[names.length - 1];
      A.picks = e.target.checked ? A.picks.concat([k]) : A.picks.filter((x) => x !== k);
      A.err = "";
      if (e.target.checked && name) {
        const at = A.text.lastIndexOf(name), f = $("#tmAddText");
        A.text = A.text.slice(0, at) + A.text.slice(at + name.length);
        if (f) f.value = A.text;
      }
      tmAddTold(!!name);
    });
    document.addEventListener("keydown", (e) => {
      if (!e.target || e.target.id !== "tmFind" || (e.key !== "Enter" && e.key !== "ArrowDown")) return;
      const b = Array.from(document.querySelectorAll("#main .tm-teams .mi")).find((x) => !x.hidden);
      if (!b) return;
      e.preventDefault();
      if (e.key === "Enter") b.click(); else b.focus();
    }, true);
  }

  return {
    TEAM_ACTS, bubHeld, desksBodyHtml, desksLoad, keyMade, ordersAsk, ordersPaint, paintDesks, paintTeams, piSending, teamCoverHtml, teamLetGoCoverHtml,
    teamProjectInfo, teamTargetDir, tpToggle
  };
};
