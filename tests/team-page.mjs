/* THE TEAM PAGE: sentences about the team with the bar that filters it, who waits, one row a person, the settings in sight and the
 * list of teams, in headless Chrome.
 *
 *     node tests/team-page.mjs            TEAM_PAGE_ONLY=<id> runs one check (the plants use it)
 *
 * gate-kind: node
 *
 * Headless Chrome on ui/index.html with window.STUDIO stubbed (no Electron window, no input from outside the page): a press is the
 * element's own click(), a key a KeyboardEvent dispatched in the page. The team is invented: seven people on nine computers.
 *
 *   tp1 one row a person: two computers whose seat certificates name one person are one row, with "Computers with Desk: 2 of 3" and a numbered
 *       line for each; a computer with no certificate is its own row; the bar and its key count people, not computers
 *   tp2 a person is on an older revision when any one of their computers that uses the catalog holds an older one: the row's chip is the
 *       older one's, the key counts them on an older revision, and the opened row's catalog line names the older revision
 *   tp3 a key of the bar pressed filters the members list to those people, the heading reads "K of N" with a chip naming the filter;
 *       pressed again, or the chip's cross pressed, the list is whole again
 *   tp4 one person open at a time: opening another shuts the first; Enter on a focused row opens it, Escape closes it from inside the
 *       opened part with the focus back on the row, and Space selects the row and opens nothing
 *   tp5 the opened row shows only what Studio holds: every name in the desk's Library list with the loaded one marked in use, a personal
 *       catalog loaded with Import (the ask), a working copy with Import (the copy), an ask that waits with Withdraw, a lapsed ask as "not
 *       imported" with Import, and a person not signed in with no catalogs
 *   tp6 the motion: the opened part grows over the motion tiers, and with reduced motion (html.e-still) the change is instant
 *   tp7 at Studio's smallest window, 900 by 560, nothing scrolls sideways, a member's name is whole and a long catalog name fades at its end
 *   tp8 a seat released, no seat free and a refused sign-in are one state, "Cannot sign in": one key counts people (three over four
 *       computers), each row says why beside it, and each person's opened row gives the reason once, in the copywriter's words
 *   tp9 the search bar searches the team's members: the words narrow the rows by name, the heading counts those shown, who was found comes
 *       first, the words are kept across the tab strip and cleared by choosing Team on the left, nothing found is one line; English and Polish
 *  tp10 several members removed as one: the box, Ctrl and Shift select and open nothing; those a filter hides are neither named nor sent;
 *       the question counts what will happen, follows a read of the team that lands under it, and one call carries all their computers
 *  tp11 Admit on several, one after another: the first that gets no answer ends it, and Try again sends it and those after it alone
 *  tp12 one selection on the page: Members or Waiting, Esc lets go, and another team starts with none
 *  tp13 several admitted, the first answer lost and the second never sent: the list read after the run settles the first
 *  tp14 an administrator's changes shown: Show marks every changed row with what was done until the page is left
 *  tp15 someone who joined another team on an invitation, said to the leader of the team left in the bubble and on their row; English and Polish
 *  tp16 a person signed in on one computer is signed in, whatever an old computer of theirs says
 *  tp17 a team with no catalog offers Remove as any other; End team can be pressed only once nobody is left
 *  tp18 someone admitted has a member's row at once with no computer yet, and so does someone the service names: counted, removed alone
 *       or with others by their pseudonym, and then offered again in Add people
 *  tp19 Add people is one button and one field: an address is invited, a pasted list leaves only those not invited, a colleague's name is
 *       picked and admitted, and no free seat is said before anything is confirmed
 *  tp20 where the person of a computer on the team is not known, the row of someone with none says the computer is not known
 *  tp21 each sentence about the team stands only while it is true
 *  tp22 New team asks for the name first, with the usual one written; nothing is made before Confirm
 *  tp23 whoever needs a look comes first, and nothing is written beside a person in order
 *  tp24 Remove from team asks at the button pressed, for one and for several
 *  tp25 every setting stands open with its control in sight
 *  tp26 the list of teams says which one needs something and is searched above eight; a team with no leader says so first and leads an
 *       administrator to the choice
 *
 * WHAT IT CANNOT SEE: how the motion looks to the eye (a frame series is rendered for that, outside this leg) and the real window.
 *  tp30 an invitation's row says its email was sent or not; one not sent is sent again from its row or waits for tomorrow, and copies
 *       the email's own words
 *  tp31 Add people says an email goes; refused domains stay at the field with why, and the other addresses go through
 *  tp36 an opened person's team catalogs lead to their statistics, a personal one does not, and none does where the organisation does not
 *       show people their figures by name; English and Polish
 */
import fs from "node:fs";
import * as Q from "../service/licence/requests.mjs";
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
  /* Two on the current revision and one on an older, and Mia, whose computer has reported nothing unless `heard`. */
  if (o && o.silent) {
    rows.length = 0; uses.length = 0; mates.length = 0;
    add(0, "Ada Lark", { person: person("a"), ago: 1, cat: cur, use: onCat(14) });
    add(1, "Ben Moss", { person: person("b"), ago: 2, cat: old, use: onCat(13) });
    add(17, "Mia Stone", { person: person("7"), ago: 3, cat: o.heard ? cur : null, use: o.heard ? onCat(14) : null });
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
    uses, seats: { signedIn: true, desks: seats, removal, statsPeople: !!(o && o.stats) } };
  const confirms = o && o.waiting && !o.quiet ? [1, 2, 3, 4, 5].map((n) => ({ ask: "c" + n, address: "caller" + n + "@example.test", at: NOW - n * H, claimants: 1 })) : [];
  if (o && o.bare) Object.assign(team, { catalogs: [], project: null, projects: [] });
  const quay = Object.assign({}, proj, { id: "quay", name: CAT2, dir: "C:/studio/quay" });
  const teams = o && o.two ? [team, Object.assign({}, team, { id: "t-00000000000000a2", name: "Quay desk", catalogs: ["quay"], project: quay, projects: [quay] })] : [team];
  if (o && o.gap) team.move = { ended: { old: null, kind: "lapsed" } };
  for (let i = 2; o && o.many && i < o.many; i++) teams.push(Object.assign({}, team, { id: "t-" + i.toString(16).padStart(16, "0"), name: "Desk " + i, teammates: [], move: null }));
  /* Nela signed in and on no team; Omar named on this team by the service, with no computer on it */
  const list = o && o.away ? [{ person: person("5"), name: "Nela Baran", address: "nela@example.test", signedIn: "2026-12-01" }] : [];
  const away = o && o.away ? [{ person: person("6"), name: "Omar Vance", address: "omar@example.test", removal: { computers: 0, scope: "team", lead: false, admin: false } }] : [];
  /* Ada's second computer sent back a copy Studio could not open; Ben's catalog file does not open. */
  if (o && o.shut) {
    Object.assign(uses.find((u) => u.id === desk(1)), { unopened: true, why: { frame: "Stopped at line {N}.", vars: { N: 7 } } });
    Object.assign(uses.find((u) => u.id === desk(2)), { unread: true, kind: "" });
  }
  /* Invitations as the service says their email went: sent, held back, the day's ceiling, failed. */
  const mailed = [["sent", "sent"], ["held", "held"], ["listed", "listed"], ["limit", "limit"], ["failed", "failed"], ["off", "off"], ["unsure", "unsure"]].map(([id, mail]) => ({ invite: id, address: id + "@example.test", at: NOW - 8 * H, mail, mailAt: NOW - 8 * H }))
    .concat({ invite: "declined", address: "declined@example.test", at: NOW - 8 * H, mail: "failed", mailAt: NOW - 8 * H, declined: true });
  if (o && o.again) confirms.splice(2, 3, { ask: "c3", person: person("8"), name: "Iga Moss", address: "iga@example.test", at: NOW - H, again: true });
  if (o && o.pictures) Object.assign(confirms[0], { name: "Cara Voss", person: person("7") });
  if (o && o.made) facts.made = o.made;
  if (o && o.listed) list.push({ person: person("a"), name: "Ada Lark", address: o.listed, signedIn: "2026-12-01" });
  return { pictures: (o && o.pictures) || null, catalogs, teams, facts, people: { people: list, away, mailing: !!(o && o.mailing), mailFrom: o && o.from, invites: o && o.quiet ? [] : o && o.mail ? mailed : [Object.assign({ invite: "i1", address: "new.person@example.test", at: NOW - 8 * H }, o && o.elsewhere ? { elsewhere: true } : {})], confirms } };
}

async function boot(browser, o) {
  const w = Object.assign(world(o), { pl: !!o.pl, due: o.due || [], full: !!o.full }), [vw, vh] = o.size || [1280, 800];
  const page = await browser.newPage();
  await page.setViewport({ width: vw, height: vh });
  /* A leg that measures motion pins the system's reduced-motion setting both ways, since Studio mirrors it (e-system-still) and a
     hosted runner reports "reduce": the moving measure must move whatever the host says. */
  if (typeof o.still === "boolean") await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: o.still ? "reduce" : "no-preference" }]);
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e).slice(0, 300)));
  const lic = { error: null, licence: { status: "active" }, by: "signin", provider: "microsoft", signIn: ["microsoft", "google"], signinOwner: true, checkedAt: NOW };
  if (o.account) lic.accountName = o.account;
  await page.evaluateOnNewDocument((w, lic) => {
    const no = () => {};
    window.__asked = []; window.__on = {}; window.__slow = 0; window.STUDIO_FACTS = w.facts; window.STUDIO_PEOPLE = w.people;
    /* A picture "made" is a 96 by 96 JPEG the page's own engine encodes, as Studio's does. */
    if (w.pictures) for (const k of Object.keys(w.pictures)) if (w.pictures[k] === "made") { const c = document.createElement("canvas"); c.width = c.height = 96; const g = c.getContext("2d");
      g.fillStyle = "#c85a3c"; g.fillRect(0, 0, 96, 96); g.fillStyle = "#f2e4c9"; g.beginPath(); g.arc(48, 40, 22, 0, 7); g.fill(); g.fillRect(20, 66, 56, 30); window.__made = w.pictures[k] = c.toDataURL("image/jpeg", 0.85); }
    window.STUDIO = new Proxy({
      peoplePictures: async (view) => { window.__asked.push("peoplePictures:" + view); return { error: null, pictures: view === "team" ? w.pictures || {} : {} }; },
      host: async () => Object.assign({ version: "0.1.0", tour: { offered: true, taken: true, at: 0 }, signIn: ["microsoft", "google"] }, w.pl ? { lang: "pl" } : {}),
      projects: async () => ({ root: "C:/studio", projects: w.catalogs, sample: "" }), teams: async () => ({ teams: w.teams }),
      desks: async (dir) => (window.__slow && await new Promise((r) => setTimeout(r, window.__slow)), JSON.parse(JSON.stringify(w.teams[1] && (dir === w.teams[1].id || /quay$/.test(dir)) ? Object.assign({}, w.facts, { team: Object.assign({}, w.facts.team, { id: w.teams[1].id, name: w.teams[1].name }) }) : w.facts))), peopleList: async () => JSON.parse(JSON.stringify(w.people)),
      peopleOrders: async () => ({ due: w.due }), peopleOrdersSeen: async (id) => { w.due = w.due.filter((x) => x.id !== id); return {}; },
      archive: async () => ({ editions: ["2026-11-30"] }), licence: async () => Object.assign({}, lic, window.__lic), licenceCheck: async () => lic,
      licenceSeats: async () => (w.full ? { error: null, counts: { held: 5, of: 5 } } : { error: null }),
    }, { get: (t, k) => (k in t ? t[k] : typeof k !== "string" || k === "then" ? undefined : /^on[A-Z]/.test(k) ? (fn) => { window.__on[k] = fn; } : async (...a) => { window.__asked.push(k); return { error: null }; }) });
  }, w, lic);
  await page.goto("file:///" + HTML_FILE.replace(/\\/g, "/"), { waitUntil: "load" });
  await page.waitForFunction(() => !document.querySelector(".e-launch-veil"), { timeout: 10000 }).catch(() => {});
  await page.evaluate(() => { document.body.classList.remove("e-launch", "e-launch-out"); });
  if (o.still) await page.evaluate(() => document.documentElement.classList.add("e-still"));
  await page.evaluate(() => { const a = document.querySelector('#rail [data-act="home"][data-v="team"]'); if (a) a.click(); });
  await page.waitForFunction(() => document.querySelectorAll("#main .tm-members .prow").length > 0, { timeout: 8000 }).catch(() => {});
  await W(200);
  return { page, errors };
}
const rows = (page) => page.evaluate(() => Array.from(document.querySelectorAll("#main .tm-members .prow[data-v]")).map((r) => ({ key: r.getAttribute("data-v"),
  text: r.innerText.replace(/\s+/g, " ").trim(), open: r.classList.contains("open"), chip: (r.querySelector(".cchip") || {}).className || "",
  state: ((r.querySelector(".tm-s") || {}).textContent || "").trim(), address: r.getAttribute("data-address") || "" })));
const statusOf = (page) => page.evaluate(() => Object.fromEntries(Array.from(document.querySelectorAll('#main .tm-key [data-act="tp-filter"]'))
  .map((l) => [l.getAttribute("data-v"), +((l.querySelector("b") || {}).textContent || 0)])));
const pressRow = (page, name) => page.evaluate((name) => { const r = Array.from(document.querySelectorAll('#main [data-act="tp-row"]')).find((x) => x.innerText.indexOf(name) >= 0); if (r) r.click(); return !!r; }, name);
/* Remove from team on a member's own row. */
const pressRemove = (page, name) => page.evaluate((name) => { const b = Array.from(document.querySelectorAll('#main .tm-members .prow [data-act="member-remove"]')).find((x) => x.getAttribute("data-name") === name); if (b) b.click(); return !!b; }, name);
const click = (page, sel) => page.evaluate((sel) => { const b = document.querySelector(sel); if (b) b.click(); return !!b && !b.disabled; }, sel);
/* What the sentences say, by their row's name. */
const said = (page) => page.evaluate(() => Object.fromEntries(Array.from(document.querySelectorAll("#main .tm-state [data-tm]")).map((r) => [r.getAttribute("data-tm"), r.querySelector(".tm-say").textContent.replace(/\u00a0/g, " ").trim()])));
const note = (page) => page.evaluate(() => Array.from(document.querySelectorAll("#main .tm-note")).map((x) => x.textContent.replace(/\u00a0/g, " ")).join(" "));
const bubble = (page) => page.evaluate(() => { const d = document.querySelector("#dlg"); return d && d.getClientRects().length ? d.innerText.replace(/\s+/g, " ") : ""; });
/* Typed into the open Add people bubble as a paste is. */
const addType = (page, text) => page.evaluate((v) => { const t = document.querySelector("#dlg #tmAddText"); t.value = v; t.dispatchEvent(new Event("input", { bubbles: true })); }, text);
const pick = (page, person) => click(page, '#dlg [data-tm-pick="' + person + '"]');
const partText = (page) => page.evaluate(() => { const p = document.querySelector("#main .opart.shown .oin"); return p ? p.innerText.replace(/\s+/g, " ").trim() : ""; });
const partHtml = (page) => page.evaluate(() => { const p = document.querySelector("#main .opart.shown .oin"); return p ? p.innerHTML : ""; });

const LEGS = {
  async tp1(browser) {
    const { page, errors } = await boot(browser, {});
    const r = await rows(page), st = await statusOf(page);
    await pressRow(page, "Ada Lark"); await W(450);
    const t = await partText(page);
    const ada = r.filter((x) => /Ada Lark/.test(x.text)), cleo = r.filter((x) => /Cleo Ng/.test(x.text)), gus = r.filter((x) => /Gustavo/.test(x.text));
    const f = { rows: r.length === 7, ada: ada.length === 1 && ada[0].key === "p:" + "a".repeat(64), cleo: cleo.length === 1 && cleo[0].key === "d:" + desk(3) && /Not signed in/.test(cleo[0].state),
      gus: gus.length === 1, counted: st.ok === 4 && st.older === 1 && st.nosign === 1 && st.waitrm === 1 && Object.values(st).reduce((a, b) => a + b, 0) === 7,
      computers: /Computers with Desk: 2 of 3/.test(t) && /1 Last seen .* Etiuda Desk 2\.1\.0/.test(t) && /2 Last seen .* Etiuda Desk 2\.0\.3/.test(t) && !/Update required/.test(t), errors: errors.length === 0 };
    await page.close();
    check(Object.values(f).every(Boolean), "tp1 one row a person: two computers naming one person are one row, with Computers with Desk: 2 of 3 and a numbered line each; a computer with no certificate is its own row; the bar counts people", { f, r: r.map((x) => x.key), st, t: t.slice(0, 400), errors });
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
    check(Object.values(f).every(Boolean), "tp2 a person with one computer on an older revision is on an older revision: the row's chip, the bar's count, and the opened row's catalog line", { f, st, t: t.slice(0, 500) });
  },
  async tp3(browser) {
    const { page } = await boot(browser, {});
    const all = (await rows(page)).length;
    await page.evaluate(() => document.querySelector('#main [data-act="tp-filter"][data-v="ok"]').click()); await W(150);
    const on = await rows(page), head = await page.evaluate(() => (document.querySelector("#main [data-tp-members] .ch") || {}).innerText || "");
    const lit = await page.evaluate(() => document.querySelector('#main [data-act="tp-filter"][data-v="ok"]').getAttribute("aria-pressed") === "true");
    await page.evaluate(() => document.querySelector('#main [data-act="tp-filter"][data-v="ok"]').click()); await W(150);
    const back = (await rows(page)).length;
    await page.evaluate(() => document.querySelector('#main [data-act="tp-filter"][data-v="older"]').click()); await W(150);
    const older = await rows(page);
    await page.evaluate(() => document.querySelector('#main .tp-flt[data-act="tp-filter"]').click()); await W(150);
    const cleared = (await rows(page)).length;
    const f = { all: all === 7, on: on.length === 4 && on.every((x) => !x.state), head: /4\s+of\s+7/.test(head) && /Signed in/.test(head) && !/Up to date/.test(head), lit, back: back === 7,
      older: older.length === 1 && /Ada Lark/.test(older[0].text), cleared: cleared === 7 };
    await page.close();
    check(Object.values(f).every(Boolean), "tp3 a key of the bar pressed filters the list to those people with K of N and the filter's chip; pressed again, or the chip's cross, the list is whole", { f, head });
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
      benList: /catalogs on this desk/i.test(b.t) && /Harbour replies/.test(b.t) && /Night notes ?personal catalog in use Import/.test(b.t) && /Spare words ?personal catalog · draft Import/.test(b.t),
      benActs: /data-act="desk-import" data-id="k-00000000000a0002">/.test(b.h) && /data-act="desk-import" data-id="k-00000000000a0002" data-ref="c1"/.test(b.h)
        && (b.h.match(/data-act="desk-import"/g) || []).length === 2 && (b.t.match(/in use/g) || []).length === 1,
      danWait: /Late list ?requested.* · arrives.when.their.desk.next.starts in use Withdraw/.test(d.t) && /data-act="catalog-withdraw"/.test(d.h) && !/desk-import/.test(d.h),
      eveNot: /Old list ?personal catalog · not imported in use Import/.test(e.t) && /data-act="desk-import"/.test(e.h),
      cleo: !/catalogs on/i.test(c.t) && !/data-tp-line/.test(c.h),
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
      const main = document.querySelector("#main"), row = Array.from(document.querySelectorAll('#main [data-act="tp-row"]')).find((x) => /Gustavo/.test(x.innerText));
      row.scrollIntoView({ block: "center" });
      const name = row.querySelector(".pn"), chip = row.querySelector(".cchip>span");
      /* Studio cuts no line with an ellipsis: a line that runs out fades at its end (ui/app.js CUT_SEL); a person's name is never cut. */
      const cut = (el) => el.scrollWidth > el.clientWidth + 1 && el.classList.contains("is-cut") && getComputedStyle(el).textOverflow !== "ellipsis";
      const rr = row.getBoundingClientRect();
      const inside = Array.from(row.children).every((c) => { const b = c.getBoundingClientRect(); return !b.width || (b.left >= rr.left - 1 && b.right <= rr.right + 1); });
      return { sideways: main.scrollWidth > main.clientWidth, whole: name.scrollWidth <= name.clientWidth + 1 && name.scrollHeight <= name.clientHeight + 1, chipCut: cut(chip), inside };
    });
    await page.close();
    const f = { noSideways: !out.sideways, name: out.whole, chip: out.chipCut, inside: out.inside };
    check(Object.values(f).every(Boolean), "tp7 at 900 by 560 nothing scrolls sideways, a long member's name stands whole and a long catalog name fades at its end inside the row", { f, out });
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
      words: /Cannot sign in: seat released/.test(word("Hal Dorn")) && /Cannot sign in: no seat free/.test(word("Ivy Lund")) && /Cannot sign in: sign-in refused/.test(word("Jo Kerr")),
      hal: once(opened["Hal Dorn"], FREED) && once(opened["Hal Dorn"], FULL) && !opened["Hal Dorn"].includes(REFUSED),
      ivy: once(opened["Ivy Lund"], FULL) && !opened["Ivy Lund"].includes(FREED), jo: once(opened["Jo Kerr"], REFUSED) && !opened["Jo Kerr"].includes(FULL) };
    check(Object.values(f).every(Boolean), "tp8 a seat released, no seat free and a refused sign-in are one state, Cannot sign in, counted by person on one key of the bar, said beside each, its reason given once in the opened row", { f, st, opened });
  },
  async tp9(browser) {
    const f = {}, seen = {};
    for (const pl of [false, true]) {
      const L = pl ? "pl" : "en";
      const { page, errors } = await boot(browser, { pl });
      const typeBar = async (w) => { await page.evaluate((w) => { const q = document.querySelector("#chrome #q"); q.focus(); q.value = w; q.dispatchEvent(new Event("input", { bubbles: true })); }, w); await W(500); };
      const read = () => page.evaluate(() => ({ ph: (document.querySelector("#chrome #q") || {}).placeholder, value: (document.querySelector("#chrome #q") || {}).value, invite: document.querySelectorAll('#main [data-act="team-add"]').length,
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
      f[L + "Narrows"] = all.length === 7 && ada.length === 1 && /Ada Lark/.test(ada[0].text) && narrowed.count === (pl ? "1\u00a0z\u00a07" : "1\u00a0of\u00a07") && narrowed.invite === 1;
      f[L + "KeptByTabs"] = back.value === "lark" && backRows.length === 1;
      f[L + "ClearedByPlace"] = chosen.value === "" && chosenRows.length === 7;
      f[L + "None"] = nobody.length === 0 && empty.none === (pl ? "Żaden członek zespołu nie pasuje do tego wyszukiwania." : "No team member matches this search.") && empty.invite === 1;
      f[L + "Clean"] = errors.length === 0;
      seen[L] = { idle, narrowed, back, chosen, empty, n: [all.length, ada.length, backRows.length, chosenRows.length, nobody.length], errors };
    }
    check(Object.values(f).every((v) => v === true), "tp9 the bar searches the team's members, saying so: the words narrow the rows and the heading counts those shown, the words"
      + " are kept across the tab strip and cleared by choosing Team on the left, nothing found is one line, Add people stays; English and Polish", { f, seen });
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
    await click(page, '#main [data-act="tm-all"][data-v="confirms"]'); await W(200);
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
    seen.second = await page.evaluate(() => window.__one.slice()); seen.done2 = await waited(page); seen.note = await note(page);
    f.again = seen.second.join() === "c2,c3" && !seen.done2.states.length && /Przyjęto: 3\./.test(seen.note);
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
    for (const [why, words, once, again] of [["slow-down", "zbyt wiele prób", true, true], ["stale", "wskazuje zły czas", true, true], ["no-signin", "nikt nie jest zalogowany", true, true], ["no-seat", "nie jest liderem zespołu z miejscem w licencji", true, false], ["no-team", "Ten katalog nie ma zespołu, więc nikt nie czeka na dołączenie", true, false],
      ["managed", "dział IT", true, false], ["removed", "nie ma już w licencji", false, false], ["odd", "usługa licencji tego nie przyjęła", false, false]]) {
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
      back: !!later["Ben Moss"] && !said(later["Ben Moss"], /Admitted|Taken off|Signed in/), stands: said(later["Ola Finch"], /Admitted/) && said(later["Rob Tarn"], /Taken off/), errors: errors.length === 0 };
    check(Object.values(f).every(Boolean), "tp14 an administrator's changes: Show marks every changed row and says what was done, someone signed in among them, until the page is left; then someone signed in is back to their state, and someone added with no computer signed in or taken off is still said", { f, shown, later });
  },
  async tp15(browser) {
    /* The leader of the team left, and the invitation of the one joined, in both languages; the new team named, by its leader alone, and by neither. The last
       moved with no invitation: his order goes through the book the shell keeps (src/people-orders.mjs), so what it hands the page is what is read here. */
    const T1 = "t-00000000000000a1", notice = T1 + ":5", at = NOW;
    const O = await import("../src/people-orders.mjs"), own = "0".repeat(31) + "5", WHO = { person: person("5"), name: "Piers Holt" };
    /* And one who left the team on her desk two days before this Studio heard it: the day is hers. */
    const went = "0".repeat(31) + "4", LEFT = { person: person("4"), name: "Vera Quin" }, day = at - 2 * 86400000;
    const heard = O.noteSent({}, [Object.assign({ order: own, kind: "off", team: T1, by: "", at, moved: true }, WHO), Object.assign({ order: went, kind: "off", team: T1, by: "", at, left: day }, LEFT)], 5);
    const book = O.noteAnswer(O.noteAnswer(heard, own, "done", at), went, "done", at);
    const self = { due: O.dueOf(book), rows: O.rowsOf(book, T1, { [WHO.person]: { removed: at }, [LEFT.person]: { removed: at } }, at) };
    const seenBy = {};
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
      seenBy[pl ? "pl" : "en"] = Object.assign(got, { errors: errors.length });
    }
    const en = seenBy.en, pl = seenBy.pl, dE = (en.rows[0] || "").match(/^Moved (.+?) \u00b7/), dP = (pl.rows[0] || "").match(/^Przeniesiono (.+?) \u00b7/);
    const f = { bubble: JSON.stringify(en.bubble) === JSON.stringify(["Ola Finch moved to Quay desk, invited by Nia Urban.", "Rob Tarn moved to Nia Urban's team by invitation.", "Uma Reed moved to another team by invitation.", "Iva Moss moved to Quay desk by invitation.", "Piers Holt moved to another team.", "Vera Quin left the team."]),
      bubblePl: JSON.stringify(pl.bubble) === JSON.stringify(["Ola Finch: przejście do zespołu Quay desk na zaproszenie (prowadzi: Nia Urban).", "Rob Tarn: przejście na zaproszenie do zespołu, który prowadzi Nia Urban.", "Uma Reed: przejście na zaproszenie do innego zespołu.", "Iva Moss: przejście na zaproszenie do zespołu Quay desk.", "Piers Holt: przejście do innego zespołu.", "Vera Quin: odejście z zespołu."]),
      own: self.due.length === 1 && self.due[0].id === notice && self.rows.length === 2 && self.rows[1].at === day && Object.keys(self.due[0].moved[0]).sort().join() === "moved,name",
      rows: !!dE && JSON.stringify(en.rows) === JSON.stringify(["Moved " + dE[1] + " \u00b7 to Quay desk", "Moved " + dE[1] + " \u00b7 to Nia Urban's team", "Moved " + dE[1] + " \u00b7 to Quay desk", "Moved " + dE[1] + " \u00b7 to another team", en.rows[4], "Moved " + dE[1]]) && /^Left \S+ \S+/.test(en.rows[4]) && en.rows[4] !== "Left " + dE[1],
      rowsPl: !!dP && JSON.stringify(pl.rows) === JSON.stringify(["Przeniesiono " + dP[1] + " \u00b7 do zespołu Quay desk", "Przeniesiono " + dP[1] + " \u00b7 do zespołu, który prowadzi Nia Urban", "Przeniesiono " + dP[1] + " \u00b7 do zespołu Quay desk", "Przeniesiono " + dP[1] + " \u00b7 do innego zespołu", pl.rows[4], "Przeniesiono " + dP[1]]) && /^Odejście: \S+ \S+/.test(pl.rows[4]),
      waits: en.waits.length === 1 && /· On another team until they join\.$/.test(en.waits[0]) && /· Do czasu dołączenia w innym zespole\.$/.test(pl.waits[0]), errors: en.errors + pl.errors === 0 };
    check(Object.values(f).every(Boolean), "tp15 someone who joined another team on an invitation is said to the leader of the team left, in the bubble and on their row, with the new team, its leader, or neither; someone who moved with no invitation, only that they moved to another team; someone who left the team themselves, that they left and the day they did; and an invitation to someone on another team says only that, after the day it was sent", { f, seenBy });
  },
  async tp16(browser) {
    const { page, errors } = await boot(browser, { lapsed: true });
    const r = await rows(page), st = await statusOf(page), of = (n) => r.find((x) => x.text.indexOf(n) >= 0) || { text: "" };
    await pressRow(page, "Kim Vale"); await W(450);
    const t = await partText(page);
    await page.close();
    const f = { kim: !!of("Kim Vale").key && !of("Kim Vale").state, chip: !/\bold\b/.test(of("Kim Vale").chip), lou: /Not signed in/.test(of("Lou Penn").state),
      counted: st.ok === 5 && st.nosign === 2 && st.older === 1, old: /1 Last seen [^·]* · Etiuda Desk 2\.0\.3 · Not signed in/.test(t), now: /2 Last seen [^·]* · Etiuda Desk 2\.1\.0(?! ·)/.test(t),
      held: /rev 14/.test(t) && !/rev 13/.test(t), errors: errors.length === 0 };
    check(Object.values(f).every(Boolean), "tp16 a person signed in on any computer is signed in, in the row and on the bar; an old computer is marked on its own line, and its older revision is not theirs", { f, st, kim: of("Kim Vale"), t: t.slice(0, 500), errors });
  },
  async tp17(browser) {
    const { page, errors } = await boot(browser, { bare: true, removal: true }), f = {}, seen = {}, K = (c) => "p:" + person(c), team = "t-00000000000000a1";
    const ends = () => page.evaluate(() => { const b = document.querySelector('#main [data-act="team-end"]'); return !!b && !b.disabled; });
    await page.evaluate(() => { window.__rm = []; window.STUDIO.memberRemove = async (...a) => { window.__rm.push(JSON.parse(JSON.stringify(a)));
      const s = JSON.parse(JSON.stringify(window.STUDIO_FACTS)), off = [].concat(a[2]); s.team.roster = s.team.roster.filter((r) => off.indexOf(r.id) < 0); window.STUDIO_FACTS.team.roster = s.team.roster; return Object.assign({ error: null, removed: a[2] }, s); }; });
    seen.ben = (await rows(page)).find((r) => /Ben Moss/.test(r.text)).text;
    await pressRemove(page, "Ben Moss"); await W(200);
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
    check(Object.values(f).every(Boolean), "tp17 on a team with no catalog Remove is offered and sent as on any other, for one person and for several; End team can be pressed only once nobody is left", { f, seen, errors });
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
    f.named = seen.omar.key === K("6") && /Admitted, no computer yet/.test(seen.omar.state) && !(await row("Nela Baran")).key;
    /* a read is on its way as she is admitted, and answers after the press with the list as it was */
    await page.evaluate(() => { window.__late = 600; document.querySelector('#main [data-act="person-invite-withdraw"]').click(); }); await W(150);
    await click(page, '#main [data-act="team-add"]'); await W(200);
    await pick(page, N); await W(100);
    seen.pressed = await click(page, '#dlg [data-act="tm-add-go"]'); await page.evaluate(() => { window.__late = 0; }); await W(150);
    seen.atOnce = await row("Nela Baran"); await W(900);
    seen.nela = await row("Nela Baran"); seen.st = await statusOf(page);
    f.atOnce = seen.pressed && /Admitted, no computer yet/.test(seen.atOnce.text) && /Admitted, no computer yet/.test(seen.nela.text) && seen.st.away === 2;
    f.row = seen.nela.address === "nela@example.test" && /Remove from team/.test(seen.nela.text) && await pressRemove(page, "Nela Baran"); await W(200);
    seen.asked = await cover(page); await coverPress(page); await W(400);
    seen.one = await page.evaluate(() => window.__rm.slice()); seen.after = await row("Nela Baran");
    await click(page, '#main [data-act="team-add"]'); await W(200);
    seen.offered = await page.evaluate(() => Array.from(document.querySelectorAll("#dlg [data-tm-pick]")).map((b) => b.getAttribute("data-tm-pick")));
    await click(page, '#dlg [data-act="cover-close"]'); await W(200);
    f.one = /Remove from the team: Nela Baran/.test(seen.asked.title) && /their place in their other team stays/.test(seen.asked.body) && seen.one.length === 1 && seen.one[0][2] === N && !seen.after.key && seen.offered.indexOf(N) >= 0;
    await tick(page, K("6")); await tick(page, K("b")); await barPress(page, "Remove from team"); await W(200); seen.several = await cover(page); await coverPress(page); await W(400);
    seen.two = await page.evaluate(() => window.__rm[1]);
    f.several = !/Computers leaving/.test(seen.several.body) && !!seen.two && seen.two[2].slice().sort().join() === [O, desk(2)].sort().join() && !(await row("Omar Vance")).key && !(await row("Ben Moss")).key;
    f.errors = errors.length === 0;
    await page.close();
    check(Object.values(f).every(Boolean), "tp18 someone on the team with no computer on it is a member's row: at once on admitting, or as the service names them, counted, asked about and removed by their pseudonym alone or with others, and then offered again", { f, seen, errors });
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
    f.row = seen.row.length === 1 && /Admitted, computer not known/.test(seen.row[0].state) && !/no computer yet/.test(seen.row[0].text) && seen.st.unsure === 1 && !seen.st.away;
    const remove = async () => { await pressRemove(page, "Omar Vance"); await W(200); await coverPress(page); await W(500); return page.evaluate(() => document.querySelector("#main").innerText.replace(/\s+/g, " ")); };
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
    const { page, errors } = await boot(browser, { away: true }), f = {}, seen = {}, N = person("5");
    await page.evaluate((N) => { window.__inv = []; window.__adm = []; const P = window.STUDIO_PEOPLE;
      window.STUDIO.personInvite = async (d, a) => { window.__inv.push(a); return /full/.test(a) ? { error: "x", said: { frame: "Not invited.", why: "seat-full" } } : { error: null }; };
      window.STUDIO.personAdmit = async (d, k) => { window.__adm.push(k); P.people = P.people.filter((x) => x.person !== k); return { error: null, admitted: k }; }; }, N);
    const open = async () => { await click(page, '#main [data-act="team-add"]'); await W(250); };
    seen.buttons = await page.evaluate(() => Array.from(document.querySelectorAll("#main button")).filter((b) => /Add people|Invite|Admit/.test(b.textContent)).map((b) => b.getAttribute("data-act")));
    await open(); seen.empty = await bubble(page);
    f.one = seen.buttons.filter((a) => a === "team-add").length === 1 && /Add people to/.test(seen.empty) && !(await click(page, '#dlg [data-act="tm-add-go"]'));
    await addType(page, "kit@example.test"); await click(page, '#dlg [data-act="tm-add-go"]'); await W(500);
    seen.single = { sent: await page.evaluate(() => window.__inv.slice()), note: await note(page), left: await page.evaluate(() => !!document.querySelector("#main [data-invite-list]")) };
    f.single = seen.single.sent.join() === "kit@example.test" && /Invited: 1\./.test(seen.single.note) && !seen.single.left;
    await open(); await addType(page, "ann@example.test\nfull@example.test\nbo@example.test"); seen.count = await bubble(page);
    await page.evaluate(() => { window.__inv = []; }); await click(page, '#dlg [data-act="tm-add-go"]'); await W(700);
    seen.list = { sent: await page.evaluate(() => window.__inv.slice()), rows: await page.evaluate(() => Array.from(document.querySelectorAll("#main [data-invite-row] b")).map((x) => x.textContent)), note: await note(page) };
    f.list = /To be added: 3/.test(seen.count) && seen.list.sent.length === 3 && seen.list.rows.join() === "full@example.test" && /Invited: 2\./.test(seen.list.note);
    await open(); await addType(page, "nel"); await W(100); await pick(page, N); await W(100);
    await click(page, '#dlg [data-act="tm-add-go"]'); await W(600);
    seen.named = { admitted: await page.evaluate(() => window.__adm.slice()), note: await note(page) };
    f.named = seen.named.admitted.join() === N && /Admitted: 1\./.test(seen.named.note);
    /* the seats taken since the page was read: the bubble reads them as it opens */
    await page.evaluate(() => { window.STUDIO.licenceSeats = async () => ({ error: null, counts: { held: 5, of: 5 } }); });
    await open(); await addType(page, "new@example.test"); seen.none = await bubble(page);
    f.none = /No seat is free, so anyone added now who has no seat joins once one is\./.test(seen.none);
    f.errors = errors.length === 0;
    await page.close();
    check(Object.values(f).every(Boolean), "tp19 Add people is one button: one address is invited, a pasted list leaves only those not invited, a colleague's name is picked and admitted, and no free seat is said before confirming", { f, seen, errors });
  },
  async tp21(browser) {
    const { page, errors } = await boot(browser, { waiting: true }), f = {}, seen = {};
    seen.before = await said(page);
    await page.close();
    const after = await boot(browser, { waiting: true, quiet: true });
    seen.after = await said(after.page);
    await after.page.close();
    const b = seen.before, a = seen.after;
    f.people = /of 7 people/.test(b.people || "") && b.people === a.people;
    f.confirms = /^5 people have accepted/.test(b.confirms || "") && !("confirms" in a);
    f.invites = /^1 invitation has not been accepted/.test(b.invites || "") && !("invites" in a);
    f.catalogs = /^The team receives Harbour replies/.test(a.catalogs || "");
    f.seats = !("seats" in b) && !("seats" in a) && !("leader" in b);
    f.errors = errors.length === 0 && after.errors.length === 0;
    check(Object.values(f).every(Boolean), "tp21 the sentences say who is signed in and up to date, who waits, who has not accepted and what the team receives, each only while it is true", { f, seen });
  },
  async tp22(browser) {
    const { page, errors } = await boot(browser, { account: "Iga Maj" }), f = {}, seen = {};
    await page.evaluate(() => { window.__made = 0; window.STUDIO.teamNew = async () => { window.__made++; return { error: null }; }; });
    await click(page, '#main .tp-head [data-act="team-new"]'); await W(300);
    seen.asked = await page.evaluate(() => ({ value: (document.querySelector("#dlg [data-team-name]") || {}).value || "", made: window.__made }));
    f.asked = /Iga Maj/.test(seen.asked.value) && seen.asked.made === 0;
    await click(page, '#dlg [data-act="do-team-new"]'); await W(400);
    f.made = await page.evaluate(() => window.__made) === 1;
    f.errors = errors.length === 0;
    await page.close();
    check(Object.values(f).every(Boolean), "tp22 New team asks for the name first with the usual one written, and makes nothing before Confirm", { f, seen });
  },
  async tp23(browser) {
    const { page, errors } = await boot(browser, { cannot: true }), f = {};
    const r = await rows(page), at = (n) => r.findIndex((x) => x.text.indexOf(n) >= 0);
    f.order = at("Hal Dorn") === 0 && at("Ivy Lund") === 1 && at("Jo Kerr") === 2 && at("Fay Hart") === 3 && at("Cleo Ng") === 4 && at("Ada Lark") === 5 && at("Ben Moss") === 6;
    f.quiet = r.slice(5).every((x) => !x.state && !/Signed in|Up to date/.test(x.text));
    f.errors = errors.length === 0;
    await page.close();
    check(Object.values(f).every(Boolean), "tp23 whoever needs a look comes first, and nothing is written beside a person in order", { f, r: r.map((x) => x.text.slice(0, 40)) });
  },
  async tp24(browser) {
    const { page, errors } = await boot(browser, { removal: true }), f = {}, seen = {}, K = (c) => "p:" + person(c);
    /* the question and the button that opened it, side by side: the question starts within 40 px of the button */
    const near = (sel) => page.evaluate((sel) => { const b = document.querySelector(sel).getBoundingClientRect(), d = document.querySelector("#dlg").getBoundingClientRect();
      const dy = d.top >= b.bottom ? d.top - b.bottom : b.top - d.bottom, over = Math.min(b.right, d.right) - Math.max(b.left, d.left);
      return { dy: Math.round(dy), over: Math.round(over), b: [Math.round(b.left), Math.round(b.top)], d: [Math.round(d.left), Math.round(d.top)] }; }, sel);
    const mine = '#main .tm-members [data-act="member-remove"][data-name="Ben Moss"]';
    await pressRemove(page, "Ben Moss"); await W(400); seen.one = await near(mine);
    await click(page, '#dlg [data-act="cover-close"]'); await W(300);
    await tick(page, K("a")); await tick(page, K("b")); await barPress(page, "Remove from team"); await W(400); seen.two = await near('#bulk [data-act="sel-act"]');
    f.one = seen.one.dy >= 0 && seen.one.dy < 40 && seen.one.over > 0;
    f.several = seen.two.dy >= 0 && seen.two.dy < 40 && seen.two.over > 0;
    f.errors = errors.length === 0;
    await page.close();
    check(Object.values(f).every(Boolean), "tp24 Remove from team asks at the button pressed, for one and for several", { f, seen });
  },
  async tp25(browser) {
    const { page, errors } = await boot(browser, {}), f = {};
    const sets = await page.evaluate(() => Array.from(document.querySelectorAll("#main [data-tp-settings] .tm-set")).map((x) => ({ name: x.querySelector("b").textContent,
      controls: Array.from(x.querySelectorAll(".c button, .c [role=radio]")).filter((b) => b.getClientRects().length).length, fold: !!x.closest("[aria-expanded=false]") })));
    f.all = sets.length >= 4 && sets.every((x) => x.controls > 0 && !x.fold);
    f.errors = errors.length === 0;
    await page.close();
    check(Object.values(f).every(Boolean), "tp25 every setting of the team stands open with its control in sight", { f, sets });
  },
  async tp26(browser) {
    const { page, errors } = await boot(browser, { many: 10, gap: true }), f = {}, seen = {};
    seen.first = await page.evaluate(() => (document.querySelector("#main .tm-state [data-tm]") || {}).getAttribute("data-tm"));
    f.first = seen.first === "leader";
    await click(page, '#main [data-act="tp-team-menu"]'); await W(200);
    const items = () => page.evaluate(() => Array.from(document.querySelectorAll('#main [data-tp-menu] [data-act="team-tab"]')).filter((b) => b.getClientRects().length).map((b) => b.innerText.replace(/\s+/g, " ")));
    seen.all = await items();
    seen.search = await page.evaluate(() => { const q = document.querySelector("#tmFind"); if (!q) return false; q.value = "desk 7"; q.dispatchEvent(new Event("input", { bubbles: true })); return true; }); await W(100);
    seen.found = await items();
    f.needs = seen.all.length === 9 && /no team leader/.test(seen.all[0]);
    f.search = seen.search && seen.found.length === 1 && /Desk 7/.test(seen.found[0]);
    await click(page, '#main [data-act="tp-team-menu"]'); await W(100);
    f.leads = await click(page, '#main [data-act="tm-leader"]'); await W(400);
    seen.on = await page.evaluate(() => !!document.querySelector('#main [data-act="tm-leader"]'));
    f.leads = f.leads && !seen.on;
    f.errors = errors.length === 0;
    await page.close();
    check(Object.values(f).every(Boolean), "tp26 the list of teams says which one needs something and is searched above eight, and a team with no leader says so first and leads an administrator to the choice", { f, seen, errors });
  },
  async tp27(browser) {
    const { page, errors } = await boot(browser, { shut: true }), f = {}, seen = {};
    const shut = () => page.evaluate(() => Array.from(document.querySelectorAll("#main .opart.shown [data-tp-shut]")).map((x) => ({ id: x.getAttribute("data-tp-shut"),
      pc: (x.querySelector(".pcn") || {}).textContent || "", text: x.textContent.replace(/\u00a0/g, " ") })));
    await pressRow(page, "Ada Lark"); await W(300); seen.ada = await shut();
    await pressRow(page, "Ben Moss"); await W(300); seen.ben = await shut();
    await pressRow(page, "Eve Pike"); await W(300); seen.eve = await shut();
    f.came = seen.ada.length === 1 && seen.ada[0].id === desk(1) && seen.ada[0].pc === "2" && /Stopped at line 7\./.test(seen.ada[0].text);
    f.file = seen.ben.length === 1 && seen.ben[0].id === desk(2) && seen.ben[0].pc === "" && seen.ben[0].text.length > 20;
    f.other = seen.eve.length === 0;
    f.errors = errors.length === 0;
    await page.close();
    check(Object.values(f).every(Boolean), "tp27 a computer whose catalog Studio could not open says so on that person's row, with its number where there are several and what stopped it", { f, seen, errors });
  },
  async tp28(browser) {
    const seen = {}, key = (page) => page.evaluate(() => ((document.querySelector('#main .tm-key [data-v="ok"]') || {}).textContent || "").replace(/\d+$/, "").trim());
    for (const heard of [false, true]) {
      const { page } = await boot(browser, { silent: true, heard });
      seen[heard ? "heard" : "silent"] = { say: (await said(page)).people || "", key: await key(page) };
      await page.close();
    }
    const f = { silent: seen.silent.say === "3 of 3 people are signed in." || seen.silent.say === "All 3 people are signed in.", word: seen.silent.key === "Signed in",
      heard: seen.heard.say === "2 of 3 people are signed in and up to date.", heardWord: seen.heard.key === "Up to date" };
    check(Object.values(f).every(Boolean), "tp28 someone whose computer has reported nothing is not called up to date, in the sentence or on the bar; CONTROL: once it reports the newest revision, both say up to date", { f, seen });
  },
  async tp29(browser) {
    const { page, errors } = await boot(browser, { waiting: true, full: true });
    const seats = (await said(page)).seats || "";
    const pressed = await click(page, '#main [data-act="person-confirm"]'); await W(300);
    const asked = await page.evaluate(() => window.__asked.filter((k) => /confirm|admit/i.test(k)));
    await page.close();
    const f = { full: /^No seat is free: all 5 on the licence are taken\. Only people who already have a seat can join until one is free or added\./.test(seats), pressed, asked: asked.length === 1, errors: errors.length === 0 };
    check(Object.values(f).every(Boolean), "tp29 with no seat free Admit can still be pressed: someone with a seat needs no other", { f, seats, asked });
  },
  async tp30(browser) {
    const { page, errors } = await boot(browser, { mail: true, account: "Jan Kowal" }), f = {}, seen = {};
    const rowsNow = () => page.evaluate(() => Array.from(document.querySelectorAll("#main [data-person-invited]")).map((r) => ({ id: r.getAttribute("data-person-invited"),
      text: r.querySelector(".t small").textContent.replace(/\u00a0/g, " "), why: (r.querySelector(".tm-unsent") || {}).title || "",
      acts: Array.from(r.querySelectorAll(".a button")).map((b) => b.getAttribute("data-act") + (b.disabled ? " off" : "")), lim: (r.querySelector(".tm-lim") || {}).textContent || "" })));
    if (await page.evaluate(() => !!document.querySelector('#main .tm-more [data-act="tm-all"]'))) { await click(page, '#main .tm-more [data-act="tm-all"]'); await W(250); }
    seen.rows = await rowsNow();
    await page.evaluate(() => { const r = document.querySelector("#main [data-person-invited]"); if (r) r.scrollIntoView({ block: "center" }); });
    await shot(page, "tp30-invited");
    const by = (id) => seen.rows.find((r) => r.id === id) || { text: "", acts: [], why: "", lim: "" };
    f.order = seen.rows.map((r) => r.id).join() === "held,listed,limit,failed,sent,off,unsure,declined";
    /* One the person turned down says so and never why, and nothing is sent again. */
    f.declined = /^invited \d[^·]* · declined$/.test(by("declined").text) && by("declined").acts.join() === "person-invite-withdraw";
    /* Where the service emails nobody a row says only when the invitation was made. */
    f.off = /^invited \d/.test(by("off").text) && by("off").acts.join() === "person-invite-withdraw";
    f.unsure = by("unsure").text === by("off").text && by("unsure").acts.join() === "person-invite-withdraw";
    f.sent = /^email sent \d/.test(by("sent").text) && by("sent").acts.join() === "person-invite-withdraw";
    f.unsent = ["held", "failed"].every((id) => by(id).text === "Email not sent" && by(id).acts.join() === "person-invite-again,person-invite-copy,person-invite-withdraw")
      && by("held").why !== "" && !/placeholder/.test(by("held").why) && by("failed").why === "";
    /* The owner's list alone: no email will go, so there is nothing to send again. */
    f.listed = by("listed").text === "Email not sent" && by("listed").why !== "" && !/placeholder/.test(by("listed").why)
      && by("listed").acts.join() === "person-invite-copy,person-invite-withdraw";
    f.limit = by("limit").text === "Email not sent" && /Today's limit is reached\. It can be sent tomorrow\./.test(by("limit").lim.replace(/\u00a0/g, " "))
      && by("limit").acts.join() === "person-invite-copy,person-invite-withdraw";
    await page.evaluate(() => { window.__inv = []; window.__copied = []; const P = window.STUDIO_PEOPLE;
      window.STUDIO.copy = async (t) => { window.__copied.push(t); return { copied: true }; };
      window.STUDIO.personInvite = async (d, a) => { window.__inv.push(a); await new Promise((r) => setTimeout(r, 600));
        P.invites.filter((x) => x.address === a).forEach((x) => { x.mail = "sent"; }); return { error: null }; }; });
    await click(page, '#main [data-person-invited="failed"] [data-act="person-invite-copy"]'); await W(200);
    const { invitationMail } = await import("../service/licence/mail.mjs");
    /* The email's own plain words, without its footer. */
    const team = await page.evaluate(() => window.STUDIO_FACTS.team.name);
    /* A leader sends the copy themselves: its first line is the subject, and it has neither the line on the names nor the sender's address. */
    const copyOf = (bound, address = "failed@example.test") => { const sample = invitationMail({ name: "Jan Kowal", team, address, lang: "en", firm: [], bound });
      return (sample.subject + "." + sample.text.slice(sample.text.indexOf("\n"))).replace("\nBoth names were chosen by the sender, not by Etiuda.", "")
        .split("\n\nPrivacy:")[0].replace(/\u2060/g, ""); };
    const mail = copyOf(false);
    seen.copied = (await page.evaluate(() => window.__copied.slice())).map((t) => t.replace(/\u00a0/g, " "));
    f.copy = seen.copied.length === 1 && seen.copied[0] === mail;
    await click(page, '#main [data-person-invited="failed"] [data-act="person-invite-again"]'); await W(100);
    seen.sending = (await rowsNow()).find((r) => r.id === "failed"); await W(1200);
    seen.after = (await rowsNow()).find((r) => r.id === "failed"); seen.note = await note(page);
    f.again = !!seen.sending && seen.sending.acts[0] === "person-invite-again off" && (await page.evaluate(() => window.__inv.join())) === "failed@example.test"
      && /^email sent /.test(seen.after.text) && seen.after.acts.join() === "person-invite-withdraw" && seen.note === "";
    /* Where the seats follow Entra the email has no line on a leader confirming, and neither has the copy. A second send reads the list again. */
    await page.evaluate(() => { window.__copied = []; window.STUDIO_PEOPLE.managed = true; });
    await click(page, '#main [data-person-invited="held"] [data-act="person-invite-again"]'); await W(1400);
    await click(page, '#main [data-person-invited="limit"] [data-act="person-invite-copy"]'); await W(200);
    seen.followed = (await page.evaluate(() => window.__copied.slice())).map((t) => t.replace(/\u00a0/g, " "));
    f.followed = copyOf(true) !== mail && seen.followed.length === 1 && seen.followed[0] === copyOf(true, "limit@example.test");
    f.errors = errors.length === 0;
    await page.close();
    check(Object.values(f).every(Boolean), "tp30 an invitation's row says its email was sent or not; one not sent stands first, says why where known, is sent again from its row with no message elsewhere or waits for tomorrow, and copies the email's own words", { f, seen, errors });
  },
  async tp31(browser) {
    const quiet = await boot(browser, {}), f = {}, seen = {};
    await click(quiet.page, '#main [data-act="team-add"]'); await W(250);
    seen.quiet = (await bubble(quiet.page)).replace(/\u00a0/g, " ");
    await quiet.page.close();
    f.none = /No email is sent\. The invitation appears in Etiuda Desk when the person signs in with that address\./.test(seen.quiet) && !/gets an email/.test(seen.quiet);
    const { page, errors } = await boot(browser, { mailing: true });
    await page.evaluate(() => { window.__inv = []; window.STUDIO.personInvite = async (d, a) => { window.__inv.push(a);
      return /@elsewhere\.example$/.test(a) ? { error: "x", said: { frame: "{DOMAIN} is not among the domains your organisation allows. The licence's owner can add it in Administration.", vars: { DOMAIN: "elsewhere.example" }, why: "invite-domain" } } : { error: null }; }; });
    await click(page, '#main [data-act="team-add"]'); await W(250);
    seen.open = await bubble(page);
    f.words = /Each person gets an email with the steps\. The invitation waits in Etiuda Desk until they sign in with that address\./.test(seen.open.replace(/\u00a0/g, " ")) && !/No email is sent/.test(seen.open) && !/sign-in address/.test(seen.open);
    const known = await boot(browser, { mailing: true, from: "jan.kowal@example.test" });
    await click(known.page, '#main [data-act="team-add"]'); await W(250);
    seen.from = (await bubble(known.page)).replace(/\u00a0/g, " ");
    await known.page.close();
    f.from = /until they sign in with that address\. The email shows your sign-in address: jan\.kowal@example\.test\./.test(seen.from);
    await addType(page, "ann@example.test\nal@elsewhere.example\nbo@example.test\ncy@elsewhere.example"); await click(page, '#dlg [data-act="tm-add-go"]'); await W(900);
    seen.after = (await bubble(page)).replace(/\u00a0/g, " ");
    await shot(page, "tp31-refused");
    seen.field = await page.evaluate(() => { const t = document.querySelector("#dlg #tmAddText"); return t ? t.value : null; });
    seen.sent = await page.evaluate(() => window.__inv.join());
    seen.listed = await page.evaluate(() => document.querySelectorAll("#main [data-invite-row]").length);
    seen.note = await note(page);
    f.others = seen.sent === "ann@example.test,al@elsewhere.example,bo@example.test,cy@elsewhere.example" && /Invited: 2\./.test(seen.note);
    f.held = seen.field === "al@elsewhere.example\ncy@elsewhere.example" && seen.after.split("elsewhere.example is not among the domains your organisation allows.").length === 2 && seen.listed === 0;
    f.errors = errors.length === 0;
    await page.close();
    /* Another dialog is up by the time the service refuses. */
    const later = await boot(browser, { mailing: true });
    await later.page.evaluate(() => { window.STUDIO.personInvite = async (d, a) => { await new Promise((r) => setTimeout(r, 700));
      return /@elsewhere\.example$/.test(a) ? { error: "x", said: { frame: "{DOMAIN} is not among the domains your organisation allows. The licence's owner can add it in Administration.", vars: { DOMAIN: "elsewhere.example" }, why: "invite-domain" } } : { error: null }; }; });
    await click(later.page, '#main [data-act="team-add"]'); await W(250);
    await addType(later.page, "ann@example.test\nal@elsewhere.example"); await click(later.page, '#dlg [data-act="tm-add-go"]'); await W(100);
    await click(later.page, '#main [data-act="team-add"]'); await W(2000);
    seen.kept = await later.page.evaluate(() => Array.from(document.querySelectorAll("#main [data-invite-row]")).map((r) => r.textContent).join(" | "));
    f.kept = /al@elsewhere\.example/.test(seen.kept);
    await later.page.close();
    check(Object.values(f).every(Boolean), "tp31 Add people says an email goes; a pasted list sends the others and keeps the refused addresses at the field with why, said once", { f, seen, errors });
  },
  async tp32(browser) {
    const { page, errors } = await boot(browser, { mailing: true }), f = {}, seen = {};
    await page.evaluate(() => { window.__inv = []; const P = window.STUDIO_PEOPLE;
      window.STUDIO.personInvite = async (d, a) => { window.__inv.push(a); const mail = /^ann@/.test(a) ? "sent" : "limit";
        P.invites.push({ invite: a, address: a, at: Date.now(), mail, mailAt: Date.now() }); return { error: null, invite: a, mail }; }; });
    await click(page, '#main [data-act="team-add"]'); await W(250);
    await addType(page, "ann@example.test\nbo@example.test\ncy@example.test"); await click(page, '#dlg [data-act="tm-add-go"]'); await W(900);
    if (await page.evaluate(() => !!document.querySelector('#main .tm-more [data-act="tm-all"]'))) { await click(page, '#main .tm-more [data-act="tm-all"]'); await W(250); }
    seen.sent = await page.evaluate(() => window.__inv.join());
    seen.note = await note(page);
    seen.refused = await page.evaluate(() => document.querySelectorAll("#main [data-invite-row]").length);
    seen.rows = await page.evaluate(() => ["bo@example.test", "cy@example.test"].map((id) => { const r = document.querySelector('#main [data-person-invited="' + id + '"]');
      return r ? r.querySelector(".t small").textContent + " / " + ((r.querySelector(".tm-lim") || {}).textContent || "") : ""; }).map((x) => x.replace(/\u00a0/g, " ")));
    f.all = seen.sent === "ann@example.test,bo@example.test,cy@example.test";
    f.counted = /Invited: 1\./.test(seen.note) && seen.refused === 0;
    f.said = seen.rows.join("|") === Array(2).fill("Email not sent / Today's limit is reached. It can be sent tomorrow.").join("|");
    f.errors = errors.length === 0;
    await page.close();
    check(Object.values(f).every(Boolean), "tp32 a pasted address whose email met the day's limit is not counted as invited: its row on the list says the email was not sent and why", { f, seen, errors });
  },
  async tp33(browser) {
    const pictures = { [person("a")]: "made", [person("6")]: "made", [person("7")]: "made", [person("b")]: "https://pictures.test/ben.jpg" };
    const { page, errors } = await boot(browser, { away: true, removal: true, waiting: true, pictures });
    await page.waitForFunction(() => !!document.querySelector("#main .tm-members .pface img"), { timeout: 4000 }).catch(() => {});
    const made = await page.evaluate(() => window.__made || "");
    const faces = await page.evaluate(() => { const face = (el) => { const f = el && el.querySelector(".pface"), img = f && f.querySelector("img"), r = f && f.getBoundingClientRect(), i = img && img.getBoundingClientRect();
      return f ? { src: img ? img.getAttribute("src") : "", said: f.textContent.trim(), size: r.width + "x" + r.height, fills: !!img && i.width === r.width && i.height === r.height && img.naturalWidth === 96, round: !!img && getComputedStyle(img).borderRadius === "50%" } : null; };
      const row = (p) => Array.from(document.querySelectorAll("#main .tm-members .prow[data-v]")).find((r) => r.getAttribute("data-v") === "p:" + p);
      return { ada: face(row("a".repeat(64))), ben: face(row("b".repeat(64))), omar: face(row("6".repeat(64))), join: face(document.querySelector('#main [data-person-confirm="c1"]')),
        nameless: face(document.querySelector('#main [data-person-confirm="c2"]')), img: Array.from(document.querySelectorAll("#main img")).every((x) => /^data:image\/jpeg;base64,/.test(x.getAttribute("src"))) }; });
    /* The shape is the service's, judged as a program sends it: normalised, without what the canvas writes beside the picture. */
    const shaped = !!Q.pictureShape(Q.pictureNormalise(Buffer.from(made.slice(made.indexOf(",") + 1), "base64")) || new Uint8Array(0));
    const shown = (f) => !!f && f.src === made && f.size === "30x30" && f.fills && f.round;
    const f = { shaped, ada: shown(faces.ada), omar: shown(faces.omar), join: shown(faces.join), ben: !!faces.ben && faces.ben.src === "" && faces.ben.said.length > 0 && faces.ben.size === "30x30",
      nameless: faces.nameless === null, data: faces.img, errors: errors.length === 0 };
    await page.close();
    check(Object.values(f).every(Boolean), "tp33 a person the shell hands a picture for shows it, round and the size the initials have, in their row and on a pending join that names them; anyone else, and an address handed in its place, keeps the initials; and a JPEG the page's engine encodes at 96 by 96 is one the service takes", { f, faces: JSON.stringify(faces).slice(0, 600), errors });
  },
  async tp34(browser) {
    /* Someone who left the team and asks to join it again: a group of their own, with the same two acts and no word on an address. */
    const f = {}, seen = {};
    for (const pl of [false, true]) {
      const { page, errors } = await boot(browser, { pl, waiting: true, again: true }), k = pl ? "pl" : "en";
      seen[k] = await page.evaluate(() => ["again", "confirms"].map((g) => { const rows = Array.from(document.querySelectorAll("#main .tm-w")).filter((r) => (g === "again") === (r.getAttribute("data-v") === "c3" || r.getAttribute("data-id") === "c3") && r.querySelector('[data-act="person-confirm"], .cbx') && r.hasAttribute("data-person-confirm"));
        const box = rows.length ? rows[0].closest("[data-tm]") || rows[0].parentElement.parentElement : null; return { rows: rows.length, text: box ? box.textContent.replace(/\s+/g, " ").trim() : "" }; }));
      const [again, unverified] = seen[k];
      f[k] = again.rows === 1 && unverified.rows === 2 && again.text.includes(pl ? "1 osoba, która opuściła zespół, prosi o ponowne dołączenie." : "1 person who left the team has asked to join again.") && !/not verified|niepotwierdzon/.test(again.text) && /iga@example\.test/.test(again.text)
        && !/iga@example\.test/.test(unverified.text) && errors.length === 0;
      if (!pl) { await pressKey(page, "c3", "", "waiting"); seen.acts = await page.evaluate(() => Array.from(document.querySelectorAll('[data-act="person-confirm"], [data-act="person-decline"]')).filter((b) => b.getAttribute("data-v") === "c3").map((b) => b.textContent.trim())); f.acts = seen.acts.join() === "Admit,Decline"; }
      await page.close();
    }
    check(Object.values(f).every(Boolean), "tp34 someone who left the team and asks to join it again waits in a group of their own, with Admit and Decline and nothing about their address", { f, seen });
  },
  async tp35(browser) {
    const f = {}, seen = {}, at = Date.UTC(2025, 11, 21, 12);
    const head = async (o) => {
      const { page, errors } = await boot(browser, o);
      const got = await page.evaluate(() => { const c = document.querySelector("#main [data-tp-settings] > .ch"), m = c && c.querySelector("[data-tp-made]");
        const h = c && c.firstElementChild.getBoundingClientRect(), r = m && m.getBoundingClientRect(), box = c && c.getBoundingClientRect();
        return { said: m ? m.textContent.replace(/\u00a0/g, " ") : null, sameLine: !!r && r.top < h.bottom, fromRight: r ? Math.round(box.right - r.right) : null,
          clash: !!r && r.left < h.left - 1, across: document.documentElement.scrollWidth - window.innerWidth }; });
      await page.evaluate(() => { const c = document.querySelector("#main [data-tp-settings]"); if (c) c.scrollIntoView({ block: "center" }); });
      await shot(page, "made-" + (o.tag || "x"));
      await page.close();
      f.errors = f.errors !== false && errors.length === 0;
      return got;
    };
    seen.listed = await head({ made: { at, by: "ada@example.test" }, listed: "Ada@Example.test", tag: "listed" });
    seen.own = await head({ made: { at, by: "zed@example.test", name: "Zed Vale" } });
    seen.day = await head({ made: { at } });
    seen.by = await head({ made: { by: "boss@example.test" }, tag: "by" });
    seen.none = await head({});
    seen.pl = await head({ made: { at, by: "boss@example.test" }, pl: true, tag: "pl" });
    seen.wide = await head({ made: { at, by: "ada@example.test" }, listed: "ada@example.test", pl: true, size: [900, 560], tag: "narrow-listed" });
    seen.narrow = await head({ made: { at, by: "bartholomew.wisniewski.de.la.fontaine@a-long-company-name.example.test" }, pl: true, size: [900, 560], tag: "narrow" });
    f.listed = seen.listed.said === "Created 21 Dec 2025 by Ada Lark, ada@example.test" && seen.listed.sameLine && seen.listed.fromRight <= 24;
    f.own = seen.own.said === "Created 21 Dec 2025 by Zed Vale, zed@example.test";
    f.day = seen.day.said === "Created 21 Dec 2025";
    f.by = seen.by.said === "Created by boss@example.test";
    f.none = seen.none.said === null;
    f.pl = seen.pl.said === "Utworzono 21 gru 2025 z konta: boss@example.test";
    f.narrow = !!seen.narrow.said && seen.narrow.across <= 0 && !seen.narrow.clash && seen.narrow.fromRight >= 0;
    check(Object.values(f).every(Boolean), "tp35 the head of Team settings says when the team was made and under which account, by what is known", { f, seen });
  },
  async tp36(browser) {
    const seen = {};
    for (const [tag, o] of [["on", { stats: true }], ["pl", { stats: true, pl: true }], ["off", {}]]) {
      const { page, errors } = await boot(browser, o);
      const lines = async (name) => { await pressRow(page, name); await W(400);
        if (name === "Ada Lark") await shot(page, "statistics-" + tag);
        return page.evaluate(() => Array.from(document.querySelectorAll("#main .opart.shown .oin [data-tp-line]")).map((l) => { const b = l.querySelector('[data-act="stats-who-see"]');
          return [l.querySelector("b").textContent, b ? b.textContent.trim() + " " + b.getAttribute("data-dir") + " " + b.getAttribute("data-v").slice(0, 2) : ""]; })); };
      seen[tag] = { ada: await lines("Ada Lark"), ben: await lines("Ben Moss") };
      /* The organisation's choice turned while the page stands. */
      const turned = async (on) => { await page.evaluate((v) => { window.__lic = { statsPeople: v }; window.__on.onLicenceChanged(); }, on); await W(500);
        return page.evaluate(() => document.querySelectorAll('#main .opart.shown [data-act="stats-who-see"]').length); };
      Object.assign(seen[tag], { turned: [await turned(false), await turned(true)].join(), errors: errors.length });
      await page.close();
    }
    /* Ada's two computers hold two revisions of the catalog, a line each. */
    const of = (x, w) => x.ada.filter((l) => l[0] === CAT).length === 2 && x.ada.every((l, i) => l[1] === (w && l[0] === CAT && x.ada.findIndex((o) => o[0] === CAT) === i ? w + " C:/studio/harbour aa" : ""))
      && x.ben.every((l) => l[1] === (w && l[0] === CAT ? w + " C:/studio/harbour bb" : "")) && x.turned === "0,1" && x.errors === 0;
    check(of(seen.on, "Statistics") && of(seen.pl, "Statystyki") && of(seen.off, ""), "tp36 each of an opened person's team catalogs leads once to their statistics, and only where the organisation shows them, at once as that turns", seen);
  },
};
/* ---- the selection, as a person makes and reads it ---- */
const rowQ = (key, list) => '#main [data-list="' + (list || "members") + '"][data-id="' + key + '"]';
async function tick(page, key, list) { const b = await page.$(rowQ(key, list) + " .cbx"); if (!b) throw new Error("no box on " + key); await b.click(); await W(80); }
async function pressKey(page, key, mod, list) {
  const at = await page.evaluate((v) => { const r = Array.from(document.querySelectorAll("#main .prow, #main .tm-w")).find((x) => (x.getAttribute("data-id") || x.getAttribute("data-v")) === v); r.scrollIntoView({ block: "center" });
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
  { mark: "tp-one-cannot", leg: "tp8", rel: "ui/app.js", line: "  const TP_CANNOT = {};" },
  { mark: "tp-shut", leg: "tp27", rel: "ui/team-page.js", line: "    const shut = [];" },
  { mark: "tm-newest", leg: "tp28", rel: "ui/team-page.js", line: "      p.current = true;" },
  { mark: "sp-team-page", leg: "tp36", rel: "ui/team-page.js", line: "    const on = true;" },
  { mark: "tm-order", leg: "tp23", rel: "ui/team-page.js", line: "    const rank = (p) => TM_ORDER[p.state];" },
];

async function main() {
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ["--hide-scrollbars", "--no-sandbox", "--allow-file-access-from-files"] });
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
