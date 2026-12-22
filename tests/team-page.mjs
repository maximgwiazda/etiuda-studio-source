/* THE TEAM PAGE, ROWS THAT OPEN (the design of record approved on 2026-12-01, with its amendments): one row a person, Team status and its
 * filter, the opened row's catalogs, and the rows' motion, in headless Chrome.
 *
 *     node tests/team-page.mjs            TEAM_PAGE_ONLY=<id> runs one check (the plants use it)
 *
 * gate-kind: node
 *
 * Headless Chrome on ui/index.html with window.STUDIO stubbed (no Electron window, no input from outside the page): a press is the
 * element's own click(), a key a KeyboardEvent dispatched in the page. The team is invented: seven people on nine computers.
 *
 *   tp1 one row a person: two computers whose seat certificates name one person are one row, with "Computers with Desk: 2 of 3" and a numbered
 *       line for each, its version said and no update asked for; a computer with no certificate is its own row; Team status counts
 *       people, not computers
 *   tp2 a person is on an older edition when any one of their computers that uses the catalog holds an older one: the row's chip is the
 *       older edition's, Team status counts them on an older edition, and the opened row's catalog line names the older revision
 *   tp3 a Team status line pressed filters the members list to those people, the heading reads "K of N" with a chip naming the filter;
 *       pressed again, or the chip's cross pressed, the list is whole again
 *   tp4 one person open at a time: opening another shuts the first; Enter on a focused row opens it, Escape closes it from inside the
 *       opened part with the focus back on the row, and Space selects the row and opens nothing
 *   tp5 the opened row shows only what Studio holds: every name in the desk's Library list with the loaded one marked in use, a personal
 *       catalog loaded with Import (the ask), a working copy with Import (the copy), an ask that waits with Withdraw, a lapsed ask as "not
 *       imported" with Import, and a person not signed in with no catalogs
 *   tp6 the motion: the opened part grows over the motion tiers (a frame mid-way is part of its height, and the rows below are pushed, never
 *       jumped), and with reduced motion (html.e-still) the change is instant: the part whole and its inside opaque at the first frame
 *   tp7 at Studio's smallest window, 900 by 560, the groups stack (Waiting, Team status, Team members, Team settings), nothing scrolls
 *       sideways, and a long name and a long catalog name fade at their end inside their cells (never an ellipsis)
 *   tp8 a seat released, no seat free and a refused sign-in are one state, "Cannot sign in": Team status has one line
 *       for it, counting people (three people over four computers), no line for any of the four, and each person's opened row gives the
 *       reason once, in the copywriter's words (a person on two computers with two reasons gives both, each once)
 *   tp9 the bar searches the team's members (the designer's notes of 15 December): it says so, the words narrow the rows by name and the
 *       heading counts those shown, the words are kept across the tab strip and cleared by choosing Team on the left, nothing found is one
 *       line, and the add-a-person field stays where it was; English and Polish
 *  tp10 several members removed as one: the box, Ctrl and Shift select and open nothing; those a filter hides are neither named nor sent;
 *       the question counts what will happen, follows a read of the team that lands under it, and one call carries all their computers
 *  tp11 Admit on several, one after another: the first that gets no answer ends it, and Try again sends it and those after it alone
 *  tp12 one selection on the page: Members or Waiting, Esc lets go, and another team starts with none
 *  tp13 several admitted, the first answer lost and the second never sent: the list read after the run settles the first, so the count
 *       says only the one still waiting was not admitted
 *  tp14 an administrator's changes shown: Show marks every changed row with what was done, someone signed in among them, and stays so until the page is
 *       left; then someone signed in is back to their state and catalog, and someone added with no computer signed in or taken off is still said
 *  tp15 someone who joined another team on an invitation, said to the leader of the team left in the bubble and on their row, the new team named, by
 *       its leader alone, and by neither; and an invitation to someone on another team says only that; English and Polish
 *  tp16 a person signed in on one computer is signed in, whatever an old computer of theirs says: the old one is marked on its own numbered line
 *       alone, and what it held is neither their catalog nor an older revision; a person signed in on none is not signed in
 *  tp17 a team with no catalog offers Remove as any other, for one and for several, sent by the team's own id; End team stands only once nobody is left
 *  tp18 someone admitted stands under Team members at once as admitted with no computer yet, and so does someone the service names on the team who has none:
 *       counted, found, selected with others and removed by their pseudonym, and gone from the list with it; a list asked before the press does not drop them
 *  tp20 where the person of a computer on the team is not known, the row of someone with none says the computer is not known, and what a removal says names it;
 *       one that waits is one row, pending, and is never said done
 *  tp19 the field that adds a person says Add people, with a plus and an Add button, whose press invites the address typed as Enter does; with nothing typed
 *       it takes the caret to the field
 *
 * WHAT IT CANNOT SEE: how the motion looks to the eye (a frame series is rendered for that, outside this leg) and the real window.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const SELF = fileURLToPath(import.meta.url);
const HTML_FILE = path.join(ROOT, "ui", "index.html");
const ONLY = process.env.TEAM_PAGE_ONLY || "";
const CHROME = [process.env.ETIUDA_CHROME, "C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "/usr/bin/google-chrome", "/usr/bin/chromium", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].filter(Boolean).find((p) => fs.existsSync(p));
if (!CHROME) { process.stderr.write("No Chrome browser found to drive\n"); process.exit(1); }

let checks = 0, fails = 0, skipped = 0;
function check(ok, line, detail) {
  checks++;
  if (ok) process.stdout.write("  ok   " + line + "\n");
  else { fails++; process.stdout.write("  FAIL " + line + (detail ? ": " + JSON.stringify(detail).slice(0, 900) : "") + "\n"); }
}
const W = (ms) => new Promise((r) => setTimeout(r, ms));

/* THE TEAM: Ada on two computers (the second on an older edition), Ben on one with a personal catalog loaded and a working copy, Cleo
   not signed in, Dan whose ask waits, Eve whose ask lapsed, Fay with a removal pending, and Gus whose name and catalog are long. */
const NOW = Date.now(), H = 3600000;
const desk = (i) => "k-" + (0xa0000 + i).toString(16).padStart(16, "0");
const person = (c) => c.repeat(64);
const CAT = "Harbour replies", CAT2 = "Quay rules";
function world(o) {
  const rows = [], uses = [], seats = {}, mates = [];
  const add = (i, name, o) => {
    const id = desk(i);
    rows.push({ id, name, own: "", key: id.slice(2), admitted: o.admitted !== false, kind: "desk", door: "invitation", version: o.version || "2.1.0", below: !!o.below, waiting: !!o.waiting });
    seats[id] = o.person ? { state: o.seat || "seated", held: true, free: false, person: o.person, joined: NOW - 20 * 86400000 } : { state: "none", held: false, free: false };
    mates.push({ id, name, kind: "desk", admitted: o.admitted !== false, version: o.version || "2.1.0", lastHeard: new Date(NOW - (o.ago || 1) * H).toISOString(),
      catalog: o.cat || null, person: o.person });
    if (o.use) uses.push(Object.assign({ id, name, importable: false, waiting: false, movedOn: false, unread: false, refused: false, lapsed: false, unopened: false }, o.use));
  };
  const cur = { id: "harbour", title: CAT, rev: 14, current: true, behind: false }, old = { id: "harbour", title: CAT, rev: 13, current: false, behind: true };
  const onCat = (rev) => ({ kind: "edition", title: CAT, rev, n: String(rev), library: [{ name: CAT, loaded: true }, { name: CAT2 }] });
  add(0, "Ada Lark", { person: person("a"), ago: 1, cat: cur, use: onCat(14), seat: o && o.removal ? "full" : undefined });
  /* `below` is the mark an earlier reader gave a desk under the edition's floor: the page reads no such state, so it changes nothing.
     For a removal (tp10) neither of her computers has a seat free, so a Team status filter of Signed in hides Ada. */
  add(1, "Ada Lark", { person: person("a"), ago: 30, cat: old, version: "2.0.3", below: true, use: onCat(13), seat: o && o.removal ? "full" : undefined });
  add(2, "Ben Moss", { person: person("b"), ago: 2, cat: { title: "Night notes", rev: 2 }, use: { kind: "other", title: "Night notes", importable: true,
    library: [{ name: CAT }, { name: "Night notes", loaded: true }, { name: "Spare words" }], copies: [{ ref: "c1", title: "Spare words", rev: 1, edition: "" }] } });
  add(3, "Cleo Ng", { admitted: false });
  add(4, "Dan Roe", { person: person("d"), ago: 3, cat: { title: "Late list", rev: 1 }, use: { kind: "other", title: "Late list", waiting: true, askedAt: new Date(NOW - 5 * H).toISOString(), library: [{ name: "Late list", loaded: true }] } });
  add(5, "Eve Pike", { person: person("e"), ago: 4, cat: { title: "Old list", rev: 1 }, use: { kind: "other", title: "Old list", importable: true, lapsed: true, library: [{ name: "Old list", loaded: true }] } });
  add(6, "Fay Hart", { person: person("f"), ago: 5, waiting: true, cat: cur, use: onCat(14) });
  add(7, "Gustavo Alessandro Bartholomew-Wiśniewski de la Fontaine", { person: person("9"), ago: 6, cat: { title: "A very long catalog name that never fits in its chip", rev: 3 },
    use: { kind: "other", title: "A very long catalog name that never fits in its chip", importable: true, library: [{ name: "A very long catalog name that never fits in its chip", loaded: true }] } });
  add(8, "Gustavo Alessandro Bartholomew-Wiśniewski de la Fontaine", { person: person("9"), ago: 7, cat: { title: "A very long catalog name that never fits in its chip", rev: 3 },
    use: { kind: "other", title: "A very long catalog name that never fits in its chip", importable: true, library: [{ name: "A very long catalog name that never fits in its chip", loaded: true }] } });
  if (o && o.cannot) {
    /* Hal: one computer's seat released, the other with no seat free; Ivy: no seat free; Jo: the sign-in refused. */
    add(9, "Hal Dorn", { person: person("c"), ago: 8, seat: "freed" });
    add(10, "Hal Dorn", { person: person("c"), ago: 9, seat: "full" });
    add(11, "Ivy Lund", { person: person("1"), ago: 10, seat: "full" });
    add(12, "Jo Kerr", { person: person("2"), ago: 11, seat: "no-licence" });
  }
  if (o && o.lapsed) {
    /* Kim: signed in on a new computer, the certificate of the old one run out with an older revision on it; Lou: signed in on neither. */
    add(13, "Kim Vale", { person: person("3"), ago: 1, seat: "expired", cat: old, version: "2.0.3", use: onCat(13) });
    add(14, "Kim Vale", { person: person("3"), ago: 2, cat: cur, use: onCat(14) });
    add(15, "Lou Penn", { person: person("4"), ago: 3, seat: "expired", cat: old, use: onCat(13) });
    add(16, "Lou Penn", { person: person("4"), ago: 4, seat: "expired", cat: old, use: onCat(13) });
  }
  /* what a removal will do, as the shell says it for each computer: Ben keeps a seat, Dan's lead seat is freed */
  const removal = {};
  if (o && o.removal) rows.forEach((r) => { const p = seats[r.id].person; if (p) removal[r.id] = { computers: rows.filter((x) => seats[x.id].person === p).length, scope: p === person("b") ? "team" : "licence", lead: p === person("d"), admin: false }; });
  const proj = { id: "harbour", name: CAT, dir: "C:/studio/harbour", rev: 14 };
  const catalogs = [{ id: "harbour", name: CAT, dir: proj.dir, rev: 14, editions: 14, counts: { cards: 12 }, langs: ["en"], changes: 0, checks: 0, opened: null, edited: null }];
  const team = { id: "t-00000000000000a1", name: "Harbour desk", connection: "relay", relay: { rt: "0".repeat(32), url: "https://relay.test" }, catalogs: ["harbour"], sealed: true, led: true,
    project: proj, projects: [proj], teammates: mates, count: mates.length, liveInvites: 0 };
  const facts = { orders: (o && o.orders) || [], folder: "C:/ud/relay/0123456789abcdef0123456789abcdef", file: "ours", signing: "studio-aaaa111122223333", keyHeld: true, lead: "aaaa111122223333", relayLicence: "holds",
    team: { id: team.id, name: team.name, epoch: 2, catalogs: 1, sealed: true, lists: true, exportsSealed: true, relay: true, roster: rows }, requests: [], tried: [], invites: [],
    uses, seats: { signedIn: true, desks: seats, removal } };
  const confirms = o && o.waiting ? [1, 2, 3, 4, 5].map((n) => ({ ask: "c" + n, address: "caller" + n + "@example.test", at: NOW - n * H, claimants: 1 })) : [];
  if (o && o.bare) Object.assign(team, { catalogs: [], project: null, projects: [] });
  const quay = Object.assign({}, proj, { id: "quay", name: CAT2, dir: "C:/studio/quay" });
  const teams = o && o.two ? [team, Object.assign({}, team, { id: "t-00000000000000a2", name: "Quay desk", catalogs: ["quay"], project: quay, projects: [quay] })] : [team];
  /* Nela signed in and on no team; Omar named on this team by the service, with no computer on it */
  const list = o && o.away ? [{ person: person("5"), name: "Nela Baran", address: "nela@example.test", signedIn: "2026-12-01" }] : [];
  const away = o && o.away ? [{ person: person("6"), name: "Omar Vance", address: "omar@example.test", removal: { computers: 0, scope: "team", lead: false, admin: false } }] : [];
  return { catalogs, teams, facts, people: { people: list, away, invites: [Object.assign({ invite: "i1", address: "new.person@example.test", at: NOW - 8 * H }, o && o.elsewhere ? { elsewhere: true } : {})], confirms } };
}

async function boot(browser, o) {
  const w = Object.assign(world(o), { pl: !!o.pl, due: o.due || [] }), [vw, vh] = o.size || [1280, 800];
  const page = await browser.newPage();
  await page.setViewport({ width: vw, height: vh });
  /* A leg that measures motion pins the system's reduced-motion setting both ways, since Studio mirrors it (e-system-still) and a
     hosted runner reports "reduce": the moving measure must move whatever the host says. */
  if (typeof o.still === "boolean") await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: o.still ? "reduce" : "no-preference" }]);
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e).slice(0, 300)));
  const lic = { error: null, licence: { status: "active" }, by: "signin", provider: "microsoft", signIn: ["microsoft", "google"], signinOwner: true, checkedAt: NOW };
  await page.evaluateOnNewDocument((w, lic) => {
    const no = () => {};
    window.__asked = []; window.__on = {}; window.__slow = 0; window.STUDIO_FACTS = w.facts; window.STUDIO_PEOPLE = w.people;
    window.STUDIO = new Proxy({
      host: async () => Object.assign({ version: "0.1.0", tour: { offered: true, taken: true, at: 0 }, signIn: ["microsoft", "google"] }, w.pl ? { lang: "pl" } : {}),
      projects: async () => ({ root: "C:/studio", projects: w.catalogs, sample: "" }), teams: async () => ({ teams: w.teams }),
      desks: async (dir) => (window.__slow && await new Promise((r) => setTimeout(r, window.__slow)), JSON.parse(JSON.stringify(w.teams[1] && (dir === w.teams[1].id || /quay$/.test(dir)) ? Object.assign({}, w.facts, { team: Object.assign({}, w.facts.team, { id: w.teams[1].id, name: w.teams[1].name }) }) : w.facts))), peopleList: async () => JSON.parse(JSON.stringify(w.people)),
      peopleOrders: async () => ({ due: w.due }), peopleOrdersSeen: async (id) => { w.due = w.due.filter((x) => x.id !== id); return {}; },
      archive: async () => ({ editions: ["2026-11-30"] }), licence: async () => lic, licenceCheck: async () => lic,
    }, { get: (t, k) => (k in t ? t[k] : typeof k !== "string" || k === "then" ? undefined : /^on[A-Z]/.test(k) ? (fn) => { window.__on[k] = fn; } : async (...a) => { window.__asked.push(k); return { error: null }; }) });
  }, w, lic);
  await page.goto("file:///" + HTML_FILE.replace(/\\/g, "/"), { waitUntil: "load" });
  await page.waitForFunction(() => !document.querySelector(".e-launch-veil"), { timeout: 10000 }).catch(() => {});
  await page.evaluate(() => { document.body.classList.remove("e-launch", "e-launch-out"); });
  if (o.still) await page.evaluate(() => document.documentElement.classList.add("e-still"));
  await page.evaluate(() => { const a = document.querySelector('#rail [data-act="home"][data-v="team"]'); if (a) a.click(); });
  await page.waitForFunction(() => document.querySelectorAll('#main [data-act="tp-row"]').length > 0, { timeout: 8000 }).catch(() => {});
  await W(200);
  return { page, errors };
}
const rows = (page) => page.evaluate(() => Array.from(document.querySelectorAll('#main [data-act="tp-row"]')).map((r) => ({ key: r.getAttribute("data-v"),
  text: r.innerText.replace(/\s+/g, " ").trim(), open: r.classList.contains("open"), chip: (r.querySelector(".cchip") || {}).className || "" })));
const statusOf = (page) => page.evaluate(() => Object.fromEntries(Array.from(document.querySelectorAll('#main [data-act="tp-filter"][data-v]'))
  .filter((l) => l.getAttribute("data-v")).map((l) => [l.getAttribute("data-v"), +((l.querySelector("b") || {}).textContent || 0)])));
const pressRow = (page, name) => page.evaluate((name) => { const r = Array.from(document.querySelectorAll('#main [data-act="tp-row"]')).find((x) => x.innerText.indexOf(name) >= 0); if (r) r.click(); return !!r; }, name);
const partText = (page) => page.evaluate(() => { const p = document.querySelector("#main .opart.shown .oin"); return p ? p.innerText.replace(/\s+/g, " ").trim() : ""; });
const partHtml = (page) => page.evaluate(() => { const p = document.querySelector("#main .opart.shown .oin"); return p ? p.innerHTML : ""; });

const LEGS = {
  async tp1(browser) {
    const { page, errors } = await boot(browser, {});
    const r = await rows(page), st = await statusOf(page);
    await pressRow(page, "Ada Lark"); await W(450);
    const t = await partText(page);
    const ada = r.filter((x) => /Ada Lark/.test(x.text)), cleo = r.filter((x) => /Cleo Ng/.test(x.text)), gus = r.filter((x) => /Gustavo/.test(x.text));
    const f = { rows: r.length === 7, ada: ada.length === 1 && ada[0].key === "p:" + "a".repeat(64), cleo: cleo.length === 1 && cleo[0].key === "d:" + desk(3) && /Not signed in/.test(cleo[0].text),
      gus: gus.length === 1, counted: st.ok === 5 && st.nosign === 1 && !("old" in st) && st.waitrm === 1 && Object.values(st).filter((v, i) => Object.keys(st)[i] !== "older").reduce((a, b) => a + b, 0) === 7,
      computers: /Computers with Desk: 2 of 3/.test(t) && /1 Last seen .* Etiuda Desk 2\.1\.0/.test(t) && /2 Last seen .* Etiuda Desk 2\.0\.3/.test(t) && !/Update required/.test(t), errors: errors.length === 0 };
    await page.close();
    check(Object.values(f).every(Boolean), "tp1 one row a person: two computers naming one person are one row, with Computers with Desk: 2 of 3 and a numbered line each; a computer with no certificate is its own row; Team status counts people", { f, r: r.map((x) => x.key), st, t: t.slice(0, 400), errors });
  },
  async tp2(browser) {
    const { page } = await boot(browser, {});
    const r = await rows(page), st = await statusOf(page);
    await pressRow(page, "Ada Lark"); await W(450);
    const t = await partText(page);
    const ada = r.find((x) => /Ada Lark/.test(x.text)) || {};
    const f = { chip: /\bold\b/.test(ada.chip), older: st.older === 1,
      /* MOVED 2026-12-02 (the owner's ruling: revision, never edition; the copywriter's "rev {N}"): was "edition 14", "edition 13 · older edition". */
      lines: /Harbour replies ?rev 14 1 in use/.test(t) && /Harbour replies ?rev 13 · older revision 2 in use/.test(t) && /Quay rules/.test(t) && (t.match(/Quay rules/g) || []).length === 1 };
    await page.close();
    check(Object.values(f).every(Boolean), "tp2 a person with one computer on an older edition is on an older edition: the row's chip, Team status's count, and the opened row's catalog line", { f, st, t: t.slice(0, 500) });
  },
  async tp3(browser) {
    const { page } = await boot(browser, {});
    const all = (await rows(page)).length;
    await page.evaluate(() => document.querySelector('#main [data-act="tp-filter"][data-v="ok"]').click()); await W(150);
    const on = await rows(page), head = await page.evaluate(() => (document.querySelector("#main [data-tp-members] .ch") || {}).innerText || "");
    const lit = await page.evaluate(() => document.querySelector('#main [data-act="tp-filter"][data-v="ok"]').classList.contains("lit"));
    await page.evaluate(() => document.querySelector('#main [data-act="tp-filter"][data-v="ok"]').click()); await W(150);
    const back = (await rows(page)).length;
    await page.evaluate(() => document.querySelector('#main [data-act="tp-filter"][data-v="older"]').click()); await W(150);
    const older = await rows(page);
    await page.evaluate(() => document.querySelector('#main .tp-flt[data-act="tp-filter"]').click()); await W(150);
    const cleared = (await rows(page)).length;
    const f = { all: all === 7, on: on.length === 5 && on.every((x) => /Signed in/.test(x.text)), head: /5\s+of\s+7/.test(head) && /Signed in/.test(head), lit, back: back === 7,
      older: older.length === 1 && /Ada Lark/.test(older[0].text), cleared: cleared === 7 };
    await page.close();
    check(Object.values(f).every(Boolean), "tp3 a Team status line pressed filters the list to those people with K of N and the filter's chip; pressed again, or the chip's cross, the list is whole", { f, head });
  },
  async tp4(browser) {
    const { page } = await boot(browser, {});
    await pressRow(page, "Ada Lark"); await W(400);
    await pressRow(page, "Ben Moss"); await W(400);
    const one = (await rows(page)).filter((x) => x.open).map((x) => x.text.slice(0, 24));
    const parts = await page.evaluate(() => document.querySelectorAll("#main .opart.shown[data-tp-part^='p:'], #main .opart.shown[data-tp-part^='d:']").length);
    await pressRow(page, "Ben Moss"); await W(400);
    const shut = (await rows(page)).filter((x) => x.open).length;
    const key = (k) => page.evaluate((k) => { const el = document.activeElement; el.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true })); }, k);
    await page.evaluate(() => { const r = Array.from(document.querySelectorAll('#main [data-act="tp-row"]')).find((x) => /Eve Pike/.test(x.innerText)); r.focus(); });
    await key("Enter"); await W(400);
    const entered = (await rows(page)).filter((x) => x.open).map((x) => x.text.slice(0, 24));
    await page.evaluate(() => { const b = document.querySelector("#main .opart.shown button"); if (b) b.focus(); });
    const inside = await page.evaluate(() => !!document.activeElement.closest(".opart"));
    await key("Escape"); await W(400);
    const after = { open: (await rows(page)).filter((x) => x.open).length, focus: await page.evaluate(() => /Eve Pike/.test(document.activeElement.innerText || "") && document.activeElement.getAttribute("data-act") === "tp-row") };
    /* MOVED by the designer's one selection: was Space opening the row; Space selects it, as in every list, and Enter opens it. */
    await key(" "); await W(400);
    const spaced = { open: (await rows(page)).filter((x) => x.open).length, sel: await page.evaluate(() => Array.from(document.querySelectorAll("#main .prow.sel")).map((x) => x.innerText.slice(0, 24))) };
    const f = { one: one.length === 1 && /Ben Moss/.test(one[0]) && parts === 1, shut: shut === 0, entered: entered.length === 1 && /Eve Pike/.test(entered[0]), inside,
      escaped: after.open === 0 && after.focus, spaced: spaced.open === 0 && spaced.sel.length === 1 && /Eve Pike/.test(spaced.sel[0]) };
    await page.close();
    check(Object.values(f).every(Boolean), "tp4 one person open at a time; Enter opens a focused row, Escape from inside its part closes it with the focus back on the row, Space selects it and opens nothing", { f, one, entered, spaced });
  },
  async tp5(browser) {
    const { page } = await boot(browser, {});
    const seen = {};
    for (const n of ["Ben Moss", "Dan Roe", "Eve Pike", "Cleo Ng"]) { await pressRow(page, n); await W(400); seen[n] = { t: await partText(page), h: await partHtml(page) }; }
    const b = seen["Ben Moss"], d = seen["Dan Roe"], e = seen["Eve Pike"], c = seen["Cleo Ng"];
    const f = {
      benList: /catalogs on this desk/i.test(b.t) && /Harbour replies/.test(b.t) && /Night notes ?personal catalog in use Import/.test(b.t) && /Spare words ?personal catalog · working copy Import/.test(b.t),
      benActs: /data-act="desk-import" data-id="k-00000000000a0002">/.test(b.h) && /data-act="desk-import" data-id="k-00000000000a0002" data-ref="c1"/.test(b.h)
        && (b.h.match(/data-act="desk-import"/g) || []).length === 2 && (b.t.match(/in use/g) || []).length === 1,
      danWait: /Late list ?requested.* · arrives.when.their.desk.next.starts in use Withdraw/.test(d.t) && /data-act="catalog-withdraw"/.test(d.h) && !/desk-import/.test(d.h),
      eveNot: /Old list ?personal catalog · not imported in use Import/.test(e.t) && /data-act="desk-import"/.test(e.h),
      cleo: !/catalogs on/i.test(c.t) && !/data-tp-line/.test(c.h) && /Remove from team/.test(c.t),
    };
    await page.close();
    check(Object.values(f).every(Boolean), "tp5 the opened row shows only what Studio holds: the desk's Library list with the loaded one in use, one act a line (Import the ask, Import the copy, Withdraw), a lapsed ask as not imported with Import, and no catalogs for a person not signed in", { f, b: b.t.slice(0, 300), d: d.t.slice(0, 200), e: e.t.slice(0, 200) });
  },
  async tp6(browser) {
    const measure = async (still) => {
      const { page } = await boot(browser, { still });
      const out = await page.evaluate(async () => {
        const rowsNow = Array.from(document.querySelectorAll('#main [data-act="tp-row"]'));
        const row = rowsNow.find((x) => /Ben Moss/.test(x.innerText)), below = rowsNow[rowsNow.indexOf(row) + 1];
        /* A person presses a row they see; one out of sight would be scrolled to as it takes the focus. */
        row.scrollIntoView({ block: "center" });
        const part = row.nextElementSibling, belowTop0 = below.getBoundingClientRect().top;
        const frames = [];
        row.click();
        const t0 = performance.now();
        await new Promise((res) => { const tick = () => { const oin = part.querySelector(".oin");
          frames.push({ t: performance.now() - t0, h: part.getBoundingClientRect().height, below: below.getBoundingClientRect().top - belowTop0, op: oin ? +getComputedStyle(oin).opacity : 0 });
          if (performance.now() - t0 < 500) requestAnimationFrame(tick); else res(); }; requestAnimationFrame(tick); });
        return frames;
      });
      await page.close();
      return out;
    };
    const moving = await measure(false), still = await measure(true);
    const full = moving[moving.length - 1].h;
    const mid = moving.find((x) => x.t > 60 && x.t < 160) || {};
    const pushed = moving.every((x) => Math.abs(x.below - x.h) < 2);
    const f = { grows: full > 60 && mid.h > 2 && mid.h < full - 2, pushed, settled: moving[moving.length - 1].op > 0.99,
      instant: still[0].h > 60 && Math.abs(still[0].h - still[still.length - 1].h) < 1 && still[0].op > 0.99 };
    check(Object.values(f).every(Boolean), "tp6 the opened part grows over the motion tiers with the rows below pushed, never jumped; with reduced motion the change is instant, whole and opaque at the first frame", { f, mid, full, first: still[0] });
  },
  async tp7(browser) {
    const { page } = await boot(browser, { size: [900, 560] });
    const out = await page.evaluate(() => {
      const main = document.querySelector("#main"), order = Array.from(document.querySelectorAll("#main .gcard")).filter((g) => g.offsetParent).sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top)
        .map((g) => g.getAttribute("data-tp-waiting") != null ? "waiting" : g.getAttribute("data-tp-status") != null ? "status" : g.getAttribute("data-tp-members") != null ? "members" : g.getAttribute("data-tp-settings") != null ? "settings" : "?");
      const row = Array.from(document.querySelectorAll('#main [data-act="tp-row"]')).find((x) => /Gustavo/.test(x.innerText));
      const name = row.querySelector(".pn"), chip = row.querySelector(".cchip>span");
      /* Studio cuts no line with an ellipsis: a line that runs out fades at its end (the owner's word; ui/app.js CUT_SEL). */
      const cut = (el) => el.scrollWidth > el.clientWidth + 1 && el.classList.contains("is-cut") && getComputedStyle(el).textOverflow !== "ellipsis";
      const rr = row.getBoundingClientRect();
      const inside = Array.from(row.children).every((c) => { const b = c.getBoundingClientRect(); return b.left >= rr.left - 1 && b.right <= rr.right + 1; });
      return { order, sideways: main.scrollWidth > main.clientWidth, nameCut: cut(name), chipCut: cut(chip), inside };
    });
    await page.close();
    const f = { order: out.order.join(",") === "waiting,status,members,settings", noSideways: !out.sideways, name: out.nameCut, chip: out.chipCut, inside: out.inside };
    check(Object.values(f).every(Boolean), "tp7 at 900 by 560 the groups stack Waiting, Team status, Team members, Team settings, nothing scrolls sideways, and a long name and catalog fade at their end inside the row", { f, out });
  },
  async tp8(browser) {
    const { page } = await boot(browser, { cannot: true });
    const r = await rows(page), st = await statusOf(page);
    const word = (n) => (r.find((x) => x.text.indexOf(n) >= 0) || { text: "" }).text;
    const opened = {};
    for (const n of ["Hal Dorn", "Ivy Lund", "Jo Kerr"]) { await pressRow(page, n); await W(450); opened[n] = await partText(page); }
    await page.close();
    const FREED = "Their seat was released. Signing in again takes a seat while one is free.", FULL = "Every desk seat on the licence is taken.", REFUSED = "The sign-in was refused.";
    const once = (t, s) => t.split(s).length - 1 === 1;
    const f = { rows: r.length === 10, oneLine: st.cannot === 3 && ["freed", "full", "refused"].every((k) => !(k in st)),
      words: ["Hal Dorn", "Ivy Lund", "Jo Kerr"].every((n) => /Cannot sign in/.test(word(n))) && !/Seat freed|No seat available|Desk limit reached|Sign-in refused/.test(r.map((x) => x.text).join(" ")),
      hal: once(opened["Hal Dorn"], FREED) && once(opened["Hal Dorn"], FULL) && !opened["Hal Dorn"].includes(REFUSED),
      ivy: once(opened["Ivy Lund"], FULL) && !opened["Ivy Lund"].includes(FREED), jo: once(opened["Jo Kerr"], REFUSED) && !opened["Jo Kerr"].includes(FULL) };
    check(Object.values(f).every(Boolean), "tp8 a seat released, no seat free and a refused sign-in are one state, Cannot sign in, counted by person in one Team status line, its reason given once in the opened row", { f, st, opened });
  },
  async tp9(browser) {
    const f = {}, seen = {};
    for (const pl of [false, true]) {
      const L = pl ? "pl" : "en";
      const { page, errors } = await boot(browser, { pl });
      const typeBar = async (w) => { await page.evaluate((w) => { const q = document.querySelector("#chrome #q"); q.focus(); q.value = w; q.dispatchEvent(new Event("input", { bubbles: true })); }, w); await W(500); };
      const read = () => page.evaluate(() => ({ ph: (document.querySelector("#chrome #q") || {}).placeholder, value: (document.querySelector("#chrome #q") || {}).value, invite: document.querySelectorAll("#main [data-person-invite]").length,
        head: (document.querySelector("#main [data-tp-members] .ch") || {}).innerText || "", count: ((document.querySelector("#main [data-tp-count]") || {}).textContent || "").trim(),
        none: ((document.querySelector("#main [data-tp-none]") || {}).textContent || "").trim() }));
      const all = await rows(page), idle = await read();
      await typeBar("lark");
      const ada = await rows(page), narrowed = await read();
      /* the tab strip: Settings in front, then the Repertoire's tab again, the words kept */
      await page.evaluate(() => { const b = document.createElement("button"); b.setAttribute("data-act", "to-screen"); b.setAttribute("data-v", "settings"); document.body.appendChild(b); b.click(); b.remove(); });
      await W(400);
      await page.evaluate(() => document.querySelector('#tabs [data-act="to-projects"]').click());
      await W(500);
      const back = await read(), backRows = await rows(page);
      /* choosing the Team place on the left clears them */
      await page.evaluate(() => document.querySelector('#rail [data-act="home"][data-v="team"]').click());
      await W(400);
      const chosen = await read(), chosenRows = await rows(page);
      await typeBar("zzqqxx");
      const nobody = await rows(page), empty = await read();
      await page.close();
      f[L + "Says"] = idle.ph === (pl ? "Szukaj członków zespołu" : "Search team members") && idle.invite === 1 && !idle.none;
      /* the control: everyone but Ada is gone, and the heading counts the one shown, never the seven */
      f[L + "Narrows"] = all.length === 7 && ada.length === 1 && /Ada Lark/.test(ada[0].text) && narrowed.count === "1" && !/7/.test(narrowed.head) && narrowed.invite === 1;
      f[L + "KeptByTabs"] = back.value === "lark" && backRows.length === 1;
      f[L + "ClearedByPlace"] = chosen.value === "" && chosenRows.length === 7;
      f[L + "None"] = nobody.length === 0 && empty.none === (pl ? "Żaden członek zespołu nie pasuje do tego wyszukiwania." : "No team member matches this search.") && empty.invite === 1;
      f[L + "Clean"] = errors.length === 0;
      seen[L] = { idle, narrowed, back, chosen, empty, n: [all.length, ada.length, backRows.length, chosenRows.length, nobody.length], errors };
    }
    check(Object.values(f).every((v) => v === true), "tp9 the bar searches the team's members, saying so: the words narrow the rows and the heading counts those shown, the words"
      + " are kept across the tab strip and cleared by choosing Team on the left, nothing found is one line, the add-a-person field stays; English and Polish", { f, seen });
  },
  async tp10(browser) {
    const { page, errors } = await boot(browser, { pl: true, removal: true }), f = {}, seen = {};
    const K = (c) => "p:" + person(c);
    /* what the bridge is asked, with its arguments, and the answer it gives */
    await page.evaluate(() => { window.__rm = []; window.__answer = { error: null, removed: false, refused: "x" };
      window.STUDIO.memberRemove = async (...a) => { window.__rm.push(JSON.parse(JSON.stringify(a))); return window.__answer; }; });
    await tick(page, K("a"));
    f.opensNothing = !(await rows(page)).some((r) => r.open);
    await pressKey(page, K("b"), "Control"); await tick(page, K("d"));
    seen.three = await picked(page);
    f.three = seen.three.members.join() === [K("a"), K("b"), K("d")].join() && seen.three.boxes === 3 && !(await rows(page)).some((r) => r.open);
    /* a person whose removal already waits has no box and Ctrl takes nothing */
    await pressKey(page, K("f"), "Control");
    f.waiting = (await picked(page)).members.length === 3;
    /* a search that hides one of them: the bar says so, the question names the two shown, and the third is not sent */
    await page.evaluate(() => { const e = document.querySelector("#q"); e.value = "lark"; e.dispatchEvent(new Event("input", { bubbles: true })); }); await W(500);
    seen.one = { sel: await picked(page), bar: await barSaid(page) };
    await page.evaluate(() => { const e = document.querySelector("#q"); e.value = ""; e.dispatchEvent(new Event("input", { bubbles: true })); }); await W(500);
    await page.evaluate(() => document.querySelector('#main [data-act="tp-filter"][data-v="ok"]').click()); await W(200);
    seen.two = { sel: await picked(page), bar: await barSaid(page) };
    await shot(page, "team-members-filter-hides");
    f.hidden = seen.one.sel.members.join() === K("a") && /niewidoczne: 2/.test(seen.one.bar) && seen.two.sel.members.join() === [K("b"), K("d")].join()
      && /Zaznaczone: 3/.test(seen.two.bar) && /w tym niewidoczne: 1/.test(seen.two.bar) && /Usuń z zespołu \(2\)/.test(seen.two.bar);
    /* a read of the team is on its way as the question opens, and brings one of the two on a second computer */
    await page.evaluate(() => { window.__slow = 1200; window.__on.onRelaySyncNote(); });
    await barPress(page, "Usuń z zespołu (2)"); await W(150);
    seen.asked = await cover(page);
    /* who: the two named under the title as the list writes them, the hidden one not; the block scrolls past six */
    seen.who = await page.evaluate(() => { const b = document.querySelector("#dlg [data-removal-names]"), li = b ? Array.from(b.children) : [], s = b ? getComputedStyle(b) : {};
      return { names: li.map((x) => x.textContent), room: li.length ? (parseFloat(s.maxHeight) - parseFloat(s.paddingTop) - parseFloat(s.paddingBottom)) / li[0].getBoundingClientRect().height : 0, flow: s.overflowY || "" }; });
    f.who = seen.who.names.join() === "Ben Moss,Dan Roe" && seen.who.flow === "auto" && seen.who.room >= 6 && seen.who.room < 7;
    f.asked = /^Usunąć z zespołu \(2\)\?$/.test(seen.asked.title) && /Miejsce w licencji zachowują: 1\./.test(seen.asked.body) && /zwolnią się w licencji: 1\./.test(seen.asked.body) && !/Odchodzące/.test(seen.asked.body);
    await page.evaluate((k) => { const s = window.STUDIO_FACTS; s.team.roster.push(Object.assign({}, s.team.roster.find((r) => r.id === k.old), { id: k.now, key: k.now.slice(2) })); s.seats.desks[k.now] = s.seats.desks[k.old]; s.seats.removal[k.old].computers = 2; s.seats.removal[k.now] = s.seats.removal[k.old]; }, { old: desk(2), now: desk(20) });
    await page.waitForFunction(() => /Odchodzące/.test(document.querySelector("#dlg").textContent), { timeout: 4000 }).catch(() => {}); await page.evaluate(() => { window.__slow = 0; });
    seen.again = await cover(page);
    f.askedAgain = /Odchodzące komputery: 3\./.test(seen.again.body);
    await shot(page, "team-remove-several");
    await coverPress(page); await W(200);
    seen.sent = await page.evaluate(() => window.__rm);
    f.sent = seen.sent.length === 1 && seen.sent[0][2].slice().sort().join() === [desk(2), desk(4), desk(20)].sort().join();
    f.refusedKept = /\(2\)\?$/.test((await cover(page)).title) && (await picked(page)).members.length === 2;
    /* it waits: the words say so, the two are let go and the one hidden stays selected */
    await page.evaluate((ids) => { const s = JSON.parse(JSON.stringify(window.STUDIO_FACTS)); s.team.roster.forEach((r) => { if (ids.indexOf(r.id) >= 0) r.waiting = true; }); window.__answer = Object.assign({ error: null, removed: null, pending: ids }, s); }, [desk(2), desk(4), desk(20)]);
    await coverPress(page); await W(300);
    await page.evaluate(() => document.querySelector('#main [data-act="tp-filter"][data-v=""]') && document.querySelector('#main [data-act="tp-filter"][data-v=""]').click()); await W(200);
    seen.after = { note: await page.evaluate(() => document.querySelector("#main").innerText.replace(/\u00a0/g, " ")), sel: await picked(page), cover: await cover(page) };
    f.waits = /Usunięcie \(2\) czeka, aż Studio będzie połączone/.test(seen.after.note) && seen.after.sel.members.join() === K("a") && !seen.after.cover.title;
    seen.after.note = seen.after.note.slice(0, 200);
    f.errors = errors.length === 0;
    await page.close();
    if (SHOTS) {
      const en = (await boot(browser, { removal: true, cannot: true })).page;
      await en.evaluate(() => document.querySelector('#main [data-tp-members] [data-act="tick-all"]').click()); await W(150);
      await barPress(en, "Remove from team"); await W(200); await shot(en, "team-remove-ten-en"); await en.keyboard.press("Escape"); await W(150); await en.keyboard.press("Escape"); await W(150);
      for (const c of ["b", "d"]) await tick(en, K(c));
      await barPress(en, "Remove from team"); await W(200); await shot(en, "team-remove-several-en");
      await en.close();
    }
    check(Object.values(f).every(Boolean), "tp10 several people are removed as one: only the rows shown are named, one under another, and sent, all their computers in one call; a person found on another computer"
      + " while the question stands is counted in it and sent whole; a refusal keeps the question, and a removal that waits says so", { f, seen });
  },
  async tp11(browser) {
    const { page, errors } = await boot(browser, { pl: true, removal: true, waiting: true }), f = {}, seen = {};
    await page.evaluate(() => { window.__one = []; window.__busy = 0; window.__most = 0; window.__silent = "c2";
      window.STUDIO.personConfirm = async (d, k) => { window.__one.push(k); window.__busy++; window.__most = Math.max(window.__most, window.__busy); await new Promise((r) => setTimeout(r, 60)); window.__busy--;
        return k === window.__silent ? { error: "x", said: { frame: "Not sent.", why: "unreached" } } : k === "c4" ? { error: "x", said: { frame: "Not sent.", why: "seat-full" } } : (window.STUDIO_PEOPLE.confirms = window.STUDIO_PEOPLE.confirms.filter((c) => c.ask !== k), { error: null, confirmed: true }); }; });
    await pressKey(page, "c1", "", "waiting"); await pressKey(page, "c2", "Control", "waiting"); await pressKey(page, "c3", "Control", "waiting");
    await tick(page, "i1", "waiting"); seen.mixed = await barSaid(page);
    f.mixed = !/Przyjmij|Odrzuć|Wycofaj/.test(seen.mixed) && /Zaznaczone: 4/.test(seen.mixed);
    await tick(page, "i1", "waiting"); seen.bar = await barSaid(page);
    f.bar = /Przyjmij/.test(seen.bar) && /Odrzuć/.test(seen.bar);
    await shot(page, "team-waiting-selected");
    await barPress(page, "Przyjmij"); await barPress(page, "Przyjmij"); await W(700);
    seen.first = await page.evaluate(() => ({ sent: window.__one.slice(), most: window.__most }));
    seen.done = await waited(page);
    f.stopped = seen.first.sent.join() === "c1,c2" && seen.first.most === 1;
    f.said = /^Przyjęto: 1\. Nie przyjęto: 2\./.test(seen.done.text) && seen.done.states.join() === "unanswered 2,done" && (seen.done.text.match(/nie odpowiedziały/g) || []).length === 1 && seen.done.again;
    await shot(page, "team-waiting-outcome");
    await page.evaluate(() => { window.__one = []; window.__silent = ""; document.querySelector('#main [data-act="waiting-again"]').click(); }); await W(800);
    seen.second = await page.evaluate(() => window.__one.slice()); seen.done2 = await waited(page);
    f.again = seen.second.join() === "c2,c3" && seen.done2.states.join() === "done,done,done" && !seen.done2.again;
    /* a refusal that did answer does not stop the rest and offers no Try again */
    await page.evaluate(() => { window.__one = []; });
    await pressKey(page, "c4", "", "waiting"); await pressKey(page, "c5", "Shift", "waiting"); await barPress(page, "Przyjmij"); await W(500);
    seen.third = await waited(page);
    f.full = seen.third.states.join() === "full,done" && !seen.third.again && /brak wolnego miejsca/.test(seen.third.text);
    /* the refusals: one that is everybody's said once and tried again where that can help; a person's own said on their name, with no Try again */
    const refuse = (why) => page.evaluate((why) => { window.STUDIO.personDecline = async (d, k) => ({ error: "x", said: { frame: "Not sent.", why: typeof why === "string" ? why : why[k] } }); }, why);
    const decline = async () => { await pressKey(page, "c2", "", "waiting"); await pressKey(page, "c4", "Control", "waiting"); await barPress(page, "Odrzuć"); await W(400); return await waited(page); };
    await page.evaluate(() => { window.STUDIO_PEOPLE.confirms = ["c2", "c4"].map((ask, i) => ({ ask, address: "late" + i + "@example.test", at: Date.now(), claimants: 1 })); window.__on.onRelaySyncNote(); });
    await page.evaluate(() => document.querySelector('#rail [data-act="home"][data-v="team"]').click()); await W(500);
    seen.no = {};
    for (const [why, words, once, again] of [["slow-down", "zbyt wiele prób", true, true], ["stale", "wskazuje zły czas", true, true], ["no-signin", "nikt nie jest zalogowany", true, true], ["no-seat", "nie ma miejsca lidera zespołu", true, false], ["no-team", "Ten katalog nie ma zespołu, więc nikt nie czeka na dołączenie", true, false],
      ["managed", "dział IT", true, false], ["removed", "nie ma już w licencji", false, false], ["odd", "usługa licencyjna tego nie przyjęła", false, false]]) {
      await refuse(why); const w = await decline(); seen.no[why] = w;
      f["no " + why] = (w.text.match(new RegExp(words, "g")) || []).length === (once ? 1 : 2) && w.states.join() === (once ? "no 2" : "no,no") && w.again === again && /late0/.test(w.text) === !once;
    }
    await refuse({ c2: "managed", c4: "removed" }); seen.no.mixed = await decline();
    await shot(page, "team-waiting-refused");
    f.mixed = seen.no.mixed.states.join() === "no,no" && /late0@example\.test Nie wykonano: miejsca wynikają/.test(seen.no.mixed.text);
    f.errors = errors.length === 0;
    await page.close();
    check(Object.values(f).every(Boolean), "tp11 Admit on several goes one after another, never two at once or one twice; the first unanswered ends it, and Try again sends that one and those after it alone;"
      + " a seat refused does not stop the rest; a reason that is everybody's is said once and Try again stands only where it can help", { f, seen });
  },
  async tp12(browser) {
    const { page, errors } = await boot(browser, { pl: true, removal: true, waiting: true, two: true }), f = {}, seen = {};
    const K = (c) => "p:" + person(c);
    await tick(page, K("a")); await tick(page, K("b"));
    await tick(page, "c1", "waiting"); seen.other = await picked(page);
    f.oneList = seen.other.members.length === 0 && seen.other.waiting.join() === "c1";
    await page.keyboard.press("Escape"); await W(150); seen.esc = await picked(page);
    f.esc = seen.esc.members.length === 0 && seen.esc.waiting.length === 0 && !(await barSaid(page));
    await page.evaluate(() => document.querySelector('#main [data-tp-members] [data-act="tick-all"]').click()); await W(150);
    seen.all = await picked(page);
    f.all = seen.all.members.length === 6 && seen.all.members.indexOf(K("f")) < 0;
    await shot(page, "team-members-selected");
    /* another team the same people are on starts with nothing selected */
    await page.evaluate(() => document.querySelector('#main [data-act="tp-team-menu"]').click()); await W(150);
    await page.evaluate(() => document.querySelectorAll('#main [data-tp-menu] [data-act="team-tab"]')[1].click()); await W(500);
    seen.next = { sel: await picked(page), n: (await rows(page)).length, bar: await barSaid(page) };
    f.team = seen.next.n > 0 && seen.next.sel.members.length === 0 && !seen.next.bar;
    f.errors = errors.length === 0;
    await page.close();
    check(Object.values(f).every(Boolean), "tp12 Team members and Waiting never hold a selection together, Esc lets go, the heading takes the rows that can be removed, and another team starts with none", { f, seen });
  },
  async tp13(browser) {
    const { page, errors } = await boot(browser, { pl: true, removal: true, waiting: true }), f = {}, seen = {};
    /* the first admission lands at the service and its answer is lost; the second is never sent */
    await page.evaluate(() => { window.__one = [];
      window.STUDIO.personConfirm = async (d, k) => { window.__one.push(k); window.STUDIO_PEOPLE.confirms = window.STUDIO_PEOPLE.confirms.filter((c) => c.ask !== k);
        return { error: "x", said: { frame: "Not sent.", why: "unreached" } }; }; });
    await pressKey(page, "c1", "", "waiting"); await pressKey(page, "c2", "Control", "waiting");
    await barPress(page, "Przyjmij"); await W(700);
    seen.sent = await page.evaluate(() => window.__one.slice()); seen.done = await waited(page);
    f.sent = seen.sent.join() === "c1";
    f.said = /^Przyjęto: 0\. Nie przyjęto: 1\./.test(seen.done.text) && seen.done.states.join() === "unanswered" && !/caller1@/.test(seen.done.text) && /caller2@/.test(seen.done.text);
    f.errors = errors.length === 0;
    await page.close();
    check(Object.values(f).every(Boolean), "tp13 an admission whose answer was lost and that the list read after shows is no longer waiting is not counted as not admitted; the one never sent is", { f, seen });
  },
  async tp14(browser) {
    const T1 = "t-00000000000000a1", notice = T1 + ":5", by = "Nia Urban", at = NOW;
    const row = (c, name, kind) => ({ person: person(c), name, kind, by, at, notice, open: true });
    const { page, errors } = await boot(browser, { orders: [row("b", "Ben Moss", "on"), row("7", "Ola Finch", "on"), row("8", "Rob Tarn", "off")],
      due: [{ id: notice, team: T1, asked: [{ by, on: ["Ben Moss", "Ola Finch"], off: ["Rob Tarn"] }] }] });
    const go = (v) => page.evaluate((v) => document.querySelector('#rail [data-act="home"][data-v="' + v + '"]').click(), v);
    const read = () => page.evaluate(() => Object.fromEntries(Array.from(document.querySelectorAll("#main [data-order]")).map((r) => [r.querySelector(".pn").textContent,
      { text: r.innerText.replace(/\s+/g, " "), marked: r.classList.contains("po-new"), off: r.querySelector(".pface").classList.contains("off") }])));
    await go("overview"); await W(500);
    const offered = await page.evaluate(() => { const b = document.querySelector('#ordBub [data-act="orders-show"]'); if (b) b.click(); return !!b; });
    await W(900);
    const shown = await read(), gone = await page.evaluate(() => !document.querySelector("#ordBub"));
    await go("overview"); await W(400); await go("team"); await W(700);
    const later = await read(), said = (r, re) => !!r && re.test(r.text);
    await page.close();
    const f = { offered, gone, marked: Object.keys(shown).length === 3 && Object.values(shown).every((r) => r.marked), added: said(shown["Ben Moss"], /Admitted/) && said(shown["Ola Finch"], /Admitted/), off: said(shown["Rob Tarn"], /Taken off/),
      dots: !!shown["Ola Finch"] && shown["Ola Finch"].off && !shown["Ben Moss"].off, unmarked: Object.keys(later).length === 3 && Object.values(later).every((r) => !r.marked),
      back: said(later["Ben Moss"], /Signed in/) && !said(later["Ben Moss"], /Admitted/), stands: said(later["Ola Finch"], /Admitted/) && said(later["Rob Tarn"], /Taken off/), errors: errors.length === 0 };
    check(Object.values(f).every(Boolean), "tp14 an administrator's changes: Show marks every changed row and says what was done, someone signed in among them, until the page is left; then someone signed in is back to their state, and someone added with no computer signed in or taken off is still said", { f, shown, later });
  },
  async tp15(browser) {
    /* The leader of the team left, and the invitation of the one joined, in both languages; the new team named, by its leader alone, and by neither. The last
       moved with no invitation: his order goes through the book the shell keeps (src/people-orders.mjs), so what it hands the page is what is read here. */
    const T1 = "t-00000000000000a1", notice = T1 + ":5", at = NOW;
    const O = await import("../src/people-orders.mjs"), own = "0".repeat(31) + "5", WHO = { person: person("5"), name: "Piers Holt" };
    const book = O.noteAnswer(O.noteSent({}, [Object.assign({ order: own, kind: "off", team: T1, by: "", at, moved: true }, WHO)], 5), own, "done", at);
    const self = { due: O.dueOf(book), rows: O.rowsOf(book, T1, { [WHO.person]: { removed: at } }, at) };
    const said = {};
    for (const pl of [false, true]) {
      const row = (c, name, to, by) => ({ person: person(c), name, kind: "off", by, at, notice, open: true, invited: true, to });
      const { page, errors } = await boot(browser, { pl, elsewhere: true, orders: [row("7", "Ola Finch", "Quay desk", "Nia Urban"), row("8", "Rob Tarn", "", "Nia Urban"), row("9", "Uma Reed", "", ""), row("6", "Iva Moss", "Quay desk", "")].concat(self.rows),
        due: [{ id: notice, team: T1, asked: [], moved: [{ name: "Ola Finch", to: "Quay desk", by: "Nia Urban" }, { name: "Rob Tarn", to: "", by: "Nia Urban" }, { name: "Uma Reed", to: "", by: "" }, { name: "Iva Moss", to: "Quay desk", by: "" }].concat(self.due[0].moved) }] });
      await page.evaluate(() => document.querySelector('#rail [data-act="home"][data-v="overview"]').click()); await W(500);
      const got = await page.evaluate(() => { const t = (e) => e.textContent.replace(/\u00a0/g, " "), b = document.querySelector("#ordBub");
        const r = { bubble: b ? Array.from(b.querySelectorAll("p")).map(t) : [] };
        if (b) b.querySelector('[data-act="orders-show"]').click();
        return r; });
      await W(900);
      Object.assign(got, await page.evaluate(() => { const t = (e) => e.textContent.replace(/\u00a0/g, " ");
        return { rows: Array.from(document.querySelectorAll("#main [data-order] .po-state")).map(t), waits: Array.from(document.querySelectorAll('[data-person-invited="i1"] .t small')).map(t) }; }));
      await page.close();
      said[pl ? "pl" : "en"] = Object.assign(got, { errors: errors.length });
    }
    const en = said.en, pl = said.pl, dE = (en.rows[0] || "").match(/^Moved (.+?) \u00b7/), dP = (pl.rows[0] || "").match(/^Przeniesiono (.+?) \u00b7/);
    const f = { bubble: JSON.stringify(en.bubble) === JSON.stringify(["Ola Finch moved to Quay desk, invited by Nia Urban.", "Rob Tarn moved to Nia Urban's team by invitation.", "Uma Reed moved to another team by invitation.", "Iva Moss moved to Quay desk by invitation.", "Piers Holt moved to another team."]),
      bubblePl: JSON.stringify(pl.bubble) === JSON.stringify(["Ola Finch: przejście do zespołu Quay desk na zaproszenie (prowadzi: Nia Urban).", "Rob Tarn: przejście na zaproszenie do zespołu, który prowadzi Nia Urban.", "Uma Reed: przejście na zaproszenie do innego zespołu.", "Iva Moss: przejście na zaproszenie do zespołu Quay desk.", "Piers Holt: przejście do innego zespołu."]),
      own: self.due.length === 1 && self.due[0].id === notice && self.rows.length === 1 && Object.keys(self.due[0].moved[0]).sort().join() === "moved,name",
      rows: !!dE && JSON.stringify(en.rows) === JSON.stringify(["Moved " + dE[1] + " \u00b7 to Quay desk", "Moved " + dE[1] + " \u00b7 to Nia Urban's team", "Moved " + dE[1] + " \u00b7 to Quay desk", "Moved " + dE[1] + " \u00b7 to another team", "Moved " + dE[1]]),
      rowsPl: !!dP && JSON.stringify(pl.rows) === JSON.stringify(["Przeniesiono " + dP[1] + " \u00b7 do zespołu Quay desk", "Przeniesiono " + dP[1] + " \u00b7 do zespołu, który prowadzi Nia Urban", "Przeniesiono " + dP[1] + " \u00b7 do zespołu Quay desk", "Przeniesiono " + dP[1] + " \u00b7 do innego zespołu", "Przeniesiono " + dP[1]]),
      waits: en.waits.length === 2 && en.waits[1] === "On another team until they join." && pl.waits[1] === "Do czasu dołączenia w innym zespole.", errors: en.errors + pl.errors === 0 };
    check(Object.values(f).every(Boolean), "tp15 someone who joined another team on an invitation is said to the leader of the team left, in the bubble and on their row, with the new team, its leader, or neither; someone who moved with no invitation, only that they moved to another team; and an invitation to someone on another team says only that, on a line of its own", { f, said });
  },
  async tp16(browser) {
    const { page, errors } = await boot(browser, { lapsed: true });
    const r = await rows(page), st = await statusOf(page), of = (n) => r.find((x) => x.text.indexOf(n) >= 0) || { text: "" };
    await pressRow(page, "Kim Vale"); await W(450);
    const t = await partText(page);
    await page.close();
    const f = { kim: /Signed in/.test(of("Kim Vale").text) && !/Not signed in/.test(of("Kim Vale").text), chip: !/\bold\b/.test(of("Kim Vale").chip), lou: /Not signed in/.test(of("Lou Penn").text),
      counted: st.ok === 6 && st.nosign === 2 && st.older === 2, old: /1 Last seen [^·]* · Etiuda Desk 2\.0\.3 · Not signed in/.test(t), now: /2 Last seen [^·]* · Etiuda Desk 2\.1\.0(?! ·)/.test(t),
      held: /rev 14/.test(t) && !/rev 13/.test(t), errors: errors.length === 0 };
    check(Object.values(f).every(Boolean), "tp16 a person signed in on any computer is signed in, in the row and in Team status; an old computer is marked on its own line, and its older revision is not theirs", { f, st, kim: of("Kim Vale"), t: t.slice(0, 500), errors });
  },
  async tp17(browser) {
    const { page, errors } = await boot(browser, { bare: true, removal: true }), f = {}, seen = {}, K = (c) => "p:" + person(c), team = "t-00000000000000a1";
    const ends = () => page.evaluate(() => !!document.querySelector('#main [data-act="team-end"]'));
    await page.evaluate(() => { window.__rm = []; window.STUDIO.memberRemove = async (...a) => { window.__rm.push(JSON.parse(JSON.stringify(a)));
      const s = JSON.parse(JSON.stringify(window.STUDIO_FACTS)), off = [].concat(a[2]); s.team.roster = s.team.roster.filter((r) => off.indexOf(r.id) < 0); window.STUDIO_FACTS.team.roster = s.team.roster; return Object.assign({ error: null, removed: a[2] }, s); }; });
    await pressRow(page, "Ben Moss"); await W(450); seen.ben = await partText(page);
    await page.evaluate(() => document.querySelector('#main .opart.shown [data-act="member-remove"]').click()); await W(200);
    await coverPress(page); await W(400);
    await tick(page, K("a")); await tick(page, K("d")); await barPress(page, "Remove from team"); await W(200); await coverPress(page); await W(400);
    seen.sent = await page.evaluate(() => window.__rm); seen.left = (await rows(page)).map((r) => r.key); seen.held = await ends();
    await page.evaluate(() => { window.STUDIO_FACTS.team.roster = []; });
    await page.evaluate(() => { window.STUDIO.teams = ((was) => async () => { const r = await was(); r.teams.forEach((t) => { t.teammates = []; }); return r; })(window.STUDIO.teams); document.querySelector('#rail [data-act="home"][data-v="team"]').click(); }); await W(600);
    seen.end = await ends();
    await page.close();
    f.offered = /Remove from team/.test(seen.ben);
    f.sent = seen.sent.length === 2 && seen.sent.every((a) => a[0] === team && a[1] === team && a[3] === true) && [].concat(seen.sent[0][2]).join() === desk(2) && seen.sent[1][2].slice().sort().join() === [desk(0), desk(1), desk(4)].join();
    f.left = seen.left.length === 4 && [K("a"), K("b"), K("d")].every((k) => seen.left.indexOf(k) < 0);
    f.end = !seen.held && seen.end;
    f.errors = errors.length === 0;
    check(Object.values(f).every(Boolean), "tp17 on a team with no catalog Remove is offered and sent as on any other, for one person and for several; End team stands only once nobody is left", { f, seen, errors });
  },
  async tp18(browser) {
    const { page, errors } = await boot(browser, { away: true, removal: true }), f = {}, seen = {}, K = (c) => "p:" + person(c), N = person("5"), O = person("6");
    await page.evaluate((N) => { window.__rm = []; window.__reads = 0; window.__late = 0; const P = window.STUDIO_PEOPLE;
      window.STUDIO.peopleList = async () => { window.__reads++; const was = JSON.parse(JSON.stringify(P)); if (window.__late) await new Promise((r) => setTimeout(r, window.__late)); return was; };
      window.STUDIO.personAdmit = async (d, k) => { const p = P.people.find((x) => x.person === k); P.people = P.people.filter((x) => x !== p); const removal = { computers: 0, scope: "kept", unplace: true, lead: false, admin: false }; P.away.push(Object.assign({ removal }, p)); return { error: null, admitted: k, removal }; };
      window.STUDIO.memberRemove = async (...a) => { window.__rm.push(JSON.parse(JSON.stringify(a))); const off = [].concat(a[2]), F = window.STUDIO_FACTS;
        P.away.filter((x) => off.indexOf(x.person) >= 0).forEach((x) => { P.people.push(Object.assign({ signedIn: "2026-12-01" }, x)); }); P.away = P.away.filter((x) => off.indexOf(x.person) < 0);
        F.team.roster = F.team.roster.filter((r) => off.indexOf(r.id) < 0); return Object.assign({ error: null, removed: a[2] }, JSON.parse(JSON.stringify(F))); }; }, N);
    const row = async (n) => (await rows(page)).find((x) => x.text.indexOf(n) >= 0) || { text: "", key: "" };
    seen.omar = await row("Omar Vance");
    f.named = seen.omar.key === K("6") && /Admitted, no computer yet/.test(seen.omar.text) && !(await row("Nela Baran")).key;
    /* a read is on its way as she is admitted, and answers after the press with the list as it was */
    await page.evaluate(() => { const s = document.querySelector('#main [data-act="tp-set"][data-v="people"]'); if (s && s.getAttribute("aria-expanded") !== "true") s.click(); }); await W(400);
    await page.evaluate(() => { window.__late = 600; document.querySelector('#main [data-act="person-invite-withdraw"]').click(); }); await W(150);
    seen.pressed = await page.evaluate(() => { const b = document.querySelector('#main [data-act="person-admit"]'); if (b) b.click(); window.__late = 0; return !!b; }); await W(150);
    seen.atOnce = await row("Nela Baran"); await W(900);
    seen.nela = await row("Nela Baran"); seen.st = await statusOf(page);
    f.atOnce = seen.pressed && /Admitted, no computer yet/.test(seen.atOnce.text) && /Admitted, no computer yet/.test(seen.nela.text) && seen.st.away === 2;
    await pressRow(page, "Nela Baran"); await W(450); seen.part = await partText(page);
    f.part = /nela@example\.test/.test(seen.part) && /Remove from team/.test(seen.part) && !/Computers with Desk|Last seen|Catalogs on/i.test(seen.part);
    await page.evaluate(() => document.querySelector('#main .opart.shown [data-act="member-remove"]').click()); await W(200);
    seen.asked = await cover(page); await coverPress(page); await W(400);
    seen.one = await page.evaluate(() => window.__rm.slice()); seen.after = await row("Nela Baran");
    seen.offered = await page.evaluate(() => Array.from(document.querySelectorAll('#main [data-person] [data-act="person-admit"]')).map((b) => b.getAttribute("data-v")));
    f.one = /Remove from the team: Nela Baran/.test(seen.asked.title) && /their place in their other team stays/.test(seen.asked.body) && seen.one.length === 1 && seen.one[0][2] === N && !seen.after.key && seen.offered.indexOf(N) >= 0;
    await tick(page, K("6")); await tick(page, K("b")); await barPress(page, "Remove from team"); await W(200); seen.several = await cover(page); await coverPress(page); await W(400);
    seen.two = await page.evaluate(() => window.__rm[1]);
    f.several = !/Computers leaving/.test(seen.several.body) && !!seen.two && seen.two[2].slice().sort().join() === [O, desk(2)].sort().join() && !(await row("Omar Vance")).key && !(await row("Ben Moss")).key;
    f.errors = errors.length === 0;
    await page.close();
    check(Object.values(f).every(Boolean), "tp18 someone on the team with no computer on it is a member's row: at once on Admit, or as the service names them, counted, asked about and removed by their pseudonym alone or with others, and then offered again", { f, seen, errors });
  },
  async tp20(browser) {
    const { page, errors } = await boot(browser, { away: true, removal: true }), f = {}, seen = {}, D = desk(2);
    await page.evaluate((D) => { window.__rm = []; const P = window.STUDIO_PEOPLE, F = window.STUDIO_FACTS; P.unnamed = [D]; window.STUDIO.peopleList = async () => JSON.parse(JSON.stringify(P));
      window.STUDIO.memberRemove = async (d, t, id) => { const off = [].concat(id), wait = window.__wait; window.__rm.push(off); const was = P.away.filter((x) => off.indexOf(x.person) >= 0); P.away = P.away.filter((x) => off.indexOf(x.person) < 0);
        const team = JSON.parse(JSON.stringify(F.team)); if (wait) was.forEach((x) => team.roster.push({ id: "k-" + x.person.slice(0, 16), name: x.name, key: x.person, admitted: true, waiting: true }));
        return Object.assign({ error: null }, JSON.parse(JSON.stringify(F)), { team, removed: wait ? null : off, away: off, unnamed: [{ id: D, name: "Till computer" }] }, wait ? { pending: off } : {}); }; }, D);
    const again = () => page.evaluate(async () => { document.querySelector('#main [data-act="person-invite-withdraw"]').click(); }), row = async () => (await rows(page)).filter((x) => x.text.indexOf("Omar Vance") >= 0);
    await again(); await W(500);
    seen.row = await row(); seen.st = await statusOf(page);
    f.row = seen.row.length === 1 && /Admitted, computer not known/.test(seen.row[0].text) && !/no computer yet/.test(seen.row[0].text) && seen.st.unsure === 1 && !seen.st.away;
    const remove = async () => { await pressRow(page, "Omar Vance"); await W(450); await page.evaluate(() => document.querySelector('#main .opart.shown [data-act="member-remove"]').click()); await W(200); await coverPress(page); await W(500); return page.evaluate(() => document.querySelector("#main").innerText.replace(/\s+/g, " ")); };
    const kept = await page.evaluate(() => JSON.parse(JSON.stringify(window.STUDIO_PEOPLE.away)));
    seen.done = await remove(); seen.gone = await row();
    f.done = !seen.gone.length && /No longer admitted to the team: Omar Vance\. ?Studio does not know whose these computers are: Till computer/.test(seen.done) && !/is no longer on the team/.test(seen.done);
    await page.evaluate((k) => { window.__wait = true; window.STUDIO_PEOPLE.away = k; }, kept);
    await again(); await W(500);
    seen.waiting = await remove(); seen.pend = await row();
    f.waiting = seen.pend.length === 1 && /Removal pending/.test(seen.pend[0].text) && !/no longer on the team|No longer admitted/.test(seen.waiting) && /whose these computers are: Till computer/.test(seen.waiting);
    f.errors = errors.length === 0;
    await page.close();
    check(Object.values(f).every(Boolean), "tp20 where a computer's person is not known, the row of someone with none says the computer is not known, and a removal of them names it; one that waits is one row, pending, and never said done", { f, seen, errors });
  },
  async tp19(browser) {
    const { page, errors } = await boot(browser, {}), f = {}, seen = {};
    await page.evaluate(() => { window.__inv = []; window.STUDIO.personInvite = async (d, a) => { window.__inv.push(a); return { error: null }; }; });
    const read = () => page.evaluate(() => { const row = document.querySelector("#main [data-person-invite-row]"), b = row.querySelector('[data-act="person-invite"]'), l = document.querySelector('#main label[for="tpAddPeople"]'), i = row.querySelector("input"), r = row.getBoundingClientRect(), q = b.getBoundingClientRect();
      return { label: l && l.textContent, button: b.textContent.trim(), glyph: row.querySelector("svg").outerHTML, search: (document.querySelector("#chrome svg") || {}).outerHTML, inside: q.right <= r.right + 0.5 && q.top >= r.top && q.bottom <= r.bottom && i.getBoundingClientRect().right <= q.left, tied: l && l.control === i, focus: document.activeElement === i }; });
    const press = () => page.evaluate(() => document.querySelector('#main [data-person-invite-row] [data-act="person-invite"]').click());
    for (const w of [1440, 900]) { await page.setViewport({ width: w, height: 800 }); await W(200); seen[w] = await read(); }
    await press(); await W(150); seen.empty = await read();
    await page.keyboard.type("kit@example.test"); await press(); await W(300); seen.sent = await page.evaluate(() => window.__inv.slice());
    if (process.env.TP_SHOT) await page.screenshot({ path: process.env.TP_SHOT });
    f.said = [seen[1440], seen[900]].every((x) => x.label === "Add people" && x.button === "Add" && x.tied && x.inside);
    f.empty = seen.empty.focus; f.sent = seen.sent.join() === "kit@example.test"; f.errors = errors.length === 0;
    await page.close();
    check(Object.values(f).every(Boolean), "tp19 the field that adds a person is labelled Add people and has an Add button inside it, which invites the address typed and with nothing typed takes the caret to the field", { f, seen });
  },
};
/* ---- the selection, as a person makes and reads it ---- */
const rowQ = (key, list) => '#main [data-list="' + (list || "members") + '"][data-id="' + key + '"]';
async function tick(page, key, list) { const b = await page.$(rowQ(key, list) + " .cbx"); if (!b) throw new Error("no box on " + key); await b.click(); await W(80); }
async function pressKey(page, key, mod, list) {
  const at = await page.evaluate((v) => { const r = Array.from(document.querySelectorAll("#main .prow, #main .wrow")).find((x) => (x.getAttribute("data-id") || x.getAttribute("data-v")) === v); r.scrollIntoView({ block: "center" });
    const n = (r.querySelector(".pn") || r.querySelector(".t small:last-of-type") || r).getBoundingClientRect(); return { x: n.left + 6, y: n.top + n.height / 2 }; }, key);
  if (mod) await page.keyboard.down(mod);
  await page.mouse.click(at.x, at.y);
  if (mod) await page.keyboard.up(mod);
  await W(80);
}
const picked = (page) => page.evaluate(() => { const of = (l) => Array.from(document.querySelectorAll('#main .sel[data-list="' + l + '"]')).map((r) => r.getAttribute("data-id"));
  return { members: of("members"), waiting: of("waiting"), boxes: document.querySelectorAll("#main [data-list] .cbx.on").length }; });
const barSaid = (page) => page.evaluate(() => { const b = document.querySelector("#bulk:not([hidden])"); return b ? b.innerText.replace(/\s+/g, " ").trim() : ""; });
const barPress = (page, words) => page.evaluate((w) => { const b = Array.from(document.querySelectorAll("#bulk button")).find((x) => x.textContent.replace(/\u00a0/g, " ").trim() === w); if (b) b.click(); return !!b; }, words);
const cover = (page) => page.evaluate(() => { const b = document.querySelector("#scrim:not([hidden]) #dlg, #dlg:not([hidden])"), h = b && b.getClientRects().length ? b.querySelector("h2") : null;
  return { title: h ? h.textContent.replace(/\u00a0/g, " ").trim() : "", body: h ? b.innerText.replace(/\s+/g, " ") : "" }; });
/* The cover's Confirm takes no press for its first second. */
const coverPress = async (page) => (await new Promise((r) => setTimeout(r, 1100)), page.evaluate(() => { const b = document.querySelector('#dlg [data-act="do-member-remove"]'); if (b) b.click(); return !!b; }));
const waited = (page) => page.evaluate(() => { const b = document.querySelector("#main [data-waiting-done]"); return b ? { text: b.innerText.replace(/\s+/g, " ").trim(), states: Array.from(b.querySelectorAll("[data-waiting-one]")).map((x) => x.getAttribute("data-waiting-one") + (x.hasAttribute("data-n") ? " " + x.getAttribute("data-n") : "")),
  again: !!b.querySelector('[data-act="waiting-again"]') } : { text: "", states: [], again: false }; });
/* TEAM_PAGE_SHOTS=<folder> writes the selection's scenes, each in both themes. */
const SHOTS = process.env.TEAM_PAGE_SHOTS || "";
const shot = async (page, name) => { if (SHOTS) for (const theme of ["dark", "light"]) { fs.mkdirSync(SHOTS, { recursive: true }); await page.evaluate((th) => { document.documentElement.setAttribute("data-theme", th);
    const at = document.querySelector("#main [data-waiting-done]") || document.querySelector("#main .sel"); if (at) at.scrollIntoView({ block: "center" }); }, theme);
  await W(500);
  await page.screenshot({ path: path.join(SHOTS, name + "-" + theme + ".png") }); } };

const PLANTS = [
  { mark: "sel-seen", leg: "tp10", rel: "ui/app.js", line: "    const ids = chosenIds(list), shown = null;" },
  { mark: "wait-stop", leg: "tp11", rel: "ui/app.js", line: "        if (false) { r.state = \"unanswered\"; continue; }" },
  { mark: "tp-sel-team", leg: "tp12", rel: "ui/app.js", line: "" },
  { mark: "tp-group", leg: "tp1", rel: "ui/app.js", line: "      const person = \"\";" },
  { mark: "tp-every-computer", leg: "tp2", rel: "ui/app.js", line: "      p.older = !!p.desks[0].older;" },
  { mark: "tp-any-signed", leg: "tp16", rel: "ui/app.js", line: "      p.state = p.desks[p.desks.length - 1].state;" },
  { mark: "tp-filter-act", leg: "tp3", rel: "ui/app.js", line: "      S.tpFilter = v;" },
  { mark: "tp-escape", leg: "tp4", rel: "ui/app.js", line: "    if (false) { e.preventDefault(); tpToggle(key, true); }" },
  { mark: "tp-imp-not", leg: "tp5", rel: "ui/app.js", line: "      const st = u.waiting ? \"wait\" : u.landed ? \"in\" : \"\";" },
  { mark: "tp-tiers", leg: "tp6", rel: "ui/index.html", line: ".opart{display:grid;grid-template-rows:0fr;transition:grid-template-rows 180ms var(--m-ease)} /* the tier written out */" },
  { mark: "tp-stack", leg: "tp7", rel: "ui/index.html", line: "@media not all and (min-width:1px){" },
  { mark: "tp-one-cannot", leg: "tp8", rel: "ui/app.js", line: "  const TP_CANNOT = {};" },
];

async function main() {
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ["--hide-scrollbars", "--no-sandbox"] });
  try {
    for (const id of Object.keys(LEGS)) {
      if (ONLY && ONLY !== id) continue;
      try { await LEGS[id](browser); } catch (e) { check(false, id + " threw: " + String(e && e.message || e).slice(0, 300)); }
    }
  } finally { await browser.close(); }
  if (!ONLY) {
    const { copyPlants } = await import("./plant-copy.mjs");
    copyPlants({ root: ROOT, self: SELF, label: "team-page", onlyVar: "TEAM_PAGE_ONLY", plants: PLANTS, check, skip: (line) => { skipped++; process.stdout.write("  SKIP " + line + "\n"); }, timeout: 240000 });
  }
  process.stdout.write("#counts checks=" + checks + " skipped=" + skipped + " failed=" + fails + "\n");
  process.stdout.write("team-page: " + (checks - fails) + " of " + checks + " held" + (skipped ? ", " + skipped + " skipped" : "") + "\n");
  process.exit(fails ? 1 : 0);
}
main().catch((e) => { process.stderr.write(String(e && e.stack || e) + "\n"); process.exit(2); });
