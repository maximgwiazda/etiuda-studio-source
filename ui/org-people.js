"use strict";
/* THE PEOPLE LIST OF THE ADMINISTRATION PAGE: everyone on the licence, every team of each, drawn into the place it is given.
 *
 *   orgPeople.draw(el, { org, people, unread, scope, q, today, act, open, save, said })
 *     org      the frame of org/teams (as, you, owner, counts, leaders, coadmins, transfer, teams), or null while it is read
 *     people   the rows of org/people, or null while they are read
 *     unread   true where the people could not be read: their numbers say "not known", the filters hide and Export is off
 *     scope    null for everyone, "admins" for the owner and the co-administrators with those invited, a team id, "none" for people on no team,
 *              or a person who leads teams
 *     ownerName, byDay, busy   for "admins": the owner's name where the people do not hold it, a day said in a sentence, and an act under way
 *     q        the bar's words, which may be given later by orgPeople.search(q)
 *     act(name, persons, from, what)
 *              the one callback for everything pressed that changes something: "signout", "release", "remove", "co-remove", "transfer",
 *              "make-leader", "stop-leader", "co-add" (persons are the ids acted on), "leader", "withdraw", "dismiss-lapse" and "show-team"
 *              (what.team), "retry" (the list could not be read), and on a team's people "team-add", "team-move" and "team-off" (what.team
 *              the team they leave) and "team-withdraw" (what.team the team it waits on), and on an administrator's row "co-withdraw" (what.invited) and
 *              "transfer-cancel". `from` is the element pressed, for the page's bubble.
 *     asked    the ids asked to sign in again since the people were read: their rows say so in place of the day
 *     open(person|null)   the person opened or closed, by id
 *     save({ name, bytes, rows })   the one thing asked of the shell: a workbook to write, answered with the file's name where it was
 *              written and nothing where it was not; without it the browser's own download is used
 *     said({ file, n })   after the workbook was written
 *     place    true where the list is the whole page, whose head holds Export to Excel; else a team's or a leader's list has its own
 *     listed(n)   how many are listed after each paint, none while the people are unread
 *   orgPeople.select()   the ids chosen that the list shows now: what a bar act takes, and nobody else
 *   orgPeople.choose(ids), orgPeople.filter(name)   the choice set to exactly these ids, and one of the filters shown
 *   orgPeople.prepare({ org, people })   the rows indexed ahead of the first draw
 *   orgPeople.search(q), orgPeople.show(id), orgPeople.clear(), orgPeople.slots()   the words of the bar, one person shown, the choice let go,
 *     and the two places the page may fill ({ head, tools })
 *   orgPeople.export()   those chosen, or everyone listed, written as the list's own Export writes them
 *   orgPeople.book(label, rows, widths)   a workbook of the page's own rows and the file name it takes
 *
 * ONLY THE ROWS IN SIGHT ARE DRAWN (and the row in hand and the opened one), each element kept by its person's id, so a row keeps its focus
 * through any redraw. The choice is a set of ids: it survives a search, a sort and new data, and a person no longer in the data leaves it.
 * The model below has no page in it, so a check can ask it what an act would be handed. */
(function () {
  const OVER = 6, WIDE = 720;
  /** What waits on a team's people, told apart: `seats` joining orders the service answered with no free seat, which no Studio's opening ends, and
   *  `studio` the rest as the service gives a team's orders ({ n, at, lapsed }), null where there is none. `people` each hold their `orders`. */
  function waitsOn(o, team, people) {
    const all = []; people.forEach((p) => p.orders.forEach((x) => { if (x && x.team === team) all.push(x); }));
    const rest = all.filter((x) => x.kind !== "joining" || x.why !== "no-seat"), seats = all.length - rest.length;
    if (!seats) return { seats, studio: o };
    const late = rest.filter((x) => x.lapsed);
    return { seats, studio: rest.length ? Object.assign({ n: rest.length, at: Math.min(...rest.map((x) => x.at)) }, late.length ? { lapsed: Math.min(...late.map((x) => x.lapsed)) } : {}) : null };
  }
  /* A row's height with its line, the one measure Settings' Density gives every list (--row-h, ui/index.html), read at each draw. */
  const rowHeight = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--row-h")) || 43;
  const WORKBOOK = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
  const FORMULA = /^[=+\-@\t\r]/;

  const fold = (v) => String(v == null ? "" : v).normalize("NFKD").replace(/\p{M}/gu, "").replace(/ł/g, "l").replace(/Ł/g, "L").replace(/ø/g, "o").replace(/ı/g, "i").toLowerCase();
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[c]));
  const T = (s, v) => (typeof window !== "undefined" && window.STUDIO_T ? window.STUDIO_T.T(s, v) : String(s).replace(/\{(\w+)\}/g, (m, k) => (v && v[k] != null ? v[k] : m)));
  const lang = () => (typeof window !== "undefined" && window.STUDIO_T ? window.STUDIO_T.lang() : "en");
  const nf = (n) => (typeof window !== "undefined" && window.STUDIO_T ? window.STUDIO_T.N(n) : String(n));
  const ini = (name) => { const b = String(name || "").trim().split(/\s+/).filter(Boolean); return b.length ? ((Array.from(b[0])[0] || "") + (b.length > 1 ? Array.from(b[b.length - 1])[0] : "")).toUpperCase() : "@"; };
  const isTeam = (s) => typeof s === "string" && s.slice(0, 2) === "t-";

  /* ---------------------------------------------------------------------------------------------------------------- the model */
  function Model() {
    const M = { org: null, raw: null, rows: [], by: new Map(), teams: new Map(), scope: null, q: "", filter: "all", sort: null, ticks: new Set(), anchor: null,
      openId: null, curId: null, only: null, unread: false, loading: true, view: null, today: null, key: "" };

    const daysAgo = (day) => { if (!day) return null; const t = M.today, a = Date.UTC(t[0], t[1] - 1, t[2]), b = Date.parse(day); return Number.isFinite(b) ? Math.max(0, Math.round((a - b) / 864e5)) : null; };
    M.daysAgo = daysAgo;
    const setToday = (s) => { const d = s ? new Date(s + "T00:00:00") : new Date(); M.today = [d.getFullYear(), d.getMonth() + 1, d.getDate()]; M.todayIso = M.today[0] + "-" + String(M.today[1]).padStart(2, "0") + "-" + String(M.today[2]).padStart(2, "0"); };
    setToday(null);

    /* The name of a team: its own where the service sends one, else its leader's, else what it lacks; two of one name carry the day each began. */
    function teamLabels() {
      const org = M.org, out = new Map(), seen = new Map();
      for (const t of (org && org.teams) || []) {
        const lead = t.lead && M.by.get(t.lead);
        const name = t.name || (lead ? T("{PERSON}'s team", { PERSON: lead.name }) : T("A team with no leader"));
        out.set(t.team, name); seen.set(name, (seen.get(name) || 0) + 1);
      }
      for (const t of (org && org.teams) || []) {
        const name = out.get(t.team);
        if (seen.get(name) > 1 && t.since) out.set(t.team, name + " (" + window.STUDIO_T.D(t.since) + ")");
      }
      return out;
    }

    function index() {
      const org = M.org, people = M.raw || [], L = lang();
      M.rows = people.map((p) => ({ id: p.person, p, name: p.name || p.address || "", fn: fold(p.name), fa: fold(p.address), f: fold((p.name || "") + " " + String(p.address || "").split("@")[0]),
        ft: "", ord: 0, days: daysAgo(p.proved), led: [], teams: [] }));
      M.by = new Map(M.rows.map((r) => [r.id, r]));
      const coll = new Intl.Collator(L === "pl" ? "pl" : "en", { numeric: true });
      M.rows.slice().sort((a, b) => coll.compare(a.name, b.name) || (a.id < b.id ? -1 : 1)).forEach((r, i) => { r.ord = i; });
      M.teams = new Map(((org && org.teams) || []).map((t) => [t.team, t]));
      M.labels = teamLabels();
      M.leaders = new Set((org && org.leaders) || []);
      M.co = new Set(((org && org.coadmins) || []).filter((c) => c.person).map((c) => c.person));
      for (const t of M.teams.values()) if (t.lead && M.by.has(t.lead)) M.by.get(t.lead).led.push(t.team);
      for (const r of M.rows) {
        const own = r.led.slice(), rest = (r.p.teams || []).filter((t) => own.indexOf(t) < 0);
        r.teams = own.concat(rest);
        r.ft = fold(r.teams.map((t) => M.labels.get(t) || "").join("\n"));
        r.orders = Array.isArray(r.p.orders) ? r.p.orders.filter((o) => o && o.team) : [];
        r.owner = !!org && org.owner === r.id; r.co = M.co.has(r.id); r.lead = M.leaders.has(r.id) || r.led.length > 0; r.self = !!org && org.you === r.id;
      }
      M.key = L; M.ver = (M.ver || 0) + 1;
    }
    /* ADMINISTRATORS as a scope of its own: the owner and the co-administrators among the people, and beside them those the people's list does not
       hold, a co-administrator with no seat and an address invited (`ext`). None of these is chosen; an invited address is not opened either. */
    function outside(o) {
      const org = M.org, out = [];
      M.ext = new Map();
      if (M.scope !== "admins" || !org) return;
      const coll = new Intl.Collator(lang() === "pl" ? "pl" : "en", { numeric: true });
      const add = (ext, id, name, address, x) => { const led = Array.from(M.teams.values()).filter((t) => t.lead === id).map((t) => t.team);
        out.push(Object.assign({ id, ext, name: name || address || "", p: { person: id, name: name || "", address: address || "", seat: "", proved: null }, fn: fold(name), fa: fold(address), f: fold(name), ft: "", days: null,
          led, teams: led, orders: [], owner: ext === "owner", co: ext === "co", lead: M.leaders.has(id) || led.length > 0, self: org.you === id, ord: 0 }, x)); };
      if (org.owner && !M.by.has(org.owner)) add("owner", org.owner, o.ownerName || T("Owner"), "");
      for (const c of org.coadmins || []) if (c && c.person && !M.by.has(c.person)) add("co", c.person, c.name, c.address);
      for (const r of out) r.ord = M.rows.reduce((n, x) => n + (coll.compare(x.name, r.name) < 0 ? 1 : 0), 0) - 0.5;
      (org.coadmins || []).filter((c) => c && c.coadmin).forEach((c, i) => add("inv", "@" + c.coadmin, "", c.address, { ord: 1e9 + i, invited: c.coadmin, lapses: c.lapses }));
      out.forEach((r) => M.ext.set(r.id, r));
    }
    M.row = (id) => M.by.get(id) || (M.ext && M.ext.get(id)) || null;
    const label = (t) => M.labels.get(t) || T("Team");
    M.label = label;

    M.prepare = (o) => { M.raw = o.people; M.org = o.org || null; index(); M.view = null; };
    M.load = (o) => {
      const stale = o.people !== M.raw || o.org !== M.org || lang() !== M.key;
      M.unread = !!o.unread; M.loading = !o.people && !o.unread;
      if (o.today || !M.today) setToday(o.today);
      if (stale) { M.raw = o.people || null; M.org = o.org || null; index(); }
      const scope = o.scope == null ? null : o.scope;
      if (scope !== M.scope) { M.scope = scope; M.filter = "all"; M.sort = null; M.ticks = new Set(); M.anchor = null; M.openId = null; M.curId = null; M.only = null; }
      if (typeof o.q === "string") M.q = o.q;
      outside(o);
      M.asked = new Set(Array.isArray(o.asked) || o.asked instanceof Set ? o.asked : []);
      /* a person no longer in the data leaves the choice, the hand and the opened row */
      for (const id of Array.from(M.ticks)) if (!M.by.has(id)) M.ticks.delete(id);
      if (M.anchor && !M.by.has(M.anchor)) M.anchor = null;
      if (M.openId && !M.row(M.openId)) M.openId = null;
      if (M.curId && !M.row(M.curId)) M.curId = null;
      if (M.only) { for (const id of Array.from(M.only)) if (!M.by.has(id)) M.only.delete(id); }
      M.view = null;
    };

    /* what each filter keeps; "admins" is the owner and the co-administrators */
    const FILTERS = [
      ["all", () => T("All ##people"), null],
      ["leaders", () => T("Team leaders"), (r) => r.lead],
      ["admins", () => T("Administrators"), (r) => r.owner || r.co],
      ["lapsed", () => T("Seat lapsed"), (r) => r.p.seat === "lapsed"],
      ["released", () => T("Seat released"), (r) => r.p.seat === "released"],
      ["none", () => T("No seat yet"), (r) => r.p.seat === "none"],
      ["multi", () => T("On several teams"), (r) => r.teams.length > 1],
      ["noteam", () => T("On no team"), (r) => r.teams.length === 0],
    ];
    M.FILTERS = FILTERS;

    function baseOf() {
      const sc = M.scope, all = M.rows;
      if (sc == null) return all.slice();
      if (sc === "none") return all.filter((r) => r.teams.length === 0);
      if (sc === "admins") return all.filter((r) => r.owner || r.co).concat(Array.from(M.ext.values()));
      if (isTeam(sc)) {
        const t = M.teams.get(sc); if (!t) return [];
        const out = all.filter((r) => r.teams.indexOf(sc) >= 0 || r.id === t.lead || M.orderAt(r, sc)); /* someone leaving stands here until they have left */
        return out;
      }
      const lead = M.by.get(sc), led = new Set(lead ? lead.led : []);
      return all.filter((r) => r.id === sc || r.teams.some((t) => led.has(t)));
    }

    /* the rows the list shows: the scope's, the bar's words, then the filter, then the order; and the count each filter would keep */
    M.compute = () => {
      if (M.view) return M.view;
      const base = baseOf(), q = fold(M.q.trim());
      let found = base;
      if (q) {
        const mail = q.indexOf("@") >= 0, b0 = [], b1 = [], b2 = [];
        for (const r of base) {
          const k = r.fn.indexOf(q);
          if (k === 0) b0.push(r);
          else if (k > 0) (r.fn.charCodeAt(k - 1) === 32 || r.fn.charCodeAt(k - 1) === 45 ? b1 : b2).push(r);
          else if ((mail ? r.fa : r.f).indexOf(q) >= 0 || (!mail && r.ft.indexOf(q) >= 0)) b2.push(r);
        }
        const byOrd = (a, b) => a.ord - b.ord;
        found = M.sort ? b0.concat(b1, b2) : [b0, b1, b2].map((x) => x.sort(byOrd)).reduce((a, x) => a.concat(x), []);
      }
      const counts = {};
      for (const [k, , fn] of FILTERS) counts[k] = fn ? found.reduce((n, r) => n + (fn(r) ? 1 : 0), 0) : found.length;
      const fdef = FILTERS.find((f) => f[0] === M.filter) || FILTERS[0];
      let list = M.only ? base.filter((r) => M.only.has(r.id)) : fdef[2] ? found.filter(fdef[2]) : found.slice();
      const s = M.sort;
      if (s) {
        const key = s.k === "last" ? (r) => (r.days == null ? 1e6 : r.days) : s.k === "teams" ? (r) => -r.teams.length : null;
        list.sort(key ? (a, b) => (key(a) - key(b)) * s.d || a.ord - b.ord : (a, b) => (a.ord - b.ord) * s.d);
      } else if (!q) {
        list.sort((a, b) => a.ord - b.ord);
        const first = isTeam(M.scope) ? (M.teams.get(M.scope) || {}).lead : M.scope === "admins" || (M.scope == null && M.filter === "admins") ? M.org && M.org.owner : M.scope && M.scope !== "none" ? M.scope : null;
        const i = first ? list.findIndex((r) => r.id === first) : -1;
        if (i > 0) list.unshift(list.splice(i, 1)[0]);
      }
      if (M.scope === "admins") list = list.filter((r) => !r.invited).concat(list.filter((r) => r.invited));
      const pos = new Map(list.map((r, i) => [r.id, i]));
      return (M.view = { base, found, list, counts, pos, ids: list.map((r) => r.id) });
    };

    /* ---- the choice */
    M.shown = () => M.compute().ids;
    M.chosen = () => { const v = M.compute(); return v.list.filter((r) => M.ticks.has(r.id)).map((r) => r.id); };
    M.hiddenChosen = () => { const v = M.compute(); let n = 0; for (const id of M.ticks) if (!v.pos.has(id)) n++; return n; };
    M.tick = (id, how) => {
      const v = M.compute();
      if (!M.by.has(id)) return;
      if (how === "range" && M.anchor && M.anchor !== id && v.pos.has(M.anchor) && v.pos.has(id)) {
        const a = v.pos.get(M.anchor), b = v.pos.get(id);
        for (let i = Math.min(a, b); i <= Math.max(a, b); i++) if (!v.list[i].ext) M.ticks.add(v.list[i].id);
        return;
      }
      if (how === "one") { M.ticks = new Set([id]); M.anchor = id; return; }
      if (M.ticks.has(id)) M.ticks.delete(id); else M.ticks.add(id);
      M.anchor = id;
    };
    const toChoose = () => (M.ext && M.ext.size ? M.compute().ids.filter((id) => M.by.has(id)) : M.compute().ids);
    M.tickAll = () => {
      const ids = toChoose(), same = ids.length && M.ticks.size === ids.length && ids.every((id) => M.ticks.has(id));
      M.ticks = new Set(same ? [] : ids); M.anchor = null;
    };
    M.clear = () => { M.ticks = new Set(); M.anchor = null; M.only = null; M.view = null; };
    M.allState = () => { const ids = toChoose(); if (!ids.length || !M.ticks.size) return false; const n = ids.filter((id) => M.ticks.has(id)).length; return n === ids.length ? true : n ? "mixed" : false; };
    M.setQuery = (q) => { M.q = String(q || ""); M.only = null; M.view = null; };
    M.setFilter = (f) => { M.filter = f; M.only = null; M.view = null; };
    M.setSort = (k) => { const s = M.sort; M.sort = s && s.k === k ? (s.d > 0 ? { k, d: -1 } : null) : { k, d: 1 }; M.view = null; };
    M.showOnly = () => { M.only = M.only ? null : new Set(M.ticks); M.view = null; };

    /* What the viewer may do: "" yes, a sentence why not, null not offered. */
    M.may = (act, id) => {
      const org = M.org || {}, r = M.row(id), own = !!r && r.owner, self = !!r && r.self, managed = org.as === "directory";
      if (r && r.ext && (act === "signout" || act === "release" || act === "remove")) return null; /* no seat here to act on */
      if (act === "signout") return own || self ? null : "";
      if (managed) return null;
      if (act === "release") return own || self || !r || r.p.seat === "released" || r.p.seat === "none" ? null : "";
      if (act === "remove") return own || self ? null : r && r.co ? T("A co-administrator is removed in two steps: take the role away first.") : "";
      if (act === "transfer") return org.as === "owner" ? "" : null;
      if (act === "stop-leader") return own ? null : "";
      return "";
    };

    /* WHAT WAITS ON A TEAM'S PEOPLE, and who may be ordered where. An order is one person joining or leaving one team, done when its team
       leader's Studio next opens; a co-administrator changes no team the owner leads and does not act on the owner. */
    M.orderAt = (r, t) => (r && r.orders.find((o) => o.team === t)) || null;
    const admins = () => !!M.org && (M.org.as === "owner" || M.org.as === "coadmin" || M.org.as === "directory");
    M.teamOpen = (t) => { const x = M.teams.get(t); return admins() && !!x && !!x.lead && !(M.org.as === "coadmin" && x.lead === M.org.owner); };
    const actable = (r) => admins() && !(M.org.as === "coadmin" && r.owner);
    /* Added only while on no team; from a team, moved or taken off by its name, unless they lead it or an order on them waits there. */
    M.free = (r) => actable(r) && !r.teams.length;
    M.canWithdraw = (r, t) => { const o = M.orderAt(r, t), x = M.teams.get(t); return actable(r) && !!o && !o.fixed && !(M.org.as === "coadmin" && x && x.lead && x.lead === M.org.owner); };
    M.canLeave = (r, t) => actable(r) && M.teamOpen(t) && r.teams.indexOf(t) >= 0 && M.teams.get(t).lead !== r.id && !M.orderAt(r, t);

    /* A press that changes something: the people handed over are the chosen ones that are shown, or the one named. Nobody else. */
    M.persons = (id) => (id && !M.ticks.has(id) ? [id] : M.chosen());

    /* ---- the workbook's rows */
    M.roleOf = (r) => (r.owner ? T("Owner") : r.co ? T("Co-administrator") : r.lead ? T("Team leader") : "");
    M.roleText = (r) => [M.roleOf(r), (r.owner || r.co) && r.lead ? T("team leader") : ""].filter(Boolean).join(", ");
    M.seatWord = (r) => ({ held: T("In use"), lapsed: T("Seat lapsed"), released: T("Released"), none: T("No seat yet") }[r.p.seat] || "");
    M.exportRows = (ids) => {
      const head = [T("Name ##person"), T("Email address"), T("Teams"), T("Role"), T("Leads"), T("Signed in ##column"), T("Seat ##excel")];
      const rows = [head];
      for (const id of ids) {
        const r = M.by.get(id); if (!r) continue;
        rows.push([r.p.name || "", r.p.address || "", r.teams.map(label).join("; "), M.roleText(r),
          r.led.map(label).join("; "), r.p.proved || "", M.seatWord(r)]);
      }
      return rows;
    };
    return M;
  }

  /* ---------------------------------------------------------------------------------------------------------------- the workbook */
  const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  const crc = (b) => { let c = 0xffffffff; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  const u16 = (v) => [v & 255, (v >>> 8) & 255], u32 = (v) => [v & 255, (v >>> 8) & 255, (v >>> 16) & 255, (v >>> 24) & 255];
  function zip(files) {
    const enc = new TextEncoder(), parts = [], central = []; let at = 0;
    for (const f of files) {
      const name = enc.encode(f[0]), data = enc.encode(f[1]), sum = crc(data);
      const head = [0x50, 0x4b, 3, 4].concat(u16(20), u16(0x0800), u16(0), u16(0), u16(0x21), u32(sum), u32(data.length), u32(data.length), u16(name.length), u16(0));
      central.push({ name, bytes: [0x50, 0x4b, 1, 2].concat(u16(20), u16(20), u16(0x0800), u16(0), u16(0), u16(0x21), u32(sum), u32(data.length), u32(data.length), u16(name.length), u16(0), u16(0), u16(0), u16(0), u32(0), u32(at)) });
      parts.push(new Uint8Array(head), name, data); at += head.length + name.length + data.length;
    }
    let size = 0; const start = at;
    for (const c of central) { parts.push(new Uint8Array(c.bytes), c.name); size += c.bytes.length + c.name.length; }
    parts.push(new Uint8Array([0x50, 0x4b, 5, 6].concat(u16(0), u16(0), u16(files.length), u16(files.length), u32(size), u32(start), u16(0))));
    let n = 0; for (const p of parts) n += p.length;
    const out = new Uint8Array(n); let o = 0; for (const p of parts) { out.set(p, o); o += p.length; }
    return out;
  }
  const xmlText = (s) => String(s == null ? "" : s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g, "").replace(/([\uD800-\uDBFF][\uDC00-\uDFFF])|[\uD800-\uDFFF]/g, (m, p) => p || "")
    .slice(0, 32767).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const colName = (i) => { let s = ""; i++; while (i) { const m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = (i - m - 1) / 26; } return s; };
  /* One sheet. Every cell is an inline string, never a formula, and one that begins with = + - @ (or a tab or return) also carries the
     quote-prefix style, so a spreadsheet keeps it as the text it is. The first row is the heading, frozen, with filter arrows. */
  function workbook(sheet, rows, widths) {
    const body = rows.map((r, ri) => "<row r=\"" + (ri + 1) + "\">" + r.map((v, ci) => {
      const text = v == null ? "" : String(v), style = ri === 0 ? " s=\"1\"" : FORMULA.test(text) ? " s=\"2\"" : "";
      return "<c r=\"" + colName(ci) + (ri + 1) + "\" t=\"inlineStr\"" + style + "><is><t xml:space=\"preserve\">" + xmlText(text) + "</t></is></c>";
    }).join("") + "</row>").join("");
    const H = "<?xml version=\"1.0\" encoding=\"UTF-8\" standalone=\"yes\"?>\n", NS = "http://schemas.openxmlformats.org/spreadsheetml/2006/main", RN = "http://schemas.openxmlformats.org/officeDocument/2006/relationships", PK = "http://schemas.openxmlformats.org/package/2006/";
    const cols = "<cols>" + widths.map((w, i) => "<col min=\"" + (i + 1) + "\" max=\"" + (i + 1) + "\" width=\"" + w + "\" customWidth=\"1\"/>").join("") + "</cols>";
    return zip([
      ["[Content_Types].xml", H + "<Types xmlns=\"" + PK + "content-types\"><Default Extension=\"rels\" ContentType=\"application/vnd.openxmlformats-package.relationships+xml\"/><Default Extension=\"xml\" ContentType=\"application/xml\"/>"
        + "<Override PartName=\"/xl/workbook.xml\" ContentType=\"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml\"/>"
        + "<Override PartName=\"/xl/worksheets/sheet1.xml\" ContentType=\"application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml\"/>"
        + "<Override PartName=\"/xl/styles.xml\" ContentType=\"application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml\"/></Types>"],
      ["_rels/.rels", H + "<Relationships xmlns=\"" + PK + "relationships\"><Relationship Id=\"rId1\" Type=\"" + RN + "/officeDocument\" Target=\"xl/workbook.xml\"/></Relationships>"],
      ["xl/workbook.xml", H + "<workbook xmlns=\"" + NS + "\" xmlns:r=\"" + RN + "\"><sheets><sheet name=\"" + xmlText(String(sheet).replace(/[\\/?*[\]:]/g, " ").slice(0, 31) || "Sheet") + "\" sheetId=\"1\" r:id=\"rId1\"/></sheets></workbook>"],
      ["xl/_rels/workbook.xml.rels", H + "<Relationships xmlns=\"" + PK + "relationships\"><Relationship Id=\"rId1\" Type=\"" + RN + "/worksheet\" Target=\"worksheets/sheet1.xml\"/><Relationship Id=\"rId2\" Type=\"" + RN + "/styles\" Target=\"styles.xml\"/></Relationships>"],
      ["xl/styles.xml", H + "<styleSheet xmlns=\"" + NS + "\"><fonts count=\"2\"><font><sz val=\"11\"/><name val=\"Calibri\"/></font><font><b/><sz val=\"11\"/><name val=\"Calibri\"/></font></fonts>"
        + "<fills count=\"2\"><fill><patternFill patternType=\"none\"/></fill><fill><patternFill patternType=\"gray125\"/></fill></fills><borders count=\"1\"><border><left/><right/><top/><bottom/><diagonal/></border></borders>"
        + "<cellStyleXfs count=\"1\"><xf numFmtId=\"0\" fontId=\"0\" fillId=\"0\" borderId=\"0\"/></cellStyleXfs><cellXfs count=\"3\"><xf numFmtId=\"49\" fontId=\"0\" fillId=\"0\" borderId=\"0\" xfId=\"0\" applyNumberFormat=\"1\"/>"
        + "<xf numFmtId=\"49\" fontId=\"1\" fillId=\"0\" borderId=\"0\" xfId=\"0\" applyFont=\"1\" applyNumberFormat=\"1\"/>"
        + "<xf numFmtId=\"49\" fontId=\"0\" fillId=\"0\" borderId=\"0\" xfId=\"0\" applyNumberFormat=\"1\" quotePrefix=\"1\"/></cellXfs></styleSheet>"],
      ["xl/worksheets/sheet1.xml", H + "<worksheet xmlns=\"" + NS + "\"><sheetViews><sheetView workbookViewId=\"0\"><pane ySplit=\"1\" topLeftCell=\"A2\" activePane=\"bottomLeft\" state=\"frozen\"/></sheetView></sheetViews>" + cols
        + "<sheetData>" + body + "</sheetData><autoFilter ref=\"A1:" + colName(rows[0].length - 1) + rows.length + "\"/></worksheet>"],
    ]);
  }

  /* ---------------------------------------------------------------------------------------------------------------- the page half */
  function build() {
    const M = Model(), I = (n) => (window.STUDIO_ICONS ? window.STUDIO_ICONS.html(n) : "");
    const S = { el: null, root: null, scroller: null, inner: null, opts: {}, pool: new Map(), tops: null, topsKey: "", openH: 0, said: "", raf: 0, sb: -1, lastHead: "", lastCols: "", lastBar: "" };
    /* A person's round: what the page hands for them (their picture, else the initials), initials where it hands nothing. */
    const faceOf = (id, name) => (S.opts.face ? S.opts.face(id, esc(ini(name))) : esc(ini(name)));

    /* declared screen: the words of this list are the Administration tab's */
    const withScreen = (fn) => { const has = !!(window.STUDIO_T && window.STUDIO_T.screen), was = has ? window.STUDIO_T.screen("admin") : null; try { return fn(); } finally { if (has && was != null) window.STUDIO_T.screen(was); } };

    /* Replaces a part of the page and puts the focus back on the control that had it, found by what it does. */
    function setHtml(box, html) {
      const a = document.activeElement, had = a && a !== box && box.contains(a) ? [a.getAttribute("data-op"), a.getAttribute("data-v"), a.getAttribute("data-act-name")] : null;
      box.innerHTML = html;
      if (!had || !had[0]) return;
      const again = box.querySelector("[data-op=\"" + had[0] + "\"]" + (had[1] ? "[data-v=\"" + had[1] + "\"]" : "") + (had[2] ? "[data-act-name=\"" + had[2] + "\"]" : ""));
      if (again) again.focus({ preventScroll: true });
    }

    /* ---- small pieces of what is said */
    const dayWord = (days, p) => {
      if (M.asked && M.asked.has(p.person)) return T("Asked to sign in again");
      if (p.seat === "released") return T("Seat released");
      if (p.seat === "none") return T("No seat yet");
      if (days == null) return "";
      return longDay(days);
    };
    const longDay = (days) => { const t = M.today; return window.STUDIO_T.D(Date.UTC(t[0], t[1] - 1, t[2]) - days * 864e5, { utc: true, now: new Date(t[0], t[1] - 1, t[2]).getTime() }); };
    const sinceDay = (ms) => { const t = M.today; return longDay(Math.max(0, Math.round((Date.UTC(t[0], t[1] - 1, t[2]) - ms) / 864e5))); };
    const hi = (text, f) => {
      const s = String(text == null ? "" : text); if (!f || !s) return esc(s);
      let fs = "", map = [];
      for (let i = 0; i < s.length; i++) { const c = fold(s[i]); for (let k = 0; k < c.length; k++) { fs += c[k]; map.push(i); } }
      const k = fs.indexOf(f); if (k < 0) return esc(s);
      const a = map[k], b = map[k + f.length - 1] + 1;
      return esc(s.slice(0, a)) + "<mark class=\"op-hit\">" + esc(s.slice(a, b)) + "</mark>" + esc(s.slice(b));
    };
    const countSaid = () => { const v = M.compute(); return T("people: {N}", { N: nf(v.list.length) }); };
    const say = (text) => { if (S.said === text) return; S.said = text; const el = S.root && S.root.querySelector("[data-op-say]"); if (el) el.textContent = text; };

    /* ---- the head: title, what the scope is, the leader's fact, the licence's seats, the filters */
    function headHtml() {
      const v = M.compute(), org = M.org, sc = M.scope, q = M.q.trim(), unread = M.unread, nk = T("not known");
      let title = "", path = "", fact = "";
      const total = M.rows.length, shown = v.list.length;
      const n = unread || M.loading ? nk : (M.only || v.list.length !== v.base.length ? nf(shown) + " / " + nf(v.base.length) : nf(shown));
      if (isTeam(sc)) {
        const t = M.teams.get(sc);
        title = esc(M.label(sc)); path = "<span>" + esc(T("people: {N}", { N: n })) + "</span>"; fact = t ? teamFact(t) + waitFact(t, v) : "";
      } else if (sc === "none") { title = esc(T("On no team")); path = "<span>" + esc(T("people: {N}", { N: n })) + "</span>"; }
      else if (sc && sc !== "admins") {
        const r = M.by.get(sc);
        title = esc(r ? r.name : ""); path = "<span>" + esc((r && r.owner ? T("Owner") + " · " : T("Team leader") + " · ") + T("Teams led: {N}", { N: r ? r.led.length : 0 })) + "</span>";
        if (r) fact = "<div class=\"op-fact\"><span class=\"si-av s\" aria-hidden=\"true\">" + faceOf(r.id, r.name) + "</span><span class=\"op-tt\"><b>" + esc(r.name) + "</b><small>" + esc(r.p.address || "") + "</small></span></div>";
      } else if (q) { title = "\u201c" + esc(q) + "\u201d"; path = "<span>" + esc(T("people: {N}", { N: n })) + "</span>"; }
      let lic = "";
      if (sc == null && !q) lic = licenceLine(v);
      const chips = unread || M.loading || sc === "admins" ? [] : M.FILTERS.map(([k, name]) => {
        const c = v.counts[k];
        if (k !== "all" && !c && M.filter !== k) return "";
        if (k === "admins" && sc == null) return "";
        if (k === "noteam" && isTeam(sc)) return ""; /* someone leaving their only team stands in its list */
        return "<button type=\"button\" class=\"op-chip" + (M.filter === k ? " on" : "") + "\" data-op=\"filter\" data-v=\"" + k + "\" aria-pressed=\"" + (M.filter === k) + "\">" + esc(name()) + "<i>" + nf(c) + "</i></button>";
      }).filter(Boolean);
      const dis = unread || M.loading || !shown ? " disabled" : "";
      const save = S.opts.place ? "" : "<button type=\"button\" class=\"op-ibtn\" data-op=\"export\" title=\"" + esc(T("Export to Excel")) + "\" aria-label=\"" + esc(T("Export to Excel")) + "\"" + dis + ">" + I("export") + "</button>";
      return (title ? "<div class=\"op-top\"><div class=\"op-t\"><h3>" + title + "</h3><p class=\"op-path\">" + path + "</p></div><div class=\"op-btns\">" + save + "<span data-op-tools></span></div></div>" : "")
        + fact + (lic ? "<div class=\"op-lics\">" + lic + "<div data-op-slot></div></div>" : "<div data-op-slot></div>") + (chips.length > 1 ? "<div class=\"op-chips\" role=\"group\">" + chips.join("") + "</div>" : "");
    }
    function licenceLine(v) {
      const org = M.org; if (!org || !org.counts) return "";
      const used = org.counts.held, of = org.counts.of, free = of - used;
      const rel = M.rows.filter((r) => r.p.seat === "released").length, lap = M.rows.filter((r) => r.p.seat === "lapsed").length;
      if (M.unread) return "<div class=\"op-lic\"><span class=\"lbl\">" + esc(T("Seats")) + "</span><span>" + esc(T("in use: not known, bought: {N}", { N: nf(of) })) + "</span></div>";
      const link = (f, text) => " · <button type=\"button\" class=\"op-link\" data-op=\"filter\" data-v=\"" + f + "\">" + esc(text) + "</button>";
      return "<div class=\"op-lic\"><span class=\"lbl\">" + esc(T("Seats")) + "</span><span><span>" + esc(free >= 0 ? T("{N} of {M} in use, {F} free", { N: nf(used), M: nf(of), F: nf(free) })
        : T("{N} of {M} in use, {F} more than bought", { N: nf(used), M: nf(of), F: nf(-free) })) + "</span>"
        + (rel ? link("released", T("{N} released", { N: nf(rel) })) : "") + (lap ? link("lapsed", T("{N} lapsed", { N: nf(lap) })) : "") + "</span></div>";
    }
    /** What waits for the team leader's Studio to do about its people, and Withdraw them for those that still can be. Nothing asked for ends by waiting:
     *  `lapsed` on an order is the service's 14-day mark, past which the team also needs a decision; `at` is the day it was asked for. */
    function waitFact(t, v) {
      const o = t.orders, lead = t.lead ? M.by.get(t.lead) : null;
      if (!o || !(o.n > 0) || !lead) return "";
      const mine = v.base.some((r) => M.canWithdraw(r, t.team)), { seats, studio } = waitsOn(o, t.team, M.rows);
      const said = (o) => o.lapsed && !t.waiting ? T("Still waiting since {DATE}. {LEADER}'s Studio makes the changes when it next opens.", { DATE: sinceDay(o.at), LEADER: lead.name }) : o.n === 1 ? T("1 change to its people waits for {LEADER}'s Studio. Asked {DATE}.", { LEADER: lead.name, DATE: sinceDay(o.at) })
        : T("{N} changes to its people wait for {LEADER}'s Studio. Asked {DATE}.", { N: nf(o.n), LEADER: lead.name, DATE: sinceDay(o.at) });
      const words = [studio ? said(studio) : "", !seats ? "" : T("Not admitted: no seat is free") + (studio || seats > 1 ? "\u00a0(" + nf(seats) + ")" : "")].filter(Boolean).join(" ");
      return "<p class=\"op-wait\" data-op-wait><span>" + esc(words) + "</span>" + (mine ? "<button type=\"button\" class=\"op-link strong\" data-op=\"team-withdraw-all\">" + esc(T("Withdraw them")) + "</button>" : "") + "</p>";
    }
    function teamFact(t) {
      const org = M.org || {}, lead = t.lead ? M.by.get(t.lead) : null, managed = org.as === "directory";
      const why = !managed && org.as === "coadmin" && t.lead === org.owner ? T("Only the owner changes the team leader of a team the owner leads.") : "", can = !why;
      const btn = (act, text, cls, glyph) => "<button type=\"button\" class=\"btn sm" + (cls ? " " + cls : "") + "\" data-op=\"team-act\" data-act-name=\"" + act + "\">" + (glyph || "") + esc(text) + "</button>";
      const swap = I("change");
      if (t.waiting) {
        const who = t.waiting.name || (M.by.get(t.waiting.to) || {}).name || "";
        return "<div class=\"op-fact violet\"><span class=\"op-ring v\" aria-hidden=\"true\"></span><span class=\"op-tt\"><b>" + esc(T("Waiting for {PERSON}", { PERSON: who })) + "</b><small>"
          + esc(T(lead ? "Asked {WHEN}. {LEADER} leads the team until their Studio takes it over." : "Asked {WHEN}. The team has no team leader until their Studio takes it over.", { WHEN: sinceDay(t.waiting.at), LEADER: lead ? lead.name : "" })) + "</small></span>"
          + (can ? btn("withdraw", T("Withdraw")) : "") + "</div>";
      }
      const lapsed = !t.lapsed || !t.lapsed.to ? "" /* erased since, and named nowhere */ : T("The change to {PERSON} lapsed {WHEN}: their Studio did not take the team over.", { PERSON: t.lapsed.name || (M.by.get(t.lapsed.to) || {}).name || "", WHEN: sinceDay(t.lapsed.at) });
      if (!lead) return "<div class=\"op-fact amber\"><span class=\"op-ring\" aria-hidden=\"true\"></span><span class=\"op-tt\"><b>" + esc(T("No team leader")) + "</b>" + (lapsed ? "<small>" + esc(lapsed) + "</small>" : "") + "</span>"
        + (can ? btn("leader", T("Choose a team leader"), "go") : "") + "</div>" + (why ? "<p class=\"op-note\">" + esc(why) + "</p>" : "");
      return "<div class=\"op-fact" + (lapsed ? " amber" : "") + "\"><span class=\"si-av s\" aria-hidden=\"true\">" + faceOf(lead.id, lead.name) + "</span><span class=\"op-tt\"><b>" + esc(lead.name) + "</b><small>"
        + esc(lapsed || T("Team leader") + (lead.owner ? ", " + T("Owner").toLowerCase() : "")) + "</small></span>"
        + (lapsed && can ? btn("dismiss-lapse", T("Close"), "quiet") : "") + btn("leader", T("Change team leader"), "", swap).replace("<button ", "<button " + (can ? "" : "disabled ")) + "</div>"
        + (why ? "<p class=\"op-note\">" + esc(why) + "</p>" : "");
    }
    /* The administrators are known with the teams, so they stand while the people are not read. */
    const notRead = () => (M.unread || M.loading) && M.scope !== "admins";
    function colsHtml() {
      const v = M.compute(), s = M.sort, all = M.allState(), off = notRead();
      const sh = (k, label, cls) => { const on = s && s.k === k; return "<span role=\"columnheader\" class=\"" + cls + "\"" + (on ? " aria-sort=\"" + (s.d > 0 ? "ascending" : "descending") + "\"" : "") + "><button type=\"button\" class=\"op-ch" + (on ? " on" : "") + "\" data-op=\"sort\" data-v=\"" + k + "\"" + (off ? " disabled" : "") + ">" + esc(label) + (on ? "<span class=\"op-ar\" aria-hidden=\"true\">" + (s.d > 0 ? "\u25b2" : "\u25bc") + "</span>" : "") + "</button></span>"; };
      return "<span role=\"columnheader\" class=\"op-x\"><span class=\"cbx" + (all === true ? " on" : all ? " some" : "") + "\" data-op=\"all\" role=\"checkbox\" tabindex=\"" + (off || !v.list.length ? -1 : 0) + "\" aria-checked=\"" + (all === "mixed" ? "mixed" : !!all) + "\" aria-label=\"" + esc(T("Select everyone listed")) + "\"></span></span>"
        + sh("name", T("Name ##person"), "op-n") + "<span role=\"columnheader\" class=\"op-e\">" + esc(T("Email address")) + "</span>" + sh("teams", T("Teams"), "op-tm")
        + "<span role=\"columnheader\" class=\"op-r\">" + esc(T("Role")) + "</span>" + sh("last", T("Signed in ##column"), "op-d");
    }

    /* ---- one row, and the card of the opened one */
    function rowSig(r, i) {
      const o = M.openId === r.id;
      return [M.ticks.has(r.id) ? 1 : 0, o ? 1 : 0, M.asked && M.asked.has(r.id) ? 1 : 0, M.q.trim(), M.ver, S.opts.busy ? 1 : 0, S.opts.faceVer || 0, M.scope].join("|"); /* M.ver: the data or the language read anew; M.scope: a row is worded for the list it stands in */
    }
    /* A list in a cell: each item whole, and those that do not fit counted in a dim "+N" (fitCells), at least `min` of them shown, one unless
       a role stands before them or there are several teams; where no team's name fits, the count of teams stands in their place, as `none`
       says it. The cell's title and label hold them all. */
    const fitHtml = (list, f, min, none) => (list.length ? "<span class=\"op-fit\" data-min=\"" + (min === 0 ? 0 : 1) + "\"" + (none ? " data-none=\"" + esc(none) + "\"" : "") + ">" + list.map((x, i) => "<span class=\"op-i\">" + (i ? ", " : "") + (f === "" ? esc(x) : hi(x, f)) + "</span>").join("")
      + "<span class=\"op-more op-fm\" hidden></span></span>" : "");
    /** Each drawn row's lists cut back to the items that fit whole. The widths are the text's own, measured on a canvas in the cells' font,
        against the columns' widths read once and again only when the list changes size (S.geo), so a paint forces no layout for them. */
    const textW = new Map();
    function geo() {
      if (S.geo) return S.geo;
      const head = (sel) => { const h = S.root.querySelector(".op-cols > " + sel); return h ? h.getBoundingClientRect().width : 0; };
      const cell = S.root.querySelector(".op-rw .op-tm");
      if (!cell) return null;
      const ctx = document.createElement("canvas").getContext("2d");
      if (!ctx) return null;
      ctx.font = getComputedStyle(cell).font;
      textW.clear();
      return (S.geo = { tm: head(".op-tm"), r: head(".op-r"), ctx });
    }
    const wOf = (g, t) => { let w = textW.get(t); if (w === undefined) { w = g.ctx.measureText(t).width; textW.set(t, w); } return w; };
    function fitCells() {
      const g = geo();
      if (!g) return;
      for (const el of S.pool.values()) for (const fit of el.querySelectorAll(".op-fit")) {
        const role = !!fit.closest(".op-r"), col = role ? g.r : g.tm, key = col + "|" + el._sig;
        if (fit._key === key) continue;
        fit._key = key;
        const items = Array.from(fit.querySelectorAll(".op-i")), more = fit.querySelector(".op-fm"), box = fit.parentElement;
        const before = box.textContent.slice(0, box.textContent.length - fit.textContent.length);
        const room = col - 16 - wOf(g, before);
        let sum = 0; const ends = items.map((x) => (sum += wOf(g, x.textContent)));
        let k = items.length;
        if (col && ends[ends.length - 1] > room) { k = +fit.getAttribute("data-min"); while (k < ends.length && ends[k] <= room - 30) k++; }
        items.forEach((x, i) => x.classList.toggle("op-gone", i >= k));
        more.hidden = k >= items.length;
        if (!more.hidden) more.textContent = k ? "+" + (items.length - k) : fit.getAttribute("data-none");
        more.classList.toggle("op-n0", !k);
        /* no name fits: the count takes the place of "also", and where even the count does not fit after the role, the role stands alone */
        const al = box.querySelector(".op-al"), role0 = box.querySelector(".op-role"), dot = role0 && role0.nextElementSibling;
        if (al) al.classList.toggle("op-gone", !k);
        const alone = !k && !!role0 && wOf(g, role0.textContent + " \u00b7 " + more.textContent) > col - 16;
        if (alone) more.hidden = true;
        if (dot && dot.classList.contains("op-also")) dot.classList.toggle("op-gone", alone);
      }
    }
    /** What waits for a person on one team, in full: the opened person's line and the row's tooltip. The row itself says joining or leaving. */
    function waitWords(o, t) {
      const x = M.teams.get(t) || {}, lead = x.lead ? M.by.get(x.lead) : null, on = o.kind === "joining";
      if (!lead) return on ? T("joining \u00b7 waiting for a team leader") : T("leaving \u00b7 waiting for a team leader");
      if (on && o.why === "no-seat") return T("Not admitted: no seat is free");
      return on ? T("joining \u00b7 waiting for {LEADER}'s Studio", { LEADER: lead.name }) : T("leaving \u00b7 waiting for {LEADER}'s Studio", { LEADER: lead.name });
    }
    function rowHtml(r) {
      const p = r.p, f = fold(M.q.trim()), tick = M.ticks.has(r.id), open = M.openId === r.id, here = isTeam(M.scope) ? M.scope : null;
      const roleTxt = M.roleText(r), all = r.teams.map((t) => M.label(t)), late = p.seat === "lapsed" ? " late" : "", dim = p.seat === "released" || p.seat === "none" ? " dim" : "";
      /* inside a team its own name is not repeated: the person's other teams follow "also", after what they are on this one */
      const names = here ? r.teams.filter((t) => t !== here).map((t) => M.label(t)) : all;
      const tag = here ? ((M.teams.get(here) || {}).lead === r.id ? T("Team leader") : r.owner ? T("Owner") : r.co ? T("Co-administrator") : "") : roleTxt;
      const said = (list) => (here ? T("also {TEAM}", { TEAM: list }) : list);
      const count = here ? T("other teams: {N}", { N: names.length }) : T("teams: {N}", { N: names.length }), also = here ? "<span class=\"op-also op-al\">" + esc(T("also {TEAM}", { TEAM: "" }).replace(/\s+$/, "")) + " </span>" : "";
      const none = here ? "" : "<span class=\"op-dimmer\">" + esc(T("On no team")) + "</span>";
      const narrow = (tag ? "<span class=\"op-role\">" + esc(tag) + "</span>" + (names.length ? "<span class=\"op-also\"> \u00b7 </span>" : "") : "")
        + (names.length ? also + fitHtml(names, f, tag || names.length > 1 ? 0 : 1, count) : tag ? "" : none);
      const wide = names.length ? also + fitHtml(names, f, names.length > 1 ? 0 : 1, count) : none;
      const order = here ? M.orderAt(r, here) : null, waits = order ? waitWords(order, here) : "", waitHtml = "<span class=\"op-waits" + (order && order.lapsed ? " late" : "") + "\">" + esc(!order ? waits : order.kind === "joining" ? T("joining") : T("leaving")) + "</span>";
      const act = (name, words) => "<button type=\"button\" class=\"op-link strong\" data-op=\"admin-act\" data-act-name=\"" + name + "\"" + (S.opts.busy ? " disabled" : "") + ">" + esc(words) + "</button>";
      const byDay = S.opts.byDay, tr = M.scope === "admins" && M.org ? M.org.transfer : null, heir = !!tr && tr.to === r.id;
      if (r.invited) return "<div class=\"op-r1\" role=\"presentation\"><span role=\"gridcell\" class=\"op-x\"></span><span role=\"gridcell\" class=\"op-n op-both\"><span class=\"si-av s op-at\" aria-hidden=\"true\">@</span><b class=\"op-cut" + (p.address ? " op-mono" : "") + "\" title=\"" + esc(p.address) + "\">"
        + esc(p.address || T("Address added on another computer")) + "</b></span><span role=\"gridcell\" class=\"op-tm op-span\">" + esc(byDay((DATE) => T("Becomes a co-administrator on signing in with a work account or Gmail before {DATE}", { DATE }), r.lapses)) + "</span>"
        + "<span role=\"gridcell\" class=\"op-d\">" + (M.org.as === "owner" || M.org.as === "coadmin" ? act("co-withdraw", T("Withdraw")) : "") + "</span></div>";
      const coNo = r.co && (p.seat === "none" || (r.ext && !M.unread && !M.loading)), teamsSaid = waits || said(names.join(", "));
      const roles = coNo ? [T("Co-administrator · uses no seat")] : [M.roleOf(r), (r.owner || r.co) && r.lead ? T("team leader") : ""].filter(Boolean), roleSaid = roles.join(", ");
      return "<div class=\"op-r1\" role=\"presentation\"><span role=\"gridcell\" class=\"op-x\">" + (r.ext ? "" : "<span class=\"cbx" + (tick ? " on" : "") + "\" data-op=\"tick\" role=\"checkbox\" aria-checked=\"" + tick + "\" aria-label=\"" + esc(r.name) + "\"></span>") + "</span>"
        + "<span role=\"gridcell\" class=\"op-n\"><span class=\"si-av s\" aria-hidden=\"true\">" + faceOf(r.id, r.name) + "</span><b class=\"op-cut\" title=\"" + esc(r.name) + "\">" + hi(r.name, f) + "</b>" + (r.self ? "<span class=\"op-tag\">" + esc(T("This account")) + "</span>" : "") + "</span>"
        + "<span role=\"gridcell\" class=\"op-e op-cut\" title=\"" + esc(p.address || "") + "\">" + hi(p.address || "", f) + "</span>"
        + (heir ? "<span role=\"gridcell\" class=\"op-tm op-span op-waits\">" + esc(byDay((DATE) => T("Becomes the owner on opening Studio before {DATE}", { DATE }), tr.lapses)) + "</span>"
          : "<span role=\"gridcell\" class=\"op-tm op-cut\" " + (names.length || waits ? "title=\"" + esc(teamsSaid) + "\" aria-label=\"" + esc(teamsSaid) + "\"" : "") + "><span class=\"op-tn\">" + (waits ? waitHtml : narrow) + "</span><span class=\"op-tw\">" + (waits ? waitHtml : wide) + "</span></span>"
        + "<span role=\"gridcell\" class=\"op-r op-cut\"" + (roleSaid ? " title=\"" + esc(roleSaid) + "\" aria-label=\"" + esc(roleSaid) + "\"" : "") + ">" + fitHtml(roles, "") + "</span>")
        + "<span role=\"gridcell\" class=\"op-d" + late + dim + "\">" + (heir && M.org.as === "owner" ? act("transfer-cancel", T("Cancel transfer")) : esc(dayWord(r.days, p))) + "</span></div>" + (open ? cardHtml(r) : "");
    }
    function cardHtml(r) {
      const p = r.p, org = M.org || {}, managed = org.as === "directory", st = p.seat;
      const b = (act, text, cls) => { const why = M.may(act, r.id); return why === null ? "" : "<button type=\"button\" class=\"btn sm" + (cls || "") + "\" data-op=\"person-act\" data-act-name=\"" + act + "\"" + (why ? " disabled title=\"" + esc(why) + "\"" : "") + ">" + esc(text) + "</button>"; };
      const roleActs = managed ? "" : (r.co ? "<button type=\"button\" class=\"btn sm\" data-op=\"person-act\" data-act-name=\"co-remove\">" + esc(T("Remove as co-administrator")) + "</button>" : "")
        + (org.as === "owner" && r.owner && M.co.size && !org.transfer ? "<button type=\"button\" class=\"btn sm\" data-op=\"person-act\" data-act-name=\"transfer\">" + esc(T("Transfer ownership")) + "</button>" : "");
      const link = (act, t, words) => "<button type=\"button\" class=\"op-link\" data-op=\"team-person\" data-act-name=\"" + act + "\" data-team=\"" + esc(t) + "\">" + esc(words) + "</button>";
      /* A team they are leaving is no longer among theirs, so it follows them. */
      const tl = r.teams.concat(r.orders.filter((o) => o.kind === "leaving" && r.teams.indexOf(o.team) < 0).map((o) => o.team)).map((t) => {
        const tm = M.teams.get(t) || {}, leads = tm.lead === r.id, lead = tm.lead && M.by.get(tm.lead), o = M.orderAt(r, t);
        const waits = o ? waitWords(o, t) : "";
        return "<div class=\"op-tline\"><button type=\"button\" class=\"op-link strong\" data-op=\"show-team\" data-team=\"" + esc(t) + "\">" + esc(M.label(t)) + "</button><small" + (o ? " class=\"op-waits" + (o.lapsed ? " late" : "") + "\"" : "") + ">"
          + esc(waits || (leads ? T("team leader") : lead ? T("under {LEADER}", { LEADER: lead.name }) : T("no team leader"))) + "</small>"
          + (o ? (o.fixed || !M.canWithdraw(r, t) ? "" : "<span class=\"op-tacts on\">" + link("withdraw", t, T("Withdraw")) + "</span>")
            : M.canLeave(r, t) ? "<span class=\"op-tacts\">" + link("move", t, T("Move ##team")) + link("off", t, T("Remove from team")) + "</span>" : "") + "</div>";
      }).join("");
      const d = r.days;
      const seen = st === "released" ? T("Seat released; they take one again by signing in while one is free") : st === "none" ? T("No seat yet") : d == null ? "" : longDay(d);
      const whyNot = M.may("remove", r.id);
      const note = r.self ? T("This is your own account: you cannot sign it out or remove it here.") : r.owner && !managed ? T("The owner cannot be signed out or removed. Ownership can be transferred to a co-administrator.") : whyNot ? whyNot : managed ? T("Seats, roles and removal follow your company's Microsoft sign-in, and are changed there.") : "";
      /* the opened card is a cell of its row, so a screen reader reads it with the row rather than skipping it */
      return "<div class=\"op-card\" role=\"gridcell\"><div class=\"op-mail\">" + esc(p.address || "") + "</div><div class=\"op-grid2\"><span class=\"op-lbl\">" + esc(r.teams.length > 1 ? T("Teams · {N}", { N: r.teams.length }) : T("Team")) + "</span>"
        + "<div class=\"op-tl\">" + (tl || "<span class=\"op-dimmer\">" + esc(T("On no team")) + "</span>") + "</div>" + (r.ext ? "" : "<span class=\"op-lbl\">" + esc(T("Signed in ##column")) + "</span><span>" + esc(seen) + "</span>")
        + (st === "lapsed" ? "<span class=\"op-lbl\">" + esc(T("Seat ##excel")) + "</span><span>" + esc(T("Lapsed: the seat is no longer counted, and signing in takes one again while one is free.")) + "</span>" : "") + "</div>"
        + "<div class=\"op-acts\">" + b("signout", T("Sign out everywhere")) + b("release", T("Release seat")) + roleActs + "<button type=\"button\" class=\"btn sm\" data-op=\"more\">" + esc(T("More")) + "</button><span class=\"op-sp\"></span>" + (managed ? "" : b("remove", T("Remove from licence"), " danger")) + "</div>"
        + (note ? "<p class=\"op-why\">" + esc(note) + "</p>" : "") + "</div>";
    }

    /* ---- the rows in sight */
    const topsOf = () => {
      const v = M.compute(), rowH = rowHeight(), key = v.list.length + "|" + (M.openId || "") + "|" + S.openH + "|" + rowH;
      if (S.tops && S.topsKey === key && S.topsView === v) return S.tops;
      const n = v.list.length, t = new Float64Array(n + 1); let y = 0;
      for (let i = 0; i < n; i++) { t[i] = y; y += rowH + (v.list[i].id === M.openId ? S.openH : 0); }
      t[n] = y; S.tops = t; S.topsKey = key; S.topsView = v;
      return t;
    };
    function stateBlock() {
      if (M.scope === "admins" && M.org) return "";
      if (M.unread) return "<div class=\"op-empty\"><p>" + esc(T("The licence's seats could not be read.")) + "</p><button type=\"button\" class=\"btn sm\" data-op=\"retry\">" + esc(T("Try again")) + "</button></div>";
      if (M.loading) return "<div class=\"op-empty\" role=\"status\"><p>" + esc(T("Reading the licence's teams.")) + "</p></div>";
      if (!M.compute().list.length) return "<div class=\"op-empty\" role=\"status\"><p>" + esc(!M.q.trim() && M.filter === "all" && isTeam(M.scope) ? T("No one on this team yet.") : T("No one matches.")) + "</p></div>";
      return "";
    }
    function paintRows() {
      S.raf = 0;
      const sc = S.scroller; if (!sc) return;
      withScreen(() => {
        const v = M.compute(), list = v.list, n = list.length, state = stateBlock();
        const inner = S.inner;
        S.grid.setAttribute("aria-rowcount", String(n + 1));
        let blk = S.root.querySelector("[data-op-state]");
        if (state) { if (!blk) { blk = document.createElement("div"); blk.setAttribute("data-op-state", ""); sc.appendChild(blk); } if (blk.innerHTML !== state) blk.innerHTML = state; inner.style.height = "0px"; for (const [, el] of S.pool) el.remove(); S.pool.clear(); return; }
        if (blk) blk.remove();
        const tp = topsOf(), rowH = rowHeight(), st = sc.scrollTop, vh = sc.clientHeight || 600;
        inner.style.height = tp[n] + "px";
        let lo = 0, hi2 = n; while (lo < hi2) { const m = (lo + hi2) >> 1; if (tp[m + 1] <= st - OVER * rowH) lo = m + 1; else hi2 = m; }
        let hiI = lo; while (hiI < n && tp[hiI] < st + vh + OVER * rowH) hiI++;
        const need = new Map();
        for (let i = lo; i < hiI; i++) need.set(list[i].id, i);
        for (const id of [M.curId, M.openId]) if (id && v.pos.has(id)) need.set(id, v.pos.get(id));
        for (const [id, el] of S.pool) if (!need.has(id)) { el.remove(); S.pool.delete(id); }
        const active = document.activeElement, inside = S.root.contains(active);
        for (const [id, i] of need) {
          const r = list[i], sig = rowSig(r, i); let el = S.pool.get(id);
          if (!el) {
            el = document.createElement("div"); el.setAttribute("role", "row"); el.setAttribute("data-id", id); el.setAttribute("data-op-row", ""); el.setAttribute("tabindex", "-1");
            S.pool.set(id, el);
          }
          if (el._sig !== sig) {
            const keepFocus = el === active || el.contains(active), had = active && el.contains(active) && active !== el ? active.getAttribute("data-op") + "|" + (active.getAttribute("data-act-name") || "") : "";
            el.innerHTML = rowHtml(r); el._sig = sig;
            if (keepFocus && had) { const [a, b] = had.split("|"); const again = el.querySelector("[data-op=\"" + a + "\"]" + (b ? "[data-act-name=\"" + b + "\"]" : "")); if (again) again.focus({ preventScroll: true }); }
          }
          const open = M.openId === id;
          el.className = "op-rw" + (M.ticks.has(id) ? " tick" : "") + (open ? " open" : "") + (M.curId === id ? " cur" : "");
          el.setAttribute("aria-rowindex", String(i + 2)); el.setAttribute("aria-selected", String(M.ticks.has(id))); el.setAttribute("aria-expanded", String(open));
          el.setAttribute("aria-label", [r.name, M.roleText(r), r.teams.map((t) => M.label(t)).join(", "), isTeam(M.scope) && M.orderAt(r, M.scope) ? waitWords(M.orderAt(r, M.scope), M.scope) : "", dayWord(r.days, r.p)].filter(Boolean).join(", "));
          el.style.top = tp[i] + "px"; el.style.height = rowH + (open ? S.openH : 0) + "px";
          if (!el.isConnected) inner.appendChild(el);
        }
        if (inside && !S.root.contains(document.activeElement)) { const next = S.pool.get(M.curId) || S.pool.values().next().value; if (next) { M.curId = next.getAttribute("data-id"); next.focus({ preventScroll: true }); } }
        if (M.openId) {
          const el = S.pool.get(M.openId), card = el && el.querySelector(".op-card");
          if (card && card.offsetHeight && card.offsetHeight !== S.openH) { S.openH = card.offsetHeight; S.tops = null; return paintRows(); }
        }
        fitCells();
        if (window.StudioRows) window.StudioRows.wire(sc, spec);
        if (M.ticks.size) paintBar(); /* More follows the chosen rows drawn now */
      });
    }
    const schedule = () => { if (!S.raf) S.raf = requestAnimationFrame(paintRows); };
    function scrollTo(id) {
      const sc = S.scroller, v = M.compute(), i = v.pos.get(id); if (i == null) return;
      const tp = topsOf(), a = tp[i], b = tp[i + 1], vh = sc.clientHeight;
      if (a < sc.scrollTop) sc.scrollTop = a; else if (b > sc.scrollTop + vh) sc.scrollTop = Math.max(0, Math.min(a, b - vh));
    }
    function paintAll() {
      withScreen(() => {
        const h = headHtml();
        if (h !== S.lastHead) { setHtml(S.head, h); S.lastHead = h; refill(); }
        const c = colsHtml();
        if (c !== S.lastCols) { setHtml(S.cols, c); S.lastCols = c; }
        paintBar(); paintFoot();
        const al = T("People"); if (S.grid.getAttribute("aria-label") !== al) S.grid.setAttribute("aria-label", al);
      });
      paintRows();
      measure();
    }
    const refill = () => { const slot = S.head.querySelector("[data-op-tools]"), mine = S.tools; if (slot && mine) slot.replaceWith(mine); const hs = S.head.querySelector("[data-op-slot]"); if (hs && S.slot) hs.replaceWith(S.slot); };
    function measure() {
      const sc = S.scroller; if (!sc) return;
      const w = sc.offsetWidth - sc.clientWidth; if (w !== S.sb) { S.sb = w; S.root.style.setProperty("--op-sb", w + "px"); }
    }

    /* ---- the foot: how many are listed, of how many where a filter narrows them, and what the keys do on a row */
    function footHtml() {
      if (notRead()) return "";
      const v = M.compute(), n = nf(v.list.filter((r) => !r.invited).length), part = M.only || (M.filter !== "all" && !M.q.trim());
      const keys = esc(T("Space selects \u00b7 Enter opens \u00b7 right-click for more")).replace(/Space|Spacja|Enter/g, "<kbd>$&</kbd>");
      return "<span>" + esc(part ? T("listed: {N} of {M}", { N: n, M: nf(v.base.length) }) : T("listed: {N}", { N: n })) + "</span><span class=\"op-sp\"></span><span class=\"op-keys\">" + keys + "</span>";
    }
    function paintFoot() {
      const h = footHtml();
      if (h !== S.lastFoot) { S.foot.innerHTML = h; S.lastFoot = h; }
      if (typeof S.opts.listed === "function") S.opts.listed(M.unread || M.loading ? 0 : M.compute().list.length);
    }

    /* ---- the bar at the foot */
    /* The row More opens its menu from: the one in hand if chosen, else a chosen row drawn now; none, and More is off rather than empty. */
    const inHand = () => { const c = M.curId && M.ticks.has(M.curId) && S.pool.get(M.curId); if (c) return c; for (const [id, el] of S.pool) if (M.ticks.has(id) && el.isConnected) return el; return null; };
    function paintBar() {
      const n = M.chosen().length, hidden = M.hiddenChosen(), org = M.org || {}, managed = org.as === "directory";
      let html = "";
      if (M.ticks.size) {
        const only = !!M.only, took = hidden ? "\u00a0(" + n + ")" : "";
        html = "<b>" + esc(T("Selected: {N}", { N: nf(M.ticks.size) })) + "</b>"
          + (hidden || only ? "<button type=\"button\" class=\"op-off\" data-op=\"show-only\" aria-pressed=\"" + only + "\">" + (hidden ? esc(T("{N} of them not shown", { N: nf(hidden) })) + " \u00b7 " : "") + "<u>" + esc(only ? T("Show all") : T("Show ##selection")) + "</u></button>" : "")
          + "<span class=\"op-sp\"></span>"
          + (n ? "<button type=\"button\" class=\"btn sm\" data-op=\"bar-act\" data-act-name=\"signout\">" + esc(T("Sign out everywhere") + took) + "</button>" : "")
          /* On a team its people are moved from here, and Release seats waits under More; the place is one button's whoever is chosen. */
          + (n && isTeam(M.scope) && M.teamOpen(M.scope) ? "<button type=\"button\" class=\"btn sm\" data-op=\"bar-act\" data-act-name=\"team-move\"" + (M.chosen().some((id) => M.canLeave(M.by.get(id), M.scope)) ? "" : " disabled") + ">" + esc(T("Move to another team") + took) + "</button>"
            : n && !managed ? "<button type=\"button\" class=\"btn sm\" data-op=\"bar-act\" data-act-name=\"release\">" + esc(T("Release seats") + took) + "</button>" : "")
          + (n ? "<button type=\"button\" class=\"btn sm\" data-op=\"bar-more\" aria-haspopup=\"menu\"" + (inHand() ? "" : " disabled") + ">" + esc(T("More")) + "</button>" : "")
          + "<button type=\"button\" class=\"btn sm quiet\" data-op=\"clear\">" + esc(T("Clear ##people")) + "</button>";
      }
      if (html === S.lastBar) return;
      S.lastBar = html; setHtml(S.bar, html); S.bar.hidden = !html; S.bar.classList.toggle("in", !!html);
    }

    /* ---- what is pressed */
    const fire = (name, ids, from, what) => { if (typeof S.opts.act === "function") S.opts.act(name, ids, from || null, what || null); };
    const changed = (why) => {
      M.view = null; S.tops = null;
      paintAll();
      if (why === "count") say(countSaid());
      else if (why === "tick") say(T("Selected: {N}", { N: nf(M.ticks.size) }));
    };
    const setCur = (id, focus) => {
      M.curId = id; paintRows();
      const el = id && S.pool.get(id); if (el && focus) el.focus({ preventScroll: true });
    };
    function openPerson(id, force) {
      if (id && (M.row(id) || {}).invited) return;
      const was = M.openId; M.openId = force === false ? null : (force === true ? id : (M.openId === id ? null : id)); S.openH = 0; S.tops = null; M.curId = id || M.curId;
      paintAll();
      if (M.openId) { requestAnimationFrame(() => { scrollTo(M.openId); paintRows(); requestAnimationFrame(() => scrollTo(M.openId)); }); }
      if (was !== M.openId && typeof S.opts.open === "function") S.opts.open(M.openId);
    }
    const PEOPLE_COLS = [30, 38, 46, 18, 34, 13, 18];
    /** A workbook of the rows given, and the file name it takes: the licence's name, what it holds and the day. */
    function book(label, rows, widths) {
      const org = M.org || {};
      return { bytes: workbook(label, rows, widths || PEOPLE_COLS), name: ((org.name ? org.name + " - " : "") + label + " - " + M.todayIso + ".xlsx").replace(/[\\/:*?"<>|\u201c\u201d]/g, "") };
    }
    function exportNow(ids) {
      const rows = M.exportRows(ids);
      if (rows.length < 2) return;
      const sc = M.scope, label = sc == null ? T("People") : sc === "admins" ? T("Administrators") : sc === "none" ? T("On no team") : isTeam(sc) ? M.label(sc) : (M.by.get(sc) || {}).name || T("People");
      const { name, bytes } = book(label, rows, PEOPLE_COLS);
      const done = (file) => { if (file && typeof S.opts.said === "function") S.opts.said({ file, n: rows.length - 1 }); };
      if (typeof S.opts.save === "function") return Promise.resolve(S.opts.save({ name, bytes, rows })).then(done, () => {});
      const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([bytes], { type: WORKBOOK })); a.download = name; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000); done(name);
    }
    const exportShown = () => { const ch = M.chosen(); return exportNow(ch.length ? ch : M.shown()); };
    const rowEl = (t) => (t && t.closest ? t.closest("[data-op-row]") : null);
    const idOf = (el) => (el ? el.getAttribute("data-id") : null);

    /** The menu of an administrator the people's list does not hold: what is done to the role, and the address copied. */
    function outsideMenu(r, at) {
      const org = M.org || {}, acts = [], admin = org.as === "owner" || org.as === "coadmin";
      if (!r.invited) acts.push({ label: M.openId === r.id ? T("Close") : T("Open"), main: true, run: () => openPerson(r.id) });
      if (r.co && admin) acts.push({ label: T("Remove as co-administrator"), run: () => fire("co-remove", [r.id], at()) });
      if (r.co && org.as === "owner" && !org.transfer) acts.push({ label: T("Transfer ownership to them"), run: () => fire("transfer", [r.id], at()) });
      if (r.invited && admin && !S.opts.busy) acts.push({ label: T("Withdraw"), danger: true, calm: true, run: () => fire("co-withdraw", [r.id], at(), { invited: r.invited }) });
      return { head: "", copy: [[T("Copy name"), r.p.name], [T("Copy email address"), r.p.address]].filter((x) => x[1]), acts };
    }
    function menuOf(row) {
      /* opened from a More button, the act's bubble hangs from that button and the hand goes back to it */
      const via = S.menuFrom; S.menuFrom = null;
      const at = () => (via && via.isConnected ? via : row);
      const id = idOf(row), r = M.row(id); if (!r) return null;
      if (r.ext) return outsideMenu(r, at);
      const ids = M.persons(id), one = ids.length === 1, org = M.org || {}, managed = org.as === "directory", seat = [], teams = [], role = [], out = [], bad = [];
      const add = (label, name) => { if (one && M.may(name, id) !== "") return; seat.push({ label, run: () => fire(name, ids, at()) }); };
      if (one) seat.push({ label: M.openId === id ? T("Close") : T("Open"), main: true, run: () => openPerson(id) });
      if (one && r.teams.length === 1 && r.teams[0] !== M.scope) seat.push({ label: T("Show the team"), run: () => fire("show-team", [], at(), { team: r.teams[0] }) });
      add(T("Sign out everywhere"), "signout");
      if (!managed) add(one ? T("Release seat") : T("Release seats"), "release");
      const rows = ids.map((x) => M.by.get(x)).filter(Boolean), here = isTeam(M.scope) ? M.scope : null, gone = here ? rows.filter((x) => M.canLeave(x, here)).map((x) => x.id) : [];
      if (rows.every(M.free)) teams.push({ label: T("Add to a team"), run: () => fire("team-add", ids, at()) });
      const moves = gone.length ? [here] : one ? r.teams.filter((t) => M.canLeave(r, t)) : [];
      for (const t of moves) teams.push({ label: T("Move from {TEAM} to another team", { TEAM: M.label(t) }), run: () => fire("team-move", ids, at(), { team: t }) });
      if (gone.length) teams.push({ label: T("Remove from {TEAM}", { TEAM: M.label(here) }), run: () => fire("team-off", ids, at(), { team: here }) });
      if (!managed && one) {
        if (r.lead) { if (M.may("stop-leader", id) !== null) role.push({ label: T("Remove as team leader"), run: () => fire("stop-leader", ids, at()) }); }
        else if (r.p.seat === "held" || r.p.seat === "lapsed") role.push({ label: T("Make team leader"), run: () => fire("make-leader", ids, at()) });
        if (!r.owner) role.push({ label: r.co ? T("Remove as co-administrator") : T("Make co-administrator"), run: () => fire(r.co ? "co-remove" : "co-add", ids, at()) });
        if (org.as === "owner" && r.co && !org.transfer) role.push({ label: T("Transfer ownership to them"), run: () => fire("transfer", ids, at()) });
      }
      out.push({ label: one ? T("Export to Excel") : T("Export these {N} to Excel", { N: nf(ids.length) }), copies: true, run: () => exportNow(ids) });
      if (!managed && (!one || M.may("remove", id) === "")) bad.push({ label: T("Remove from licence"), danger: true, run: () => fire("remove", ids, at()) });
      const copy = one ? [[T("Copy name"), r.p.name || ""], [T("Copy email address"), r.p.address || ""]] : [];
      return { head: one ? "" : T("Selected: {N}", { N: nf(ids.length) }), copy, acts: window.StudioRows.groups([seat, teams, role, out, bad]) };
    }
    const spec = {
      name: "org-people", rows: "[data-op-row]", key: (r) => r.getAttribute("data-id"), many: true, arrows: false, walks: false,
      choose: (row, why) => {
        const id = idOf(row); if (!id) return;
        if (why === "menu" && M.ticks.has(id)) return;
        M.curId = id;
        M.tick(id, why === "range" ? "range" : why === "toggle" ? "toggle" : "one");
        changed("tick");
        const el = S.pool.get(id); if (el) el.focus({ preventScroll: true });
      },
      main: (row) => () => openPerson(idOf(row)),
      menu: menuOf,
      stop: (rows) => rows.find((r) => r.getAttribute("data-id") === M.curId) || null,
    };

    function onClick(e) {
      const t = e.target, a = t.closest ? t.closest("[data-op]") : null, act = a && a.getAttribute("data-op"), row = rowEl(t), id = idOf(row);
      if (act === "tick") { e.stopPropagation(); M.curId = id; M.tick(id, e.shiftKey ? "range" : "toggle"); changed("tick"); const el = S.pool.get(id); if (el) el.focus({ preventScroll: true }); return; }
      if (act === "all") { M.tickAll(); changed("tick"); return; }
      if (act === "sort") { M.setSort(a.getAttribute("data-v")); changed("count"); return; }
      if (act === "filter") { M.setFilter(a.getAttribute("data-v")); S.scroller.scrollTop = 0; changed("count"); return; }
      if (act === "export") return exportShown();
      if (act === "clear") { M.clear(); changed("tick"); return; }
      if (act === "show-only") { M.showOnly(); S.scroller.scrollTop = 0; changed("count"); return; }
      if (act === "retry") return fire("retry", [], a);
      if (act === "bar-act") return fire(a.getAttribute("data-act-name"), M.persons(null), a, isTeam(M.scope) ? { team: M.scope } : null);
      if (act === "admin-act") return fire(a.getAttribute("data-act-name"), [id], a, { invited: (M.row(id) || {}).invited });
      if (act === "team-person") return fire("team-" + a.getAttribute("data-act-name"), [id], a, { team: a.getAttribute("data-team") });
      if (act === "team-withdraw-all") return fire("team-withdraw", M.compute().base.filter((r) => M.canWithdraw(r, M.scope)).map((r) => r.id), a, { team: M.scope });
      /* The menu opens once this press has finished: the page shuts an open menu at a press that names no act of its own. */
      if (act === "bar-more" || act === "more") { const r = a.getBoundingClientRect(), tgt = act === "more" ? row : inHand(); if (!tgt) return; setTimeout(() => { S.menuFrom = a; if (tgt.isConnected) tgt.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true, clientX: r.left, clientY: r.bottom })); }, 0); return; }
      if (act === "person-act") return fire(a.getAttribute("data-act-name"), [id], a);
      if (act === "team-act") return fire(a.getAttribute("data-act-name"), [], a, { team: M.scope });
      if (act === "show-team") return fire("show-team", [], a, { team: a.getAttribute("data-team") });
      if (row && !(t.closest && t.closest("button, a, input"))) {
        if (e.shiftKey || e.ctrlKey || e.metaKey) { M.curId = id; M.tick(id, e.shiftKey ? "range" : "toggle"); changed("tick"); const el = S.pool.get(id); if (el) el.focus({ preventScroll: true }); return; }
        M.curId = id; openPerson(id);
        const el = S.pool.get(id); if (el && !el.contains(document.activeElement)) el.focus({ preventScroll: true });
      }
    }
    function onKey(e) {
      const row = rowEl(e.target);
      if (e.key === "Escape" && (row || e.target === S.scroller)) {
        if (M.openId) { e.stopPropagation(); openPerson(M.openId, false); const el = S.pool.get(M.curId); if (el) el.focus({ preventScroll: true }); }
        else if (M.ticks.size) { e.stopPropagation(); M.clear(); changed("tick"); }
        return;
      }
      if (e.key === " " && e.target.getAttribute && e.target.getAttribute("data-op") === "all") { e.preventDefault(); M.tickAll(); changed("tick"); const el = S.head.parentNode.querySelector("[data-op=\"all\"]"); if (el) el.focus(); return; }
      if (!row || e.target !== row || e.altKey || e.metaKey) return;
      const v = M.compute(), list = v.list, n = list.length, cur = v.pos.has(idOf(row)) ? v.pos.get(idOf(row)) : 0;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "a") { e.preventDefault(); M.tickAll(); changed("tick"); return; }
      const page = Math.max(1, Math.floor((S.scroller.clientHeight || 600) / rowHeight()) - 1);
      let to = null;
      if (e.key === "ArrowDown") to = cur + 1; else if (e.key === "ArrowUp") to = cur - 1; else if (e.key === "PageDown") to = cur + page; else if (e.key === "PageUp") to = cur - page;
      else if (e.key === "Home") to = 0; else if (e.key === "End") to = n - 1;
      if (to == null) return;
      e.preventDefault(); e.stopPropagation();
      to = Math.max(0, Math.min(n - 1, to)); const id = list[to].id;
      if (e.shiftKey && !e.ctrlKey) { if (!M.ticks.size || !M.anchor) { M.anchor = null; M.tick(idOf(row), "one"); } M.tick(id, "range"); }
      M.curId = id; scrollTo(id); paintAll();
      const el = S.pool.get(id); if (el) { el.focus({ preventScroll: true }); }
      if (e.shiftKey) say(T("Selected: {N}", { N: nf(M.ticks.size) }));
    }

    /* ---- the skeleton */
    function mount(el) {
      S.el = el;
      el.innerHTML = "<section class=\"op\" data-org-people><div class=\"op-head\" data-op-head></div>"
        + "<div class=\"op-table\" role=\"grid\" aria-multiselectable=\"true\"><div class=\"op-cols\" role=\"row\" data-op-cols></div><div class=\"op-list\" data-op-list role=\"rowgroup\"><div class=\"op-in\" data-op-in role=\"presentation\"></div></div></div>"
        + "<div class=\"op-bar\" data-op-bar hidden></div><div class=\"op-foot\" data-op-foot></div><div class=\"op-say\" role=\"status\" aria-live=\"polite\" data-op-say></div></section>";
      S.geo = null; S.root = el.firstChild; S.head = S.root.querySelector("[data-op-head]"); S.cols = S.root.querySelector("[data-op-cols]"); S.grid = S.root.querySelector("[role=grid]");
      S.scroller = S.root.querySelector("[data-op-list]"); S.inner = S.root.querySelector("[data-op-in]"); S.bar = S.root.querySelector("[data-op-bar]"); S.foot = S.root.querySelector("[data-op-foot]");
      S.tools = document.createElement("span"); S.tools.setAttribute("data-op-tools-slot", ""); S.slot = document.createElement("div"); S.slot.setAttribute("data-op-slot-box", "");
      S.pool = new Map(); S.lastHead = S.lastCols = S.lastBar = S.lastFoot = ""; S.tops = null; S.sb = -1;
      S.root.addEventListener("click", onClick);
      S.root.addEventListener("keydown", onKey);
      S.scroller.addEventListener("scroll", schedule, { passive: true });
      if (typeof ResizeObserver !== "undefined") { S.ro = new ResizeObserver(() => { measure(); S.openH = 0; S.tops = null; S.geo = null; schedule(); }); S.ro.observe(S.scroller); }
    }

    const api = {
      draw(el, o) {
        o = o || {};
        if (!S.root || !S.root.isConnected || S.el !== el) { if (S.ro) S.ro.disconnect(); mount(el); }
        S.opts = o;
        const was = M.scope, wasOpen = M.openId;
        withScreen(() => M.load(o));
        if (was !== M.scope) { S.scroller.scrollTop = 0; S.openH = 0; }
        S.tops = null;
        paintAll();
        if (typeof o.q === "string") say(countSaid());
        if (wasOpen && !M.openId && typeof o.open === "function") o.open(null);
        return { head: S.slot, tools: S.tools };
      },
      search(q) {
        if (!S.root) return; M.setQuery(q); S.scroller.scrollTop = 0; S.tops = null; M.view = null;
        if (M.curId && !M.compute().pos.has(M.curId)) M.curId = null;
        paintAll(); say(countSaid());
      },
      select: () => M.chosen(),
      /* The people read before the list is shown, indexed while nothing else runs, so the first search or People opens at once. */
      prepare(o) {
        o = o || {};
        if (!o.people || (o.people === M.raw && o.org === M.org && lang() === M.key)) return;
        withScreen(() => M.prepare(o)); S.tops = null;
      },
      choose(ids) {
        M.ticks = new Set((Array.isArray(ids) ? ids : []).filter((id) => M.by.has(id))); M.anchor = null; M.only = null;
        if (M.curId && !M.ticks.has(M.curId)) M.curId = null;
        if (S.root) changed("tick");
      },
      filter(f) { if (!M.FILTERS.some((x) => x[0] === f) || M.filter === f) return; M.setFilter(f); if (S.root) { S.scroller.scrollTop = 0; changed("count"); } },
      clear() { M.clear(); if (S.root) changed("tick"); },
      show(id) {
        if (!M.by.has(id)) return;
        if (!M.compute().pos.has(id)) { M.setFilter("all"); M.setQuery(""); M.only = null; }
        M.view = null; openPerson(id, true);
        requestAnimationFrame(() => { scrollTo(id); paintRows(); const el = S.pool.get(id); if (el) el.focus({ preventScroll: true }); });
      },
      slots: () => ({ head: S.slot, tools: S.tools }),
      export: () => (S.root && !M.unread && !M.loading ? exportShown() : null),
      book, model: M,
    };
    return api;
  }

  const api = build();
  api.build = build; api.workbook = workbook; api.fold = fold; api.Model = Model; api.waitsOn = waitsOn;
  if (typeof window !== "undefined") window.orgPeople = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})();
