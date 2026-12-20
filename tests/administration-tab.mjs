/* THE ADMINISTRATION TAB: the licence's owner sees the organisation as a tree and opens a team's violet bubble to choose its new team
 * leader, in headless Chrome; and the client's reading of the owner's teams (team/list), in node.
 *
 *     node tests/administration-tab.mjs            ADMIN_TAB_ONLY=<id> runs one check (the plants use it)
 *
 * gate-kind: node
 *
 * Headless Chrome on ui/index.html with window.STUDIO stubbed (no Electron window): a press is the element's own click(), a hover a
 * mouseover dispatched on the element. The licence is invented: the owner, four team leaders the owner named, one lead seat not yet
 * proved and one lead the owner did not name.
 *
 *   ad1 Repertoire is the one tab at the start, and the first; the Menu offers Administration, with its key, to a signed-in owner of an
 *       ordinary licence and to no one else, and Keyboard shortcuts lists that key only for them; the Menu's row and the key each open the
 *       tab with its own glyph and a cross after the catalogs, and the cross closes it (MOVED with finding 11 of 16 December: the tab
 *       stood beside Repertoire for good, with no cross); English and Polish
 *   ad2 the small organisation: the licence with its owner under Administrators and its one seat count as one bar, each team as a card with its team
 *       leader, its people by name and its count, a team with no team leader dashed with "No team leader", the heading's Needs a decision strip
 *       naming it, and the team leaders who lead no team on their own shelf
 *   ad3 the large organisation: more teams than the small drawing holds are tiles with a count, they wrap onto a second line, and every
 *       line of tiles, the wrapped one too, hangs from the spine by its own line
 *   ad4 the team's bubble: one violet bubble, offering every team leader on the licence but the team's own (those who lead no team first)
 *       and no one else; a row chosen is marked on with a tick, the line below names them, Confirm is enabled, and no second bubble opens
 *   ad5 Confirm makes the order: pressed, it asks the shell's Change team leader once, for the team and the person chosen, and the team
 *       then shows the change waiting, the bubble staying on it with the waiting line and Withdraw the change, no second bubble
 *   ad6 the curve from the person chosen to the team is one cubic (no straight run, no right angle) leaving the source's facing side and
 *       ending at the team's
 *   ad7 hovering an element the curve partly covers blurs the curve's nearby stretch and turns it translucent, the rest of the curve
 *       unchanged; hovering an element the curve does not cover changes nothing
 *   ad8 the bubble opens to the freest side of what it hangs from: a tile at the left edge of the tiles opens it to the right, one at the
 *       right edge to the left, and one with room at its right but more at its left to the left
 *   ad9 the dark theme: the search field is the theme's own field with its ink, Confirm the pale violet with deep violet ink; the light
 *       theme's field is white
 *   ad10 the client keeps of team/list's answer only what it can read: a team by its id, its team leader by pseudonym or none, its count,
 *       its members by pseudonym with their names; anything else is dropped
 *   ad11 the leaders are team/list's own: with seat/list refused each team keeps its team leader and only a team with none needs a
 *       decision; back on the tab while its teams are being read, the last read shows at once, but no press on a team is taken until
 *       the new read answers: Confirm stands disabled and pressed sends nothing, and a leader chosen meanwhile whom the new read makes
 *       the team's own is chosen no more; under another account the last read is not shown and the tab says it is reading
 *   ad12 the heading counts each person once, however many teams they are on, and marks both counts when more teams stand than are
 *       listed; a name's initials keep a joined emoji whole
 *   ad13 at 900 by 560 in the light theme every team's bubble hangs from a team inside #main's box, a team below the fold or under
 *       the status text's foot band or the strip above, and the picker's second line takes the bubble's dim ink
 *   ad14 a change the service says a team waits on: the card and the tile say "Changing leader", and the team's bubble says whom the team
 *       waits for, with Withdraw the change and no picker, a team with no former leader too
 *   ad15 Withdraw the change asks the shell's Change team leader once, for the team and its former leader, and the team then says the change
 *       was withdrawn and that its leader stays, in that order, once, with no "Changing leader"
 *   ad15b Withdraw the change on a waiting team with no former leader asks Change team leader once for no team leader ("-"), and the team
 *       then says the change was withdrawn and that it still has no team leader
 *   ad16 a change the service says ended without effect: withdrawn or lapsed, then the former leader staying, or the team still with no
 *       leader, together; nothing of where it stands where no name is kept; a team waiting on a newer change shows the wait alone; in the
 *       large drawing the pair is in the team's bubble
 *   ad17 with seat/list refused, as the shell hands it, the licence's panel says its seats could not be read; read, it says nothing of it
 *   ad18 the pointer leaving the window, which the document's root hears as mouseleave, clears the blur near what it was over
 *   ad19 the shell: a team/list or seat/list refusal is handed to the page as its reason, each team no order waits on carries the owner's
 *       reading of an ended change (src/move.mjs endedOf), and Change team leader is one channel, signed over team/leader, open as the
 *       owner's other licence acts are, the owner's list read at once after it
 *   ad20 the client keeps a team's waiting change only whole, and signs Change team leader over requests.mjs teamLeaderBytes, to a
 *       pseudonym or to no team leader ("-"), sending nothing for what is no team id or no pseudonym
 *   ad21 a refused press reads the teams again: a change that ran out meanwhile shows as it is, with no "Changing leader" and no Withdraw
 *       the change left standing, and the refusal is said in the team's bubble
 *   ad22 a press on its way disables its team's Withdraw the change and Confirm: a second press, of either, sends nothing
 *   ad23 an answer touches only its own team's bubble: another team's opened meanwhile keeps its choice, its Confirm and no refusal
 *   ad24 a press the service took whose read of the teams after it was refused shows the press's result beside the line that the teams
 *       could not be read
 *   ad25 a team the service keeps no name for is named by the default drawn from its leader's first name, "Ada's team", and one with no
 *       leader is "Team"; a team the service names keeps that name
 *   ad26 a press that rejects instead of answering ends as a refusal does: the team's Withdraw the change and Confirm enabled again and the
 *       failure said in the team's bubble, with no uncaught error
 *   ad27 several licences: the organisation's name in the heading opens the list of every licence administered, each by name (italic
 *       Organisation not named where none), role and seats; one chosen is asked of the shell once and the heading then names it; with one
 *       licence no list is offered; English and Polish
 *   ad28 waiting: the transfer's new owner carries a line until they open Studio, with Cancel transfer for the owner alone, asked of the
 *       shell once; an address added as co-administrator is a row with the day it lapses and Withdraw, for the owner and a co-administrator,
 *       one another computer typed said as such;
 *       a co-administrator seated nowhere is marked Uses no seat; English and Polish
 *   ad29 lapsed: a note at the head of Administrators for a lapsed transfer, by the person's name, and for a lapsed address, by the address
 *       or, where another computer typed it, by the day it was added, each with Dismiss asked of the shell once by its handle; English and Polish
 *   ad30 no Polish string of these pairs holds a fixed name: every person, address, organisation and day is a slot
 *   ad32 the client signs the search, a co-administrator added by address and by pseudonym, one removed, the transfer and a removal from
 *       the licence over requests.mjs's bytes with the licence named, and reads each answer as the service recorded it (no code kept); the
 *       shell answers each, keeping an address it added for its handle
 *   ad33 the bar takes over Find a person, saying it searches people and teams: asked of the shell once the typing rests, the words' found
 *       page with no crumb above it (MOVED with finding 25: Administration stood as the crumb), the people first by name over team and role, the chosen row with its acts, Remove from licence never
 *       for a co-administrator nor on a licence of the directory's seats, Down from the bar to the first; then the teams whose name, leader
 *       or members match; nothing found is one line; English and Polish
 *   ad33b the found list's rows: Down and Up walk the people from the bar, Enter and a double click show the person's team with the words
 *       gone, a right click chooses the row and opens its menu
 *   ad34 Remove from licence: one bubble hung from its press, what ends and stays, a team leader's team left with none, a refusal said in
 *       the bubble, Confirm asked once and the seats and teams read again; English and Polish
 *   ad35 Add a co-administrator: one bubble hung from the button, the people found but the owner and co-administrators, or an address
 *       typed whole, Confirm asked once by pseudonym or address; English and Polish
 *   ad36 Remove co-administrator: from a co-administrator's row, titled by the person, its press Remove co-administrator; English and Polish
 *   ad37 Transfer ownership: from the owner's own row, for the owner alone, a co-administrator chosen, Confirm asked once; English and Polish
 *   ad39 the Seats heading only over the seats: none where the answer carries no count, drawn with its bar at 0 of 0; English and Polish
 *   ad38 the Administrators card's pending lines (a co-administrator's address, a transfer waiting) wrap under the name, never cut; English and Polish
 *   ad40 Sign out everywhere: on the chosen person's row and from a member's chip on a team card, for the owner and a co-administrator, never on
 *        the owner or the one asking; its bubble, the ordinary licence's words, a refusal said, and
 *        Confirm asks the shell once for the person; English and Polish
 *   ad44 a team leader's act on a co-administrator, refused "administrator" by the service, is said in the designer's words with the person's
 *        name, English and Polish
 *   ad41 the client signs Sign out everywhere (person/signout) for one person with the licence named, sends nothing malformed, and the shell
 *        answers it through the administrator's one act
 *   ad42 Sign out everywhere on a licence of the directory's seats, the page fed the shell's own answers (ad43's): offered its directory
 *        administrator on the row and a member's chip, never Remove; the company licence's words; with a sign-in kept no more, with none the
 *        line that a browser sign-in comes first; each refusal the shell answers said as its own sentence, balanced, the bubble left open;
 *        answered, the bubble closes and the seats are read again; Confirm asks the shell once; English and Polish
 *   ad42b after a press whose kept sign-in the shell dropped as dead and the browser's sign-in answered, the next bubble says first that
 *        Confirm opens a sign-in with the work account; English and Polish
 *   ad43 the shell's own studio:licence-person-signout, loaded under a stand-in Electron with the directory's ways stood in: a kept sign-in
 *        goes the kept way alone and keeps its rotation; each refusal (no role, another company's directory, the token, the directory not
 *        reached, the clock, a sign-in to renew, the licence service not reached, any other) in its own sentence; a dead seal dropped and the
 *        browser's way once; a scope refused keeps the seal; none kept goes the browser's way alone; a second press while a browser sign-in
 *        is open, no provider and no pseudonym refused; the page told whether a sign-in is kept; no seal or token in any answer
 *       (ad33 to ad37 are drawn from tests/fixtures/admin-person-answers.json, read through Studio's own client)
 *   ad31 the client keeps what a person administers, and what an administrator's seat/list adds, only whole; Cancel transfer, Dismiss and
 *       Withdraw are signed over requests.mjs's bytes with the licence the key was opened on; the shell names the licence last chosen on
 *       this computer, else the one owned, else the first
 *   ad45 a seated co-administrator's own view: the owner is the one seat/list marks the owner, and the team leaders offered are those it marks
 *       a leader, a named one who leads no team included, never the co-administrator for being the one signed in
 *   ad46 the shell's own reads for the directory's administrator, signed in with a seat or by the administrator's card: the seats, the find and
 *        the teams asked by Studio's key on the licence the card or the sign-in names, and the chooser told that licence as "directory"
 *   ad47 the directory's administrator who came in by the administrator's card is offered the Administration tab, and finds a person there
 *       (ad33's directory case, ad42, ad42b and ad47 are drawn from tests/fixtures/directory-admin-answers.json, the service's own answers to
 *       a directory administrator, read through Studio's own client)
 *   ad48 a licence whose owner was erased, to a co-administrator: first under Needs a decision one row saying so with Take ownership, the
 *       owner's place reading No owner; the press hangs one bubble from it, titled with the organisation, its body the one for several
 *       co-administrators or for the sole one, ending in Cancel and Confirm; Confirm asks the shell once; the refusal of the second to
 *       confirm said in the bubble with who took it; the others' line, by who took it and the day, with Dismiss asked once by its handle;
 *       English and Polish
 *   ad49 the client signs Take ownership (owner/take) over requests.mjs's bytes with the licence named, and keeps seat/list's notes and
 *       noOwner only whole; the shell answers it through the administrator's one act, saying "owned" with the owner's name and "no-owner"
 *       in the designer's words, English and Polish
 *   ad51 teams with no name of their own are told apart by their leader's full name; two of one leader carry the day each was recorded, where the
 *       service sent it, and nothing where it did not; a search for the leader's surname finds the team; the order is by surname
 *   ad52 a fault answered to Add a co-administrator or Release seat, where the service may have made the act, reads the list again; an ordinary refusal does not
 *   ad50 with team/list refused, no number is a nought: the heading says "not known" for the people and for the teams, the line says the
 *       teams could not be read with Try again, no team leader is listed as leading no team, and Try again reads the teams again
 *   ad70 to ad73 the Administration page, its reads and acts through shell/preload.js and shell/main.js with the service in memory: Release
 *       seats sends exactly the people chosen; Sign out everywhere refused in its second part keeps that part chosen and reads both lists
 *       again; Remove from licence on a team leader reads both lists again on the service's word; Export to Excel writes exactly the
 *       workbook the page built, and the shell refuses what is no workbook or too large
 *   ad74 Change team leader on the page sends make only for someone the page's data says leads no team, and its bubble then says so
 *
 * WHAT IT CANNOT SEE: the real window, the real pointer over the curve or leaving the window, how the blur and the bubble look to the eye,
 * and the real service's answers to the press (tests/licence-service.mjs TL4 holds team/list's waiting team and its put-back). ad43 stands in
 * for the client's directory ways; their own reading of the provider and the service is tests/managed-access.mjs ma9's and sign-in's si165.
 */
import "./reg-stand-on.mjs";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import puppeteer from "puppeteer-core";
import { dropEntry } from "./cache-drop.mjs";
import { clearScratch, dropScratch } from "./scratch.mjs";
import { seatEnv } from "./seated.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const SELF = fileURLToPath(import.meta.url);
const HTML_FILE = path.join(ROOT, "ui", "index.html");
const ONLY = process.env.ADMIN_TAB_ONLY || "";
/* ADMIN_TAB_PLANTS=<mark>[,<mark>...] runs only those plants after the legs: a builder's proof of its own marks, since every plant
   together runs past a gate's wall. */
const PLANTS_ONLY = process.env.ADMIN_TAB_PLANTS ? process.env.ADMIN_TAB_PLANTS.split(",").filter(Boolean) : null;
const CHROME = [process.env.ETIUDA_CHROME, "C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "/usr/bin/google-chrome", "/usr/bin/chromium", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].filter(Boolean).find((p) => fs.existsSync(p));

let checks = 0, fails = 0, skipped = 0;
function check(ok, line, detail) {
  checks++;
  if (ok) process.stdout.write("  ok   " + line + "\n");
  else { fails++; process.stdout.write("  FAIL " + line + (detail ? ": " + JSON.stringify(detail).slice(0, 1200) : "") + "\n"); }
}
const W = (ms) => new Promise((r) => setTimeout(r, ms));
/* The legs that run in node alone, with no browser. */
const NODE_LEGS = new Set(["ad10", "ad19", "ad20", "ad30", "ad31", "ad32", "ad41", "ad43", "ad44", "ad46", "ad49", "ad60", "ad61"]);

/* THE LICENCE: Olga owns it and leads a team herself; Ada and Ben lead teams; Cleo and Dan lead none; Eve's seat is not proved and Finn was
   not named by the owner, so neither may be given a team. Each seat in the shape src/licence-client.mjs seatList hands the page. */
const P = (c) => c.repeat(32);
const OWNER = P("a0"), ADA = P("b1"), BEN = P("b2"), CLEO = P("b3"), DAN = P("b4"), EVE = P("b5"), FINN = P("b6");
const SEATS = [
  { person: OWNER, name: "Olga Nowak", address: "olga@example.test", proved: "2026-11-01", you: true, owner: true, leader: true },
  { person: ADA, name: "Ada Lark", address: "ada@example.test", proved: "2026-11-02", you: false, leader: true },
  { person: BEN, name: "Ben Moss", address: "ben@example.test", proved: "2026-11-02", you: false, leader: true },
  { person: CLEO, name: "Cleo Ng", address: "cleo@example.test", proved: "2026-11-03", you: false, leader: true },
  { person: DAN, name: "Dan Roe", address: "dan@example.test", proved: "2026-11-03", you: false, leader: true },
  { person: EVE, name: "Eve Pike", address: "eve@example.test", proved: null, you: false, leader: true },
  { person: FINN, name: "Finn Hart", address: "finn@example.test", proved: "2026-11-04", you: false, leader: false },
];
const team = (i) => "t-" + (0xab00 + i).toString(16).padStart(16, "0");
const mem = (i, name) => ({ person: (i.toString(16).padStart(2, "0")).repeat(32), name });
const SMALL = [
  { team: team(1), label: "Night shift", lead: ADA, size: 5, members: [mem(0x11, "Greta Ilves"), mem(0x12, "Halina Jorda"), mem(0x13, "Lena Sokol")] },
  { team: team(2), label: "Day shift", lead: null, size: 2, members: [mem(0x21, "Mira Wrona"), mem(0x22, "Niko Zielke")] },
  { team: team(3), label: "Returns", lead: OWNER, size: 1, members: [mem(0x31, "Oskar Falk")] },
];
const LEADS = [ADA, BEN, OWNER, null, ADA, BEN, OWNER, BEN, ADA];
const LARGE = LEADS.map((lead, i) => ({ team: team(0x40 + i), label: "Line " + String.fromCharCode(65 + i), lead, size: 10 + i, members: [] }));

async function boot(browser, o) {
  const [vw, vh] = o.size || [1280, 800];
  const page = await browser.newPage();
  await page.setViewport({ width: vw, height: vh });
  /* The theme follows the system's, as Studio's own default does, so the leg pins the system's either way. */
  await page.emulateMediaFeatures([{ name: "prefers-color-scheme", value: o.dark ? "dark" : "light" }]);
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e).slice(0, 300)));
  const lic = { error: null, licence: { status: "active", org: "Harbour Ltd" }, by: "signin", provider: "microsoft", signIn: ["microsoft", "google"],
    signinOwner: o.owner !== false, signinKept: o.kept !== false, checkedAt: Date.now() };
  if (o.administers) Object.assign(lic, { administers: o.administers, adminLicence: o.adminLicence || o.administers[0].licence });
  /* `o.lic` stands for the rest of the shell's answer, the administrator's card ({by: "admin", admin}) among it. */
  if (o.lic) Object.assign(lic, o.lic);
  /* seat/list and team/list share one rate budget, so the seats may be refused while the teams are read. */
  /* A refusal as the shell hands it on (shell/main.js leadSeatsNow): no seats and the reason. */
  const seats = o.seatsRefused ? { seats: [], reason: "slow-down" } : Object.assign({ ok: true, seats: SEATS, counts: { held: 7, of: 10 } }, o.admin || {}); /* one seat: the licence's one count */
  /* `o.before(page)` runs before the page loads; the channels named in `o.via` go to window.__viaShell, which such a leg exposes. */
  if (o.before) await o.before(page);
  await page.evaluateOnNewDocument((lic, seats, teams0, more, oldName, found, teamsRefused, via) => {
    let teams = teams0;
    window.__teamsRefused = teamsRefused;
    /* Change team leader as the shell answers it, the teams as they then stand: to the team's own leader while a change waits, the change is
       withdrawn; to anyone else, the team waits on the new leader. Each press is kept in window.__pressed. */
    /* window.__holdLeader holds the answer until window.__release(); window.__leaderThrow makes the press reject, as a closed channel
       does; window.__leaderRefuse refuses the press, the teams then read as window.__teamsAfter where set; window.__listRefused takes the press but refuses the read of the teams after it. */
    window.__pressed = [];
    const leader = async (team, to) => {
      window.__pressed.push([team, to]);
      if (window.__holdLeader) await new Promise((res) => { window.__release = res; });
      if (window.__leaderThrow) throw new Error("channel closed");
      if (window.__leaderRefuse) {
        if (window.__teamsAfter) teams = window.__teamsAfter;
        return { error: "The licence service did not accept this, so nothing was changed.", said: null };
      }
      let order = null;
      teams = teams.map((t) => {
        if (t.team !== team) return t;
        const { waiting, ended, ...rest } = t; void ended;
        if (waiting && to === (t.lead || "-")) return Object.assign(rest, { ended: { kind: "withdrawn", old: t.lead ? oldName : null, at: 1 } });
        order = "ab".repeat(16);
        return Object.assign(rest, { waiting: { order, to, name: null, at: 1 } });
      });
      if (window.__listRefused) return { order, teams: [], reason: "slow-down" };
      return { order, teams: JSON.parse(JSON.stringify(teams)), more };
    };
    const no = () => {};
    window.__asked = [];
    /* window.__holdTeams set, team/list does not answer until window.__teamsGo(), so a leg can look at the tab while its teams are being
       read; window.__teamsNow, where set, is the list team/list then answers. */
    window.__holdTeams = false;
    const held = [];
    window.__teamsGo = () => held.splice(0).forEach((go) => go());
    /* The administrator's acts on what waits and lapsed, and the licence chosen, each kept in window.__adm as [act, value]. */
    window.__adm = [];
    /* window.__admRefuse refuses an act as the shell does, with its sentence; window.__finds keeps each search asked. */
    /* window.__shown keeps the licence each act names beside it (ownership 7), as [act, licence]. */
    window.__shown = [];
    const adm = (k) => async (v, shown) => { window.__adm.push([k, v === undefined ? null : v && typeof v === "object" ? JSON.stringify(v) : v]);
      if (k !== "choose") window.__shown.push([k, shown === undefined ? null : shown]);
      if (window.__admRefuse && k !== "choose") return window.__admRefuse === true ? { error: "The licence service did not accept this, so nothing was changed." } : { error: window.__admRefuse, said: Object.assign({ frame: window.__admRefuse, vars: window.__admRefuseVars || {} }, window.__admWhy ? { why: window.__admWhy } : {}) };
      return k === "choose" ? { administers: lic.administers, adminLicence: v } : JSON.parse(JSON.stringify(seats)); };
    window.__finds = [];
    const find = async (q) => { window.__finds.push(q); return JSON.parse(JSON.stringify(found[String(q).toLowerCase()] || found.nobody || { people: [], more: false })); };
    window.STUDIO = new Proxy({
      host: async () => Object.assign({ version: "0.1.0", tour: { offered: true, taken: true, at: 0 }, signIn: ["microsoft", "google"] }, lic.__pl ? { lang: "pl" } : {}),
      licenceChoose: adm("choose"), licenceTransferCancel: adm("cancel"), licenceLapseDismiss: adm("dismiss"), licenceCoadminWithdraw: adm("withdraw"),
      licenceSeatFree: adm("release"), licenceSeatFind: find, licenceCoadminAdd: adm("co-add"), licenceCoadminRemove: adm("co-remove"), licenceTransfer: adm("transfer"), licencePersonRemove: adm("remove"),
      licenceTake: adm("take"),
      /* `window.__signout` holds the shell's own answers to Sign out everywhere, handed back one per press (ad42). */
      licencePersonSignout: (v) => (Array.isArray(window.__signout) && window.__signout.length
        ? (window.__adm.push(["signout", v]), Promise.resolve(window.__signout.shift())) : adm("signout")(v)),
      projects: async () => ({ root: "C:/studio", projects: [], sample: "" }), teams: async () => ({ teams: [] }),
      /* `window.__licKept` stands for the shell's answer after a press dropped a dead sign-in (ad42). */
      licence: async () => Object.assign({}, lic, window.__licNow || {}, window.__licKept === undefined ? {} : { signinKept: window.__licKept }), licenceCheck: async () => lic, licenceSeats: async () => JSON.parse(JSON.stringify(seats)),
      licenceTeams: () => { if (window.__teamsRefused) return Promise.resolve({ teams: [], reason: "slow-down" });
        const answer = () => ({ teams: JSON.parse(JSON.stringify(window.__teamsNow || teams)), more });
        return window.__holdTeams ? new Promise((res) => held.push(() => res(answer()))) : Promise.resolve(answer()); },
      /* window.__licNow, where set, is laid over the licence the shell answers, and window.__licChanged(), the shell's signal, reads it again. */
      onLicenceChanged: (fn) => { window.__licChanged = fn; },
      licenceTeamLeader: leader,
    }, { get: (t, k) => (via.indexOf(k) >= 0 ? (...a) => { window.__asked.push(k);
      /* Bytes cross to node as a list, kept here as the page handed them. */
      return window.__viaShell(k, ...a.map((x) => (x instanceof Uint8Array ? (window.__handed = Array.from(x), { u8: window.__handed }) : x))); } : k in t ? (...a) => { window.__asked.push(k); return t[k](...a); } : typeof k !== "string" || k === "then" ? undefined
      : /^on[A-Z]/.test(k) ? no : async () => { window.__asked.push(k); return { error: null }; }) });
  }, Object.assign({}, lic, o.pl ? { __pl: true } : {}), o.seats || seats, o.teams || SMALL, o.more === true, "Ada Lark", o.found || {}, o.teamsRefused === true, o.via || []);
  await page.goto("file:///" + HTML_FILE.replace(/\\/g, "/"), { waitUntil: "load" });
  await page.waitForFunction(() => !document.querySelector(".e-launch-veil"), { timeout: 10000 }).catch(() => {});
  await page.evaluate(() => { document.body.classList.remove("e-launch", "e-launch-out"); });
  await page.waitForFunction(() => !!document.querySelector('#tabs [data-act="to-projects"]'), { timeout: 8000 }).catch(() => {});
  await W(150);
  if (o.go !== false) {
    /* Administration opens from the Menu (finding 11 of 16 December), its tab pressed where it is already open. */
    await page.evaluate(() => { const a = document.querySelector('#tabs [data-act="to-admin"]'); if (a) { a.click(); return; }
      document.querySelector("#btnMenu").click(); const m = document.querySelector('#menuList [data-act="to-admin"]'); if (m) m.click(); });
    await page.waitForFunction(() => document.querySelectorAll("#main .team-card, #main .ax-tile").length > 0, { timeout: 8000 }).catch(() => {});
    await W(250);
  }
  return { page, errors };
}
const press = (page, sel) => page.evaluate((sel) => { const el = document.querySelector(sel); if (el) el.click(); return !!el; }, sel);
/* Opens a team's bubble and waits for the bubble module to hang it. */
async function openTeam(page, id) {
  const ok = await press(page, '#main [data-act="adm-open"][data-v="' + id + '"]');
  await page.waitForFunction(() => { const b = document.querySelector("#admBub"); return b && b.getAttribute("data-side") !== "none"; }, { timeout: 5000 }).catch(() => {});
  await W(120);
  return ok;
}
async function pick(page, person) {
  const ok = await press(page, '#admBub [data-act="adm-pick"][data-v="' + person + '"]');
  await page.waitForFunction(() => !!document.querySelector("#admWire [data-adm-curve]"), { timeout: 5000 }).catch(() => {});
  await W(120);
  return ok;
}

const LEGS = {
  async ad1(browser) {
    const f = {}, seen = {};
    const tabsOf = (page) => page.evaluate(() => Array.from(document.querySelectorAll('#tabs .tab:not([data-act="new-tab"])')).map((t) => ({ act: t.getAttribute("data-act"),
      text: t.textContent.trim(), glyph: !!t.querySelector("svg"), cross: !!t.querySelector('.x[data-act="close-screen"]') })));
    const menuOf = (page) => page.evaluate(() => { document.querySelector("#btnMenu").click();
      const rows = Array.from(document.querySelectorAll("#menuList [role=menuitem]")).map((r) => ({ act: r.getAttribute("data-act"), text: r.textContent.trim() }));
      document.querySelector("#btnMenu").click(); return rows; });
    /* Keyboard shortcuts, by the same press the Menu's Settings row makes */
    const toKeys = async (page) => { await page.evaluate(() => { const r = document.createElement("button"); r.setAttribute("data-act", "to-screen");
      r.setAttribute("data-v", "settings"); document.body.appendChild(r); r.click(); r.remove(); }); await W(300);
      await page.evaluate(() => { const a = document.querySelector('.sx-nav a[data-act="sx-sec"][data-v="keys"]'); if (a) a.click(); }); await W(300); };
    for (const pl of [false, true]) {
      const L = pl ? "pl" : "en", name = pl ? "Administracja" : "Administration";
      const own = await boot(browser, { go: false, pl });
      const start = await tabsOf(own.page), menu = await menuOf(own.page);
      /* by the Menu's row */
      await own.page.evaluate(() => { document.querySelector("#btnMenu").click(); document.querySelector('#menuList [data-act="to-admin"]').click(); });
      await W(400);
      const opened = await tabsOf(own.page), onAdmin = await own.page.evaluate(() => !!document.querySelector("#admRoot"));
      /* the cross closes it */
      await own.page.evaluate(() => { const x = document.querySelector('#tabs [data-act="to-admin"] .x[data-act="close-screen"]'); if (x) x.click(); });
      await W(400);
      const closed = await tabsOf(own.page);
      /* by its key */
      await own.page.keyboard.down("Control"); await own.page.keyboard.down("Shift"); await own.page.keyboard.press("KeyA");
      await own.page.keyboard.up("Shift"); await own.page.keyboard.up("Control");
      await W(400);
      const keyed = await tabsOf(own.page), keyedOn = await own.page.evaluate(() => !!document.querySelector("#admRoot"));
      await toKeys(own.page);
      const keysRow = await own.page.evaluate(() => !!document.querySelector('#sxPage [data-bind="administration"]'));
      await own.page.close();
      const not = await boot(browser, { go: false, owner: false, pl });
      const tabsNot = await tabsOf(not.page), menuNot = await menuOf(not.page);
      await not.page.keyboard.down("Control"); await not.page.keyboard.down("Shift"); await not.page.keyboard.press("KeyA");
      await not.page.keyboard.up("Shift"); await not.page.keyboard.up("Control");
      await W(300);
      const tabsNotKeyed = await tabsOf(not.page);
      await toKeys(not.page);
      const keysRowNot = await not.page.evaluate(() => !!document.querySelector('#sxPage [data-bind="administration"]'));
      const keysRowsNot = await not.page.evaluate(() => document.querySelectorAll('#sxPage [data-bind]').length);
      await not.page.close();
      const adm = (ts) => ts.filter((t) => t.act === "to-admin");
      const row = menu.find((r) => r.act === "to-admin");
      f[L + "Start"] = start.length === 1 && start[0].act === "to-projects" && adm(start).length === 0;
      f[L + "Menu"] = !!row && row.text.indexOf(name) === 0 && /Ctrl\+Shift\+A/.test(row.text) && menu[0].act === "settings" && menu[1].act === "to-admin";
      f[L + "Opened"] = onAdmin && opened[0].act === "to-projects" && adm(opened).length === 1 && adm(opened)[0].text === name && adm(opened)[0].glyph && adm(opened)[0].cross
        && opened.indexOf(adm(opened)[0]) > 0;
      f[L + "Closed"] = adm(closed).length === 0;
      f[L + "Keyed"] = keyedOn && adm(keyed).length === 1;
      f[L + "KeysRow"] = keysRow && !keysRowNot && keysRowsNot > 0;
      f[L + "NotOffered"] = tabsNot.length === 1 && adm(tabsNot).length === 0 && !menuNot.some((r) => r.act === "to-admin") && adm(tabsNotKeyed).length === 0;
      f[L + "Clean"] = own.errors.length === 0 && not.errors.length === 0;
      seen[L] = { start, menu, opened, onAdmin, closed, keyed, keyedOn, keysRow, tabsNot, menuNot, tabsNotKeyed, keysRowNot, e: own.errors.concat(not.errors) };
    }
    check(Object.values(f).every(Boolean), "ad1 Repertoire is the one tab at the start; the Menu offers Administration with its key to an owner and to no one else, and"
      + " Keyboard shortcuts lists the key only for them; the Menu's row and the key open the tab with its glyph and a cross, and the cross closes it;"
      + " English and Polish", { f, seen });
  },
  async ad2(browser) {
    const { page, errors } = await boot(browser, {});
    const out = await page.evaluate(() => {
      const t = (el) => (el ? Array.from(el.querySelectorAll(".pc-lbl, b, small, .nm, .mono, button, .gapchip, .more, .sl-h span")).filter((x) => !x.querySelector(".pc-lbl, b, small, .nm, .mono, .sl-h span"))
        .map((x) => x.textContent.trim()).join(" ").replace(/\s+/g, " ") : "");
      const card = (id) => document.querySelector('#main .team-card[data-team="' + id + '"]');
      return { root: t(document.querySelector("#admRoot")), bars: document.querySelectorAll("#admRoot .seatline").length,
        night: t(card("t-000000000000ab01")), day: t(card("t-000000000000ab02")), dayGap: card("t-000000000000ab02").classList.contains("ax-gap"),
        chips: document.querySelectorAll('#main .team-card[data-team="t-000000000000ab01"] .ax-pchip:not(.more)').length,
        needs: t(document.querySelector("#main [data-adm-needs]")), bench: t(document.querySelector("#main [data-adm-bench]")),
        head: document.querySelector("#main .adm-head h2").textContent, lede: document.querySelector("#main .adm-head .lede").textContent.replace(/ /g, " ") };
    });
    await page.close();
    const f = { root: /Harbour Ltd/.test(out.root) && /Administrators Olga Nowak Owner/.test(out.root) && /Seats 7 of 10/.test(out.root) && !/Desk seats|Team leader seats/.test(out.root) && out.bars === 1,
      night: /Ada Lark/.test(out.night) && /Greta Ilves/.test(out.night) && /Lena Sokol/.test(out.night) && /members: 5/.test(out.night) && /more: 2/.test(out.night) && out.chips === 3,
      day: out.dayGap && /No team leader/.test(out.day) && /Mira Wrona/.test(out.day), needs: /Needs a decision/.test(out.needs) && /Day shift has no team leader/.test(out.needs),
      bench: /Cleo Ng/.test(out.bench) && /Dan Roe/.test(out.bench) && !/Ada Lark|Eve Pike|Finn Hart/.test(out.bench),
      head: out.head === "Harbour Ltd" && /team members: 8 · teams: 3/.test(out.lede), clean: errors.length === 0 };
    check(Object.values(f).every(Boolean), "ad2 the small organisation draws the licence, each team with its team leader, its people and its count, the team with none dashed and named under Needs a decision, and the free team leaders on their shelf", { f, out, errors });
  },
  async ad3(browser) {
    const { page, errors } = await boot(browser, { teams: LARGE });
    const out = await page.evaluate(() => {
      const tiles = Array.from(document.querySelectorAll("#main .ax-tile"));
      const O = document.querySelector("#admOrg").getBoundingClientRect();
      const tops = [...new Set(tiles.map((t) => Math.round(t.getBoundingClientRect().top)))].sort((a, b) => a - b);
      const firstOf = tops.map((y) => tiles.find((t) => Math.round(t.getBoundingClientRect().top) === y).getBoundingClientRect());
      /* Each line of tiles is reached when some wire path starts or ends at its first tile's left edge, at its middle. */
      const ends = Array.from(document.querySelectorAll("#admWires path.w")).flatMap((p) => [p.getPointAtLength(0), p.getPointAtLength(p.getTotalLength())].map((e) => [e.x + O.left, e.y + O.top]));
      const reached = firstOf.map((r) => ends.some(([x, y]) => Math.abs(x - r.left) < 1.5 && Math.abs(y - (r.top + r.height / 2)) < 1.5));
      return { n: tiles.length, cards: document.querySelectorAll("#main .team-card").length, lines: tops.length, reached,
        count: (tiles[0] && tiles[0].querySelector(".ax-n") || {}).textContent, gap: tiles.filter((t) => t.classList.contains("ax-gap")).length };
    });
    await page.close();
    const f = { tiles: out.n === 9 && out.cards === 0 && out.count === "10" && out.gap === 1, wraps: out.lines >= 2, everyLine: out.reached.length >= 2 && out.reached.every(Boolean), clean: errors.length === 0 };
    check(Object.values(f).every(Boolean), "ad3 the large organisation is tiles with a count, wrapping, and every line of tiles, the wrapped one too, hangs from the spine by its own line", { f, out, errors });
  },
  async ad4(browser) {
    const { page, errors } = await boot(browser, {});
    await openTeam(page, "t-000000000000ab01");
    const before = await page.evaluate(() => ({ rows: Array.from(document.querySelectorAll('#admBub [data-act="adm-pick"]')).map((r) => r.getAttribute("data-v")),
      confirm: document.querySelector('#admBub [data-act="adm-confirm"]').disabled, head: document.querySelector("#admBub h3").textContent }));
    await pick(page, "b3".repeat(32));
    const after = await page.evaluate(() => {
      const on = Array.from(document.querySelectorAll("#admBub li.on"));
      const bub = document.querySelector("#admBub"), cs = getComputedStyle(bub), root = getComputedStyle(document.documentElement);
      return { on: on.map((r) => r.getAttribute("data-v")), tick: !!(on[0] && on[0].querySelector("svg.tick")), out: (document.querySelector("#admBub [data-adm-out]") || {}).textContent || "",
        confirm: document.querySelector('#admBub [data-act="adm-confirm"]').disabled, violet: cs.backgroundColor, bubToken: root.getPropertyValue("--bub").trim(),
        shown: Array.from(document.querySelectorAll(".bub")).filter((b) => { const c = getComputedStyle(b); return b.getBoundingClientRect().width > 0 && c.display !== "none" && c.visibility !== "hidden"; }).length };
    });
    await page.close();
    const hex = (h) => { const m = /^#?([0-9a-f]{6})$/i.exec(h); return m ? "rgb(" + [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16)).join(", ") + ")" : h; };
    const want = [BEN, CLEO, DAN, OWNER];
    const f = { head: before.head === "Change the team leader of Night shift", every: before.rows.length === 4 && want.every((p) => before.rows.indexOf(p) >= 0),
      notOwn: before.rows.indexOf(ADA) < 0 && before.rows.indexOf(EVE) < 0 && before.rows.indexOf(FINN) < 0, freeFirst: before.rows.slice(0, 3).join() === [BEN, CLEO, DAN].join() && before.rows[3] === OWNER,
      disabled: before.confirm === true, chosen: after.on.length === 1 && after.on[0] === CLEO && after.tick, out: /^Cleo Ng becomes team leader once their Studio takes the team over\.$/.test(after.out),
      enabled: after.confirm === false, one: after.shown === 1, violet: after.violet === hex(after.bubToken), clean: errors.length === 0 };
    check(Object.values(f).every(Boolean), "ad4 one violet bubble offers every team leader but the team's own, free ones first, and the row chosen is marked on with a tick, named below, with Confirm enabled", { f, before, after, errors });
  },
  async ad5(browser) {
    const { page, errors } = await boot(browser, {});
    await openTeam(page, "t-000000000000ab01");
    await pick(page, "b4".repeat(32));
    const was = await page.evaluate(() => window.__asked.length);
    await press(page, '#admBub [data-act="adm-confirm"]');
    await W(300);
    const now = await page.evaluate(() => ({ asked: window.__asked.slice(), pressed: window.__pressed.slice(),
      mark: (document.querySelector('#main .team-card[data-team="t-000000000000ab01"] [data-adm-changing]') || {}).textContent || "",
      marks: document.querySelectorAll("#main [data-adm-changing]").length, open: (document.querySelector('#main [data-adm-anchor][aria-expanded="true"]') || { getAttribute: () => "" }).getAttribute("data-adm-anchor"),
      waiting: (document.querySelector("#admBub [data-adm-waiting]") || {}).textContent || "", withdraw: (document.querySelector('#admBub [data-act="adm-withdraw"]') || {}).textContent || "",
      rows: document.querySelectorAll("#admBub .vb-list li").length, confirm: !!document.querySelector('#admBub [data-act="adm-confirm"]'), bubbles: document.querySelectorAll(".bub.adm-bub").length }));
    await page.close();
    const added = now.asked.slice(was);
    const f = { once: added.filter((k) => k === "licenceTeamLeader").length === 1 && JSON.stringify(now.pressed) === JSON.stringify([["t-000000000000ab01", DAN]]),
      mark: now.mark === "Changing leader" && now.marks === 1, stays: now.open === "t-000000000000ab01" && now.bubbles === 1,
      waiting: now.waiting === "Waiting for Dan Roe to take the team over." && now.withdraw === "Withdraw the change" && now.rows === 0 && !now.confirm, clean: errors.length === 0 };
    check(Object.values(f).every(Boolean), "ad5 Confirm asks the shell's Change team leader once for the team and the person chosen, and the team then shows the change waiting in the same bubble", { f, now, added, errors });
  },
  async ad6(browser) {
    const { page, errors } = await boot(browser, {});
    await openTeam(page, "t-000000000000ab01");
    await pick(page, "b3".repeat(32));
    const out = await page.evaluate(() => {
      const p = document.querySelector("#admWire [data-adm-curve]");
      if (!p) return { none: true };
      const A = document.querySelector('#main [data-bench="' + "b3".repeat(32) + '"]').getBoundingClientRect();
      const B = document.querySelector('#main .team-card[data-team="t-000000000000ab01"] .tc-l').getBoundingClientRect();
      const L = p.getTotalLength(), s = p.getPointAtLength(0), e = p.getPointAtLength(L);
      /* The turn along the curve, sampled: a right angle is a turn of about 90 degrees within a few pixels. */
      let sharpest = 0, prev = null;
      for (let i = 1; i <= 80; i++) {
        const a = p.getPointAtLength(L * (i - 1) / 80), b = p.getPointAtLength(L * i / 80), ang = Math.atan2(b.y - a.y, b.x - a.x);
        if (prev !== null) { let d = Math.abs(ang - prev); if (d > Math.PI) d = 2 * Math.PI - d; sharpest = Math.max(sharpest, d); }
        prev = ang;
      }
      return { d: p.getAttribute("d"), s: [s.x, s.y], e: [e.x, e.y], A: [A.right, A.top + A.height / 2], B: [B.left, B.top + B.height / 2], sharpest };
    });
    await page.close();
    const near = (u, v) => Math.abs(u[0] - v[0]) < 1.5 && Math.abs(u[1] - v[1]) < 1.5;
    const f = { drawn: !out.none, cubic: /^M[-\d.e ]+C[-\d.e ]+$/.test(out.d || "") && !/[HVLQA]/.test(out.d || ""), from: !out.none && near(out.s, out.A), to: !out.none && near(out.e, out.B),
      noCorner: out.sharpest < 0.6, clean: errors.length === 0 };
    check(Object.values(f).every(Boolean), "ad6 the curve from the person chosen to the team is one cubic from the source's facing side to the team's, with no right angle", { f, out, errors });
  },
  async ad7(browser) {
    const { page, errors } = await boot(browser, { teams: LARGE });
    const last = LARGE[LARGE.length - 1].team;
    await openTeam(page, last);
    await pick(page, "b3".repeat(32));
    const out = await page.evaluate((last) => {
      const p = document.querySelector("#admWire [data-adm-curve]");
      if (!p) return { none: true };
      const L = p.getTotalLength(), pts = [];
      for (let i = 2; i <= 78; i++) { const q = p.getPointAtLength(L * i / 80); pts.push([q.x, q.y]); }
      const tiles = Array.from(document.querySelectorAll("#main .ax-tile")).filter((t) => t.getAttribute("data-team") !== last);
      const inside = (t) => { const r = t.getBoundingClientRect(); return pts.some(([x, y]) => x > r.left + 2 && x < r.right - 2 && y > r.top + 2 && y < r.bottom - 2); };
      const outside = (t) => { const r = t.getBoundingClientRect(); return !pts.some(([x, y]) => x > r.left - 30 && x < r.right + 30 && y > r.top - 30 && y < r.bottom + 30); };
      const covered = tiles.find(inside), clear = tiles.find(outside);
      const hover = (el) => el.querySelector(".ax-tt").dispatchEvent(new MouseEvent("mouseover", { bubbles: true }));
      const svg = document.querySelector("#admWire");
      const state = () => ({ near: !!svg.querySelector("[data-adm-near]"), flag: svg.hasAttribute("data-near"), mask: p.getAttribute("mask") || "", d: p.getAttribute("d") });
      const s0 = state();
      let s1 = null, st = null, s2 = null;
      if (covered) {
        hover(covered); s1 = state();
        const n = svg.querySelector("[data-adm-near]");
        if (n) { const cs = getComputedStyle(n); st = { filter: cs.filter, opacity: cs.opacity, d: n.getAttribute("d") === p.getAttribute("d") }; }
      }
      if (clear) { hover(clear); s2 = state(); }
      return { covered: covered && covered.getAttribute("data-team"), clear: clear && clear.getAttribute("data-team"), s0, s1, st, s2 };
    }, last);
    await page.close();
    const f = { found: !out.none && !!out.covered && !!out.clear, still: out.s0 && !out.s0.near && !out.s0.flag,
      blurs: !!out.s1 && out.s1.near && out.s1.flag && /url\(#admNearOut\)/.test(out.s1.mask) && out.s1.d === out.s0.d,
      look: !!out.st && /blur\(1\.6px\)/.test(out.st.filter) && Math.abs(Number(out.st.opacity) - 0.35) < 0.01 && out.st.d,
      otherNothing: !!out.s2 && !out.s2.near && !out.s2.flag && !out.s2.mask, clean: errors.length === 0 };
    check(Object.values(f).every(Boolean), "ad7 hovering what the curve partly covers blurs and fades the curve's stretch near it, and hovering anything else changes nothing", { f, out, errors });
  },
  async ad8(browser) {
    const { page, errors } = await boot(browser, { teams: LARGE });
    const sides = {};
    for (const at of ["first", "lastInRow"]) {
      const id = await page.evaluate((at) => {
        const tiles = Array.from(document.querySelectorAll("#main .ax-tile")), top = Math.round(tiles[0].getBoundingClientRect().top);
        const row = tiles.filter((t) => Math.round(t.getBoundingClientRect().top) === top);
        return (at === "first" ? row[0] : row[row.length - 1]).getAttribute("data-team");
      }, at);
      await page.evaluate(() => { const c = document.querySelector('#admBub [data-act="adm-close"]'); if (c) c.click(); });
      await W(100);
      await openTeam(page, id);
      sides[at] = await page.evaluate((id) => {
        const r = document.querySelector('#main .ax-tile[data-team="' + id + '"]').getBoundingClientRect(), b = document.querySelector("#admBub");
        const room = { below: innerHeight - r.bottom, above: r.top, right: innerWidth - r.right, left: r.left };
        const best = Object.keys(room).sort((x, y) => room[y] - room[x])[0], B = b.getBoundingClientRect();
        const clear = B.right <= r.left + 1 || B.left >= r.right - 1 || B.bottom <= r.top + 1 || B.top >= r.bottom - 1;
        return { best, side: b.getAttribute("data-side"), clear };
      }, id);
    }
    await page.close();
    /* A tile with room for the bubble at its right but more at its left: a bubble that only falls back from the right when the right is
       too narrow would still open right here, so this case alone tells "freest" from "right unless it cannot". */
    const wide = await boot(browser, { teams: LARGE, size: [1600, 760] });
    const id = await wide.page.evaluate(() => {
      const fit = 340 + 10 + 12 + 24;
      const roomOf = (r) => ({ below: innerHeight - r.bottom, above: r.top, right: innerWidth - r.right, left: r.left });
      const t = Array.from(document.querySelectorAll("#main .ax-tile")).find((x) => {
        const room = roomOf(x.getBoundingClientRect());
        return room.right >= fit && Object.keys(room).every((k) => k === "left" || room.left > room[k] + 24);
      });
      return t ? t.getAttribute("data-team") : null;
    });
    if (id) {
      await openTeam(wide.page, id);
      sides.roomierLeft = await wide.page.evaluate((id) => {
        const r = document.querySelector('#main .ax-tile[data-team="' + id + '"]').getBoundingClientRect(), b = document.querySelector("#admBub"), B = b.getBoundingClientRect();
        return { side: b.getAttribute("data-side"), clear: B.right <= r.left + 1, rightRoom: innerWidth - r.right, leftRoom: r.left };
      }, id);
    }
    await wide.page.close();
    const f = { first: sides.first.best === "right" && sides.first.side === "right" && sides.first.clear,
      last: sides.lastInRow.best === "left" && sides.lastInRow.side === "left" && sides.lastInRow.clear,
      roomierLeft: !!sides.roomierLeft && sides.roomierLeft.side === "left" && sides.roomierLeft.clear, clean: errors.length === 0 && wide.errors.length === 0 };
    check(Object.values(f).every(Boolean), "ad8 the bubble opens to the freest side of its tile: right from the left edge of the tiles, left from the right edge, and left where the right has room but the left has more", { f, sides, errors: errors.concat(wide.errors) });
  },
  async ad9(browser) {
    const look = async (dark) => {
      const { page, errors } = await boot(browser, { dark });
      await openTeam(page, "t-000000000000ab01");
      await pick(page, "b3".repeat(32));
      const s = await page.evaluate(() => {
        const qe = document.querySelector("#admBub .vb-q"), ce = document.querySelector('#admBub [data-act="adm-confirm"]');
        if (!qe || !ce) return { none: true, screen: !!document.querySelector("#admOrg"), bub: !!document.querySelector("#admBub"), tabs: !!document.querySelector('[data-act="to-admin"]') };
        const q = getComputedStyle(qe), c = getComputedStyle(ce);
        const ink = getComputedStyle(document.documentElement).getPropertyValue("--ink").trim();
        const probe = document.createElement("i"); probe.style.color = ink; document.body.appendChild(probe); const inkRgb = getComputedStyle(probe).color; probe.remove();
        return { field: q.backgroundColor, fieldInk: q.color, confirm: c.backgroundColor, confirmInk: c.color, inkRgb, theme: document.documentElement.getAttribute("data-theme") };
      });
      await page.close();
      return { s, errors };
    };
    const dark = await look(true), light = await look(false);
    const f = { dark: dark.s.theme === "dark" && dark.s.field === "rgb(35, 38, 44)" && dark.s.fieldInk === dark.s.inkRgb
        && dark.s.confirm === "rgb(226, 214, 255)" && dark.s.confirmInk === "rgb(44, 20, 102)",
      light: light.s.field === "rgb(255, 255, 255)" && light.s.fieldInk === "rgb(71, 85, 105)", clean: dark.errors.length === 0 && light.errors.length === 0 };
    check(Object.values(f).every(Boolean), "ad9 the dark theme's search field is the theme's field with its ink and Confirm the pale violet with deep ink; the light theme's field is white", { f, dark: dark.s, light: light.s, e: dark.errors.concat(light.errors) });
  },
  async ad10() {
    const C = await import(pathToFileURL(path.join(ROOT, "src", "licence-client.mjs")).href);
    const keys = crypto.generateKeyPairSync("ed25519");
    const open = { privateKey: keys.privateKey, public: keys.publicKey.export({ format: "der", type: "spki" }).subarray(-32).toString("hex") };
    const sent = [];
    const body = { ok: true, more: true, teams: [
      { team: team(1), label: "Night\u0007shift", lead: ADA, size: 3, code: "SECRET", members: [{ person: P("11"), name: "Greta Ilves", address: "g@example.test", code: "X" }, { person: "short", name: "Nobody" }] },
      { team: team(2), label: "Day shift", lead: "not-a-person", size: -4, members: "none" },
      { team: "bad", label: "Stray", lead: BEN, size: 1, members: [] }] };
    const ask = async (route, bytes) => { sent.push({ route, body: JSON.parse(Buffer.from(bytes).toString("utf8")) }); return { status: 200, bytes: Buffer.from(JSON.stringify(body)) }; };
    const r = await C.teamList(ask, open, 1_800_000_000_000);
    const t1 = r.teams && r.teams[0], t2 = r.teams && r.teams[1];
    const f = { route: sent.length === 1 && sent[0].route === "team/list" && sent[0].body.lead === open.public && /^[0-9a-f]{128}$/.test(sent[0].body.sig),
      teams: r.ok === true && r.more === true && r.teams.length === 2, first: !!t1 && t1.label === "Night shift" && t1.lead === ADA && t1.size === 3 && !("code" in t1)
        && t1.members.length === 1 && t1.members[0].person === P("11") && t1.members[0].name === "Greta Ilves" && !("code" in t1.members[0]),
      second: !!t2 && t2.lead === null && t2.size === 0 && Array.isArray(t2.members) && t2.members.length === 0 };
    check(Object.values(f).every(Boolean), "ad10 the client keeps of team/list's answer a team by id, its team leader by pseudonym or none, its count and its members by pseudonym with names, and drops the rest", { f, r, sent });
  },
  async ad11(browser) {
    /* (a) The seats refused, the teams read: each team is drawn with the leader team/list names, and only the team with none needs a decision. */
    const a = await boot(browser, { seatsRefused: true });
    const refused = await a.page.evaluate(() => {
      const card = (id) => document.querySelector('#main .team-card[data-team="' + id + '"]');
      const lead = (id) => { const c = card(id), l = c && c.querySelector(".ax-lead"); return c ? { person: l && l.getAttribute("data-lead"), gap: c.classList.contains("ax-gap") } : null; };
      return { night: lead("t-000000000000ab01"), day: lead("t-000000000000ab02"), ret: lead("t-000000000000ab03"),
        needs: Array.from(document.querySelectorAll("#main [data-adm-needs] .gapchip")).map((b) => b.getAttribute("data-v")) };
    });
    await a.page.close();
    /* (b) Back to the tab while its teams are being read: what the last read drew shows at once, and no press on a team is taken until the
       new read answers; a leader chosen meanwhile whom it makes the team's own is chosen no more. */
    const b = await boot(browser, {});
    const drawn = await b.page.evaluate(() => document.querySelectorAll("#main .team-card").length);
    const DAY = "t-000000000000ab02";
    await b.page.evaluate(() => { window.__holdTeams = true; document.querySelector('#tabs [data-act="to-projects"]').click(); });
    await W(200);
    await b.page.evaluate(() => document.querySelector('#tabs [data-act="to-admin"]').click());
    await W(400);
    const tab = () => b.page.evaluate(() => ({ cards: document.querySelectorAll("#main .team-card, #main .ax-tile").length, old: /Night shift/.test(document.querySelector("#main").textContent),
      loading: !!document.querySelector("#main [data-adm-loading]"), confirm: (document.querySelector('#admBub [data-act="adm-confirm"]') || {}).disabled,
      picked: Array.from(document.querySelectorAll('#admBub .vb-list li[aria-selected="true"]')).map((li) => li.getAttribute("data-v")), pressed: window.__pressed.length }));
    const kept = await tab();
    await openTeam(b.page, DAY);
    await pick(b.page, CLEO);
    await press(b.page, '#admBub [data-act="adm-confirm"]');
    await W(200);
    const held = await tab();
    await b.page.evaluate((day, cleo) => {
      window.__teamsNow = [{ team: "t-000000000000ab01", label: "Night shift", lead: "b1".repeat(32), size: 5, members: [] }, { team: day, label: "Day shift", lead: cleo, size: 2, members: [] },
        { team: "t-000000000000ab03", label: "Returns", lead: "a0".repeat(32), size: 1, members: [] }];
      window.__teamsGo();
    }, DAY, CLEO);
    await W(400);
    const fresh = await tab();
    await pick(b.page, DAN);
    const again = await tab();
    /* (c) Under another account, what the last read drew is not shown: the tab says it is reading, never a count of nothing. */
    await b.page.evaluate(async () => { document.querySelector('#tabs [data-act="to-projects"]').click(); window.__licNow = { accountName: "Another account" }; await window.__licChanged(); });
    await W(200);
    await b.page.evaluate(() => document.querySelector('#tabs [data-act="to-admin"]').click());
    await W(400);
    const reading = await b.page.evaluate(() => ({ cards: document.querySelectorAll("#main .team-card, #main .ax-tile").length, old: /Night shift|Ada Lark/.test(document.querySelector("#main").textContent),
      loading: (document.querySelector("#main [data-adm-loading]") || {}).textContent || "", zero: /team members: 0/.test(document.querySelector("#main").textContent) }));
    await b.page.close();
    const f = { night: !!refused.night && refused.night.person === ADA && !refused.night.gap, ret: !!refused.ret && refused.ret.person === OWNER && !refused.ret.gap,
      day: !!refused.day && refused.day.gap, needs: refused.needs.join() === "t-000000000000ab02",
      shown: drawn === 3 && kept.cards === 3 && kept.old && !kept.loading,
      held: held.picked.join() === CLEO && held.confirm === true && held.pressed === 0,
      fresh: fresh.picked.length === 0 && fresh.confirm === true && fresh.pressed === 0 && again.picked.join() === DAN && again.confirm === false,
      reread: reading.cards === 0 && !reading.old && !reading.zero && /^Reading the licence's teams\.$/.test(reading.loading.trim()),
      clean: a.errors.length === 0 && b.errors.length === 0 };
    check(Object.values(f).every(Boolean), "ad11 with the seats refused each team keeps the leader team/list names; back on the tab the last read shows at once and no press is taken until the new read answers, a choice it overtakes dropped; under another account the tab says it is reading", { f, refused, drawn, kept, held, fresh, again, reading, e: a.errors.concat(b.errors) });
  },
  async ad12(browser) {
    const zoe = "\u{1F469}‍\u{1F4BB} Zoe Quill", long = "Vera Holm-Lindqvist-Saarinen van Oostenbroek";
    const teams = [
      { team: team(0x61), label: "Pack", lead: ADA, size: 2, members: [mem(0x51, zoe), mem(0x52, "Ula Brandt")] },
      { team: team(0x62), label: "Ship", lead: BEN, size: 3, members: [mem(0x52, "Ula Brandt"), mem(0x53, long)] }];
    const { page, errors } = await boot(browser, { teams, more: true });
    await W(150);
    const out = await page.evaluate((who, long) => {
      const nm = (n) => Array.from(document.querySelectorAll("#main .ax-pchip .nm")).find((c) => c.textContent === n);
      const chip = nm(who) && nm(who).closest(".ax-pchip");
      const peek = (el) => (el ? { faded: el.classList.contains("is-cut"), title: el.title, chip: el.closest(".ax-pchip").title } : null);
      return { lede: document.querySelector("#main .adm-head .lede").textContent.replace(/ /g, " "), av: chip ? chip.querySelector(".si-av").textContent : null,
        cut: peek(nm(long)), whole: peek(nm("Ula Brandt")) };
    }, zoe, long);
    await page.close();
    /* Ula is on both teams and Ship has one person not listed: four people, not the five the teams' sizes add to; more teams stand than are listed.
       A name longer than its chip fades at its end and is its own tooltip; a name that fits carries neither. */
    const f = { people: /team members: 4\+ · teams: 2\+/.test(out.lede), initials: out.av === "\u{1F469}‍\u{1F4BB}Z",
      cut: !!out.cut && out.cut.faded && out.cut.title === long && !out.cut.chip,
      whole: !!out.whole && !out.whole.faded && !out.whole.title && !out.whole.chip, clean: errors.length === 0 };
    check(Object.values(f).every(Boolean), "ad12 the heading counts each person once and marks both counts when more teams stand than are listed, initials keep a joined"
      + " emoji whole, and a member's name too long for its chip fades with the whole name as its tooltip", { f, out, errors });
  },
  async ad13(browser) {
    /* At 900 by 560 in the light theme: every team's bubble hangs from a team that is on screen, and the picker's second line takes the
       bubble's dim ink, not the page's, which reads as deep ink on violet. */
    const { page, errors } = await boot(browser, { size: [900, 560] });
    const seen = {};
    for (const t of SMALL) {
      await page.evaluate(() => { const c = document.querySelector('#admBub [data-act="adm-close"]'); if (c) c.click(); });
      await W(100);
      await openTeam(page, t.team);
      seen[t.label] = await page.evaluate((id) => {
        const a = document.querySelector('#main [data-adm-anchor="' + id + '"]'), r = a ? a.getBoundingClientRect() : null;
        const m = document.querySelector("#main").getBoundingClientRect();
        const sm = document.querySelector("#admBub .vb-list li .ax-tt small");
        return { onScreen: !!r && r.top >= m.top && r.bottom <= m.bottom, small: sm ? getComputedStyle(sm).color : null };
      }, t.team);
    }
    /* #main is the scroller and ends at the window's foot, where the status text lies (it takes no pointer), and below the strip above it:
       a team's press scrolled to sit in the foot's 28px band, or mostly under the strip, is inside #main's box and its bubble hangs.
       (MOVED: the status bar went, board 1081, and #main no longer ends above a strip the team could straddle, so the foot's case is
       the band the text lies in; room is made under the page, as the tab with few teams has none to scroll a team to the head.) */

    const edges = {};
    for (const side of ["foot", "head"]) {
      for (const t of SMALL) {
        await page.evaluate(() => { const c = document.querySelector('#admBub [data-act="adm-close"]'); if (c) c.click(); });
        await W(100);
        const placed = await page.evaluate((id, side) => {
          const main = document.querySelector("#main");
          if (main && !main.querySelector("[data-room]")) { const room = document.createElement("div"); room.setAttribute("data-room", ""); room.style.cssText = "height:600px;flex:none"; main.appendChild(room); }   /* the page is painted again by each bubble, so the room is made each time */
          const a = document.querySelector('#main [data-adm-anchor="' + id + '"]');
          if (!main || !a) return false;
          const m = main.getBoundingClientRect(), r = a.getBoundingClientRect();
          main.scrollTop += side === "foot" ? r.bottom - (innerHeight - 1) : r.top - (m.top - r.height + 3);
          const n = a.getBoundingClientRect();
          return side === "foot" ? n.top < m.bottom && n.bottom > innerHeight - 28 && n.bottom <= innerHeight : n.top < m.top && n.bottom > m.top && n.top >= 0;
        }, t.team, side);
        if (!placed) continue;
        await openTeam(page, t.team);
        edges[side] = await page.evaluate((id) => {
          const a = document.querySelector('#main [data-adm-anchor="' + id + '"]'), r = a ? a.getBoundingClientRect() : null;
          const m = document.querySelector("#main").getBoundingClientRect();
          return { team: id, inMain: !!r && r.top >= m.top - 0.5 && r.bottom <= m.bottom + 0.5, hung: !!document.querySelector("#admBub"), r: r && [r.top, r.bottom], m: [m.top, m.bottom] };
        }, t.team);
        break;
      }
    }
    await page.close();
    const f = { onScreen: Object.values(seen).every((x) => x.onScreen),
      foot: !!edges.foot && edges.foot.inMain && edges.foot.hung, head: !!edges.head && edges.head.inMain && edges.head.hung,
      ink: Object.values(seen).every((x) => x.small === null || x.small === "rgba(255, 255, 255, 0.92)") && Object.values(seen).some((x) => x.small !== null),
      clean: errors.length === 0 };
    check(Object.values(f).every(Boolean), "ad13 at 900 by 560 every team's bubble hangs from a team inside #main's box, one in the foot's band under the status text or under the strip"
      + " above it, and the picker's second line takes the bubble's dim ink in the light theme", { f, seen, edges, errors });
  },
  async ad14(browser) {
    const waits = SMALL.map((t) => (t.team === team(1) ? Object.assign({}, t, { waiting: { order: "cd".repeat(16), to: BEN, name: "Ben Moss", at: 1 } })
      : t.team === team(2) ? Object.assign({}, t, { waiting: { order: "ce".repeat(16), to: CLEO, name: "Cleo Ng", at: 1 } }) : t));
    const { page, errors } = await boot(browser, { teams: waits });
    const marks = await page.evaluate(() => Array.from(document.querySelectorAll("#main .team-card")).map((c) => [c.getAttribute("data-team"), (c.querySelector("[data-adm-changing]") || {}).textContent || ""]));
    const bub = async (id) => { await page.evaluate(() => { const c = document.querySelector('#admBub [data-act="adm-close"]'); if (c) c.click(); }); await W(100); await openTeam(page, id);
      return page.evaluate(() => ({ waiting: (document.querySelector("#admBub [data-adm-waiting]") || {}).textContent || "", withdraw: !!document.querySelector('#admBub [data-act="adm-withdraw"]'),
        rows: document.querySelectorAll("#admBub .vb-list li").length, field: !!document.querySelector("#admBub [data-adm-q]"), confirm: !!document.querySelector('#admBub [data-act="adm-confirm"]') })); };
    const led = await bub(team(1)), unled = await bub(team(2));
    await page.close();
    const large = LARGE.map((t, i) => (i === 1 ? Object.assign({}, t, { waiting: { order: "cf".repeat(16), to: CLEO, name: "Cleo Ng", at: 1 } }) : t));
    const L = await boot(browser, { teams: large });
    const tiles = await L.page.evaluate(() => Array.from(document.querySelectorAll("#main .ax-tile")).map((t) => [t.getAttribute("data-team"), (t.querySelector(".ax-tt [data-adm-changing]") || {}).textContent || ""]));
    await L.page.close();
    const f = { cards: JSON.stringify(marks.slice().sort()) === JSON.stringify([[team(1), "Changing leader"], [team(2), "Changing leader"], [team(3), ""]]),
      led: led.waiting === "Waiting for Ben Moss to take the team over." && led.withdraw && led.rows === 0 && !led.field && !led.confirm,
      unled: unled.waiting === "Waiting for Cleo Ng to take the team over." && unled.withdraw && unled.rows === 0 && !unled.field && !unled.confirm,
      tile: tiles.filter(([, m]) => m).length === 1 && tiles.find(([id]) => id === large[1].team)[1] === "Changing leader", clean: errors.length === 0 && L.errors.length === 0 };
    check(Object.values(f).every(Boolean), "ad14 a team the service says waits on a change says Changing leader on its card and tile, and its bubble says whom it waits for with Withdraw the change and no picker, a team with no former leader too", { f, marks, led, unled, tiles, e: errors.concat(L.errors) });
  },
  async ad15(browser) {
    const waits = SMALL.map((t) => (t.team === team(1) ? Object.assign({}, t, { waiting: { order: "cd".repeat(16), to: BEN, name: "Ben Moss", at: 1 } }) : t));
    const { page, errors } = await boot(browser, { teams: waits });
    await openTeam(page, team(1));
    await press(page, '#admBub [data-act="adm-withdraw"]');
    await W(300);
    const out = await page.evaluate((id) => {
      const card = document.querySelector('#main .team-card[data-team="' + id + '"]');
      return { pressed: window.__pressed.slice(), lines: Array.from(card.querySelectorAll("[data-adm-ended], [data-adm-stands]")).map((p) => [p.hasAttribute("data-adm-ended") ? "ended" : "stands", p.textContent]),
        mark: !!card.querySelector("[data-adm-changing]"), text: document.querySelector("#main").textContent };
    }, team(1));
    await page.close();
    const n = (t) => out.text.split(t).length - 1;
    const f = { pressed: JSON.stringify(out.pressed) === JSON.stringify([[team(1), ADA]]),
      lines: JSON.stringify(out.lines) === JSON.stringify([["ended", "The change of team leader was withdrawn."], ["stands", "Ada Lark stays team leader."]]),
      once: n("The change of team leader was withdrawn.") === 1 && n("Ada Lark stays team leader.") === 1, noMark: !out.mark, clean: errors.length === 0 };
    check(Object.values(f).every(Boolean), "ad15 Withdraw the change asks Change team leader once for the team's former leader, and the team then says the change was withdrawn and its leader stays, once", { f, out: Object.assign({}, out, { text: undefined }), errors });
  },
  async ad15b(browser) {
    const waits = SMALL.map((t) => (t.team === team(2) ? Object.assign({}, t, { waiting: { order: "ce".repeat(16), to: CLEO, name: "Cleo Ng", at: 1 } }) : t));
    const { page, errors } = await boot(browser, { teams: waits });
    await openTeam(page, team(2));
    await press(page, '#admBub [data-act="adm-withdraw"]');
    await W(300);
    const out = await page.evaluate((id) => {
      const card = document.querySelector('#main .team-card[data-team="' + id + '"]');
      return { pressed: window.__pressed.slice(), lines: Array.from(card.querySelectorAll("[data-adm-ended], [data-adm-stands]")).map((p) => [p.hasAttribute("data-adm-ended") ? "ended" : "stands", p.textContent]),
        mark: !!card.querySelector("[data-adm-changing]") };
    }, team(2));
    await page.close();
    const f = { pressed: JSON.stringify(out.pressed) === JSON.stringify([[team(2), "-"]]),
      lines: JSON.stringify(out.lines) === JSON.stringify([["ended", "The change of team leader was withdrawn."], ["stands", "The team still has no team leader."]]),
      noMark: !out.mark, clean: errors.length === 0 };
    check(Object.values(f).every(Boolean), "ad15b Withdraw the change on a waiting team with no former leader asks Change team leader once for no team leader, and the team then says the change was withdrawn and it still has no team leader", { f, out, errors });
  },
  async ad16(browser) {
    const ended = { [team(1)]: { kind: "lapsed", old: "Ada Lark", at: 1 }, [team(2)]: { kind: "lapsed", old: null, at: 1 }, [team(3)]: { kind: "withdrawn", old: "", at: 1 } };
    const teams = SMALL.map((t) => Object.assign({}, t, { ended: ended[t.team] }))
      .concat([{ team: team(4), label: "Quay", lead: BEN, size: 1, members: [], ended: { kind: "withdrawn", old: "Ben Moss", at: 1 }, waiting: { order: "cd".repeat(16), to: DAN, name: "Dan Roe", at: 2 } }]);
    const { page, errors } = await boot(browser, { teams });
    const lines = await page.evaluate(() => Object.fromEntries(Array.from(document.querySelectorAll("#main .team-card")).map((c) => [c.getAttribute("data-team"),
      Array.from(c.querySelectorAll("[data-adm-ended], [data-adm-stands]")).map((p) => p.textContent)])));
    await page.close();
    const large = LARGE.map((t, i) => (i === 3 ? Object.assign({}, t, { ended: { kind: "lapsed", old: null, at: 1 } }) : t));
    const L = await boot(browser, { teams: large });
    await openTeam(L.page, large[3].team);
    const inBub = await L.page.evaluate(() => Array.from(document.querySelectorAll("#admBub [data-adm-ended], #admBub [data-adm-stands]")).map((p) => p.textContent));
    await L.page.close();
    const LAPSE = "The change of team leader lapsed: the new team leader's Studio did not take the team over in time.";
    const f = { stays: JSON.stringify(lines[team(1)]) === JSON.stringify([LAPSE, "Ada Lark stays team leader."]),
      none: JSON.stringify(lines[team(2)]) === JSON.stringify([LAPSE, "The team still has no team leader."]),
      nameless: JSON.stringify(lines[team(3)]) === JSON.stringify(["The change of team leader was withdrawn."]), waitWins: JSON.stringify(lines[team(4)]) === "[]",
      bubble: JSON.stringify(inBub) === JSON.stringify([LAPSE, "The team still has no team leader."]), clean: errors.length === 0 && L.errors.length === 0 };
    check(Object.values(f).every(Boolean), "ad16 a change the service says ended without effect says what happened and where the team stands together, and a newer wait shows alone; the large drawing says it in the bubble", { f, lines, inBub, e: errors.concat(L.errors) });
  },
  async ad17(browser) {
    const look = async (seatsRefused) => {
      const { page, errors } = await boot(browser, { seatsRefused });
      const said = await page.evaluate(() => { const p = document.querySelector("#admRoot [data-adm-seats-unread]"); return p ? p.textContent : null; });
      await page.close();
      return { said, errors };
    };
    const refused = await look(true), read = await look(false);
    const f = { refused: refused.said === "The licence's seats could not be read.", read: read.said === null, clean: refused.errors.length === 0 && read.errors.length === 0 };
    check(Object.values(f).every(Boolean), "ad17 with seat/list refused as the shell hands it, the licence's panel says its seats could not be read, and says nothing of it once they are read", { f, refused, read });
  },
  async ad18(browser) {
    const { page, errors } = await boot(browser, { teams: LARGE });
    const last = LARGE[LARGE.length - 1].team;
    await openTeam(page, last);
    await pick(page, "b3".repeat(32));
    const out = await page.evaluate((last) => {
      const p = document.querySelector("#admWire [data-adm-curve]");
      if (!p) return { none: true };
      const L = p.getTotalLength(), pts = [];
      for (let i = 2; i <= 78; i++) { const q = p.getPointAtLength(L * i / 80); pts.push([q.x, q.y]); }
      const covered = Array.from(document.querySelectorAll("#main .ax-tile")).filter((t) => t.getAttribute("data-team") !== last)
        .find((t) => { const r = t.getBoundingClientRect(); return pts.some(([x, y]) => x > r.left + 2 && x < r.right - 2 && y > r.top + 2 && y < r.bottom - 2); });
      if (!covered) return { none: true };
      const svg = document.querySelector("#admWire");
      const state = () => ({ near: !!svg.querySelector("[data-adm-near]"), flag: svg.hasAttribute("data-near"), mask: p.getAttribute("mask") || "" });
      covered.querySelector(".ax-tt").dispatchEvent(new MouseEvent("mouseover", { bubbles: true }));
      const on = state();
      /* What the browser fires as the pointer leaves the window: mouseleave at the root, which does not bubble. */
      document.documentElement.dispatchEvent(new MouseEvent("mouseleave", { bubbles: false }));
      return { on, off: state() };
    }, last);
    await page.close();
    const f = { found: !out.none, blurred: !!out.on && out.on.near && out.on.flag, cleared: !!out.off && !out.off.near && !out.off.flag && !out.off.mask, clean: errors.length === 0 };
    check(Object.values(f).every(Boolean), "ad18 the pointer leaving the window clears the blur near what it was over", { f, out, errors });
  },
  async ad19() {
    const shell = fs.readFileSync(path.join(ROOT, "shell", "main.js"), "utf8").replace(/\r\n/g, "\n");
    const preload = fs.readFileSync(path.join(ROOT, "shell", "preload.js"), "utf8").replace(/\r\n/g, "\n");
    const fn = (head) => { const at = shell.indexOf(head); return at < 0 ? "" : shell.slice(at, shell.indexOf("\n}", at) + 2); };
    const seatsNow = fn("async function leadSeatsNow() {"), teamsNow = fn("async function leadTeamsNow() {");
    const at = shell.indexOf('answer("studio:licence-team-leader"'), press = at < 0 ? "" : shell.slice(at, shell.indexOf("\n}));", at));
    const open = (shell.match(/const OPEN_STOPPED = new Set\(\[([\s\S]*?)\]\);/) || ["", ""])[1];
    const f = {
      seatsRefused: /const C = await licenceClient\(\), a = await C\.seatList\(wire\.licenceRequest, open, Date\.now\(\)\);\n  if \(a\.ok !== true\) return \{ seats: \[\], reason: a\.reason \};/.test(seatsNow),
      teamsRefused: /const a = await \(await licenceClient\(\)\)\.teamList\(wire\.licenceRequest, open, Date\.now\(\)\);\n  if \(a\.ok !== true\) return \{ teams: \[\], reason: a\.reason \|\| "unreached" \};/.test(teamsNow),
      teamsChannel: /answer\("studio:licence-teams", async \(\) => guard\(async \(\) => leadTeamsNow\(\)\)\);/.test(shell),
      ended: /const e = t\.waiting \? null : M\.endedOf\(book, t\.team, now\); return e \? Object\.assign\(\{\}, t, \{ ended: e \}\) : t;/.test(teamsNow) && /book = await readMoveBook\(\)/.test(teamsNow),
      press: /await C\.teamLeader\(wire\.licenceRequest, open, id, p, Date\.now\(\)\)/.test(press) && /adminHere\(st\)/.test(press)
        && /moveReadAt = 0;\n  try \{ await moveRead\(\); \}/.test(press) && press.includes("!/^([0-9a-f]{64}|-)$/.test(p)") && /await leadTeamsNow\(\)/.test(press) && !/team\/move|teamMove/.test(press),
      open: open.indexOf('"studio:licence-team-leader"') >= 0 && (shell.match(/"studio:licence-team-leader"/g) || []).length === 2,
      preload: preload.includes('licenceTeamLeader: (team, to) => ipcRenderer.invoke("studio:licence-team-leader", team, to)'),
    };
    check(Object.values(f).every(Boolean), "ad19 the shell hands a team/list or seat/list refusal on as its reason, puts the owner's reading of an ended change on each team no order waits on, and signs Change team leader on one open channel, reading the owner's list after", { f });
  },
  async ad20() {
    const C = await import(pathToFileURL(path.join(ROOT, "src", "licence-client.mjs")).href);
    const Q = await import(pathToFileURL(path.join(ROOT, "service", "licence", "requests.mjs")).href);
    const keys = crypto.generateKeyPairSync("ed25519");
    const open = { privateKey: keys.privateKey, public: keys.publicKey.export({ format: "der", type: "spki" }).subarray(-32).toString("hex") };
    const sent = [];
    const body = { ok: true, teams: [
      { team: team(1), label: "Night shift", lead: ADA, size: 2, members: [], waiting: { order: "cd".repeat(16), to: BEN, name: "Ben\u0007Moss", at: 5, code: "X" } },
      { team: team(2), label: "Day shift", lead: null, size: 1, members: [], waiting: { order: "short", to: BEN, name: "Nobody", at: 5 } },
      { team: team(3), label: "Returns", lead: OWNER, size: 1, members: [], waiting: { order: "cd".repeat(16), to: "nobody", name: "Nobody", at: 5 } }] };
    const ask = async (route, bytes) => { sent.push({ route, body: JSON.parse(Buffer.from(bytes).toString("utf8")) }); return { status: 200, bytes: Buffer.from(JSON.stringify(route === "team/list" ? body : { ok: true, order: "ef".repeat(16), moved: 2, desks: 1 })) }; };
    const r = await C.teamList(ask, open, 1_800_000_000_000);
    const ws = (r.teams || []).map((t) => t.waiting || null);
    const pressed = await C.teamLeader(ask, open, team(1), BEN, 1_800_000_000_000);
    const p = sent[1] && sent[1].body;
    const holds = !!p && crypto.verify(null, Q.teamLeaderBytes({ team: team(1), to: BEN, lead: open.public, t: p.t }), keys.publicKey, Buffer.from(String(p.sig), "hex"));
    const none = await C.teamLeader(ask, open, team(2), "-", 1_800_000_000_000), q = sent[2] && sent[2].body;
    const noneHolds = !!q && q.to === "-" && q.team === team(2) && none.ok === true
      && crypto.verify(null, Q.teamLeaderBytes({ team: team(2), to: "-", lead: open.public, t: q.t }), keys.publicKey, Buffer.from(String(q.sig), "hex"));
    const n = sent.length, badTeam = await C.teamLeader(ask, open, "bad", BEN, 1), badTo = await C.teamLeader(ask, open, team(1), "nobody", 1);
    const f = { whole: JSON.stringify(ws[0]) === JSON.stringify({ order: "cd".repeat(16), to: BEN, name: "Ben Moss", at: 5 }) && ws[1] === null && ws[2] === null,
      press: sent[1] && sent[1].route === "team/leader" && JSON.stringify(Object.keys(p).sort()) === JSON.stringify(["lead", "sig", "t", "team", "to"]) && p.team === team(1) && p.to === BEN
        && p.lead === open.public && holds && pressed.ok === true && pressed.order === "ef".repeat(16),
      none: noneHolds, nothing: sent.length === n && badTeam.ok === false && badTo.ok === false };
    check(Object.values(f).every(Boolean), "ad20 the client keeps a team's waiting change only whole, and signs Change team leader over teamLeaderBytes, to a pseudonym or to no team leader, sending nothing for no team id or no pseudonym", { f, ws, p, q, pressed });
  },
  async ad21(browser) {
    const waits = SMALL.map((t) => (t.team === team(1) ? Object.assign({}, t, { waiting: { order: "cd".repeat(16), to: BEN, name: "Ben Moss", at: 1 } }) : t));
    const after = SMALL.map((t) => (t.team === team(1) ? Object.assign({}, t, { ended: { kind: "lapsed", old: "Ada Lark", at: 2 } }) : t));
    const { page, errors } = await boot(browser, { teams: waits });
    await openTeam(page, team(1));
    const was = await page.evaluate((after) => { window.__leaderRefuse = true; window.__teamsAfter = after; return window.__asked.length; }, after);
    await press(page, '#admBub [data-act="adm-withdraw"]');
    await W(500);
    const out = await page.evaluate((id, was) => {
      const card = document.querySelector('#main .team-card[data-team="' + id + '"]');
      return { asked: window.__asked.slice(was), mark: !!card.querySelector("[data-adm-changing]"), withdraw: !!document.querySelector('#main [data-act="adm-withdraw"]'),
        said: (document.querySelector("#admBub [data-adm-said]") || {}).textContent || "", ended: (card.querySelector("[data-adm-ended]") || {}).textContent || "" };
    }, team(1), was);
    await page.close();
    const f = { reread: out.asked.indexOf("licenceTeamLeader") >= 0 && out.asked.indexOf("licenceTeams") > out.asked.indexOf("licenceTeamLeader"),
      truth: !out.mark && !out.withdraw && /lapsed/.test(out.ended), said: /did not accept this/.test(out.said), clean: errors.length === 0 };
    check(Object.values(f).every(Boolean), "ad21 a refused press reads the teams again, so a change that ran out meanwhile shows as it is with no Withdraw left standing, the refusal said in its bubble", { f, out, errors });
  },
  async ad22(browser) {
    const waits = SMALL.map((t) => (t.team === team(1) ? Object.assign({}, t, { waiting: { order: "cd".repeat(16), to: BEN, name: "Ben Moss", at: 1 } }) : t));
    const { page, errors } = await boot(browser, { teams: waits });
    await openTeam(page, team(1));
    const twice = async (sel) => page.evaluate((sel) => {
      window.__holdLeader = true;
      const n = window.__pressed.length;
      document.querySelector(sel).click();
      const again = document.querySelector(sel);
      const off = !!again && again.disabled;
      if (again) again.click();
      return { sent: window.__pressed.length - n, off };
    }, sel);
    const withdraw = await twice('#admBub [data-act="adm-withdraw"]');
    await page.evaluate(() => { window.__holdLeader = false; if (window.__release) window.__release(); });
    await W(300);
    await page.evaluate(() => { const c = document.querySelector('#admBub [data-act="adm-close"]'); if (c) c.click(); });
    await W(100);
    await openTeam(page, team(3));
    await pick(page, DAN);
    const confirm = await twice('#admBub [data-act="adm-confirm"]');
    await page.evaluate(() => { window.__holdLeader = false; if (window.__release) window.__release(); });
    await W(300);
    const pressed = await page.evaluate(() => window.__pressed.slice());
    await page.close();
    const f = { withdraw: withdraw.sent === 1 && withdraw.off, confirm: confirm.sent === 1 && confirm.off,
      once: JSON.stringify(pressed) === JSON.stringify([[team(1), ADA], [team(3), DAN]]), clean: errors.length === 0 };
    check(Object.values(f).every(Boolean), "ad22 a press on its way disables its team's Withdraw the change and Confirm, so a second press of either sends nothing", { f, withdraw, confirm, pressed, errors });
  },
  async ad23(browser) {
    const { page, errors } = await boot(browser, {});
    await openTeam(page, team(1));
    await pick(page, DAN);
    await page.evaluate(() => { window.__holdLeader = true; document.querySelector('#admBub [data-act="adm-confirm"]').click(); });
    await W(100);
    await openTeam(page, team(3));
    await pick(page, CLEO);
    await page.evaluate(() => { window.__holdLeader = false; window.__release(); });
    await W(400);
    const out = await page.evaluate((one) => ({ open: (document.querySelector('#main [data-adm-anchor][aria-expanded="true"]') || { getAttribute: () => "" }).getAttribute("data-adm-anchor"),
      on: Array.from(document.querySelectorAll("#admBub li.on")).map((r) => r.getAttribute("data-v")), confirm: (document.querySelector('#admBub [data-act="adm-confirm"]') || {}).disabled,
      said: !!document.querySelector("#admBub [data-adm-said]"), mark: !!document.querySelector('#main .team-card[data-team="' + one + '"] [data-adm-changing]'),
      pressed: window.__pressed.slice() }), team(1));
    await page.close();
    const f = { other: out.open === team(3) && JSON.stringify(out.on) === JSON.stringify([CLEO]) && out.confirm === false && !out.said,
      took: out.mark && JSON.stringify(out.pressed) === JSON.stringify([[team(1), DAN]]), clean: errors.length === 0 };
    check(Object.values(f).every(Boolean), "ad23 an answer touches only its own team's bubble: another team's opened meanwhile keeps its choice and its Confirm, with no refusal", { f, out, errors });
  },
  async ad24(browser) {
    const { page, errors } = await boot(browser, {});
    await openTeam(page, team(1));
    await pick(page, DAN);
    await page.evaluate(() => { window.__listRefused = true; document.querySelector('#admBub [data-act="adm-confirm"]').click(); });
    await W(400);
    const out = await page.evaluate((one) => ({ mark: !!document.querySelector('#main .team-card[data-team="' + one + '"] [data-adm-changing]'),
      unread: (document.querySelector("#main [data-adm-unread]") || {}).textContent || "", cards: document.querySelectorAll("#main .team-card").length,
      waiting: (document.querySelector("#admBub [data-adm-waiting]") || {}).textContent || "" }), team(1));
    await page.close();
    const f = { result: out.mark && out.cards === 3 && out.waiting === "Waiting for Dan Roe to take the team over.", unread: out.unread === "The licence's teams could not be read.", clean: errors.length === 0 };
    check(Object.values(f).every(Boolean), "ad24 a press the service took whose read of the teams after it was refused shows the press's result beside the line that the teams could not be read", { f, out, errors });
  },
  async ad25(browser) {
    const teams = [
      { team: team(5), lead: ADA, size: 2, members: [mem(0x51, "Greta Ilves")] },
      { team: team(6), lead: null, size: 1, members: [mem(0x61, "Mira Wrona")] },
      { team: team(7), label: "Returns", lead: BEN, size: 1, members: [mem(0x71, "Oskar Falk")] },
    ];
    const { page, errors } = await boot(browser, { teams });
    const out = await page.evaluate((ids) => ids.map((id) => {
      const b = document.querySelector('#main .team-card[data-team="' + id + '"] .tc-h b');
      return b ? b.textContent.trim() : null;
    }), [team(5), team(6), team(7)]);
    await page.close();
    const f = { defaulted: out[0] === "Ada Lark's team", noLeader: out[1] === "A team with no leader", named: out[2] === "Returns", clean: errors.length === 0 };
    check(Object.values(f).every(Boolean), "ad25 a team with no name at the service is named by its leader's full name, Ada Lark's team, one with no leader A team with no leader, and a named team keeps its name", { f, out, errors });
  },
  async ad26(browser) {
    const waits = SMALL.map((t) => (t.team === team(1) ? Object.assign({}, t, { waiting: { order: "cd".repeat(16), to: BEN, name: "Ben Moss", at: 1 } }) : t));
    const { page, errors } = await boot(browser, { teams: waits });
    await openTeam(page, team(1));
    await page.evaluate(() => { window.__leaderThrow = true; });
    await press(page, '#admBub [data-act="adm-withdraw"]');
    await W(500);
    const out = await page.evaluate(() => {
      const w = document.querySelector('#admBub [data-act="adm-withdraw"]'), said = document.querySelector("#admBub [data-adm-said]");
      return { pressed: window.__pressed.length, withdraw: !!w, said: said ? said.textContent : "",
        buttons: Array.from(document.querySelectorAll("#admBub .tour-actions button")).map((b) => b.getAttribute("data-act") + ":" + b.textContent.trim()) };
    });
    await page.close();
    /* A press that rejects is an answer that never came: whether it was made is not known, so the teams are read again and the bubble says so,
       with Close alone. */
    const f = { sent: out.pressed === 1, over: !out.withdraw && out.buttons.join() === "adm-close:Close",
      said: out.said === "The licence service did not confirm the change. This page now shows whether it was made.", clean: errors.length === 0 };
    check(Object.values(f).every(Boolean), "ad26 a press that rejects instead of answering ends as an answer that never came: the failure said in the team's bubble as not confirmed, Close alone, no uncaught error", { f, out, errors });
  },
};

/* SEVERAL LICENCES, AND WHAT WAITS OR LAPSED (screens 11 to 13): three licences, the second unnamed; Ada a co-administrator the transfer
   waits on, Cleo one seated nowhere, an address pending, and a lapsed transfer and address. The days are the service's. */
const REF = (c) => c.repeat(16);
/* THE ACTS ON ONE PERSON as the licence service answered them (tests/licence-service.mjs CA14 records the file). */
const RECORD = JSON.parse(fs.readFileSync(path.join(ROOT, "tests", "fixtures", "admin-person-answers.json"), "utf8")).cases;
const LICS = [{ licence: REF("1a"), name: "Harbour Ltd", role: "owner", held: 421, of: 450 },
  { licence: REF("2b"), name: null, role: "directory", held: 12, of: 20 }, { licence: REF("3c"), name: "Quay Freight", role: "coadmin", held: 38, of: 40 }];
const CLEO_OFF = P("c9");
const ADMIN = (as) => ({ as, coadmins: [{ person: ADA, name: "Ada Lark", address: "ada@example.test", since: "2026-10-01" },
  { person: CLEO_OFF, name: "Cleo Vane", address: "cleo.v@example.test", since: "2026-10-02" },
  { coadmin: REF("5e"), added: "2026-12-09", lapses: "2027-01-08", address: "new.admin@example.test" },
  { coadmin: REF("5d"), added: "2026-12-11", lapses: "2027-01-10", address: null }],
  transfer: as === "owner" || as === "coadmin" ? { to: ADA, name: "Ada Lark", address: "ada@example.test", asked: "2026-12-10", lapses: "2027-01-09" } : null,
  lapsed: [] });
const LAPSED = { as: "owner", coadmins: [], transfer: null, lapsed: [{ lapse: REF("7a"), at: "2026-12-01", to: BEN, name: "Ben Moss", address: "ben@example.test" },
  { lapse: REF("7b"), at: "2026-12-02", coadmin: REF("5f"), address: "gone@example.test" }, { lapse: REF("7c"), at: "2026-12-03", coadmin: REF("5c"), address: null }] };
const NEW_KEYS = ["Co-administrator", "Directory administrator", "Organisation not named", "Uses no seat", "Becomes the owner on opening Studio before {DATE}",
  "Cancel transfer", "Becomes a co-administrator on signing in before {DATE}", "The transfer to {PERSON} lapsed: they did not open Studio within 30 days.",
  "{ADDRESS} was not added: nobody signed in with it within 30 days.", "Address added on another computer",
  "A co-administrator address added on {DATE} lapsed: nobody signed in with it within 30 days.",
  "Find a person", "No one on this licence matches the search.", "{TEAM} · team member", "{TEAM} · team leader", "Remove from licence", "Remove {PERSON} from the licence",
  "{TEAM} will have no team leader until one is named.", "Add a co-administrator", "takes effect at once · uses no seat",
  "{PERSON} can then change team leaders, and add or remove co-administrators.", "co-administrator since {DATE}",
  "{PERSON} loses access to this tab at once. Their teams and work are unchanged.", "Remove co-administrator", "Transfer ownership of {ORG}",
  "Co-administrator · teams led: {N}", "Co-administrator · uses no seat",
  "{PERSON} becomes the owner when they next open Studio. Until then you remain the owner and can cancel; afterwards, a co-administrator."];
const text = (page, sel) => page.evaluate((sel) => Array.from(document.querySelectorAll(sel)).map((e) => e.innerText.replace(/\s+/g, " ").trim()), sel);
Object.assign(LEGS, {
  async ad27(browser) {
    const f = {};
    for (const pl of [false, true]) {
      const { page, errors } = await boot(browser, { administers: LICS, pl, admin: ADMIN("owner") });
      const head = await text(page, "#main .adm-head h2");
      await press(page, '#main [data-act="adm-lic"]');
      await W(150);
      const rows = await text(page, "#admLics li");
      const unnamed = await page.evaluate(() => { const i = document.querySelector("#admLics [data-adm-unnamed]"); return i ? i.tagName : ""; });
      await press(page, '#admLics [data-act="adm-lic-pick"][data-v="' + REF("3c") + '"]');
      await W(400);
      const asked = await page.evaluate(() => window.__adm.filter((x) => x[0] === "choose").map((x) => x[1]));
      const after = await text(page, "#main .adm-head h2");
      await page.close();
      const L = pl ? "pl" : "en";
      f[L + "Head"] = head[0] === "Harbour Ltd";
      f[L + "Rows"] = rows.length === 3 && rows[0] === (pl ? "Harbour Ltd Właściciel 421 z 450" : "Harbour Ltd Owner 421 of 450")
        && rows[1] === (pl ? "Organizacja bez nazwy Administrator z systemu kont firmy 12 z 20" : "Organisation not named Directory administrator 12 of 20")
        && rows[2] === (pl ? "Quay Freight Współadministrator 38 z 40" : "Quay Freight Co-administrator 38 of 40");
      f[L + "Italic"] = unnamed === "I";
      f[L + "Chosen"] = asked.length === 1 && asked[0] === REF("3c") && after[0] === "Quay Freight";
      f[L + "Clean"] = errors.length === 0;
      if (!pl) f.rowsSeen = rows;
    }
    const one = await boot(browser, { administers: LICS.slice(0, 1), admin: ADMIN("owner") });
    f.oneNoList = await one.page.evaluate(() => !document.querySelector('#main [data-act="adm-lic"]'));
    await one.page.close();
    const { rowsSeen, ...held } = f;
    check(Object.values(held).every(Boolean), "ad27 several licences: the heading's name opens every licence administered, by name, role and seats, one unnamed in"
      + " italics; one chosen is asked once and named in the heading; one licence offers no list; English and Polish", { held, rowsSeen });
  },
  async ad28(browser) {
    const f = {};
    for (const [pl, as] of [[false, "owner"], [true, "owner"], [false, "coadmin"]]) {
      const { page, errors } = await boot(browser, { administers: LICS, pl, admin: ADMIN(as), owner: as === "owner" });
      const L = (pl ? "pl" : "en") + as;
      const wait = await text(page, '#admRoot [data-adm-coadmin="' + ADA + '"] [data-adm-transfer]');
      const cancel = await page.evaluate(() => !!document.querySelector('#admRoot [data-act="adm-transfer-cancel"]'));
      const pending = await text(page, '#admRoot [data-adm-pending="' + REF("5e") + '"]');
      const elsewhere = await text(page, '#admRoot [data-adm-pending="' + REF("5d") + '"]');
      const noSeat = await text(page, '#admRoot [data-adm-coadmin="' + CLEO_OFF + '"] .adm-tag');
      const seated = await page.evaluate((a) => !document.querySelector('#admRoot [data-adm-coadmin="' + a + '"] .adm-tag'), ADA);
      if (cancel) { await press(page, '#admRoot [data-act="adm-transfer-cancel"]'); await W(300); }
      await press(page, '#admRoot [data-act="adm-co-withdraw"][data-v="' + REF("5e") + '"]');
      await W(300);
      const asked = await page.evaluate(() => window.__adm.map((x) => x.join(":")));
      const shownCancel = await page.evaluate(() => (window.__shown.find((x) => x[0] === "cancel") || [])[1]);
      await page.close();
      f[L + "Wait"] = wait[0] === (pl ? "Przejmie własność po otwarciu Studia przed 9 stycznia" : "Becomes the owner on opening Studio before 9 January");
      f[L + "Cancel"] = as === "owner" ? cancel : !cancel;
      f[L + "Pending"] = pending[0] === (pl ? "@ new.admin@example.test Dołączy do administratorów po zalogowaniu przed 8 stycznia Wycofaj"
        : "@ new.admin@example.test Becomes a co-administrator on signing in before 8 January Withdraw");
      f[L + "Elsewhere"] = elsewhere[0] === (pl ? "@ Adres dodany na innym komputerze Dołączy do administratorów po zalogowaniu przed 10 stycznia Wycofaj"
        : "@ Address added on another computer Becomes a co-administrator on signing in before 10 January Withdraw");
      f[L + "NoSeat"] = noSeat[0] === (pl ? "Nie zajmuje miejsca" : "Uses no seat") && seated;
      /* Cancel names the transfer shown, by whom it is to (ownership 19), and the licence the tab showed, as every administrative act does. */
      f[L + "Asked"] = asked.join() === (as === "owner" ? "cancel:" + ADA + ",withdraw:" + REF("5e") : "withdraw:" + REF("5e"))
        && (as !== "owner" || shownCancel === REF("1a"));
      f[L + "Clean"] = errors.length === 0;
    }
    check(Object.values(f).every(Boolean), "ad28 waiting: the transfer's new owner carries its line, Cancel transfer for the owner alone, asked once; an address pending is a row"
      + " with its day and Withdraw, asked once by its handle; a co-administrator seated nowhere uses no seat; English and Polish", f);
  },
  async ad29(browser) {
    const f = {};
    for (const pl of [false, true]) {
      const { page, errors } = await boot(browser, { administers: LICS, pl, admin: LAPSED });
      const L = pl ? "pl" : "en";
      const notes = await text(page, "#admRoot [data-adm-lapsed] p");
      const first = await page.evaluate(() => { const n = document.querySelector("#admRoot .pc-lbl + [data-adm-lapsed]"); return !!n; });
      await press(page, '#admRoot [data-act="adm-lapse-dismiss"][data-v="' + REF("7b") + '"]');
      await W(300);
      const asked = await page.evaluate(() => window.__adm.map((x) => x.join(":")));
      const words = await text(page, '#admRoot [data-act="adm-lapse-dismiss"]');
      await page.close();
      f[L + "Notes"] = notes.length === 3 && notes[0] === (pl ? "Przeniesienie własności wygasło: Ben Moss. Przez 30 dni ta osoba nie otworzyła Studia."
        : "The transfer to Ben Moss lapsed: they did not open Studio within 30 days.")
        && notes[1] === (pl ? "Nie dodano gone@example.test: nikt nie zalogował się tym adresem w ciągu 30 dni." : "gone@example.test was not added: nobody signed in with it within 30 days.")
        /* An address another computer typed: the service keeps it keyed alone, so the note names the day it was added, 30 days before it lapsed. */
        && notes[2] === (pl ? "Adres współadministratora dodany 3 listopada wygasł: nikt nie zalogował się nim w ciągu 30 dni."
          : "A co-administrator address added on 3 November lapsed: nobody signed in with it within 30 days.");
      f[L + "Head"] = first;
      f[L + "Dismiss"] = words.length === 3 && words.every((w) => w === (pl ? "Pomiń" : "Dismiss")) && asked.join() === "dismiss:" + REF("7b");
      f[L + "Clean"] = errors.length === 0;
    }
    check(Object.values(f).every(Boolean), "ad29 lapsed: a note at the head of Administrators for a lapsed transfer, by name, and a lapsed address, each with Dismiss"
      + " asked once by its handle; English and Polish", f);
  },
  async ad31() {
    const C = await import(pathToFileURL(path.join(ROOT, "src", "licence-client.mjs")).href);
    const Q = await import(pathToFileURL(path.join(ROOT, "service", "licence", "requests.mjs")).href);
    const keys = crypto.generateKeyPairSync("ed25519"), REF1 = REF("1a");
    const open = { privateKey: keys.privateKey, public: keys.publicKey.export({ format: "der", type: "spki" }).subarray(-32).toString("hex"), licence: REF1 };
    const kept = C.keepWho({}, { ok: true, administers: LICS.concat([{ licence: "short", name: "X", role: "owner", held: 1, of: 1 },
      { licence: REF("4d"), name: "Y", role: "boss", held: 1, of: 1 }, { licence: REF("4e"), name: "Z", role: "owner", held: -1, of: 1 }]) }).signinAdministers;
    const gone = C.keepWho({ signinAdministers: LICS }, { ok: true }).signinAdministers;
    const sent = [];
    const seatBody = { ok: true, seats: [], counts: { held: 1, of: 2 }, as: "owner", coadmins: [{ person: ADA, name: "Ada", since: "2026-10-01" },
      { coadmin: REF("5e"), added: "2026-12-09", lapses: "2027-01-08" }, { coadmin: "short", added: "2026-12-09", lapses: "2027-01-08" }, { person: BEN, since: "never" }],
      transfer: { to: ADA, name: "Ada", address: "ada@example.test", asked: "2026-12-10", lapses: "2027-01-09" },
      lapsed: [{ lapse: REF("7a"), at: "2026-12-01", to: BEN, name: "Ben" }, { lapse: REF("7b"), at: "2026-12-02", coadmin: REF("5f") }, { lapse: "x", at: "2026-12-02", coadmin: REF("5f") }] };
    const ask = async (route, bytes) => { sent.push({ route, body: JSON.parse(Buffer.from(bytes).toString("utf8")) });
      return { status: 200, bytes: Buffer.from(JSON.stringify(route === "seat/list" ? seatBody : { ok: true })) }; };
    const list = await C.seatList(ask, open, 1_800_000_000_000);
    await C.cancelTransfer(ask, open, ADA, 1_800_000_000_001); await C.dismissLapse(ask, open, REF("7a"), 1_800_000_000_002); await C.withdrawCoadmin(ask, open, REF("5e"), 1_800_000_000_003);
    const n = sent.length, bad = [await C.dismissLapse(ask, open, "x", 1), await C.withdrawCoadmin(ask, open, "x", 1)];
    const v = (i, bytes) => !!sent[i] && sent[i].body.licence === REF1 && crypto.verify(null, Buffer.from(bytes(sent[i].body)), keys.publicKey, Buffer.from(String(sent[i].body.sig), "hex"));
    const shell = fs.readFileSync(path.join(ROOT, "shell", "main.js"), "utf8");
    const f = { kept: JSON.stringify(kept) === JSON.stringify(LICS), forgot: gone === undefined,
      co: list.coadmins.length === 2 && list.coadmins[0].person === ADA && list.coadmins[1].coadmin === REF("5e") && list.as === "owner",
      transfer: !!list.transfer && list.transfer.to === ADA && list.transfer.lapses === "2027-01-09" && list.transfer.name === "Ada",
      lapsed: list.lapsed.length === 2 && list.lapsed[0].to === BEN && list.lapsed[1].coadmin === REF("5f"),
      /* The cancellation names the transfer it was shown, by whom it is to (ownership 19). */
      cancel: sent[1].route === "owner/transfer/cancel" && sent[1].body.to === ADA && v(1, (b) => Q.ownerTransferCancelBytes(b)),
      dismiss: sent[2].route === "lapse/dismiss" && v(2, (b) => Q.lapseDismissBytes(b)),
      withdraw: sent[3].route === "coadmin/remove" && v(3, (b) => Q.coadminRemoveHandleBytes(b)),
      nothing: sent.length === n && bad.every((x) => x.ok === false),
      shellPicks: shell.includes("const pick = list.find((x) => x.licence === chosen) || list.find((x) => x.role === \"owner\") || list[0]; /* plant:admin-chosen */")
        && /answer\("studio:licence-choose"[\s\S]{0,400}writeStore\(Object\.assign\(\{\}, readStore\(\), \{ adminLicence: r \}\)\); \/\* plant:admin-choose \*\//.test(shell) };
    check(Object.values(f).every(Boolean), "ad31 the client keeps what a person administers and an administrator's seat list adds only whole, signs Cancel transfer, Dismiss and"
      + " Withdraw with the licence named, and the shell names the licence chosen here, else owned, else the first", f);
  },
  async ad32() {
    const C = await import(pathToFileURL(path.join(ROOT, "src", "licence-client.mjs")).href);
    const Q = await import(pathToFileURL(path.join(ROOT, "service", "licence", "requests.mjs")).href);
    const keys = crypto.generateKeyPairSync("ed25519"), REF1 = REF("1a");
    const open = { privateKey: keys.privateKey, public: keys.publicKey.export({ format: "der", type: "spki" }).subarray(-32).toString("hex"), licence: REF1 };
    /* Each route answered as the service answered it (tests/fixtures/admin-person-answers.json). */
    const by = { "seat/list": RECORD.seatFind, "coadmin/add": RECORD.coadminAddAddress, "coadmin/remove": RECORD.coadminRemove, "owner/transfer": RECORD.transfer,
      "person/remove": RECORD.personRemove };
    const sent = [];
    const ask = async (route, bytes) => { sent.push({ route, body: JSON.parse(Buffer.from(bytes).toString("utf8")) });
      const r = by[route] || { status: 404, body: { ok: false, reason: "no-seat" } };
      return { status: r.status, bytes: Buffer.from(JSON.stringify(r.body)) }; };
    const ida = RECORD.seatFind.body.seats.find((x) => x.team), ola = RECORD.seatFind.body.seats.find((x) => x.coadmin);
    const found = C.seatFind ? await C.seatFind(ask, open, "  colleague ", 1_800_000_000_000) : null;
    const added = C.addCoadmin ? await C.addCoadmin(ask, open, { address: " new.one@example.test " }, 1_800_000_000_001) : null;
    if (C.addCoadmin) await C.addCoadmin(ask, open, { person: ida.person }, 1_800_000_000_002);
    const removedCo = C.removeCoadmin ? await C.removeCoadmin(ask, open, ola.person, 1_800_000_000_003) : null;
    const moved = C.transferOwner ? await C.transferOwner(ask, open, ola.person, 1_800_000_000_004) : null;
    const removed = C.removePerson ? await C.removePerson(ask, open, ida.person, 1_800_000_000_005) : null;
    const n = sent.length;
    const bad = C.addCoadmin ? [await C.addCoadmin(ask, open, { address: "not an address" }, 1), await C.removeCoadmin(ask, open, "x", 1), await C.transferOwner(ask, open, "x", 1),
      await C.removePerson(ask, open, "x", 1)] : [];
    const v = (i, route, bytes) => !!sent[i] && sent[i].route === route && sent[i].body.licence === REF1
      && crypto.verify(null, Buffer.from(bytes(sent[i].body)), keys.publicKey, Buffer.from(String(sent[i].body.sig), "hex"));
    const shell = fs.readFileSync(path.join(ROOT, "shell", "main.js"), "utf8");
    const pre = fs.readFileSync(path.join(ROOT, "shell", "preload.js"), "utf8");
    const f = {
      find: v(0, "seat/list", (b) => Q.seatListFindBytes(b)) && sent[0].body.q === "colleague",
      findRead: !!found && found.ok === true && found.people.length === RECORD.seatFind.body.seats.length && found.people.every((x) => !("code" in x))
        && found.people.some((x) => x.team && x.team.label === "Support north") && found.people.some((x) => x.coadmin === true) && found.more === false,
      addAddress: v(1, "coadmin/add", (b) => Q.coadminAddAddressBytes(b)) && sent[1].body.address === "new.one@example.test" && !!added && added.coadmin === RECORD.coadminAddAddress.body.coadmin,
      addPerson: v(2, "coadmin/add", (b) => Q.coadminAddBytes(b)) && sent[2].body.person === ida.person,
      removeCo: v(3, "coadmin/remove", (b) => Q.coadminRemoveBytes(b)) && sent[3].body.person === ola.person && !!removedCo && removedCo.ok === true,
      transfer: v(4, "owner/transfer", (b) => Q.ownerTransferBytes(b)) && sent[4].body.to === ola.person && !!moved && moved.ok === true && moved.transfer.to === ola.person,
      remove: v(5, "person/remove", (b) => Q.personRemoveBytes(b)) && sent[5].body.person === ida.person && !!removed && removed.ok === true,
      nothing: n === 6 && sent.length === n && bad.length === 4 && bad.every((x) => x.ok === false),
      shell: ["coadmin-add", "coadmin-remove", "transfer", "person-remove", "seat-find"].every((k) => shell.includes('answer("studio:licence-' + k + '"') && pre.includes('"studio:licence-' + k + '"'))
        && /keepTyped\("coadmin", a\.coadmin, \{ address, at: Date\.now\(\) \}\)/.test(shell) };
    check(Object.values(f).every(Boolean), "ad32 the client signs the search, a co-administrator added by address and by pseudonym, one removed, the transfer and a removal from the"
      + " licence, each over requests.mjs's bytes with the licence named, reads each answer as the service recorded it, keeps no code, and sends nothing malformed;"
      + " the shell answers each, keeping an address it added for its handle", f);
  },
  async ad30() {
    const src = fs.readFileSync(path.join(ROOT, "ui", "lang.js"), "utf8");
    const bad = [];
    for (const k of NEW_KEYS) {
      const m = src.match(new RegExp("^\\s*" + JSON.stringify(k).replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ":\\s*(\"(?:[^\"\\\\]|\\\\.)*\")", "m"));
      if (!m) { bad.push(k + ": no pair"); continue; }
      const pl = JSON.parse(m[1]).replace(/\{[A-Z]+\}/g, "");
      /* A capitalised word inside a sentence is a name unless it is the product's own; an address, a digit run but the 30 days, a name. */
      const inner = pl.split(/[.:]\s+/).flatMap((x) => x.split(/\s+/).slice(1)).filter((w) => /^\p{Lu}/u.test(w) && !/^Studi[oa]\.?$/.test(w));
      if (inner.length || /@/.test(pl) || /\d/.test(pl.replace(/\b30\b/, ""))) bad.push(k + ": " + JSON.stringify(inner));
    }
    check(bad.length === 0, "ad30 no Polish string of the new pairs holds a fixed name: every person, address, organisation and day is a slot", bad);
  },
});

/* THE ACTS ON ONE PERSON (screens 2, 3, 4, 8 to 10): the page is drawn from the service's own answers (RECORD), read through Studio's own
   client and handed as the shell hands them; the pending address is the one this Studio typed (shell/main.js adminSeatsOf). */
const PEOPLE = await (async () => {
  const C = await import(pathToFileURL(path.join(ROOT, "src", "licence-client.mjs")).href);
  const keys = crypto.generateKeyPairSync("ed25519");
  const open = { privateKey: keys.privateKey, public: keys.publicKey.export({ format: "der", type: "spki" }).subarray(-32).toString("hex"), licence: REF("1a") };
  const via = (r) => async () => ({ status: r.status, bytes: Buffer.from(JSON.stringify(r.body)) });
  const list = await C.seatList(via(RECORD.seatList), open, 1_800_000_000_000), teams = await C.teamList(via(RECORD.teamList), open, 1_800_000_000_000);
  const found = {};
  for (const [q, k] of [["colleague", "seatFind"], ["jan", "seatFindLeader"], ["nobody", "seatFindNone"]]) {
    const r = await C.seatFind(via(RECORD[k]), open, q, 1_800_000_000_000);
    found[q] = { people: r.people, more: r.more };
  }
  const seats = { seats: list.seats, counts: list.counts, as: list.as, lapsed: list.lapsed, transfer: list.transfer || null,
    coadmins: list.coadmins.map((x) => (x.coadmin ? Object.assign({ address: "new.ca14@contoso.example" }, x) : x)) };
  const by = (q, f) => found[q].people.find(f);
  return { seats, teams: teams.teams, found, ida: by("colleague", (x) => x.team), ola: by("colleague", (x) => x.coadmin), nik: by("colleague", (x) => !x.team && !x.coadmin),
    jan: found.jan.people[0], asCo: Object.assign({}, seats, { as: "coadmin" }) };
})();
const OWNED = [{ licence: REF("1a"), name: "Harbour Ltd", role: "owner", held: 5, of: 15 }];
const bootPeople = (browser, o) => boot(browser, Object.assign({ administers: OWNED, seats: PEOPLE.seats, teams: PEOPLE.teams, found: PEOPLE.found }, o));
/* A LICENCE OF THE DIRECTORY'S SEATS as its administrator's Studio reads it: the service's own answers (tests/licence-service.mjs DA1), read
   through Studio's own client and handed on as the shell hands them (shell/main.js leadSeatsNow and adminSeatsOf). */
const DIRP = await (async () => {
  const C = await import(pathToFileURL(path.join(ROOT, "src", "licence-client.mjs")).href);
  const R = JSON.parse(fs.readFileSync(path.join(ROOT, "tests", "fixtures", "directory-admin-answers.json"), "utf8")).cases;
  const keys = crypto.generateKeyPairSync("ed25519");
  const open = { privateKey: keys.privateKey, public: keys.publicKey.export({ format: "der", type: "spki" }).subarray(-32).toString("hex"), licence: REF("1a") };
  const via = (r) => async () => ({ status: r.status, bytes: Buffer.from(JSON.stringify(r.body)) });
  const list = await C.seatList(via(R.seatList), open, 1_800_000_000_000), teams = await C.teamList(via(R.teamList), open, 1_800_000_000_000);
  const find = await C.seatFind(via(R.seatFind), open, "colleague", 1_800_000_000_000);
  const seats = Object.assign({ seats: list.seats, counts: list.counts, orgDesks: list.orgDesks },
    list.as ? { as: list.as, coadmins: list.coadmins, lapsed: list.lapsed, transfer: list.transfer || null } : {});
  const card = await C.licenceAdmin(via(R.card), open, "microsoft", "id-token", 1_800_000_000_000);
  return { seats, teams: teams.teams, found: { colleague: { people: find.people, more: find.more } }, agent: find.people[0], card: card.card };
})();
const DIR_OWNED = [Object.assign({}, OWNED[0], { role: "directory" })];
const bootDir = (browser, o) => boot(browser, Object.assign({ administers: DIR_OWNED, seats: DIRP.seats, teams: DIRP.teams, found: DIRP.found }, o));
/* Types into a search field as a person does: the value set and one input event, then the answer waited for. */
async function typeIn(page, sel, q) {
  await page.evaluate((sel, q) => { const el = document.querySelector(sel); el.focus(); el.value = q; el.dispatchEvent(new Event("input", { bubbles: true })); }, sel, q);
  await W(450);
}
/** The act's bubble as hung: its kind, title, sub, lines, presses and side, and what it hangs from. */
const actBub = (page) => page.evaluate(() => {
  const b = document.querySelector("#admActBub"), at = document.querySelector("#main [data-adm-pressed]");
  if (!b) return null;
  const br = b.getBoundingClientRect(), ar = at ? at.getBoundingClientRect() : null;
  const gap = ar ? Math.max(ar.left - br.right, br.left - ar.right, ar.top - br.bottom, br.top - ar.bottom) : null;
  return { kind: b.getAttribute("data-adm-act"), side: b.getAttribute("data-side"), title: b.querySelector("h3").textContent.replace(/\u00a0/g, " "), sub: ((b.querySelector(".vb-sub") || {}).textContent || "").replace(/\u00a0/g, " "),
    /* Polish binds a one-letter word to the next with U+00A0 (ui/administration.js); the words are read as the table has them, and \`bound\` as drawn. */
    bound: Array.from(b.querySelectorAll("h3, .vb-sub, .vb-out, .vb-said")).map((x) => x.textContent),
    out: Array.from(b.querySelectorAll(".vb-out")).map((x) => x.textContent.replace(/\u00a0/g, " ")),
    /* The last line of each body as drawn, and the measure it was set in. */
    last: Array.from(b.querySelectorAll(".vb-out")).map((x) => { const r = document.createRange(); r.selectNodeContents(x); const rs = Array.from(r.getClientRects()).filter((q) => q.width > 0);
      const bot = Math.max(...rs.map((q) => q.bottom)), ln = rs.filter((q) => Math.abs(q.bottom - bot) < 2);
      return { last: Math.max(...ln.map((q) => q.right)) - Math.min(...ln.map((q) => q.left)), measure: x.clientWidth, lines: new Set(rs.map((q) => Math.round(q.bottom))).size }; }),
    balanced: Array.from(b.querySelectorAll(".vb-out")).every((x) => { const cs = getComputedStyle(x); return cs.getPropertyValue("text-wrap-style") === "balance" || cs.getPropertyValue("text-wrap") === "balance"; }), rows: Array.from(b.querySelectorAll(".vb-list li")).map((x) => x.innerText.replace(/\s+/g, " ").trim()),
    presses: Array.from(b.querySelectorAll(".tour-actions button")).map((x) => [x.textContent, x.getAttribute("data-act"), x.disabled]),
    said: ((b.querySelector("[data-adm-act-said]") || {}).textContent || "").replace(/\u00a0/g, " "),
    saidBalanced: Array.from(b.querySelectorAll("[data-adm-act-said]")).every((x) => { const cs = getComputedStyle(x); return cs.getPropertyValue("text-wrap-style") === "balance" || cs.getPropertyValue("text-wrap") === "balance"; }),
    pressed: at ? at.getAttribute("data-adm-act-anchor") : null,
    expanded: at ? at.getAttribute("aria-expanded") : null, near: gap !== null && gap < 40, count: document.querySelectorAll("#main .bub").length };
});
const hung = async (page) => { await page.waitForFunction(() => { const b = document.querySelector("#admActBub"); return b && b.getAttribute("data-side") !== "none"; }, { timeout: 5000 }).catch(() => {}); await W(120); };
const doneAct = (b, kind) => !!b && b.kind === kind && b.side !== "none" && b.near && b.expanded === "true" && b.count === 1;
Object.assign(LEGS, {
  async ad33(browser) {
    const f = {}, seen = {};
    for (const pl of [false, true]) {
      const L = pl ? "pl" : "en";
      const { page, errors } = await bootPeople(browser, { pl });
      /* MOVED (the designer's notes of 15 December): Find a person in the heading went to the bar, which says what it searches. */
      const head = await page.evaluate(() => ({ field: !!document.querySelector("#main .adm-head input"), ph: (document.querySelector("#chrome #q") || {}).placeholder }));
      await typeIn(page, "#chrome #q", "colleague");
      const asked = await page.evaluate(() => window.__finds.slice());
      const shape = await page.evaluate(() => { const t = (e) => (e ? e.textContent.replace(/\s+/g, " ").trim() : "");
        const res = document.querySelector("#main [data-adm-results]");
        const at = (sel) => { const e = res && res.querySelector(sel); return e ? Array.from(res.querySelectorAll("*")).indexOf(e) : -1; };
        return { crumb: t(document.querySelector("#main .adm-crumb")), noCrumb: !!document.querySelector("#main [data-found-words]")
          && !document.querySelector("#main [data-found-words]").previousElementSibling, words: t(document.querySelector("#main [data-found-words]")),
          heads: res ? Array.from(res.querySelectorAll(".res-h")).map(t) : [], peopleAt: at("#admFound"), teamsAt: at(".tcards"),
          teams: Array.from(document.querySelectorAll("#admRes .team-card")).map((c) => c.getAttribute("data-label")), drawing: !!document.querySelector("#admOrg"),
          actsUnchosen: document.querySelectorAll("#admFound .adm-acts").length }; });
      const rows = await text(page, "#admFound li");
      /* The acts stand on the chosen row only, as on everyone with a seat. */
      const choose = async (who) => { await press(page, '#admFound [data-act="adm-find-pick"][data-v="' + who + '"]'); await W(150);
        return page.evaluate((p) => ({ mine: Array.from(document.querySelectorAll('#admFound li[data-v="' + p + '"] .adm-acts button')).map((b) => b.textContent.trim()).join(),
          others: Array.from(document.querySelectorAll("#admFound li")).filter((li) => li.getAttribute("data-v") !== p && li.querySelector(".adm-acts")).length }), who); };
      const ola = await choose(PEOPLE.ola.person), ida = await choose(PEOPLE.ida.person);
      /* the keys: Down from the bar goes to the first person */
      await page.evaluate(() => { const q = document.querySelector("#chrome #q"); q.focus(); q.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true, cancelable: true })); });
      const down = await page.evaluate(() => !!document.activeElement && document.activeElement.matches("#admFound li[data-adm-found]"));
      await typeIn(page, "#chrome #q", "north");
      const byTeam = await page.evaluate(() => ({ people: document.querySelectorAll("#admFound li").length, teams: Array.from(document.querySelectorAll("#admRes .team-card")).map((c) => c.getAttribute("data-label")),
        all: Array.from(document.querySelectorAll("#admOrg .team-card, #main .team-card")).length }));
      await typeIn(page, "#chrome #q", "nobody");
      const none = await text(page, "#main [data-adm-none]");
      await page.close();
      f[L + "Bar"] = !head.field && head.ph === (pl ? "Szukaj osób i zespołów" : "Search people and teams");
      f[L + "Asked"] = asked.join() === "colleague";
      f[L + "Shape"] = shape.crumb === "" && shape.noCrumb && shape.words === "colleague" && !shape.drawing
        && JSON.stringify(shape.heads) === JSON.stringify(pl ? ["Osoby", "Zespoły"] : ["People", "Teams"]) && JSON.stringify(shape.teams) === JSON.stringify(["Support north"]);
      f[L + "PeopleFirst"] = shape.peopleAt >= 0 && shape.teamsAt > shape.peopleAt;
      f[L + "Rows"] = rows.length === 3 && rows.some((r) => r.indexOf("CC Colleague ca14-ida " + (pl ? "Support north · członek zespołu" : "Support north · team member")) === 0)
        && rows.some((r) => r.indexOf("CC Colleague ca14-ola " + (pl ? "Członek zespołu" : "Team member")) === 0);
      /* A co-administrator is offered Release seat and Sign out everywhere; anyone else Remove from licence too (ad40 holds Sign out everywhere). */
      f[L + "ChosenOnly"] = shape.actsUnchosen === 0 && ola.others === 0 && ida.others === 0;
      f[L + "Acts"] = ola.mine === (pl ? "Zwolnij miejsce,Wyloguj wszędzie" : "Release seat,Sign out everywhere") && ida.mine === (pl ? "Zwolnij miejsce,Wyloguj wszędzie,Usuń z licencji" : "Release seat,Sign out everywhere,Remove from licence");
      f[L + "Down"] = down;
      /* the control: the teams that do not match are not on the page */
      f[L + "ByTeam"] = byTeam.people === 0 && JSON.stringify(byTeam.teams) === JSON.stringify(["Support north"]) && byTeam.all === 1;
      f[L + "None"] = none[0] === (pl ? "Żadna osoba ani zespół nie pasuje do tego wyszukiwania." : "No person or team matches this search.");
      f[L + "Clean"] = errors.length === 0;
      seen[L] = { rows, shape, ola, ida, byTeam, errors };
    }
    const co = await bootDir(browser, {});
    await typeIn(co.page, "#chrome #q", "colleague");
    await press(co.page, '#admFound [data-act="adm-find-pick"][data-v="' + DIRP.agent.person + '"]');
    await W(150);
    /* Sign out everywhere alone: removal on such a licence is the directory's (ad42). */
    const coSeen = await co.page.evaluate(() => ({ rows: document.querySelectorAll("#admFound li").length,
      acts: Array.from(document.querySelectorAll("#admFound li.on .adm-acts button")).map((b) => b.getAttribute("data-v")) }));
    f.companyNoRemove = coSeen.rows === DIRP.found.colleague.people.length && coSeen.acts.length >= 1 && coSeen.acts.every((v) => v === "signout");
    await co.page.close();
    check(Object.values(f).every((v) => v === true), "ad33 the bar takes over Find a person, saying it searches people and teams: typing asks the shell once the typing rests, and the"
      + " page is the words' found page with no crumb above it, the people first by name over team and role, the chosen row with its acts, never Remove"
      + " for a co-administrator nor on a licence of the directory's seats, the chosen row alone with its acts, Down from the bar to the first; then the teams whose name, leader or members"
      + " match, the others gone; nothing found is one line; English and Polish", { f, seen, coSeen });
  },
  /* THE FOUND LIST'S ROW KEYS AND MOUSE (ui/row-walk.js, wired in ui/administration.js wireLists): Down and Up walk the people, Enter on a
     row and a double click show the person's team on the drawing, the words going, and a right click chooses the row and opens its menu. */
  async ad33b(browser) {
    const f = {};
    const { page, errors } = await bootPeople(browser, {});
    const key = (k) => page.evaluate((k) => { const t = document.activeElement; t.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true })); }, k).then(() => W(120));
    const on = () => page.evaluate(() => (document.activeElement && document.activeElement.getAttribute("data-adm-found")) || "");
    await typeIn(page, "#chrome #q", "colleague");
    const order = await page.evaluate(() => Array.from(document.querySelectorAll("#admFound li[data-adm-found]")).map((li) => li.getAttribute("data-adm-found")));
    await page.evaluate(() => document.querySelector("#chrome #q").focus());
    await key("ArrowDown"); const a = await on();
    await key("ArrowDown"); const b = await on();
    await key("ArrowUp"); const c = await on();
    f.walk = order.length === 3 && a === order[0] && b === order[1] && c === order[0];
    /* Enter on Ida's row: her team on the drawing, the words gone */
    await page.evaluate((p) => document.querySelector('#admFound li[data-adm-found="' + p + '"]').focus(), PEOPLE.ida.person);
    await key("Enter"); await W(300);
    const entered = await page.evaluate(() => ({ drawing: !!document.querySelector("#admOrg"), words: document.querySelector("#chrome #q").value, found: !!document.querySelector("#admFound") }));
    f.enter = entered.drawing && entered.words === "" && !entered.found;
    /* a right click chooses the row and opens its menu */
    await typeIn(page, "#chrome #q", "colleague");
    const box = await page.evaluate((p) => { const r = document.querySelector('#admFound li[data-adm-found="' + p + '"]').getBoundingClientRect(); return { x: r.left + 30, y: r.top + r.height / 2 }; }, PEOPLE.nik.person);
    await page.mouse.click(box.x, box.y, { button: "right" }); await W(300);
    const right = await page.evaluate((p) => ({ menu: !!document.querySelector("#ctxMenu:not([hidden])") && (document.querySelector("#ctxMenu").innerText || "").trim().length > 0,
      chosen: !!document.querySelector('#admFound li.on[data-adm-found="' + p + '"]') }), PEOPLE.nik.person);
    f.right = right.menu && right.chosen;
    await page.keyboard.press("Escape"); await W(150);
    /* a double click on Ida's row shows her team */
    const box2 = await page.evaluate((p) => { const r = document.querySelector('#admFound li[data-adm-found="' + p + '"]').getBoundingClientRect(); return { x: r.left + 30, y: r.top + r.height / 2 }; }, PEOPLE.ida.person);
    await page.mouse.click(box2.x, box2.y, { count: 2 }); await W(400);
    const dbl = await page.evaluate(() => ({ drawing: !!document.querySelector("#admOrg"), words: document.querySelector("#chrome #q").value }));
    f.double = dbl.drawing && dbl.words === "";
    f.clean = errors.length === 0;
    await page.close();
    check(Object.values(f).every((v) => v === true), "ad33b the found list's rows: Down and Up walk the people from the bar, Enter and a double click show the person's team with the words gone,"
      + " and a right click chooses the row and opens its menu", { f, order, a, b, c, entered, right, dbl, errors });
  },
  async ad34(browser) {
    const f = {};
    for (const pl of [false, true]) {
      const L = pl ? "pl" : "en";
      const { page, errors } = await bootPeople(browser, { pl });
      await typeIn(page, "#chrome #q", "colleague");
      await press(page, '#admFound [data-act="adm-find-pick"][data-v="' + PEOPLE.ida.person + '"]');
      await W(150);
      await press(page, '#admFound li[data-v="' + PEOPLE.ida.person + '"] [data-act="adm-act-open"][data-v="remove"]');
      await hung(page);
      const b = await actBub(page);
      const findsBefore = await page.evaluate(() => window.__finds.length);
      await page.evaluate(() => { window.__admRefuse = true; });
      await press(page, '#admActBub [data-act="adm-act-go"]');
      await W(300);
      const refused = await actBub(page);
      /* Ownership 9: a refused Remove reads the people found again, so an action no longer the person's is not left offered. */
      f[L + "FoundAgain"] = (await page.evaluate(() => window.__finds.length)) === findsBefore + 1;
      await page.evaluate(() => { window.__admRefuse = false; window.__asked.length = 0; });
      await press(page, '#admActBub [data-act="adm-act-go"]');
      await W(500);
      const after = await page.evaluate(() => ({ adm: window.__adm.map((x) => x.join(":")), bub: !!document.querySelector("#admActBub"),
        reread: window.__asked.filter((k) => k === "licenceSeats" || k === "licenceTeams").sort().join() }));
      await page.close();
      f[L + "Hung"] = doneAct(b, "remove") && b.pressed === "rm:" + PEOPLE.ida.person;
      f[L + "Words"] = !!b && b.title === (pl ? "Usunięcie z licencji: Colleague ca14-ida" : "Remove Colleague ca14-ida from the licence")
        && b.sub === (pl ? "Support north · członek zespołu" : "Support north · team member") && b.out.length === 1
        && b.out[0].startsWith(pl ? "Ta osoba straci dostęp do Etiudy" : "This person loses access to Etiuda")
        /* The designer's timing: online computers within an hour, any other at its next connection. */
        && b.out[0].indexOf(pl ? "Na jej komputerach Etiuda przestanie działać w ciągu godziny albo przy najbliższym połączeniu z internetem."
          : "Etiuda stops working on their computers within the hour, or the next time they go online.") > 0
        && JSON.stringify(b.presses.map((x) => x[0])) === JSON.stringify(pl ? ["Anuluj", "Potwierdź"] : ["Cancel", "Confirm"]);
      /* Chromium balances up to six lines and this body ran to seven at 340, so the bubble is 380 wide; its last line is at least half the measure. */
      f[L + "Balanced"] = !!b && b.last.length === 1 && b.last[0].last >= b.last[0].measure / 2;
      if (!f[L + "Balanced"]) f[L + "LastSeen"] = b && b.last;
      /* Polish: no one-letter word stands before a breakable space, and the bubble does bind some (w licencji, z licencji, w ciągu). */
      f[L + "Bound"] = !!b && (pl ? b.bound.every((x) => !/(^|[\s(])[wziaouWZIAOU] \S/.test(x)) && b.bound.some((x) => /(^|[\s(])[wziaouWZIAOU]\u00a0\S/.test(x))
        : b.bound.every((x) => x.indexOf("\u00a0") < 0));
      f[L + "Refused"] = !!refused && /did not accept/.test(refused.said);
      f[L + "Asked"] = after.adm.join() === "remove:" + PEOPLE.ida.person + ",remove:" + PEOPLE.ida.person && !after.bub && after.reread === "licenceSeats,licenceTeams";
      f[L + "Clean"] = errors.length === 0;
      if (!f[L + "Words"] || !f[L + "Hung"] || !f[L + "Asked"]) f[L + "Seen"] = [b, after];
    }
    /* A team leader: the team they lead will have none until one is named. */
    for (const pl of [false, true]) {
      const { page } = await bootPeople(browser, { pl });
      await typeIn(page, "#chrome #q", "jan");
      await press(page, '#admFound [data-act="adm-find-pick"][data-v="' + PEOPLE.jan.person + '"]');
      await W(150);
      await press(page, '#admFound li[data-v="' + PEOPLE.jan.person + '"] [data-act="adm-act-open"][data-v="remove"]');
      await hung(page);
      const b = await actBub(page);
      await page.close();
      f[(pl ? "pl" : "en") + "Leader"] = !!b && b.sub === (pl ? "Support north · lider zespołu" : "Support north · team leader") && b.out.length === 2
        && b.out[1] === (pl ? "Zespół Support north nie będzie mieć lidera, dopóki ktoś nie zostanie wyznaczony." : "Support north will have no team leader until one is named.");
    }
    check(Object.values(f).every(Boolean), "ad34 Remove from licence: one bubble hung from the press, marked; its title, the person's team and role, what ends and"
      + " what stays, and for a team leader the team left with none; Cancel and Confirm; a refusal said in the bubble, the people found read again; Confirm asks the shell"
      + " once for the person, and the seats and teams are read again; English and Polish", f);
  },
  async ad35(browser) {
    const f = {};
    for (const [pl, as] of [[false, "owner"], [true, "owner"], [false, "coadmin"]]) {
      const L = (pl ? "pl" : "en") + as;
      const { page, errors } = await bootPeople(browser, { pl, seats: as === "owner" ? PEOPLE.seats : PEOPLE.asCo, owner: as === "owner" });
      const button = await text(page, '#admRoot [data-act="adm-act-open"][data-v="co-add"]');
      await press(page, '#admRoot [data-act="adm-act-open"][data-v="co-add"]');
      await hung(page);
      const empty = await actBub(page);
      await typeIn(page, "#admActBub [data-adm-act-q]", "colleague");
      const listed = await actBub(page);
      await press(page, '#admActBub [data-act="adm-act-pick"][data-v="' + PEOPLE.ida.person + '"]');
      await W(150);
      const picked = await actBub(page);
      await press(page, '#admActBub [data-act="adm-act-go"]');
      await W(400);
      await press(page, '#admRoot [data-act="adm-act-open"][data-v="co-add"]');
      await hung(page);
      await typeIn(page, "#admActBub [data-adm-act-q]", "new.one@example.test");
      await press(page, '#admActBub [data-act="adm-act-pick"][data-v="@new.one@example.test"]');
      await W(150);
      const addr = await actBub(page);
      await press(page, '#admActBub [data-act="adm-act-go"]');
      await W(400);
      const asked = await page.evaluate(() => window.__adm.map((x) => x.join(":")));
      const shown = await page.evaluate(() => window.__shown.map((x) => x.join(":")));
      await page.close();
      f[L + "Shown"] = shown.join() === "co-add:" + OWNED[0].licence + ",co-add:" + OWNED[0].licence;
      f[L + "Button"] = button[0] === (pl ? "Dodaj współadministratora" : "Add a co-administrator");
      f[L + "Hung"] = doneAct(empty, "co-add") && empty.pressed === "co-add" && empty.title === (pl ? "Dodaj współadministratora" : "Add a co-administrator")
        && empty.sub === (pl ? "od razu · nie zajmuje miejsca" : "takes effect at once · uses no seat") && empty.rows.length === 0 && empty.presses[1][2] === true;
      f[L + "Rows"] = !!listed && listed.rows.length === 2 && !listed.rows.some((r) => /ca14-ola/.test(r));
      f[L + "Out"] = !!picked && picked.out[0] === (pl ? "Colleague ca14-ida może wtedy zmieniać liderów zespołów, dodawać i usuwać współadministratorów."
        : "Colleague ca14-ida can then change team leaders, and add or remove co-administrators.")
        && JSON.stringify(picked.presses.map((x) => [x[0], x[2]])) === JSON.stringify(pl ? [["Anuluj", false], ["Potwierdź", false]] : [["Cancel", false], ["Confirm", false]]);
      f[L + "Address"] = !!addr && addr.rows.some((r) => r.startsWith("@ new.one@example.test")) && (pl ? /^Dołączy do administratorów po zalogowaniu przed \d+ \S+$/ : /^Becomes a co-administrator on signing in before \d+ \S+$/).test(addr.out[0] || "");
      f[L + "Asked"] = asked.join() === 'co-add:{"person":"' + PEOPLE.ida.person + '"},co-add:{"address":"new.one@example.test"}';
      f[L + "Clean"] = errors.length === 0;
    }
    check(Object.values(f).every(Boolean), "ad35 Add a co-administrator, for the owner and a co-administrator: one bubble hung from the button, marked; the people found but"
      + " the owner and co-administrators, or an address typed whole; the line for the one chosen; Confirm asks the shell once, by pseudonym or"
      + " by address, naming the licence the tab shows; English and Polish", f);
  },
  async ad36(browser) {
    const f = {};
    for (const [pl, as] of [[false, "owner"], [true, "owner"], [false, "coadmin"]]) {
      const L = (pl ? "pl" : "en") + as;
      const { page, errors } = await bootPeople(browser, { pl, seats: as === "owner" ? PEOPLE.seats : PEOPLE.asCo, owner: as === "owner" });
      const row = await page.evaluate((p) => { const r = document.querySelector('#admRoot [data-adm-coadmin="' + p + '"]'); return r ? [r.getAttribute("data-act"), r.innerText] : null; }, PEOPLE.ola.person);
      await press(page, '#admRoot [data-adm-coadmin="' + PEOPLE.ola.person + '"]');
      await hung(page);
      const b = await actBub(page);
      await press(page, '#admActBub [data-act="adm-act-go"]');
      await W(400);
      const asked = await page.evaluate(() => window.__adm.map((x) => x.join(":")));
      await page.close();
      f[L + "Row"] = !!row && row[0] === "adm-act-open" && !/Remove co-administrator|Usuń współadministratora/.test(row[1]);
      f[L + "Hung"] = doneAct(b, "co-remove") && b.pressed === "co:" + PEOPLE.ola.person;
      f[L + "Words"] = !!b && b.title === "Colleague ca14-ola" && b.sub === (pl ? "współadministrator od 2 listopada" : "co-administrator since 2 November")
        && b.out[0] === (pl ? "Colleague ca14-ola od razu traci dostęp do tej karty. Zespoły i praca pozostają bez zmian." : "Colleague ca14-ola loses access to this tab at once. Their teams and work are unchanged.")
        && JSON.stringify(b.presses.map((x) => x[0])) === JSON.stringify(pl ? ["Anuluj", "Usuń współadministratora"] : ["Cancel", "Remove co-administrator"]);
      f[L + "Asked"] = asked.join() === "co-remove:" + PEOPLE.ola.person;
      f[L + "Clean"] = errors.length === 0;
      if (!f[L + "Words"]) f[L + "Seen"] = b;
    }
    check(Object.values(f).every(Boolean), "ad36 Remove co-administrator: pressing a co-administrator's row, for the owner and a co-administrator, hangs one bubble from it"
      + " titled by the person, the day they became one, what changes, and Remove co-administrator, asked of the shell once; English and Polish", f);
  },
  async ad37(browser) {
    const f = {};
    for (const pl of [false, true]) {
      const L = pl ? "pl" : "en";
      const { page, errors } = await bootPeople(browser, { pl });
      await press(page, "#admRoot [data-adm-owner]");
      await hung(page);
      const b = await actBub(page);
      await press(page, '#admActBub [data-act="adm-act-pick"][data-v="' + PEOPLE.ola.person + '"]');
      await W(150);
      const picked = await actBub(page);
      await press(page, '#admActBub [data-act="adm-act-go"]');
      await W(400);
      const asked = await page.evaluate(() => window.__adm.map((x) => x.join(":")));
      await page.close();
      f[L + "Hung"] = doneAct(b, "transfer") && b.pressed === "owner";
      f[L + "Words"] = !!b && b.title === (pl ? "Przeniesienie własności licencji: Harbour Ltd" : "Transfer ownership of Harbour Ltd")
        && b.rows.length === 1 && b.rows[0] === "CC Colleague ca14-ola " + (pl ? "Współadministrator" : "Co-administrator") && b.presses[1][2] === true;
      f[L + "Out"] = !!picked && picked.out[0] === (pl ? "Colleague ca14-ola przejmuje własność przy następnym uruchomieniu Studia. Do tego czasu właściciel się nie zmienia i może przeniesienie anulować, a potem zostaje współadministratorem."
        : "Colleague ca14-ola becomes the owner when they next open Studio. Until then you remain the owner and can cancel; afterwards, a co-administrator.")
        && picked.presses[1][0] === (pl ? "Potwierdź" : "Confirm") && picked.presses[1][2] === false;
      f[L + "Asked"] = asked.join() === "transfer:" + PEOPLE.ola.person;
      f[L + "Clean"] = errors.length === 0;
      if (!f[L + "Words"]) f[L + "Seen"] = b;
    }
    const co = await bootPeople(browser, { seats: PEOPLE.asCo, owner: false });
    f.coNoPress = await co.page.evaluate(() => { const r = document.querySelector("#admRoot [data-adm-owner]"); return !!r && !r.hasAttribute("data-act"); });
    await co.page.close();
    /* An owner holding no seat (ownership 13) is not among the seats, and still has the row to transfer from. */
    const so = await bootPeople(browser, { seats: Object.assign({}, PEOPLE.seats, { seats: PEOPLE.seats.seats.filter((x) => !x.owner) }) });
    f.seatlessPress = await so.page.evaluate(() => { const r = document.querySelector("#admRoot [data-adm-owner]"); return !!r && r.getAttribute("data-act") === "adm-act-open"; });
    await so.page.close();
    check(Object.values(f).every(Boolean), "ad37 Transfer ownership: the owner's own row, for the owner alone, hangs one bubble from it with the co-administrators to choose"
      + " from; the line for the one chosen; Confirm asks the shell once for them; English and Polish", f);
  },
  async ad38(browser) {
    const f = {};
    for (const pl of [false, true]) {
      const L = pl ? "pl" : "en";
      const { page, errors } = await bootPeople(browser, { pl });
      const lines = await page.evaluate(() => ["#admRoot [data-adm-pending] .ax-tt small", "#admRoot [data-adm-transfer]"].map((sel) => {
        const el = document.querySelector(sel);
        const cs = getComputedStyle(el || document.body);
        return el ? { sel, fits: el.scrollWidth <= el.clientWidth + 1, wraps: cs.whiteSpace === "normal", h: el.getBoundingClientRect().height,
          balanced: cs.getPropertyValue("text-wrap-style") === "balance" || cs.getPropertyValue("text-wrap") === "balance", text: el.textContent } : { sel, missing: true };
      }));
      /* Both lines are long enough at this width to need a second line, so a line still clipped cannot pass by being short. */
      f[L + "Fit"] = lines.every((x) => !x.missing && x.fits && x.wraps && x.h > 20);
      /* Balanced, and the date bound to the word before it, so it never stands alone on the last line: "before 2 December", "przed 2 grudnia". */
      f[L + "Bound"] = lines.every((x) => !x.missing && x.balanced && new RegExp((pl ? "przed" : "before") + "\u00a0\\d+\u00a0\\S+$").test(x.text));
      f[L + "Clean"] = errors.length === 0;
      if (!f[L + "Fit"] || !f[L + "Bound"]) f[L + "Seen"] = lines;
      await page.close();
    }
    check(Object.values(f).every(Boolean), "ad38 a pending co-administrator's line and a transfer's waiting line wrap under the name in the Administrators card,"
      + " never cut at its edge, at 1280 by 800, balanced, the date bound to the word before it; English and Polish", f);
  },
  async ad40(browser) {
    const f = {};
    const ida = PEOPLE.ida.person, owner = PEOPLE.seats.seats.find((x) => x.owner);
    const BODY = { en: "Etiuda asks them to sign in again within the hour, or the next time they go online. Signing in brings them back. To keep them out, use Remove from licence.",
      pl: "Etiuda poprosi tę osobę o ponowne zalogowanie w ciągu godziny albo przy najbliższym połączeniu z internetem. Zalogowanie przywraca dostęp, więc aby go zablokować, należy usunąć tę osobę z licencji." };
    /* The owner's own chip on a team, and the owner found by name: neither offers it. */
    const ownerFound = { people: [{ person: owner.person, name: owner.name, address: null, team: null, leader: false, owner: true, you: true }], more: false };
    const teamsWithOwner = PEOPLE.teams.map((t, i) => (i ? t : Object.assign({}, t, { members: t.members.concat([{ person: owner.person, name: owner.name, address: null }]) })));
    const chipSel = '#main .ax-pchip[data-act="adm-act-open"][data-v="signout"]';
    for (const pl of [false, true]) {
      const L = pl ? "pl" : "en";
      const { page, errors } = await bootPeople(browser, { pl, teams: teamsWithOwner, found: Object.assign({}, PEOPLE.found, { "test person": ownerFound }) });
      const chips = await page.evaluate((sel) => Array.from(document.querySelectorAll(sel)).map((x) => x.getAttribute("data-p")), chipSel);
      await typeIn(page, "#chrome #q", "colleague");
      await press(page, '#admFound [data-act="adm-find-pick"][data-v="' + ida + '"]');
      await W(150);
      const acts = await text(page, "#admFound li.on .adm-acts button");
      await press(page, '#admFound li.on [data-act="adm-act-open"][data-v="signout"]');
      await hung(page);
      const row = await actBub(page);
      await page.evaluate(() => { window.__admRefuse = true; });
      await press(page, '#admActBub [data-act="adm-act-go"]');
      await W(300);
      const refused = await actBub(page);
      await page.evaluate(() => { window.__admRefuse = false; window.__adm.length = 0; });
      await press(page, '#admActBub [data-act="adm-act-go"]');
      await W(400);
      const asked = await page.evaluate(() => ({ adm: window.__adm.map((x) => x.join(":")), bub: !!document.querySelector("#admActBub") }));
      await press(page, chipSel + '[data-p="' + ida + '"]');
      await hung(page);
      const chip = await actBub(page);
      await press(page, '#admActBub [data-act="adm-act-close"]');
      await typeIn(page, "#chrome #q", "test person");
      await press(page, '#admFound [data-act="adm-find-pick"][data-v="' + owner.person + '"]');
      await W(150);
      const ownerActs = await page.evaluate((p) => document.querySelector('#admFound li[data-v="' + p + '"]') ? document.querySelectorAll('#admFound li[data-v="' + p + '"] [data-v="signout"]').length : -1, owner.person);
      await page.close();
      f[L + "Offered"] = chips.join() === ida && acts.join() === (pl ? "Zwolnij miejsce,Wyloguj wszędzie,Usuń z licencji" : "Release seat,Sign out everywhere,Remove from licence");
      f[L + "NotOwner"] = ownerActs === 0 && chips.indexOf(owner.person) < 0;
      f[L + "Row"] = doneAct(row, "signout") && row.pressed === "so:" + ida && row.title === (pl ? "Wylogowanie wszędzie: Colleague ca14-ida" : "Sign out Colleague ca14-ida everywhere")
        && row.sub === (pl ? "Support north · członek zespołu" : "Support north · team member") && row.out.join("|") === BODY[L]
        && JSON.stringify(row.presses.map((x) => x[0])) === JSON.stringify(pl ? ["Anuluj", "Potwierdź"] : ["Cancel", "Confirm"]);
      /* The chip's bubble is titled as the row's, over the team alone; both bodies balanced, as Remove's is (ad34). */
      f[L + "Chip"] = doneAct(chip, "signout") && chip.pressed === "so-chip:" + ida && chip.title === row.title
        && chip.sub === "Support north" && chip.out.join("|") === BODY[L];
      f[L + "Balanced"] = !!row && row.balanced && !!chip && chip.balanced;
      f[L + "Refused"] = !!refused && /did not accept/.test(refused.said);
      f[L + "Asked"] = asked.adm.join() === "signout:" + ida && !asked.bub;
      f[L + "Clean"] = errors.length === 0;
      if (!f[L + "Offered"] || !f[L + "Row"] || !f[L + "Chip"] || !f[L + "Asked"]) f[L + "Seen"] = { chips, acts, row, chip, asked };
    }
    /* A co-administrator is offered it too (a licence of the directory's seats: ad42). */
    const co = await bootPeople(browser, { seats: PEOPLE.asCo, owner: false });
    f.coadmin = (await co.page.evaluate((sel) => document.querySelectorAll(sel).length, chipSel)) === 1;
    await co.page.close();
    const { enSeen, plSeen, ...held } = f;
    check(Object.values(held).every(Boolean), "ad40 Sign out everywhere on the chosen person's row and from a member's chip, for the owner and a co-administrator, never on the owner;"
      + " titled by the person, over their team and role on the row and their team on the chip, the ordinary"
      + " licence's words balanced, Cancel and Confirm, a refusal said, and Confirm asks the shell once for the person; English and Polish", f);
  },
  async ad44() {
    const shell = fs.readFileSync(path.join(ROOT, "shell", "main.js"), "utf8"), lang = fs.readFileSync(path.join(ROOT, "ui", "lang.js"), "utf8");
    const EN = "{NAME} is a co-administrator of this licence, so nothing was changed. Only the licence's owner or another administrator can do this.";
    const PL = "{NAME} współadministruje tą licencją, więc nic nie zmieniono. Może to zrobić tylko właściciel licencji albo inny administrator.";
    const m = shell.match(/\n  "administrator": "([^"]+)",/);
    const f = { said: !!m && m[1] === EN, polish: lang.includes(JSON.stringify(EN) + ":\n      " + JSON.stringify(PL)), named: !!m && m[1].startsWith("{NAME} ") };
    check(Object.values(f).every(Boolean), "ad44 a team leader's act on a co-administrator, refused \"administrator\", is said in the designer's words with the person's name;"
      + " English and Polish", f);
  },
  async ad41() {
    const C = await import(pathToFileURL(path.join(ROOT, "src", "licence-client.mjs")).href);
    const Q = await import(pathToFileURL(path.join(ROOT, "service", "licence", "requests.mjs")).href);
    const keys = crypto.generateKeyPairSync("ed25519"), REF1 = REF("1a");
    const open = { privateKey: keys.privateKey, public: keys.publicKey.export({ format: "der", type: "spki" }).subarray(-32).toString("hex"), licence: REF1 };
    const sent = [];
    const ask = async (route, bytes) => { sent.push({ route, body: JSON.parse(Buffer.from(bytes).toString("utf8")) });
      return { status: 200, bytes: Buffer.from(JSON.stringify({ ok: true })) }; };
    const ida = PEOPLE.ida.person;
    const out = C.signOutPerson ? await C.signOutPerson(ask, open, ida, 1_800_000_000_000) : null;
    const n = sent.length;
    const bad = C.signOutPerson ? await C.signOutPerson(ask, open, "x", 1) : null;
    const b = sent[0] ? sent[0].body : {};
    const shell = fs.readFileSync(path.join(ROOT, "shell", "main.js"), "utf8");
    const pre = fs.readFileSync(path.join(ROOT, "shell", "preload.js"), "utf8");
    const f = {
      sent: n === 1 && sent[0].route === "person/signout" && JSON.stringify(Object.keys(b).sort()) === '["lead","licence","persons","sig","t"]'
        && b.licence === REF1 && JSON.stringify(b.persons) === JSON.stringify([ida])
        && crypto.verify(null, Buffer.from(Q.personSignoutBytes(b)), keys.publicKey, Buffer.from(String(b.sig), "hex")),
      answered: !!out && out.ok === true,
      nothing: !!bad && bad.ok === false && sent.length === n,
      shell: /answer\("studio:licence-person-signout", async \(e, person, shown\) => guard\(async \(\) => \{[^}]*P = PERSON_ARG\(typeof person === "string" \? person : ""\);[^}]*return adminAct\(R, \(C, open\) => C\.signOutPerson\(wire\.licenceRequest, open, P,/.test(shell)
        && shell.includes('"studio:licence-person-signout"') && pre.includes('licencePersonSignout: (person, shown) => ipcRenderer.invoke("studio:licence-person-signout", person, shown)'),
    };
    check(Object.values(f).every(Boolean), "ad41 the client signs Sign out everywhere for one person over requests.mjs's bytes with the licence named and sends nothing malformed;"
      + " the shell answers it through the administrator's one act", f);
  },
  async ad42(browser) {
    const f = {};
    const sh = await directoryAnswers();
    const ida = DIRP.agent.person, owner = DIRP.seats.seats.find((x) => x.owner);
    const BODY = { en: "Etiuda asks them to sign in again within the hour, or the next time they go online. Signing in brings them back while your company's Microsoft sign-in still gives them access to Etiuda, so to keep them out, remove that access there. Nothing of theirs is deleted, and their seat stays.",
      pl: "Etiuda poprosi tę osobę o ponowne zalogowanie w ciągu godziny albo przy najbliższym połączeniu z internetem. Zalogowanie przywraca dostęp, dopóki daje go system kont firmy, więc to tam należy go odebrać. Miejsce i praca tej osoby pozostają." };
    const PRE = { en: "Confirm first asks you to sign in with your work account, so that your company's Microsoft sign-in can confirm you are an administrator of Etiuda there.",
      pl: "Po potwierdzeniu otworzy się logowanie kontem służbowym, aby logowanie Microsoft w firmie potwierdziło uprawnienia administratora Etiudy." };
    /* The directory's refusals in the designer's Polish; every other sentence is ui/lang.js's for the shell's English. */
    const PL = { "signout-no-role": "To konto służbowe nie ma roli administratora Etiudy (Etiuda.Admin) w systemie kont firmy, więc nikogo nie wylogowano. Rolę może nadać osoba zarządzająca systemem kont.",
      "signout-token": "Logowanie kontem służbowym wygasło i nie udało się go odnowić, więc nikogo nie wylogowano. Należy zalogować się ponownie i powtórzyć tę czynność.",
      "signout-unreached": "Nie udało się połączyć z systemem kont firmy, więc nikogo nie wylogowano. Można spróbować ponownie za kilka minut.",
      "signout-no-licence": "To konto służbowe należy do systemu kont innej firmy niż ta licencja, więc nikogo nie wylogowano. Należy zalogować się kontem służbowym firmy, która ma tę licencję." };
    /* Sign out everywhere leaves no trace on the page and does no harm twice: an answer not confirmed is said as that, whatever the shell's own general sentence. */
    const AGAIN = { en: "The licence service did not confirm the change. If in doubt, it can safely be done again.", pl: "Usługa licencji nie potwierdziła zmiany. W razie wątpliwości można ją bezpiecznie powtórzyć." };
    const sentence = (k, L) => (k === "unconfirmed" ? AGAIN[L] : L === "en" ? SAID_EN[k] : PL[k] || plOf(SAID_EN[k]));
    /* The shell's own answers, pressed in turn: each refusal of the kept way, then a dead seal whose browser sign-in was cancelled, after which
       no sign-in is kept; then the next press, answered. */
    /* A refusal that trying again cannot change leaves Close alone and nothing to press again (ad52 holds those). */
    const FINAL = ["owner", "no-seat", "not-coadmin", "trial", "no-transfer", "team-changed"];
    const refusals = KEPT_NO.map(([reason, k]) => ({ k, r: sh.no[reason] })).filter(({ k }) => FINAL.indexOf(k) < 0).concat([{ k: "signin-cancelled", r: sh.deadCancelled }]);
    const chipSel = '#main .ax-pchip[data-act="adm-act-open"][data-v="signout"]';
    const teamsWithOwner = DIRP.teams.map((t, i) => (i ? t : Object.assign({}, t, { members: t.members.concat([{ person: owner.person, name: owner.name, address: null }]) })));
    const hand = (page, r) => page.evaluate((a, kept) => { window.__signout = [a]; window.__licKept = kept; }, r.answer, r.kept === true);
    const confirm = async (page) => { await press(page, '#admActBub [data-act="adm-act-go"]'); await W(300); };
    for (const pl of [false, true]) {
      const L = pl ? "pl" : "en";
      /* A sign-in kept, as the shell tells the page: the company licence's words and nothing more; Confirm asks the shell once. */
      const { page, errors } = await bootDir(browser, { pl, teams: teamsWithOwner, kept: sh.keptAtStart === true });
      const chips = await page.evaluate((sel) => Array.from(document.querySelectorAll(sel)).map((x) => x.getAttribute("data-p")), chipSel);
      await typeIn(page, "#chrome #q", "colleague");
      await press(page, '#admFound [data-act="adm-find-pick"][data-v="' + ida + '"]');
      await W(150);
      const acts = await text(page, "#admFound li.on .adm-acts button");
      await press(page, '#admFound li.on [data-act="adm-act-open"][data-v="signout"]');
      await hung(page);
      const kept = await actBub(page);
      /* Each refusal the shell answered, said in the bubble as itself, the bubble still open; the browser's line only once none is kept. */
      const seen = [];
      for (const { k, r } of refusals) {
        await hand(page, r);
        await confirm(page);
        const b = await actBub(page) || { out: [] };
        seen.push({ k, kept: r.kept, said: b.said, balanced: b.saidBalanced === true, open: doneAct(b, "signout"), out: b.out.join("|") });
      }
      /* Answered: the bubble closes and the seats are read again; Confirm asked the shell once. */
      await page.evaluate(() => { window.__adm.length = 0; window.__asked.length = 0; });
      await hand(page, sh.deadNext);
      await confirm(page);
      await W(100);
      const done = await page.evaluate(() => ({ adm: window.__adm.map((x) => x.join(":")), bub: !!document.querySelector("#admActBub"),
        said: !!document.querySelector("[data-adm-act-said]"), seats: window.__asked.indexOf("licenceSeats") >= 0 }));
      await page.close();
      /* None kept, as the shell tells the page: the line that the browser's sign-in comes first, after the words; a refusal said, then answered. */
      const none = await bootDir(browser, { pl, kept: sh.noneAtStart === true });
      await press(none.page, chipSel + '[data-p="' + ida + '"]');
      await hung(none.page);
      const nb = await actBub(none.page);
      await hand(none.page, sh.noneNo);
      await confirm(none.page);
      const nNo = await actBub(none.page) || { out: [] };
      await hand(none.page, sh.none);
      await confirm(none.page);
      await W(100);
      const nDone = await none.page.evaluate(() => ({ adm: window.__adm.map((x) => x.join(":")), bub: !!document.querySelector("#admActBub") }));
      await none.page.close();
      f[L + "Offered"] = chips.join() === ida && acts.join() === (pl ? "Wyloguj wszędzie" : "Sign out everywhere");
      f[L + "Kept"] = sh.keptAtStart === true && doneAct(kept, "signout") && kept.out.join("|") === BODY[L] && kept.balanced
        && JSON.stringify(kept.presses.map((x) => x[0])) === JSON.stringify(pl ? ["Anuluj", "Potwierdź"] : ["Cancel", "Confirm"]);
      f[L + "Said"] = seen.length === refusals.length && seen.every((x) => x.said === sentence(x.k, L) && !!x.said && x.balanced && x.open);
      /* The browser's line stands exactly where the shell says no sign-in is kept: never after the kept way's refusals, always after the dead seal. */
      f[L + "Dropped"] = seen.every((x) => x.out === (x.kept === true ? BODY[L] : BODY[L] + "|" + PRE[L])) && seen[seen.length - 1].kept === false;
      f[L + "Asked"] = done.adm.join() === "signout:" + ida && !done.bub && !done.said && done.seats;
      f[L + "Browser"] = sh.noneAtStart === false && doneAct(nb, "signout") && nb.out.join("|") === BODY[L] + "|" + PRE[L]
        && nNo.said === sentence("signout-no-role", L) && nNo.out.join("|") === BODY[L] + "|" + PRE[L]
        && nDone.adm.join() === "signout:" + ida + ",signout:" + ida && !nDone.bub;
      f[L + "Clean"] = errors.length === 0 && none.errors.length === 0;
      if (!f[L + "Offered"] || !f[L + "Kept"] || !f[L + "Said"] || !f[L + "Dropped"] || !f[L + "Asked"] || !f[L + "Browser"]) f[L + "Seen"] = { chips, acts, kept, seen, done, nb, nNo, nDone };
    }
    const { enSeen, plSeen, ...held } = f;
    check(Object.values(held).every(Boolean), "ad42 Sign out everywhere on a licence of the directory's seats, the page fed the shell's own answers: offered its"
      + " directory administrator on the row and a member's chip, never on the owner, and Remove not offered; the company licence's words, balanced; with a"
      + " sign-in kept nothing more, with none the line that a sign-in with the work account comes first; each refusal the shell answers (no role, another"
      + " company's directory, the token, the directory not reached, the clock, a sign-in to renew, the licence service not reached, any other, a cancelled"
      + " browser sign-in) said as its own sentence, balanced, the bubble left open; answered, the bubble closes and the seats are read again;"
      + " Confirm asks the shell once; English and Polish", f);
  },
  async ad42b(browser) {
    const f = {};
    const sh = await directoryAnswers();
    const ida = DIRP.agent.person;
    const PRE = { en: "Confirm first asks you to sign in with your work account, so that your company's Microsoft sign-in can confirm you are an administrator of Etiuda there.",
      pl: "Po potwierdzeniu otworzy się logowanie kontem służbowym, aby logowanie Microsoft w firmie potwierdziło uprawnienia administratora Etiudy." };
    const chipSel = '#main .ax-pchip[data-act="adm-act-open"][data-v="signout"]';
    for (const pl of [false, true]) {
      const L = pl ? "pl" : "en";
      /* A kept seal found dead at the press: the shell drops it and the browser's sign-in answers. The next press goes the browser's way, so
         its bubble says so first. */
      const { page, errors } = await bootDir(browser, { pl, kept: sh.keptAtStart === true });
      await press(page, chipSel + '[data-p="' + ida + '"]');
      await hung(page);
      const before = await actBub(page) || { out: [] };
      await page.evaluate((a, kept) => { window.__signout = [a]; window.__licKept = kept; }, sh.dead.answer, sh.dead.kept === true);
      await press(page, '#admActBub [data-act="adm-act-go"]');
      await W(400);
      const closed = await page.evaluate(() => !document.querySelector("#admActBub"));
      await press(page, chipSel + '[data-p="' + ida + '"]');
      await hung(page);
      const next = await actBub(page) || { out: [] };
      await page.close();
      f[L + "Line"] = sh.dead.kept === false && sh.deadNext.calls.join().indexOf("kept:") < 0 && before.out.indexOf(PRE[L]) < 0 && closed
        && doneAct(next, "signout") && next.out.indexOf(PRE[L]) >= 0;
      f[L + "Clean"] = errors.length === 0;
      if (!f[L + "Line"]) f[L + "Seen"] = { before: before.out, closed, next: next.out };
    }
    const { enSeen, plSeen, ...held } = f;
    check(Object.values(held).every(Boolean), "ad42b after a press whose kept sign-in the shell found dead and dropped, answered by the browser's sign-in, the next"
      + " Sign out everywhere bubble says first that Confirm opens a sign-in with the work account, as the shell then goes the browser's way; English and Polish", f);
  },
  async ad43() {
    const o = await directoryAnswers();
    const lang = fs.readFileSync(path.join(ROOT, "ui", "lang.js"), "utf8");
    const PL = { "signout-no-role": "To konto służbowe nie ma roli administratora Etiudy (Etiuda.Admin) w systemie kont firmy, więc nikogo nie wylogowano. Rolę może nadać osoba zarządzająca systemem kont.",
      "signout-token": "Logowanie kontem służbowym wygasło i nie udało się go odnowić, więc nikogo nie wylogowano. Należy zalogować się ponownie i powtórzyć tę czynność.",
      "signout-unreached": "Nie udało się połączyć z systemem kont firmy, więc nikogo nie wylogowano. Można spróbować ponownie za kilka minut." };
    const ida = PEOPLE.ida.person;
    /* Refused in exactly this sentence, and nothing else: an answer with no seats in it, said by its frame. */
    const saidAs = (r, k) => !!r && !!r.answer && r.answer.error === SAID_EN[k] && !!r.answer.said && r.answer.said.frame === SAID_EN[k] && !("seats" in r.answer);
    const done = (r) => !!r && !!r.answer && r.answer.error === null && Array.isArray(r.answer.seats) && r.answer.seats.length === PEOPLE.seats.seats.length;
    const K = "kept:" + SECRET.seal + ":" + ida + ":microsoft:true", B = "browser:" + ida + ":microsoft";
    const all = [o.ok, o.dead, o.deadNext, o.deadCancelled, o.scope, o.none, o.noneNo, o.noneEmpty, o.noProvider, o.noPerson, o.ordinary].concat(Object.values(o.no));
    const texts = all.map((r) => JSON.stringify(r.answer) + r.licText).concat([JSON.stringify(o.busy.first), JSON.stringify(o.busy.second)]);
    const f = {
      /* The kept way alone, with the kept seal, the person and the licence named; its rotation kept here, the sign-in still kept. */
      success: done(o.ok) && o.ok.calls.join() === K && o.ok.seal === SECRET.rotated && o.ok.kept === true && o.keptAtStart === true,
      /* Each refusal of the kept way said as itself, the seal kept and nothing else asked. */
      refusals: KEPT_NO.every(([reason, k]) => saidAs(o.no[reason], k) && o.no[reason].calls.join() === K && o.no[reason].seal === SECRET.seal && o.no[reason].kept === true),
      distinct: new Set(Object.values(SAID_EN)).size === Object.keys(SAID_EN).length,
      /* A dead seal: dropped, the same press the browser's way once and answered; the next press the browser's way alone. */
      dead: done(o.dead) && o.dead.calls.join() === K + "," + B && o.dead.seal === "" && o.dead.kept === false,
      deadNext: done(o.deadNext) && o.deadNext.calls.join() === B && o.deadNext.kept === false,
      deadRefused: saidAs(o.deadCancelled, "signin-cancelled") && o.deadCancelled.calls.join() === K + "," + B && o.deadCancelled.kept === false,
      /* A scope refused for consent or an interaction: the browser's way this press, the seal kept for the ordinary renewal. */
      scope: done(o.scope) && o.scope.calls.join() === K + "," + B && o.scope.seal === SECRET.seal && o.scope.kept === true,
      /* None kept: the page is told so, and the browser's way alone; its refusal said as itself, an empty answer not confirmed. */
      none: o.noneAtStart === false && done(o.none) && o.none.calls.join() === B && o.none.kept === false
        && saidAs(o.noneNo, "signout-no-role") && o.noneNo.calls.join() === B && saidAs(o.noneEmpty, "unconfirmed"),
      busy: !!o.busy.first && o.busy.first.error === null && o.busy.firstCalls === 1 && !!o.busy.second && o.busy.second.error === SAID_EN.refused && o.busy.secondCalls === 0,
      nothingAsked: saidAs(o.noProvider, "refused") && o.noProvider.calls.length === 0 && saidAs(o.noPerson, "refused") && o.noPerson.calls.length === 0,
      ordinary: done(o.ordinary) && o.ordinary.calls.join() === "key:" + ida,
      /* No seal and no token in anything the page is handed, the licence's answer included. */
      noToken: texts.every((t) => [SECRET.seal, SECRET.rotated, SECRET.id, SECRET.access, "rt-kept-here", "rt-rotated-here"].every((s) => t.indexOf(s) < 0)),
      licenceRead: all.every((r) => !r.licError),
      noNetwork: o.net.length === 0,
      polish: Object.keys(PL).every((k) => lang.includes(JSON.stringify(SAID_EN[k]) + ":\n      " + JSON.stringify(PL[k]))) && !!plOf(SAID_EN["signout-no-licence"]),
    };
    const seen = Object.values(f).every(Boolean) ? null : { ok: o.ok, no: o.no, dead: o.dead, deadNext: o.deadNext, scope: o.scope, none: o.none, busy: o.busy, ordinary: o.ordinary, net: o.net };
    check(Object.values(f).every(Boolean), "ad43 the shell's own Sign out everywhere on a licence of the directory's seats: a kept sign-in goes the kept way alone"
      + " and keeps its rotation; each refusal (no role, another company's directory, the token, the directory not reached, the clock, a sign-in to renew,"
      + " the licence service not reached, any other) is answered in its own sentence with the seal kept; a dead seal is dropped and the same press goes"
      + " the browser's way once, the next at once; a scope refused goes the browser's way and keeps the seal; none kept goes the browser's way alone;"
      + " a second press while a browser sign-in is open, no provider and no pseudonym are refused and ask nothing; another licence goes by Studio's key;"
      + " the page is told whether a sign-in is kept, and no seal or token reaches it", { f, seen });
  },
  async ad39(browser) {
    const f = {};
    const seatsOf = (page) => page.evaluate(() => {
      const root = document.querySelector("#admRoot");
      return { root: !!root, heads: root ? Array.from(root.querySelectorAll(".pc-lbl")).map((x) => x.textContent) : [], bars: root ? root.querySelectorAll(".seatline").length : 0 };
    });
    for (const pl of [false, true]) {
      const L = pl ? "pl" : "en", head = pl ? "Miejsca" : "Seats";
      /* A seat answer that carries no count: no heading over nothing. */
      const bare = await bootPeople(browser, { pl, seats: Object.assign({}, PEOPLE.seats, { counts: null }) });
      const b = await seatsOf(bare.page);
      /* A count that holds nothing is still the seats: the heading and the bar, at 0 of 0. */
      const zero = await boot(browser, { pl, admin: { counts: { held: 0, of: 0 } } });
      const z = await seatsOf(zero.page);
      f[L + "None"] = b.root && b.heads.indexOf(head) < 0 && b.bars === 0;
      f[L + "Zero"] = z.root && z.heads.indexOf(head) >= 0 && z.bars === 1;
      f[L + "Clean"] = bare.errors.length === 0 && zero.errors.length === 0;
      if (!f[L + "None"] || !f[L + "Zero"]) f[L + "Seen"] = { b, z };
      await bare.page.close(); await zero.page.close();
    }
    check(Object.values(f).every(Boolean), "ad39 the Seats heading stands only over the seats: none drawn where the answer carries no count, and drawn with its bar"
      + " where the count is 0 of 0; English and Polish", f);
  },
  async ad45(browser) {
    /* A co-administrator's own view: Gus, seated and leading no team, is "you" on the list; the owner stays Olga and the shelf holds only the
       team leaders who lead no team. */
    const GUS = P("c7");
    const seats = { ok: true, counts: { held: 8, of: 10 }, as: "coadmin", coadmins: [], lapsed: [],
      seats: [{ person: GUS, name: "Gus Varga", address: "gus@example.test", proved: "2026-11-05", you: true, leader: false, owner: false, coadmin: true }]
        .concat(SEATS.map((x) => Object.assign({}, x, { you: false }))) };
    const { page, errors } = await boot(browser, { owner: false, administers: [Object.assign({}, OWNED[0], { role: "coadmin" })], seats });
    const out = await page.evaluate(() => {
      const t = (el) => (el ? el.textContent.replace(/\s+/g, " ").trim() : "");
      return { owner: t(document.querySelector("#admRoot [data-adm-owner]")), bench: Array.from(document.querySelectorAll("#main [data-adm-bench] [data-bench]")).map((x) => x.getAttribute("data-bench")) };
    });
    await openTeam(page, "t-000000000000ab01");
    const rows = await page.evaluate(() => Array.from(document.querySelectorAll('#admBub [data-act="adm-pick"]')).map((r) => r.getAttribute("data-v")));
    await page.close();
    const f = { owner: /Olga Nowak/.test(out.owner) && !/Gus Varga/.test(out.owner), bench: out.bench.join() === [BEN, CLEO, DAN].join(),
      rows: rows.length === 3 && [BEN, CLEO, DAN].every((p) => rows.indexOf(p) >= 0) && rows.indexOf(GUS) < 0 && rows.indexOf(OWNER) < 0, clean: errors.length === 0 };
    check(Object.values(f).every(Boolean), "ad45 a seated co-administrator's own view names the owner as the owner and offers as team leaders only those the service names one,"
      + " never the co-administrator for being the one signed in and never the owner, whom the service will not let a co-administrator give a team", { f, out, rows, errors });
  },
  async ad46() {
    const o = await directoryAnswers();
    const each = (L) => ["seats:" + L, "find:colleague:" + L, "teams:" + L].join();
    const read = (r, L, rows) => !!r && r.asked.join() === each(L) && r.as === "directory" && r.seats === DIRP.seats.seats.length && r.found === DIRP.found.colleague.people.length
      && r.teams === DIRP.teams.length && r.adminLicence === L && JSON.stringify(r.administers) === JSON.stringify(rows);
    const card = DIRP.card, f = {
      signin: read(o.dirSignin, DIRECTORY[0].licence, DIRECTORY),
      card: !!card && /^[0-9a-f]{32}$/.test(String(card.licence)) && read(o.dirCard, card.licence,
        [{ licence: card.licence, name: card.org, role: "directory", held: card.seats.held, of: card.seats.of }]),
    };
    check(Object.values(f).every(Boolean), "ad46 the shell's own reads for the directory's administrator, signed in with a seat and by the administrator's card: the seats,"
      + " the find and the teams asked by Studio's key on the licence named, the card's licence the chooser's one, as \"directory\"", { f, signin: o.dirSignin, card: o.dirCard });
  },
  async ad47(browser) {
    /* The directory's administrator who came in by the administrator's card: no seat and no sign-in of their own, the tab offered all the same. */
    const f = {};
    const admin = { provider: "microsoft", org: DIRP.card.org, seats: DIRP.card.seats, waiting: 0, paidUntil: DIRP.card.paidUntil, updatesUntil: DIRP.card.updatesUntil };
    for (const pl of [false, true]) {
      const L = pl ? "pl" : "en";
      const { page, errors } = await bootDir(browser, { pl, owner: false, lic: { by: "admin", admin } });
      const tab = await page.evaluate(() => !!document.querySelector('[data-act="to-admin"]') && !!document.querySelector("#admRoot"));
      await typeIn(page, "#chrome #q", "colleague");
      await press(page, '#admFound [data-act="adm-find-pick"][data-v="' + DIRP.agent.person + '"]');
      await W(150);
      const seen = await page.evaluate(() => ({ acts: Array.from(document.querySelectorAll("#admFound li.on .adm-acts button")).map((b) => b.getAttribute("data-v")).join(),
        finds: window.__finds.join(), seats: window.__asked.indexOf("licenceSeats") >= 0 }));
      await page.close();
      f[L + "Tab"] = tab && seen.acts === "signout" && seen.finds === "colleague" && seen.seats;
      f[L + "Clean"] = errors.length === 0;
      if (!f[L + "Tab"]) f[L + "Seen"] = { tab, seen };
    }
    const { enSeen, plSeen, ...held } = f;
    check(Object.values(held).every(Boolean), "ad47 the directory's administrator who came in by the administrator's card is offered the Administration tab, its seats read,"
      + " and finds a person there with Sign out everywhere alone; English and Polish", f);
  },
  async ad48(browser) {
    /* Ola co-administers Harbour Ltd, whose owner was erased; Ada Lark is the other co-administrator, or Ola is the sole one. */
    const ADA_CO = { person: ADA, name: "Ada Lark", address: "ada@example.test", since: "2026-10-01" };
    const became = PEOPLE.seats.coadmins.filter((x) => x.person);
    const coLic = [Object.assign({}, OWNED[0], { role: "coadmin" })];
    const ownerless = (coadmins) => Object.assign({}, PEOPLE.seats, { as: "coadmin", noOwner: true, transfer: null, lapsed: [], coadmins,
      seats: PEOPLE.seats.seats.filter((x) => !x.owner).map((x) => Object.assign({}, x, { you: x.person === PEOPLE.ola.person })) });
    const W_ = {
      en: { row: "This licence has no owner", why: "The owner's account was deleted. Any co-administrator can take ownership.", none: "No owner", go: "Take ownership",
        title: "Take ownership of Harbour Ltd", many: "This account becomes the licence's owner at once. The other co-administrators keep their role and see the change in Administration.",
        sole: "This account becomes the licence's owner at once.", cancel: "Cancel", confirm: "Confirm",
        owned: "Ada Lark has already taken ownership, so nothing was changed.",
        line: "Ada Lark took ownership of the licence on 14 December, because the previous owner's account was deleted.", dismiss: "Dismiss",
        byAddress: "ada@example.test took ownership of the licence on 14 December, because the previous owner's account was deleted.",
        unnamed: "A co-administrator took ownership of the licence on 14 December, because the previous owner's account was deleted.",
        ownedUnnamed: "Another co-administrator has already taken ownership, so nothing was changed.",
        noOwner: "This licence has no owner, so nothing was changed. Take ownership in Administration first." },
      pl: { row: "Licencja nie ma właściciela", why: "Konto właściciela zostało usunięte. Własność może przejąć każdy współadministrator.", none: "Brak właściciela", go: "Przejmij własność",
        title: "Przejęcie własności licencji: Harbour Ltd", many: "To konto od razu stanie się właścicielem licencji. Pozostali współadministratorzy zachowają swoją rolę i zobaczą zmianę w Administracji.",
        sole: "To konto od razu stanie się właścicielem licencji.", cancel: "Anuluj", confirm: "Potwierdź",
        owned: "Własność ma już Ada Lark, więc nic nie zmieniono.",
        line: "Ada Lark ma własność licencji od 14 grudnia, ponieważ konto poprzedniego właściciela zostało usunięte.", dismiss: "Pomiń",
        byAddress: "ada@example.test ma własność licencji od 14 grudnia, ponieważ konto poprzedniego właściciela zostało usunięte.",
        unnamed: "Współadministrator ma własność licencji od 14 grudnia, ponieważ konto poprzedniego właściciela zostało usunięte.",
        ownedUnnamed: "Własność przejął już inny współadministrator, więc nic nie zmieniono.",
        noOwner: "Licencja nie ma właściciela, więc nic nie zmieniono. Najpierw trzeba przejąć własność w Administracji." },
    };
    const flat = (v) => String(v || "").replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();
    const f = {};
    for (const pl of [false, true]) {
      const L = pl ? "pl" : "en", w = W_[L];
      const { page, errors } = await bootPeople(browser, { pl, owner: false, administers: coLic, seats: ownerless(became.concat([ADA_CO])) });
      const seen = await page.evaluate(() => {
        const needs = document.querySelector("#main [data-adm-needs]"), row = needs && needs.querySelector("[data-adm-take]");
        const first = needs ? Array.from(needs.children).find((x) => !x.classList.contains("pc-lbl")) : null;
        return { row: row ? row.innerText : "", first: !!row && first === row, go: row ? Array.from(row.querySelectorAll('[data-act="adm-act-open"][data-v="take"]')).map((b) => b.textContent.trim()) : [],
          owner: ((document.querySelector("#admRoot [data-adm-owner]") || {}).innerText || ""), ownerPress: !!document.querySelector("#admRoot [data-adm-owner][data-act]") };
      });
      await press(page, '#main [data-adm-take] [data-act="adm-act-open"]');
      await hung(page);
      const b = await actBub(page);
      await press(page, '#admActBub [data-act="adm-act-go"]');
      await W(400);
      const asked = await page.evaluate(() => window.__adm.map((x) => x[0]));
      const gone = await page.evaluate(() => !document.querySelector("#admActBub"));
      /* The second to confirm: refused with who took it, said in the bubble, which stays. */
      await page.evaluate((w) => { window.__admRefuse = w; window.__admRefuseVars = { PERSON: "Ada Lark" }; }, "{PERSON} has already taken ownership, so nothing was changed.");
      await press(page, '#main [data-adm-take] [data-act="adm-act-open"]');
      await hung(page);
      await press(page, '#admActBub [data-act="adm-act-go"]');
      await W(400);
      const refused = await actBub(page);
      await page.close();
      f[L + "Row"] = seen.first && flat(seen.row).startsWith(w.row) && flat(seen.row).includes(w.why) && seen.go.length === 1 && seen.go[0] === w.go;
      f[L + "None"] = flat(seen.owner).includes(w.none) && !seen.ownerPress;
      f[L + "Bubble"] = doneAct(b, "take") && b.title === w.title && b.out.length === 1 && flat(b.out[0]) === w.many
        && b.presses.length === 2 && b.presses[0][0] === w.cancel && b.presses[1][0] === w.confirm && b.presses[1][2] === false;
      f[L + "Asked"] = asked.join() === "take" && gone;
      f[L + "Owned"] = !!refused && flat(refused.said) === w.owned;
      f[L + "Clean"] = errors.length === 0;
      if (!f[L + "Bubble"] || !f[L + "Row"] || !f[L + "Owned"]) f[L + "Seen"] = { seen, b, refused };
      /* The sole co-administrator's body. */
      const sole = await bootPeople(browser, { pl, owner: false, administers: coLic, seats: ownerless(became) });
      await press(sole.page, '#main [data-adm-take] [data-act="adm-act-open"]');
      await hung(sole.page);
      const sb = await actBub(sole.page);
      await sole.page.close();
      f[L + "Sole"] = !!sb && sb.out.length === 1 && flat(sb.out[0]) === w.sole;
      /* The others' line, on a licence with its owner again: who took it and the day, with Dismiss asked once by its handle. */
      const told = await bootPeople(browser, { pl, owner: false, administers: coLic,
        seats: Object.assign({}, PEOPLE.asCo, { notes: [{ note: REF("8a"), by: ADA, name: "Ada Lark", at: "2026-12-14" }] }) });
      const line = await text(told.page, "#admRoot [data-adm-note] p");
      const words = await text(told.page, '#admRoot [data-adm-note] [data-act="adm-lapse-dismiss"]');
      const noRow = await told.page.evaluate(() => !document.querySelector("#main [data-adm-take]"));
      await press(told.page, '#admRoot [data-adm-note] [data-act="adm-lapse-dismiss"]');
      await W(300);
      const closed = await told.page.evaluate(() => window.__adm.map((x) => x.join(":")));
      await told.page.close();
      f[L + "Line"] = line.length === 1 && flat(line[0]) === w.line && words.join() === w.dismiss && noRow && closed.join() === "dismiss:" + REF("8a");
      if (!f[L + "Line"]) f[L + "LineSeen"] = { line, words, noRow, closed };
      /* One who took it with no name kept is named by their address; with neither, the line is a whole sentence of its own. */
      const bare = await bootPeople(browser, { pl, owner: false, administers: coLic,
        seats: Object.assign({}, PEOPLE.asCo, { notes: [{ note: REF("8b"), by: ADA, name: null, address: "ada@example.test", at: "2026-12-14" },
          { note: REF("8c"), by: ADA, name: null, address: null, at: "2026-12-14" }] }) });
      const bareLines = (await text(bare.page, "#admRoot [data-adm-note] p")).map(flat);
      await bare.page.close();
      f[L + "Unnamed"] = bareLines.length === 2 && bareLines[0] === w.byAddress && bareLines[1] === w.unnamed;
      /* The second to confirm when who took it has neither: the shell's whole sentence, said in the bubble. */
      const un = await bootPeople(browser, { pl, owner: false, administers: coLic, seats: ownerless(became.concat([ADA_CO])) });
      await un.page.evaluate((w) => { window.__admRefuse = w; window.__admRefuseVars = {}; }, "Another co-administrator has already taken ownership, so nothing was changed.");
      await press(un.page, '#main [data-adm-take] [data-act="adm-act-open"]');
      await hung(un.page);
      await press(un.page, '#admActBub [data-act="adm-act-go"]');
      await W(400);
      const unSaid = await actBub(un.page);
      await un.page.close();
      f[L + "OwnedUnnamed"] = !!unSaid && flat(unSaid.said) === w.ownedUnnamed;
      if (!f[L + "Unnamed"] || !f[L + "OwnedUnnamed"]) f[L + "UnnamedSeen"] = { bareLines, said: unSaid && unSaid.said };
      /* An act that needs an owner, pressed meanwhile (Sign out everywhere on a team's member): the shell's "no-owner" sentence, said in its bubble. */
      const act = await bootPeople(browser, { pl, owner: false, administers: coLic, seats: ownerless(became.concat([ADA_CO])) });
      await act.page.evaluate((w) => { window.__admRefuse = w; window.__admRefuseVars = {}; }, "This licence has no owner, so nothing was changed. Take ownership in Administration first.");
      const offered = await act.page.evaluate(() => !!document.querySelector('#main [data-act="adm-act-open"][data-v="signout"]'));
      if (offered) {
        await press(act.page, '#main [data-act="adm-act-open"][data-v="signout"]');
        await hung(act.page);
        await press(act.page, '#admActBub [data-act="adm-act-go"]');
        await W(400);
      }
      const noOwnerSaid = offered ? await actBub(act.page) : null;
      await act.page.close();
      f[L + "NoOwner"] = !!noOwnerSaid && flat(noOwnerSaid.said) === w.noOwner;
      if (!f[L + "NoOwner"]) f[L + "NoOwnerSeen"] = { offered, said: noOwnerSaid && noOwnerSaid.said };
    }
    const { enSeen, plSeen, enLineSeen, plLineSeen, enUnnamedSeen, plUnnamedSeen, enNoOwnerSeen, plNoOwnerSeen, ...held } = f;
    check(Object.values(held).every(Boolean), "ad48 a licence whose owner was erased: one row first under Needs a decision with Take ownership, the owner's place"
      + " No owner; one bubble hung from the press, the body for several co-administrators or the sole one, Cancel and Confirm; Confirm asked once;"
      + " the second's refusal said with who took it; the others' line with Dismiss asked once; an act meanwhile said \"no-owner\"; English and Polish", f);
  },
  async ad49() {
    const C = await import(pathToFileURL(path.join(ROOT, "src", "licence-client.mjs")).href);
    const Q = await import(pathToFileURL(path.join(ROOT, "service", "licence", "requests.mjs")).href);
    const keys = crypto.generateKeyPairSync("ed25519"), REF1 = REF("1a");
    const open = { privateKey: keys.privateKey, public: keys.publicKey.export({ format: "der", type: "spki" }).subarray(-32).toString("hex"), licence: REF1 };
    const sent = [];
    let reply = { ok: true };
    const ask = async (route, bytes) => { sent.push({ route, body: JSON.parse(Buffer.from(bytes).toString("utf8")) });
      return { status: reply.ok ? 200 : 409, bytes: Buffer.from(JSON.stringify(reply)) }; };
    const took = C.takeOwnership ? await C.takeOwnership(ask, open, 1_800_000_000_000) : null;
    const b = sent[0] ? sent[0].body : {};
    reply = { ok: false, reason: "owned", owner: ADA, name: "Ada Lark", address: "ada@example.test" };
    const owned = C.takeOwnership ? await C.takeOwnership(ask, open, 1_800_000_000_001) : null;
    reply = { ok: false, reason: "owned", owner: ADA, name: null, address: "ada@example.test" };
    const ownedAddr = C.takeOwnership ? await C.takeOwnership(ask, open, 1_800_000_000_003) : null;
    /* seat/list's notes and noOwner, each kept only whole. */
    reply = { ok: true, seats: [], counts: { held: 1, of: 5 }, as: "coadmin", coadmins: [], lapsed: [], noOwner: true,
      notes: [{ note: REF("8a"), by: ADA, name: "Ada Lark", at: "2026-12-14" }, { note: "short", by: ADA, name: "x", at: "2026-12-14" },
        { note: REF("8b"), by: "nobody", name: "y", at: "2026-12-14" }, { note: REF("8c"), by: ADA, name: null, at: "never" },
        { note: REF("8d"), by: ADA, name: null, address: "ada@example.test", at: "2026-12-15" }] };
    const list = await C.seatList(ask, open, 1_800_000_000_002);
    const shell = fs.readFileSync(path.join(ROOT, "shell", "main.js"), "utf8"), lang = fs.readFileSync(path.join(ROOT, "ui", "lang.js"), "utf8");
    const pre = fs.readFileSync(path.join(ROOT, "shell", "preload.js"), "utf8");
    const said = (k) => { const m = shell.match(new RegExp("\\n  \"" + k + "\": \"([^\"]+)\",")); return m ? m[1] : null; };
    const pair = (en, pl) => lang.includes(JSON.stringify(en) + ":\n      " + JSON.stringify(pl));
    const OWNED_EN = "{PERSON} has already taken ownership, so nothing was changed.", OWNED_PL = "Własność ma już {PERSON}, więc nic nie zmieniono.";
    const UNNAMED_EN = "Another co-administrator has already taken ownership, so nothing was changed.", UNNAMED_PL = "Własność przejął już inny współadministrator, więc nic nie zmieniono.";
    const LINE_EN = "A co-administrator took ownership of the licence on {DATE}, because the previous owner's account was deleted.";
    const LINE_PL = "Współadministrator ma własność licencji od {DATE}, ponieważ konto poprzedniego właściciela zostało usunięte.";
    const NONE_EN = "This licence has no owner, so nothing was changed. Take ownership in Administration first.";
    const NONE_PL = "Licencja nie ma właściciela, więc nic nie zmieniono. Najpierw trzeba przejąć własność w Administracji.";
    const f = {
      sent: sent[0] && sent[0].route === "owner/take" && JSON.stringify(Object.keys(b).sort()) === '["lead","licence","sig","t"]' && b.licence === REF1
        && crypto.verify(null, Buffer.from(Q.ownerTakeBytes(b)), keys.publicKey, Buffer.from(String(b.sig), "hex")),
      answered: !!took && took.ok === true && !!owned && owned.ok === false && owned.reason === "owned" && owned.name === "Ada Lark",
      kept: list.ok === true && list.noOwner === true && Array.isArray(list.notes) && list.notes.length === 2 && list.notes[0].note === REF("8a")
        && list.notes[0].by === ADA && list.notes[0].name === "Ada Lark" && list.notes[0].at === "2026-12-14"
        && list.notes[1].note === REF("8d") && list.notes[1].name === null && list.notes[1].address === "ada@example.test",
      address: !!ownedAddr && ownedAddr.reason === "owned" && ownedAddr.address === "ada@example.test" && !ownedAddr.name,
      shell: shell.includes('"studio:licence-take"') && /C\.takeOwnership\(wire\.licenceRequest, open, /.test(shell)
        && pre.includes('licenceTake: (shown) => ipcRenderer.invoke("studio:licence-take", shown)'),
      owned: said("owned") === OWNED_EN && pair(OWNED_EN, OWNED_PL) && /R\.refuse\(licenceSaid\("owned"\), \{ PERSON: a\.name \|\| a\.address \}\)/.test(shell),
      unnamed: said("owned-unnamed") === UNNAMED_EN && pair(UNNAMED_EN, UNNAMED_PL) && /R\.refuse\(licenceSaid\("owned-unnamed"\)\)/.test(shell)
        && pair(LINE_EN, LINE_PL),
      none: said("no-owner") === NONE_EN && pair(NONE_EN, NONE_PL),
    };
    check(Object.values(f).every(Boolean), "ad49 the client signs Take ownership over requests.mjs's bytes with the licence named and keeps seat/list's notes and"
      + " noOwner only whole; the shell answers it through the administrator's one act, \"owned\" said with the owner's name and \"no-owner\" in the"
      + " designer's words; English and Polish", { f, b, list: { noOwner: list.noOwner, notes: list.notes } });
  },
  async ad51(browser) {
    const day = (y, m, d) => Date.UTC(y, m, d);
    const teams = [
      { team: team(7), lead: BEN, size: 1, members: [] },
      { team: team(6), lead: ADA, size: 1, members: [], since: day(2026, 5, 9) },
      { team: team(5), lead: ADA, size: 1, members: [], since: day(2026, 2, 3) },
      { team: team(8), lead: BEN, size: 1, members: [] },
      { team: team(9), lead: null, size: 1, members: [], since: day(2026, 8, 20) },
      { team: team(10), lead: null, size: 1, members: [], since: day(2026, 7, 1) },
    ];
    const names = (page) => page.evaluate(() => Array.from(document.querySelectorAll("#main .team-card")).map((c) => [c.getAttribute("data-team"), c.querySelector(".tc-h b").textContent.trim()]));
    const { page, errors } = await boot(browser, { teams });
    const shown = await names(page);
    await typeIn(page, "#chrome #q", "Lark");
    const found = await page.evaluate(() => Array.from(document.querySelectorAll("#admRes .team-card")).map((c) => c.getAttribute("data-team")));
    await typeIn(page, "#chrome #q", "");
    const chips = await page.evaluate(() => Array.from(document.querySelectorAll("#main [data-adm-needs] .gapchip[data-act=\"adm-open\"]")).map((c) => c.textContent.trim()));
    await page.close();
    const f = { once: chips.join("|") === "A team with no leader (1 Aug 2026)|A team with no leader (20 Sept 2026)" || chips.join("|") === "A team with no leader (1 Aug 2026)|A team with no leader (20 Sep 2026)", told: shown.slice(0, 2).map((x) => x[1]).join("|") === "Ada Lark's team (3 Mar 2026)|Ada Lark's team (9 Jun 2026)", order: shown.map((x) => x[0]).join() === [team(5), team(6), team(7), team(8), team(10), team(9)].join(),
      noDay: shown.slice(2, 4).every((x) => x[1] === "Ben Moss's team"), surname: found.slice().sort().join() === [team(5), team(6)].join(), clean: errors.length === 0 };
    check(Object.values(f).every(Boolean), "ad51 two teams of one leader with no name are told apart by the day each was recorded, two with no day sent say nothing more, they stand by the leader's surname, and the surname finds them", { f, shown, found, chips, errors });
  },
  async ad52(browser) {
    /* An act whose result is not known (a fault, or no answer): the people found and the seats are read again, the bubble says what that showed and
       holds Close alone; a refusal that trying again cannot change holds the refusal and Close alone; a Remove asks for the same read. */
    const GENERAL = "The licence service did not confirm the change. This page now shows whether it was made.";
    const OWNER_SAID = "This concerns the licence owner, so only they can do it. Nothing was changed.";
    const run = async (kind, sentence, why) => {
      const { page, errors } = await bootPeople(browser, {});
      await typeIn(page, "#chrome #q", "colleague");
      await press(page, '#admFound [data-act="adm-find-pick"][data-v="' + PEOPLE.ida.person + '"]');
      await W(150);
      await press(page, '#admFound li[data-v="' + PEOPLE.ida.person + '"] [data-act="adm-act-open"][data-v="' + kind + '"]');
      await hung(page);
      await page.evaluate((sentence, why) => { window.__admRefuse = sentence; window.__admWhy = why; window.__asked.length = 0; window.__finds.length = 0; }, sentence, why);
      await press(page, '#admActBub [data-act="adm-act-go"]');
      await W(500);
      const out = await page.evaluate(() => ({ seats: window.__asked.filter((k) => k === "licenceSeats").length, finds: window.__finds.length,
        said: ((document.querySelector("#admActBub [data-adm-act-said]") || {}).textContent || "").trim(),
        buttons: Array.from(document.querySelectorAll("#admActBub .tour-actions button")).map((b) => b.getAttribute("data-act") + ":" + b.textContent.trim()),
        paragraphs: document.querySelectorAll("#admActBub .vb-out").length }));
      await page.close();
      return Object.assign(out, { errors });
    };
    const release = await run("release", GENERAL, "unknown"), remove = await run("remove", GENERAL, "unknown"), owner = await run("release", OWNER_SAID, "owner");
    const f = { release: release.seats === 1 && release.finds === 1 && release.said === "The licence service did not confirm the change. The list shows whether this person still has a seat."
        && release.buttons.join() === "adm-act-close:Close" && release.paragraphs === 0,
      remove: remove.seats === 1 && remove.finds === 1 && remove.said === GENERAL && remove.buttons.join() === "adm-act-close:Close",
      owner: owner.seats === 0 && owner.said === OWNER_SAID && owner.buttons.join() === "adm-act-close:Close" && owner.paragraphs === 0,
      clean: [release, remove, owner].every((x) => x.errors.length === 0) };
    check(Object.values(f).every(Boolean), "ad52 an act whose result is not known reads the people and seats again and says what that showed, with Close alone; a refusal that cannot change holds the refusal and Close alone", { f, release, remove, owner });
  },
  async ad50(browser) {
    const look = async (page) => page.evaluate(() => ({
      lede: document.querySelector("#main .adm-head .lede").textContent.replace(/\u00a0/g, " "),
      said: (document.querySelector("#main [data-adm-unread]") || {}).textContent || "",
      again: !!document.querySelector('#main [data-adm-unread] [data-act="adm-teams-again"]'),
      bench: !!document.querySelector("#main [data-adm-bench]"), none: document.body.innerText.indexOf("Leads no team") >= 0,
      cards: document.querySelectorAll("#main .team-card").length }));
    const a = await boot(browser, { teamsRefused: true });
    const refused = await look(a.page);
    await a.page.evaluate(() => { window.__teamsRefused = false; document.querySelector('[data-act="adm-teams-again"]').click(); });
    await a.page.waitForFunction(() => document.querySelectorAll("#main .team-card").length > 0, { timeout: 8000 }).catch(() => {});
    const again = await look(a.page);
    await a.page.close();
    const f = { lede: refused.lede === "team members: not known · teams: not known", said: refused.said === "The teams could not be read, so these numbers are not known. Try again" && refused.again,
      bench: !refused.bench && !refused.none && refused.cards === 0, back: /^team members: \d+ · teams: \d+$/.test(again.lede) && again.said === "" && again.cards > 0, clean: a.errors.length === 0 };
    check(Object.values(f).every(Boolean), "ad50 with team/list refused no number is a nought: the heading says not known for the people and the teams, the line says so with Try again, no team leader is listed as leading no team, and Try again reads the teams again", { f, refused, again, e: a.errors });
  },
});

/* TEAM LEADERS THROUGH THE SHELL (ad61): a team's leader chosen goes with `make` only where the page says they lead no team yet, a change put
   back without; on a licence no longer shown nothing is sent for any of the four. */
Object.assign(LEGS, {
  async ad61() {
    const res = (status, body) => ({ status, bytes: Buffer.from(JSON.stringify(body)) }), TEAM = "t-" + "1".repeat(16), ORDER = "ab".repeat(16);
    const out = await orgShell(async (ask, O, put) => {
      put({});
      O.ask = async (route, bytes) => { const b = JSON.parse(Buffer.from(bytes).toString("utf8")); O.sent.push(route + (b.make === true ? ":make" : ""));
        return res(200, { ok: true, order: route === "team/leader" ? ORDER : undefined, moved: 1, desks: 0 }); };
      const run = async (ch, ...a) => { O.sent = []; const r = await ask(ch, ...a); return { r, sent: O.sent.join() }; };
      return { chose: await run("studio:licence-org-leader", TEAM, P("33"), REF("1a"), true), leader: await run("studio:licence-org-leader", TEAM, P("33"), REF("1a")),
        backMake: await run("studio:licence-org-leader", TEAM, "-", REF("1a"), true), back: await run("studio:licence-org-leader", TEAM, "-", REF("1a")),
        made: await run("studio:licence-lead-make", P("33"), REF("1a")), stopped: await run("studio:licence-lead-stop", P("33"), REF("1a")),
        dismissed: await run("studio:licence-team-dismiss", TEAM, REF("1a")),
        moved: [await run("studio:licence-org-leader", TEAM, P("33"), REF("2b"), true), await run("studio:licence-lead-make", P("33"), REF("2b")),
          await run("studio:licence-lead-stop", P("33"), REF("2b")), await run("studio:licence-team-dismiss", TEAM, REF("2b"))] };
    });
    const f = { chose: out.chose.r.order === ORDER && out.chose.sent === "team/leader:make", leader: out.leader.r.order === ORDER && out.leader.sent === "team/leader",
      back: !out.back.r.error && out.back.sent === "team/leader" && out.backMake.sent === "team/leader",
      made: !out.made.r.error && out.made.sent === "lead/make", stopped: !out.stopped.r.error && out.stopped.sent === "lead/stop",
      dismissed: !out.dismissed.r.error && out.dismissed.sent === "team/dismiss", moved: out.moved.every((x) => !!x.r.error && x.sent === "") };
    check(Object.values(f).every(Boolean), "ad61 through the shell, a team's leader chosen goes with make only where the page says they lead no team yet, and a change"
      + " put back without; made, removed and dismissed each"
      + " send their one request; on a licence no longer shown none of the four sends anything", { f, out });
  },
});

/* THE ORGANISATION'S READS THROUGH THE SHELL (ad60): a page of org/people refused gives the page a refusal, never the people read before it. */
Object.assign(LEGS, {
  async ad60() {
    const res = (status, body) => ({ status, bytes: Buffer.from(JSON.stringify(body)) });
    const row = (n) => ({ person: P(n), name: "Person " + n, address: "p" + n + "@example.test", seat: "held", proved: "2026-12-01", teams: [] });
    const out = await orgShell(async (ask, O, put) => {
      put({});
      const pages = (second) => { O.sent = []; O.ask = async (route, bytes) => { const b = JSON.parse(Buffer.from(bytes).toString("utf8")); O.sent.push(route + ":" + (b.page ? "next" : "first"));
        return b.page ? second : res(200, { ok: true, people: [row("11")], next: "c2Vjb25kLXBhZ2UtY3Vyc29yLXRlc3Q" }); }; };
      pages(res(503, { ok: false, reason: "unavailable" }));
      const short = await ask("studio:licence-people"), shortSent = O.sent.slice();
      pages(res(200, { ok: true, people: [row("22")] }));
      const whole = await ask("studio:licence-people"), wholeSent = O.sent.slice();
      /* An act on several: on the licence shown, a first part with no answer sent once more; on another, nothing sent. */
      let n = 0;
      O.sent = []; O.ask = async (route, bytes) => { O.sent.push(route + ":" + JSON.parse(Buffer.from(bytes).toString("utf8")).persons.length);
        if (++n === 1) throw new Error("cut"); return res(200, { ok: true, people: [{ person: P("33"), did: "done" }], seats: { held: 1, of: 2 } }); };
      const acted = await ask("studio:licence-people-act", "release", [P("33")], REF("1a")), actedSent = O.sent.slice();
      O.sent = [];
      const moved = await ask("studio:licence-people-act", "release", [P("33")], REF("2b")), movedSent = O.sent.slice();
      return { short, shortSent, whole, wholeSent, acted, actedSent, moved, movedSent };
    });
    const f = { short: !!out.short && out.short.reason === "unavailable" && !("people" in out.short) && out.shortSent.join() === "org/people:first,org/people:next",
      whole: !!out.whole && Array.isArray(out.whole.people) && out.whole.people.map((p) => p.person).join() === [P("11"), P("22")].join() && out.wholeSent.length === 2,
      /* Sent twice, so read again whatever the answer says: the first send may have released a team leader the repeat answers "already". */
      acted: !!out.acted && JSON.stringify([out.acted.people, out.acted.counts, out.acted.reread]) === JSON.stringify([[{ person: P("33"), did: "done" }], { held: 1, of: 2 }, true])
        && out.actedSent.join() === "seat/free:1,seat/free:1",
      moved: !!out.moved && !!out.moved.error && !("people" in out.moved) && out.movedSent.length === 0 };
    check(Object.values(f).every(Boolean), "ad60 through the shell, a page of org/people refused gives the page that refusal and none of the people read before it; read whole, every page's people;"
      + " an act on several with no answer is sent once more and then reads the lists again, and on a licence no longer shown sends nothing", { f, out });
  },
});

/* THE ADMINISTRATION PAGE'S ACTS ON SEVERAL PEOPLE, END TO END (ad70, ad71, ad72): the page in headless Chrome, its organisation's reads and
   acts through shell/preload.js as it stands and shell/main.js under orgShell, the service an object in memory that answers org/teams,
   org/people and the three acts and keeps who each act named. The page is switched on for the leg alone. */
const pid = (i) => i.toString(16).padStart(4, "0").repeat(16);
function orgMemory(n) {
  const T1 = team(0x70), T2 = team(0x71), owner = P("a0"), people = [{ person: owner, name: "Owner Ash", address: "owner@example.test", seat: "held", proved: "2026-12-18", teams: [T1] }];
  for (let i = 1; i <= n; i++) people.push({ person: pid(i), name: "Person " + String(i).padStart(3, "0"), address: "p" + i + "@example.test", seat: "held", proved: "2026-12-18", teams: [i % 2 ? T1 : T2] });
  const M = { owner, people, sent: [], refuse: null, led: false,
    lead2: pid(2), teams: () => [{ team: T1, name: "North", lead: owner, since: 1, size: people.filter((p) => p.teams.includes(T1)).length },
      { team: T2, name: "South", lead: people.some((p) => p.person === pid(2)) ? pid(2) : null, since: 1, size: people.filter((p) => p.teams.includes(T2)).length }] };
  const res = (status, body) => ({ status, bytes: Buffer.from(JSON.stringify(body)) });
  M.ask = async (route, bytes) => {
    const b = JSON.parse(Buffer.from(bytes).toString("utf8"));
    if (route === "org/teams") { M.sent.push(route); const t = M.teams();
      return res(200, { ok: true, as: "owner", you: owner, owner, counts: { held: people.filter((p) => p.seat === "held").length, of: n + 5 }, window: 30,
        leaders: t.map((x) => x.lead).filter(Boolean), orgDesks: false, coadmins: [], lapsed: [], transfer: null, notes: [], teams: t }); }
    if (route === "org/people") { M.sent.push(route); return res(200, { ok: true, people: JSON.parse(JSON.stringify(people)) }); }
    if (route === "team/leader") { (M.leader = M.leader || []).push({ team: b.team, to: b.to, make: b.make === true }); return res(200, { ok: true, order: "ab".repeat(16), moved: 1, desks: 0 }); }
    const persons = Array.isArray(b.persons) ? b.persons : [];
    M.sent.push(route + ":" + persons.length);
    M.named = (M.named || []).concat([persons]);
    if (M.refuse && M.refuse(persons)) return res(409, { ok: false, reason: "stale" });
    for (const id of persons) {
      const i = people.findIndex((p) => p.person === id);
      if (i < 0) continue;
      if (route === "seat/free") people[i].seat = "released";
      if (route === "person/remove") people.splice(i, 1);
    }
    const held = people.filter((p) => p.seat === "held").length;
    return res(200, { ok: true, people: persons.map((person) => ({ person, did: "done" })), seats: { held, of: n + 5 }, led: route === "person/remove" && persons.includes(M.lead2) });
  };
  return M;
}
/** The page with the organisation through the real preload and shell: `run(page, M)` is handed the page with People open. */
async function orgPage(browser, n, run) {
  return orgShell(async (ask, O, put) => {
    put({});
    const M = orgMemory(n);
    O.ask = M.ask;
    let api = null;
    const fake = (name) => (name === "electron" ? { contextBridge: { exposeInMainWorld: (k, v) => { if (k === "STUDIO") api = v; } },
      ipcRenderer: { invoke: (ch, ...a) => ask(ch, ...a), on() {}, send() {}, removeListener() {}, removeAllListeners() {} }, webUtils: {} } : null);
    new Function("require", fs.readFileSync(path.join(ROOT, "shell", "preload.js"), "utf8"))(fake);
    const via = ["licenceOrg", "licencePeople", "licencePeopleAct", "orgExport", "licenceOrgLeader", "licenceLeadMake", "licenceLeadStop", "licenceTeamLapseDismiss"];
    const { page, errors } = await boot(browser, { administers: OWNED, go: false, via, size: [1440, 900],
      before: async (pg) => { await pg.exposeFunction("__viaShell", (k, ...a) => api[k](...a.map((x) => (x && Array.isArray(x.u8) ? Uint8Array.from(x.u8) : x)))); await pg.evaluateOnNewDocument(() => { window.STUDIO_ORG_PAGE = true; }); } });
    try {
      await page.evaluate(() => { const a = document.querySelector('#tabs [data-act="to-admin"]'); if (a) { a.click(); return; }
        document.querySelector("#btnMenu").click(); const m = document.querySelector('#menuList [data-act="to-admin"]'); if (m) m.click(); });
      await page.waitForFunction(() => !!document.querySelector('#rail [data-act="og-view"][data-v="people"]'), { timeout: 8000 }).catch(() => {});
      await press(page, '#rail [data-act="og-view"][data-v="people"]');
      await page.waitForFunction(() => document.querySelectorAll("#ogList [data-op-row]").length > 0, { timeout: 8000 }).catch(() => {});
      return await run(page, M, errors, api);
    } finally { await page.close(); }
  });
}
/** Ticks each person's row, scrolling the list to it first, as a person would. */
async function tickRows(page, ids) {
  for (const id of ids) {
    await page.evaluate((id) => window.orgPeople.show(id), id);
    await W(60);
    await page.evaluate((id) => { const b = document.querySelector('#ogList [data-op-row][data-id="' + id + '"] [data-op="tick"]'); if (b) b.click(); }, id);
  }
  await W(80);
}
/** Presses a bar act, or the bar's More and an item of its menu by its words, then Confirm in its bubble, and waits until the run has ended
 *  and the lists stand read again. */
async function barAct(page, name, item) {
  if (!item) await press(page, '#ogList [data-op="bar-act"][data-act-name="' + name + '"]');
  else {
    await press(page, '#ogList [data-op="bar-more"]');
    await page.waitForFunction(() => { const m = document.querySelector("#ctxMenu"); return m && !m.hidden; }, { timeout: 5000 }).catch(() => {});
    await page.evaluate((item) => { const b = Array.from(document.querySelectorAll('#ctxMenu [role="menuitem"]')).find((x) => x.textContent.trim() === item); if (b) b.click(); }, item);
  }
  await page.waitForFunction(() => !!document.querySelector('#ogActBub [data-act="og-act-go"]'), { timeout: 5000 }).catch(() => {});
  await W(120);
  await press(page, '#ogActBub [data-act="og-act-go"]');
  /* Ended: the bubble closed, or Close alone stands in it (a run shows Stop after this part in its place). */
  await page.waitForFunction(() => { const b = document.querySelector("#ogActBub"); return !b || !!b.querySelector('.primary[data-act="og-act-close"]'); }, { timeout: 15000 }).catch(() => {});
  await W(400);
}
const rowDay = (page, id) => page.evaluate((id) => { window.orgPeople.show(id); return new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => {
  const el = document.querySelector('#ogList [data-op-row][data-id="' + id + '"] .op-d'); r(el ? el.textContent : null); }))); }, id);
Object.assign(LEGS, {
  /* Release seats on three chosen people and the owner: exactly the three are sent, in one part, and their rows then say the seat is released. */
  async ad70(browser) {
    const out = await orgPage(browser, 8, async (page, M, errors) => {
      const chosen = [pid(3), pid(5), pid(6)];
      await tickRows(page, [M.owner].concat(chosen));
      const before = M.sent.length;
      await barAct(page, "release");
      const days = []; for (const id of chosen) days.push(await rowDay(page, id));
      return { named: M.named || [], acts: M.sent.slice(before).filter((x) => x.includes(":")), days, other: await rowDay(page, pid(4)), errors };
    });
    const f = { sent: out.named.length === 1 && out.named[0].slice().sort().join() === [pid(3), pid(5), pid(6)].sort().join(), oneRoute: out.acts.join() === "seat/free:3",
      shown: out.days.every((d) => d === "Seat released") && out.other !== "Seat released", clean: out.errors.length === 0 };
    check(Object.values(f).every(Boolean), "ad70 the page's Release seats on three chosen and the owner, through the real preload and shell, sends exactly the three in one part, and their rows then say so", { f, out });
  },
  /* Sign out everywhere on sixty: the first part of fifty is answered, the second refused; the refusal is said, the ten of the refused part are
     still chosen and no one else, both lists are read again, and the fifty answered say they were asked to sign in again. */
  async ad71(browser) {
    const out = await orgPage(browser, 60, async (page, M, errors) => {
      await press(page, '#ogList [data-op="all"]'); await W(100);
      M.refuse = (persons) => persons.length < 50;
      const before = M.sent.length;
      await barAct(page, "signout");
      const after = M.sent.slice(before), parts = M.named || [];
      const still = await page.evaluate(() => window.orgPeople.select());
      const said = await page.evaluate(() => { const b = document.querySelector("#ogActBub"); return b ? b.innerText.replace(/\s+/g, " ") : ""; });
      return { after, parts, still, said, first: parts[0] ? await rowDay(page, parts[0][0]) : null, second: parts[1] ? await rowDay(page, parts[1][0]) : null, errors };
    });
    const two = out.parts.length === 2 && out.parts[0].length === 50 && out.parts[1].length === 10;
    const f = { parts: two && !out.parts.flat().includes(P("a0")) && new Set(out.parts.flat()).size === 60,
      kept: two && out.still.slice().sort().join() === out.parts[1].slice().sort().join(),
      reread: out.after.slice(2).includes("org/teams") && out.after.slice(2).includes("org/people"),
      said: out.said.includes(SAID_EN.stale), asked: out.first === "Asked to sign in again" && out.second !== "Asked to sign in again", clean: out.errors.length === 0 };
    check(Object.values(f).every(Boolean), "ad71 Sign out everywhere on sixty refused in its second part says the refusal, keeps exactly that part's ten chosen, reads both lists again, and marks the fifty answered", { f, out: Object.assign({}, out, { parts: out.parts.map((x) => x.length) }) });
  },
  /* Export to Excel from the People list: the workbook the page built is the file the shell wrote, byte for byte, and the page says so by
     its name; what is no workbook, or more than the shell takes, is refused and nothing is written. */
  async ad73(browser) {
    const out = path.join(SHELL_SCRATCH, "export", "people.xlsx"), was = process.env.STUDIO_TEST_ORG_EXPORT;
    const res = await orgPage(browser, 8, async (page, M, errors, api) => {
      fs.mkdirSync(path.dirname(out), { recursive: true });
      process.env.STUDIO_TEST_ORG_EXPORT = out;
      try {
        await press(page, '#ogList [data-op="export"]');
        await page.waitForFunction(() => !!document.querySelector("#main .og-toast"), { timeout: 8000 }).catch(() => {});
        const handed = await page.evaluate(() => window.__handed || null), said = await text(page, "#main .og-toast");
        const wrote = fs.existsSync(out) ? Array.from(fs.readFileSync(out)) : null;
        fs.rmSync(out, { force: true });
        const zip = Uint8Array.from([0x50, 0x4b, 0x03, 0x04, 1, 2, 3]);
        const notBook = await api.orgExport(Uint8Array.from([1, 2, 3, 4, 5]), "a.xlsx", "t", "k"), notAfter = fs.existsSync(out);
        const tooBig = await api.orgExport(new Uint8Array(20 * 1024 * 1024 + 1).fill(0x50, 0, 1).fill(0x4b, 1, 2).fill(3, 2, 3).fill(4, 3, 4), "a.xlsx", "t", "k"), bigAfter = fs.existsSync(out);
        const small = await api.orgExport(zip, "a.xlsx", "t", "k");
        return { handed, wrote, said, notBook, notAfter, tooBig, bigAfter, small, smallBytes: fs.existsSync(out) ? Array.from(fs.readFileSync(out)) : null, errors };
      } finally { if (was === undefined) delete process.env.STUDIO_TEST_ORG_EXPORT; else process.env.STUDIO_TEST_ORG_EXPORT = was; }
    });
    const f = { same: !!res.handed && res.handed.length > 100 && JSON.stringify(res.wrote) === JSON.stringify(res.handed),
      said: res.said.join(" ") === "9 people written to people.xlsx",
      refused: !!(res.notBook && res.notBook.error) && !res.notAfter && !!(res.tooBig && res.tooBig.error) && !res.bigAfter,
      written: !!res.small && !res.small.error && path.resolve(res.small.file) === path.resolve(out) && JSON.stringify(res.smallBytes) === JSON.stringify([0x50, 0x4b, 0x03, 0x04, 1, 2, 3]),
      clean: res.errors.length === 0 };
    check(Object.values(f).every(Boolean), "ad73 Export to Excel on the page writes through the shell exactly the workbook the page handed over and says it by the file's name; no workbook, or one over the shell's size, is refused and writes nothing",
      { f, said: res.said, handed: res.handed && res.handed.length, wrote: res.wrote && res.wrote.length, notBook: res.notBook, tooBig: res.tooBig && res.tooBig.error, small: res.small });
  },
  /* Change team leader from the page: someone the page's data says leads no team goes with make, and the bubble says the press makes them one;
     a team leader goes without, and the bubble says nothing of it. */
  async ad74(browser) {
    const out = await orgPage(browser, 8, async (page, M, errors) => {
      const choose = async (team, to) => {
        await press(page, '#ogBoardIn .tcard .th[data-t="' + team + '"]');
        await page.waitForFunction(() => !!document.querySelector('#ogList [data-op="team-act"][data-act-name="leader"]'), { timeout: 5000 }).catch(() => {});
        await press(page, '#ogList [data-op="team-act"][data-act-name="leader"]');
        await page.waitForFunction((to) => !!document.querySelector('#ogActBub [data-act="og-act-pick"][data-v="' + to + '"]'), { timeout: 5000 }, to).catch(() => {});
        await press(page, '#ogActBub [data-act="og-act-pick"][data-v="' + to + '"]'); await W(150);
        const makes = await page.evaluate(() => { const e = document.querySelector("#ogActBub [data-og-makes]"); return e ? e.textContent : null; });
        await press(page, '#ogActBub [data-act="og-act-go"]');
        await page.waitForFunction(() => { const b = document.querySelector("#ogActBub"); return !b || !!b.querySelector('.primary[data-act="og-act-close"]'); }, { timeout: 8000 }).catch(() => {});
        await W(300);
        return makes;
      };
      await press(page, '#rail [data-act="og-view"][data-v="org"]'); await W(200);
      const T2 = team(0x71), T1 = team(0x70);
      const newMakes = await choose(T2, pid(4)), oldMakes = await choose(T1, pid(2));
      return { sent: M.leader || [], newMakes, oldMakes, errors };
    });
    const f = { sent: JSON.stringify(out.sent) === JSON.stringify([{ team: team(0x71), to: pid(4), make: true }, { team: team(0x70), to: pid(2), make: false }]),
      said: /This makes Person a team leader\./.test(out.newMakes || "") && out.oldMakes === null, clean: out.errors.length === 0 };
    check(Object.values(f).every(Boolean), "ad74 Change team leader on the page sends make for someone who leads no team, saying so in the bubble, and not for a team leader", { f, out });
  },
  /* Remove from licence on a team leader, one other and the owner: exactly the two are sent; the answer says a team leader went, so both lists are
     read again, and neither is listed after. */
  async ad72(browser) {
    const out = await orgPage(browser, 8, async (page, M, errors) => {
      await tickRows(page, [M.owner, pid(2), pid(7)]);
      const before = M.sent.length;
      await barAct(page, "remove", "Remove from licence");
      const rows = await page.evaluate(() => Array.from(document.querySelectorAll("#ogList [data-op-row]")).map((r) => r.getAttribute("data-id")));
      return { named: M.named || [], after: M.sent.slice(before), rows, errors };
    });
    const f = { sent: out.named.length === 1 && out.named[0].slice().sort().join() === [pid(2), pid(7)].sort().join(),
      reread: out.after[0] === "person/remove:2" && out.after.includes("org/teams") && out.after.includes("org/people"),
      gone: !out.rows.includes(pid(2)) && !out.rows.includes(pid(7)) && out.rows.includes(pid(3)), clean: out.errors.length === 0 };
    check(Object.values(f).every(Boolean), "ad72 Remove from licence on a team leader, one other and the owner sends exactly the two, reads both lists again on the service's word that a team leader went, and lists neither after", { f, out });
  },
});

/* SIGN OUT EVERYWHERE THROUGH THE SHELL ITSELF (ad42, ad43): shell/main.js under a stand-in Electron, as tests/sign-in.mjs loads it, from a
   scratch copy of the tree whose src/licence-client.mjs takes the directory's two ways, the person's key way, the provider and seat/list
   from this file (globalThis.__adDirectory) and is the real client in all else. No window and no network: Electron's net records and refuses. */
const SHELL_SCRATCH = path.join(ROOT, "scratch", "administration-tab-shell");
const nodeRequire = createRequire(import.meta.url);
/* What the stand-in client hands the shell and the page must never see: the kept seal, its rotation, and the tokens a service may echo. */
const SECRET = { seal: Buffer.from("rt-kept-here").toString("base64"), rotated: Buffer.from("rt-rotated-here").toString("base64"),
  id: "eyJ0eXAiOiJKV1QifQ.id-token-held", access: "access-token-held-" + "4d".repeat(8) };
/* Each sentence as the shell's table holds it; the Polish is ui/lang.js's for the same English (plOf). */
const SAID_EN = {
  "signout-no-role": "This work account does not hold Etiuda's administrator role (Etiuda.Admin) in your company's Microsoft sign-in, so no one was signed out. Whoever manages the directory can give the role.",
  "signout-token": "The sign-in with your work account has expired and could not be renewed, so no one was signed out. Sign in again, then repeat this.",
  "signout-unreached": "Your company's Microsoft sign-in could not be reached, so no one was signed out. Try again in a few minutes.",
  "signout-no-licence": "This work account belongs to a different company's directory from this licence's, so no one was signed out. Sign in with a work account from the company that holds this licence.",
  stale: "This computer's clock is more than five minutes out, so the licence service did not take the request. Nothing changed. Once the clock is right, try again.",
  "signin-ask": "This Studio could not renew its sign-in. Sign in again below.",
  unreached: "The licence service could not be reached, so nothing was changed. Try again later.",
  "signin-cancelled": "The sign-in was cancelled, so nothing was changed.",
  refused: "The licence service did not accept this, so nothing was changed. Try again; if it happens again, write to us through etiuda.dev.",
  /* What the service said when it did answer, each code its own (an unanswered request alone is "unreached"). */
  owner: "This concerns the licence owner, so only they can do it. Nothing was changed.",
  "no-seat": "This person is no longer on the licence, or this account no longer administers it. Nothing was changed.",
  "not-coadmin": "This person is no longer a co-administrator, so ownership was not transferred.",
  trial: "The ownership of a trial licence cannot be transferred, so nothing was changed.",
  "no-transfer": "The transfer was already completed or cancelled, so nothing was changed.",
  "team-changed": "The team or its leader changed while this was open, so nothing was changed. Start again from the current list.",
  signin: "This computer must sign in again before this can be done. Nothing was changed.",
  fault: "The licence service has a fault, so nothing was changed. Try again later.",
  unconfirmed: "The licence service did not confirm the change. This page now shows whether it was made.",
};
const plOf = (en) => {
  const lang = fs.readFileSync(path.join(ROOT, "ui", "lang.js"), "utf8"), at = lang.indexOf(JSON.stringify(en) + ":");
  const m = at < 0 ? null : /^:\s*("(?:[^"\\]|\\.)*")/.exec(lang.slice(at + JSON.stringify(en).length));
  return m ? JSON.parse(m[1]) : null;
};
/* The kept way's refusals, each by the reason the client answers, and the sentence the person must read for it. */
const KEPT_NO = [["signout-no-role", "signout-no-role"], ["signout-no-licence", "signout-no-licence"], ["signout-token", "signout-token"],
  ["signout-unreached", "signout-unreached"], ["stale", "stale"], ["signin-ask", "signin-ask"], ["unreached", "unconfirmed"], ["no-such-reason", "refused"],
  ["owner", "owner"], ["no-seat", "no-seat"], ["not-coadmin", "not-coadmin"], ["trial", "trial"], ["no-transfer", "no-transfer"], ["no-team", "team-changed"],
  ["not-leader", "team-changed"], ["same", "team-changed"], ["moved", "team-changed"], ["signin", "signin"], ["unavailable", "fault"], ["fault", "unconfirmed"]];
const DIRECTORY = [{ licence: REF("1a"), name: "Harbour Ltd", role: "directory", held: 5, of: 15 }];
function stubbedTree() {
  const tree = path.join(SHELL_SCRATCH, "tree");
  for (const d of ["shell", "src", "ui", path.join("service", "licence"), path.join("engine", "pinned")]) fs.cpSync(path.join(ROOT, d), path.join(tree, d), { recursive: true });
  fs.copyFileSync(path.join(ROOT, "package.json"), path.join(tree, "package.json"));
  const src = path.join(tree, "src");
  fs.renameSync(path.join(src, "licence-client.mjs"), path.join(src, "licence-client-real.mjs"));
  fs.writeFileSync(path.join(src, "licence-client.mjs"), ['export * from "./licence-client-real.mjs";', "const D = () => globalThis.__adDirectory;",
    "export const providerOf = (id) => D().providerOf(id);", "export const signOutDirectory = (...a) => D().signOutDirectory(...a);",
    "export const signOutDirectoryFlow = (...a) => D().signOutDirectoryFlow(...a);", "export const signOutPerson = (...a) => D().signOutPerson(...a);",
    "export const seatList = (...a) => D().seatList(...a);", "export const seatFind = (...a) => D().seatFind(...a);",
    "export const teamList = (...a) => D().teamList(...a);",
    /* The organisation's reads and acts: the real client's, asking through globalThis.__adOrg.ask where a leg sets one (orgShell). */
    'import * as R from "./licence-client-real.mjs";', "const O = () => globalThis.__adOrg;",
    "export const orgTeams = (ask, ...a) => R.orgTeams(O() ? O().ask : ask, ...a);", "export const orgPeople = (ask, ...a) => R.orgPeople(O() ? O().ask : ask, ...a);",
    "export const peopleAct = (ask, ...a) => R.peopleAct(O() ? O().ask : ask, ...a);",
    ...["teamLeader", "teamLeaderMaking", "makeLead", "stopLead", "dismissTeamLapse"].map((f) => "export const " + f + " = (ask, ...a) => R." + f + "(O() ? O().ask : ask, ...a);"), ""].join("\n"));
  return tree;
}
/** Every outcome the shell answers the page for Sign out everywhere, each {answer, calls, kept, seal, licText}: the shell's answer as the page
 *  receives it, what the shell asked of the client, studio:licence's signinKept after, and the seal then kept. Run once, for both legs. */
let directoryRun = null;
const directoryAnswers = () => directoryRun || (directoryRun = directoryShell());
async function directoryShell() {
  clearScratch(SHELL_SCRATCH);
  const tree = stubbedTree(), ud = path.join(SHELL_SCRATCH, "profile"), Module = nodeRequire("node:module");
  fs.mkdirSync(ud, { recursive: true });
  const handlers = {}, net = [];
  class Win {
    constructor() { this.webContents = { id: 1, on() {}, once() {}, send() {}, setWindowOpenHandler() {}, getURL: () => "", reload() {} }; }
    on() {} once() {} isDestroyed() { return false; } isMaximized() { return false; } isMinimized() { return false; }
    close() {} focus() {} restore() {} loadFile() {} show() {} showInactive() {} setMinimumSize() {}
  }
  const display = { bounds: { x: 0, y: 0, width: 1920, height: 1080 }, workAreaSize: { width: 1920, height: 1032 } };
  const stub = {
    app: { commandLine: { appendSwitch() {}, hasSwitch: () => false, removeSwitch() {} }, getPath: () => ud, getVersion: () => "0.0.0",
      getLocale: () => "en-GB", requestSingleInstanceLock: () => true, whenReady: () => new Promise(() => {}), on() {}, quit() {}, exit() {}, isPackaged: false },
    BrowserWindow: Object.assign(Win, { fromWebContents: () => null, getAllWindows: () => [] }),
    Menu: { setApplicationMenu() {}, buildFromTemplate: () => ({ popup() {} }) }, dialog: {},
    nativeTheme: { themeSource: "system", shouldUseDarkColors: false }, clipboard: { writeText() {} },
    safeStorage: { isEncryptionAvailable: () => true, encryptString: (s) => Buffer.from(s), decryptString: (b) => String(b) },
    screen: { getAllDisplays: () => [display], getPrimaryDisplay: () => display, on() {}, removeListener() {} }, session: { defaultSession: {} },
    shell: { openExternal: async (u) => { net.push(String(u)); }, openPath: async () => "", trashItem: async () => {} },
    ipcMain: { handle: (ch, fn) => { handlers[ch] = fn; }, on() {} },
    net: { fetch: async (url) => { net.push(String(url)); throw new Error("no network in this leg"); } },
  };
  const env = Object.assign({ ETIUDA_SIGNIN_PREVIEW: null, STUDIO_PROJECTS: path.join(SHELL_SCRATCH, "projects"), STUDIO_TEST_OFFSCREEN: "1",
    STUDIO_NO_PROXY_SERVER: "off" }, await seatEnv(ud, true));
  const was = {};
  for (const [k, v] of Object.entries(env)) { was[k] = process.env[k]; if (v === null) delete process.env[k]; else process.env[k] = v; }
  const never = (way) => async () => { throw new Error("the shell asked the " + way + " way unbidden"); };
  const D = globalThis.__adDirectory = { calls: [], kept: never("kept"), browser: never("browser"),
    providerOf: (id) => (id === "microsoft" ? Object.freeze({ id: "microsoft" }) : null),
    signOutDirectory: async (io, provider, open, sealed, person) => { D.calls.push(["kept", sealed, person, provider && provider.id, !!(open && open.licence)]); return D.kept(); },
    signOutDirectoryFlow: async (io, provider, open, person) => { D.calls.push(["browser", person, provider && provider.id]); return D.browser(); },
    signOutPerson: async (ask, open, person) => { D.calls.push(["key", person]); return { ok: true }; },
    seatList: async () => JSON.parse(JSON.stringify(Object.assign({ ok: true }, PEOPLE.seats))),
    seatFind: async () => ({ ok: true, people: [], more: false }), teamList: async () => ({ ok: true, teams: [], more: false }) };
  const main = path.join(tree, "shell", "main.js"), load = Module._load;
  Module._load = function (req) {
    if (req === "electron") return stub;
    if (/studio-thread\.cjs$/.test(req)) return { call: () => Promise.resolve({}) };
    return load.apply(this, arguments);
  };
  const out = { net };
  try {
    let mod = null;
    try { dropEntry(main); mod = nodeRequire(main); } finally { Module._load = load; }
    const ev = { senderFrame: { parent: null, url: pathToFileURL(path.join(tree, "ui", "index.html")).href }, sender: undefined };
    const ask = async (ch, ...a) => handlers[ch](ev, ...a);
    await mod.makeKey();
    const stateAt = path.join(ud, "licence-service.json"), tokenAt = path.join(ud, "signin-token.json");
    const put = (o) => { fs.rmSync(tokenAt, { force: true });
      fs.writeFileSync(stateAt, JSON.stringify(Object.assign({ by: "signin", provider: "microsoft", signinAdministers: DIRECTORY }, o))); };
    const sealNow = () => { for (const f of [tokenAt, stateAt]) { try { const s = JSON.parse(fs.readFileSync(f, "utf8")).refreshSealed; if (s) return s; } catch { /* none here */ } } return ""; };
    const ida = PEOPLE.ida.person;
    /* One press: what the kept way and the browser's answer, if asked. */
    const press = async (kept, browser, person = ida) => {
      D.calls.length = 0; D.kept = kept || never("kept"); D.browser = browser || never("browser");
      const answer = await ask("studio:licence-person-signout", person), lic = await ask("studio:licence");
      return { answer, calls: D.calls.map((c) => c.join(":")), kept: lic && lic.signinKept, licError: lic && lic.error, seal: sealNow(), licText: JSON.stringify(lic) };
    };
    const echo = { said: "echo " + SECRET.access, idToken: SECRET.id, accessToken: SECRET.access };
    const no = (reason, more) => async () => Object.assign({ answer: Object.assign({ ok: false, reason }, echo), refreshSealed: SECRET.seal }, more || {});
    const yes = async () => ({ answer: Object.assign({ ok: true }, echo) });
    /* A sign-in kept: the kept way alone, its rotation kept here; then each of its refusals, the seal kept. */
    put({ refreshSealed: SECRET.seal });
    out.keptAtStart = (await ask("studio:licence")).signinKept;
    out.ok = await press(async () => ({ answer: Object.assign({ ok: true }, echo), refreshSealed: SECRET.rotated }));
    out.no = {};
    for (const [reason] of KEPT_NO) { put({ refreshSealed: SECRET.seal }); out.no[reason] = await press(no(reason)); }
    /* A dead seal: dropped, and the same press goes the browser's way once; the next press goes the browser's way at once. */
    put({ refreshSealed: SECRET.seal });
    out.dead = await press(no("signout-token", { refreshSealed: "", dead: true }), yes);
    out.deadNext = await press(null, yes);
    put({ refreshSealed: SECRET.seal });
    out.deadCancelled = await press(no("signout-token", { refreshSealed: "", dead: true }), async () => ({ answer: { ok: false, reason: "signin-cancelled" } }));
    /* A scope the provider will not give silently: the browser's way for this press, the seal kept. */
    put({ refreshSealed: SECRET.seal });
    out.scope = await press(no("signout-token", { browser: true }), yes);
    /* None kept: the browser's way alone, answered or refused; an answer with nothing in it is refused. */
    put({});
    out.noneAtStart = (await ask("studio:licence")).signinKept;
    out.none = await press(null, yes);
    out.noneNo = await press(null, async () => ({ answer: Object.assign({ ok: false, reason: "signout-no-role" }, echo) }));
    out.noneEmpty = await press(null, async () => ({}));
    /* A browser sign-in already open: a second press is refused and asks nothing. */
    let release = null;
    D.calls.length = 0; D.browser = () => new Promise((r) => { release = () => r({ answer: { ok: true } }); });
    const first = ask("studio:licence-person-signout", ida);
    for (let i = 0; i < 200 && !release; i++) await W(10);
    const firstCalls = D.calls.length;
    const second = await ask("studio:licence-person-signout", ida), secondCalls = D.calls.length - firstCalls;
    if (release) release();
    out.busy = { first: await first, firstCalls, second, secondCalls };
    /* No provider this Studio offers, and no pseudonym: refused, nothing asked. */
    put({ provider: "nobody", refreshSealed: SECRET.seal });
    out.noProvider = await press();
    put({ refreshSealed: SECRET.seal });
    out.noPerson = await press(null, null, "x");
    /* A licence of its owner's own seats: Studio's key alone, never the directory's ways. */
    put({ refreshSealed: SECRET.seal, signinAdministers: [Object.assign({}, DIRECTORY[0], { role: "owner" })] });
    out.ordinary = await press();
    /* The directory's administrator's reads (ad46), each by the licence its request names: signed in with a seat, then by the administrator's
       card with no seat; the service's own answers to a directory administrator handed back. */
    const reads = async () => {
      const asked = [];
      D.seatList = async (a, open) => { asked.push("seats:" + open.licence); return JSON.parse(JSON.stringify(Object.assign({ ok: true }, DIRP.seats))); };
      D.seatFind = async (a, open, q) => { asked.push("find:" + q + ":" + open.licence); return { ok: true, people: DIRP.found.colleague.people, more: false }; };
      D.teamList = async (a, open) => { asked.push("teams:" + open.licence); return { ok: true, teams: DIRP.teams, more: false }; };
      const seats = await ask("studio:licence-seats"), found = await ask("studio:licence-seat-find", "colleague"), teams = await ask("studio:licence-teams");
      const lic = await ask("studio:licence");
      return { asked, as: seats && seats.as, seats: (seats && seats.seats || []).length, found: (found && found.people || []).length, teams: (teams && teams.teams || []).length,
        administers: lic && lic.administers, adminLicence: lic && lic.adminLicence };
    };
    put({ refreshSealed: SECRET.seal });
    out.dirSignin = await reads();
    fs.rmSync(tokenAt, { force: true });
    fs.writeFileSync(stateAt, JSON.stringify({ by: "admin", provider: "microsoft", refreshSealed: SECRET.seal, adminCard: DIRP.card }));
    out.dirCard = await reads();
  } finally {
    Module._load = load;
    for (const k of Object.keys(was)) { if (was[k] === undefined) delete process.env[k]; else process.env[k] = was[k]; }
    delete globalThis.__adDirectory;
    dropScratch(SHELL_SCRATCH, "administration-tab");
  }
  return out;
}

/* THE ORGANISATION THROUGH THE SHELL ITSELF (ad60): shell/main.js under the stand-in Electron directoryShell uses, its client the real one
   asking the network through `O.ask`, which a leg sets; `run(ask, O, put)` is handed the shell's channels and the service state's writer. */
async function orgShell(run) {
  clearScratch(SHELL_SCRATCH);
  const tree = stubbedTree(), ud = path.join(SHELL_SCRATCH, "profile"), Module = nodeRequire("node:module");
  fs.mkdirSync(ud, { recursive: true });
  const handlers = {};
  class Win {
    constructor() { this.webContents = { id: 1, on() {}, once() {}, send() {}, setWindowOpenHandler() {}, getURL: () => "", reload() {} }; }
    on() {} once() {} isDestroyed() { return false; } isMaximized() { return false; } isMinimized() { return false; }
    close() {} focus() {} restore() {} loadFile() {} show() {} showInactive() {} setMinimumSize() {}
  }
  const display = { bounds: { x: 0, y: 0, width: 1920, height: 1080 }, workAreaSize: { width: 1920, height: 1032 } };
  const stub = {
    app: { commandLine: { appendSwitch() {}, hasSwitch: () => false, removeSwitch() {} }, getPath: () => ud, getVersion: () => "0.0.0",
      getLocale: () => "en-GB", requestSingleInstanceLock: () => true, whenReady: () => new Promise(() => {}), on() {}, quit() {}, exit() {}, isPackaged: false },
    BrowserWindow: Object.assign(Win, { fromWebContents: () => null, getAllWindows: () => [] }),
    Menu: { setApplicationMenu() {}, buildFromTemplate: () => ({ popup() {} }) }, dialog: {},
    nativeTheme: { themeSource: "system", shouldUseDarkColors: false }, clipboard: { writeText() {} },
    safeStorage: { isEncryptionAvailable: () => true, encryptString: (x) => Buffer.from(x), decryptString: (b) => String(b) },
    screen: { getAllDisplays: () => [display], getPrimaryDisplay: () => display, on() {}, removeListener() {} }, session: { defaultSession: {} },
    shell: { openExternal: async () => {}, openPath: async () => "", trashItem: async () => {} },
    ipcMain: { handle: (ch, fn) => { handlers[ch] = fn; }, on() {} },
    net: { fetch: async () => { throw new Error("no network in this leg"); } },
  };
  const env = Object.assign({ ETIUDA_SIGNIN_PREVIEW: null, STUDIO_PROJECTS: path.join(SHELL_SCRATCH, "projects"), STUDIO_TEST_OFFSCREEN: "1",
    STUDIO_NO_PROXY_SERVER: "off" }, await seatEnv(ud, true));
  const was = {};
  for (const [k, v] of Object.entries(env)) { was[k] = process.env[k]; if (v === null) delete process.env[k]; else process.env[k] = v; }
  const O = globalThis.__adOrg = { sent: [], ask: async () => { throw new Error("no answer set"); } };
  globalThis.__adDirectory = { providerOf: () => null };
  const main = path.join(tree, "shell", "main.js"), load = Module._load;
  Module._load = function (req) {
    if (req === "electron") return stub;
    if (/studio-thread\.cjs$/.test(req)) return { call: () => Promise.resolve({}) };
    return load.apply(this, arguments);
  };
  try {
    let mod = null;
    try { dropEntry(main); mod = nodeRequire(main); } finally { Module._load = load; }
    const ev = { senderFrame: { parent: null, url: pathToFileURL(path.join(tree, "ui", "index.html")).href }, sender: undefined };
    const ask = async (ch, ...a) => handlers[ch](ev, ...a);
    await mod.makeKey();
    const stateAt = path.join(ud, "licence-service.json");
    const put = (o) => fs.writeFileSync(stateAt, JSON.stringify(Object.assign({ by: "signin", provider: "microsoft", signinAdministers: OWNED, adminLicence: REF("1a") }, o)));
    return await run(ask, O, put);
  } finally {
    Module._load = load;
    for (const k of Object.keys(was)) { if (was[k] === undefined) delete process.env[k]; else process.env[k] = was[k]; }
    delete globalThis.__adOrg;
    delete globalThis.__adDirectory;
    dropScratch(SHELL_SCRATCH, "administration-tab");
  }
}

const PLANTS = [
  { mark: "adm-shown-ref", leg: "ad35", rel: "ui/app.js", line: "  const shownRef = () => undefined;" },
  { mark: "adm-remove-refused-find", leg: "ad34", rel: "ui/app.js", line: "      if (false) {" },
  { mark: "seat-find-client", leg: "ad32", rel: "src/licence-client.mjs", line: "      leader: x.leader === true, coadmin: x.coadmin === true, owner: x.owner === true, you: x.you === true, code: x.code }));" },
  { mark: "coadmin-add-typed", leg: "ad32", rel: "shell/main.js", line: "    void keepTyped;" },
  { mark: "adm-removable", leg: "ad33", rel: "ui/app.js", line: "  const removable = (x) => !!x;" },
  { mark: "adm-find-ask", leg: "ad33", rel: "ui/app.js", line: "    findTimer = null; void land;" },
  { mark: "adm-remove-leader", leg: "ad34", rel: "ui/app.js", line: "      const led = [];" },
  { mark: "adm-act-hang", leg: "ad34", rel: "ui/app.js", line: "    bubbleModule().then(() => {}, () => {});" },
  { mark: "adm-co-add-rows", leg: "ad35", rel: "ui/app.js", line: "    const rows = all.map((x) => ({ v: x.person, name: x.name || x.address || \"\", sub: personSub(m, x) }));" },
  { mark: "said-administrator", leg: "ad44", rel: "shell/main.js", line: "  \"administrator\": \"Nothing was changed.\"," },
  { mark: "adm-act-run", leg: "ad34", rel: "ui/app.js", line: "          : null;" },
  { mark: "adm-signout-who", leg: "ad40", rel: "ui/app.js", line: "  const outable = (x) => !!x && !!x.person;" },
  { mark: "adm-signout-chip", leg: "ad40", rel: "ui/app.js", line: "    const shown = t.members.map((p) => '<span class=\"ax-pchip\"'" },
  { mark: "adm-signout-run", leg: "ad40", rel: "ui/app.js", line: "    const out = null;" },
  { mark: "adm-signout-company-words", leg: "ad42", rel: "ui/app.js", line: "        + '<p class=\"vb-out\">' + esc(T(\"Etiuda asks them to sign in again within the hour, or the next time they go online. Signing in brings them back. To keep them out, use Remove from licence.\")) + \"</p>\"" },
  { mark: "adm-signout-kept-again", leg: "ad42", rel: "ui/app.js", line: "" },
  { mark: "adm-signout-kept-again", leg: "ad42b", rel: "ui/app.js", line: "" },
  { mark: "directory-kept-same", leg: "ad43", rel: "shell/main.js", line: "  if (st.provider) {" },
  { mark: "adm-short-bound", leg: "ad34", rel: "ui/administration.js", line: "  const bindShortWords = (draw) => draw();" },
  { mark: "adm-remove-wide", leg: "ad34", rel: "ui/administration.js", line: "    const wide = 340;" },
  { mark: "adm-said-balanced", leg: "ad42", rel: "ui/index.html", line: "#admActBub:is([data-adm-act=\"remove\"],[data-adm-act=\"signout\"]) .vb-out{text-wrap:balance}" },
  { mark: "adm-signout-browser", leg: "ad42", rel: "ui/app.js", line: "        + \"\"" },
  { mark: "directory-said", leg: "ad43", rel: "shell/main.js", line: "  if (!a || a.ok !== true) throw R.refuse(licenceSaid(\"refused\"));" },
  { mark: "directory-said", leg: "ad42", rel: "shell/main.js", line: "  if (!a || a.ok !== true) throw R.refuse(licenceSaid(\"refused\"));" },
  { mark: "directory-said", leg: "ad43", rel: "shell/main.js", line: "  if (!a || a.ok !== true) throw R.refuse(licenceSaid(a && a.reason && LICENCE_SAID[a.reason] ? a.reason : \"refused\"), { SAID: a && a.said });" },
  { mark: "directory-dead-dropped", leg: "ad43", rel: "shell/main.js", line: "      void now;" },
  { mark: "directory-dead-browser", leg: "ad43", rel: "shell/main.js", line: "  if (!r && !st.refreshSealed) {" },
  { mark: "directory-browser-kept", leg: "ad43", rel: "shell/main.js", line: "    } else if (r && r.browser === true) { writeServiceState(Object.assign({}, now, { refreshSealed: \"\" })); r = null; }" },
  { mark: "signout-client-named", leg: "ad41", rel: "src/licence-client.mjs", line: "  return call(ask, \"person/signout\", { persons, lead, t, sig: signHex(open, Q.personSignoutBytes({ persons, lead, t })) });" },
  { mark: "adm-seats-head", leg: "ad39", rel: "ui/app.js", line: "    const seats = unread + bar || \" \";" },
  { mark: "adm-day-bound", leg: "ad38", rel: "ui/administration.js", line: "    return say(dayOf(d));" },
  { mark: "adm-wait-wraps", leg: "ad38", rel: "ui/index.html", line: "#main.adm .ax-tt small.adm-wait{white-space:nowrap;overflow:hidden}" },
  { mark: "adm-cancel-names", leg: "ad28", rel: "ui/administration.js", line: "      ? adminPress(() => API.licenceTransferCancel(shownRef())) : null)," },
  { mark: "adm-owner-seatless", leg: "ad37", rel: "ui/administration.js", line: "      || null;" },
  { mark: "adm-owner-press", leg: "ad37", rel: "ui/app.js", line: "      + (owner ? '<li data-adm-owner' + (coadminsOn().length ? pressable(\"transfer\", \"owner\", \"\") : \"\") + '><span class=\"si-av s\">' + esc(initials(owner.name))" },
  { mark: "keep-administers", leg: "ad31", rel: "src/licence-client.mjs", line: "  next.signinAdministers = a.administers;" },
  { mark: "seat-list-client-coadmins", leg: "ad31", rel: "src/licence-client.mjs", line: "      ? { coadmin: x.coadmin, added: x.added, lapses: x.lapses } : x)).filter(Boolean);" },
  { mark: "adm-chooser", leg: "ad27", rel: "ui/app.js", line: "    return org;" },
  { mark: "adm-lic-pick", leg: "ad27", rel: "ui/app.js", line: "      const r = null;" },
  { mark: "adm-transfer", leg: "ad28", rel: "ui/app.js", line: "        + link(\"adm-transfer-cancel\", \"\", T(\"Cancel transfer\")) : \"\") + \"</span></li>\";" },
  { mark: "adm-pending", leg: "ad28", rel: "ui/app.js", line: "        + esc(T(\"Becomes a co-administrator on signing in before {DATE}\", { DATE: x.lapses })) + \"</small>\" + link(\"adm-co-withdraw\", x.coadmin, T(\"Withdraw\")) + \"</span></li>\";" },
  { mark: "adm-lapsed", leg: "ad29", rel: "ui/app.js", line: "    }).slice(1).join(\"\");" },
  { mark: "adm-tab", leg: "ad1", rel: "ui/app.js", line: "      + \"\"" },
  { mark: "adm-members", leg: "ad2", rel: "ui/app.js", line: "      return { team: t.team, label: t.label || T(\"Team\"), lead, size: t.size | 0, members: [] };" },
  { mark: "adm-wrap-line", leg: "ad3", rel: "ui/app.js", line: "      org.querySelectorAll(\".ax-tile\").forEach((k) => { const r = R(k, O), at = Math.round(r.t); if (!rows.size) rows.set(at, r); });" },
  { mark: "adm-candidates", leg: "ad4", rel: "ui/app.js", line: "    return m.leaders.filter((l) => !!l)" },
  { mark: "adm-press", leg: "ad5", rel: "ui/app.js", line: "      r = null;" },
  { mark: "adm-curve", leg: "ad6", rel: "ui/app.js", line: "    const d = \"M\" + x1 + \" \" + y1 + \"H\" + ((x1 + x2) / 2) + \"V\" + y2 + \"H\" + x2;" },
  { mark: "adm-covers", leg: "ad7", rel: "ui/app.js", line: "    return null;" },
  { mark: "adm-covers", leg: "ad7", rel: "ui/app.js", line: "    return r;" },
  { mark: "adm-freest", leg: "ad8", rel: "ui/app.js", line: "    const prefer = \"right\";" },
  { mark: "adm-dark-field", leg: "ad9", rel: "ui/index.html", line: ":root[data-theme=dark] .s-proxy-ask.hung .field{background:var(--field);color:var(--ink);border-color:color-mix(in srgb,#fff 16%,var(--field))}" },
  { mark: "team-list-client", leg: "ad10", rel: "src/licence-client.mjs", line: "    members: (Array.isArray(x.members) ? x.members : []).map((m) => m) }));" },
  { mark: "adm-team-lead", leg: "ad11", rel: "ui/app.js", line: "    listed.forEach(() => {});" },
  /* the teams last read kept whoever the account, another licence's or account's shown */
  { mark: "adm-stale", leg: "ad11", rel: "ui/app.js", line: "      S.admTeams = S.admTeams ? Object.assign({}, S.admTeams, { stale: true }) : null;" },
  /* a press taken on the teams last read while they are read again */
  { mark: "adm-stale-busy", leg: "ad11", rel: "ui/app.js", line: "  const busyOn = (t) => !!(S.admBusy && S.admBusy[t.team]);" },
  /* a leader chosen on the last read kept when the new read makes them the team's own */
  { mark: "adm-pick-fresh", leg: "ad11", rel: "ui/app.js", line: "    void openT;" },
  { mark: "adm-people", leg: "ad12", rel: "ui/app.js", line: "    const people = teams.reduce((n, t) => n + t.size, 0);" },
  { mark: "adm-origin-seen", leg: "ad13", rel: "ui/app.js", line: "    void ar;" },
  { mark: "adm-sub-ink", leg: "ad13", rel: "ui/index.html", line: ".adm-bub .vb-list li .ax-tt small{font-size:12.5px;color:var(--bub-dim)}" },
  { mark: "adm-waiting", leg: "ad14", rel: "ui/app.js", line: "      const w = null;" },
  { mark: "adm-withdraw", leg: "ad15", rel: "ui/app.js", line: "      await admPress(t.team, t.waiting.to);" },
  { mark: "adm-ended", leg: "ad16", rel: "ui/app.js", line: "    const what = T(\"The change of team leader was withdrawn.\");" },
  { mark: "adm-seats-unread", leg: "ad17", rel: "ui/app.js", line: "    const unread = \"\";" },
  { mark: "adm-seats-one", leg: "ad2", rel: "ui/app.js", line: "    const bar = seatLine(T(\"Desk seats\"), c.desk);" },
  { mark: "adm-leave", leg: "ad18", rel: "ui/app.js", line: "  document.addEventListener(\"mouseleave\", () => { if (hovered) { hovered = null; near(null); } });" },
  { mark: "adm-leaders-marked", leg: "ad2", rel: "ui/app.js", line: "    const leaders = seats.filter((x) => x && x.person && (x.owner === true || x.you === true || x.named === true) && x.proved)" },
  { mark: "adm-leaders-marked", leg: "ad45", rel: "ui/app.js", line: "    const leaders = seats.filter((x) => x && x.person && (x.owner === true || x.you === true || x.leader === true) && x.proved)" },
  { mark: "adm-shell-teams-refused", leg: "ad19", rel: "shell/main.js", line: "  if (a.ok !== true) return { teams: [] };" },
  { mark: "adm-shell-ended", leg: "ad19", rel: "shell/main.js", line: "  const teams = a.teams;" },
  { mark: "team-list-client-waiting", leg: "ad20", rel: "src/licence-client.mjs", line: "    ? { waiting: w } : {});" },
  { mark: "adm-refused-reread", leg: "ad21", rel: "ui/app.js", line: "      void admLoad;" },
  { mark: "adm-press-throw", leg: "ad26", rel: "ui/app.js", line: "    } catch (e) { throw e;" },
  { mark: "adm-busy", leg: "ad22", rel: "ui/app.js", line: "    void busy;" },
  { mark: "adm-own-bubble", leg: "ad23", rel: "ui/app.js", line: "    const here = true;" },
  { mark: "adm-press-unread", leg: "ad24", rel: "ui/app.js", line: "    else void 0;" },
  { mark: "adm-team-default", leg: "ad25", rel: "ui/app.js", line: "      const label = t.label || T(\"Team\");" },
  { mark: "adm-withdraw-none", leg: "ad15b", rel: "ui/app.js", line: "      const to = t.lead && t.lead.person;" },
  { mark: "team-leader-client-none", leg: "ad20", rel: "src/licence-client.mjs", line: "  if (!TEAM_RE.test(String(team)) || !PERSON_RE.test(String(to))) return { ok: false, reason: \"no-team\" };" },
  /* The directory's administrator's reads, and the administrator's card's tab (ad42, ad46, ad47). */
  { mark: "seat-list-client-directory", leg: "ad42", rel: "src/licence-client.mjs", line: "  void 0;" },
  { mark: "adm-directory-as", leg: "ad42", rel: "ui/app.js", line: "  const directoryAs = () => false;" },
  { mark: "seats-card-admin", leg: "ad47", rel: "ui/app.js", line: "    if (!signedIn() || !(ownerOn() || admins) || !API || !API.licenceSeats) return;" },
  { mark: "adm-tab-card", leg: "ad47", rel: "ui/app.js", line: "  const cardIn = () => false;" },
  { mark: "admin-card-licence", leg: "ad46", rel: "src/licence-client.mjs", line: "  const licence = null;" },
  { mark: "admin-card-administers", leg: "ad46", rel: "shell/main.js", line: "  const c = null;" },
  { mark: "seats-card", leg: "ad46", rel: "shell/main.js", line: "  if (st.by !== \"signin\" || (st.signinOwner !== true && !admin)) return { seats: [] };" },
  { mark: "find-card", leg: "ad46", rel: "shell/main.js", line: "  if (st.by !== \"signin\" || !administersView(st).administers.length) return { people: [] };" },
  { mark: "teams-directory", leg: "ad46", rel: "shell/main.js", line: "  if (!adminHere(st)) return { teams: [] };" },
  { mark: "team-leader-client", leg: "ad20", rel: "src/licence-client.mjs", line: "  return call(ask, \"team/leader\", { team: String(team), to: String(to), lead, t, sig: \"00\".repeat(64) });" },
  /* A licence whose owner was erased (ad48, ad49): the take's row and bubble, the owner's place, the others' line, and what the client and the
     shell carry of the refusal and the lines. */
  { mark: "adm-take-row", leg: "ad48", rel: "ui/app.js", line: "    + \">\" + esc(T(\"Take ownership\")) + \"</button></div>\" : \"\");" },
  { mark: "adm-no-owner", leg: "ad48", rel: "ui/app.js", line: "        : \"\")" },
  { mark: "adm-notes", leg: "ad48", rel: "ui/app.js", line: "      + \"</p></div>\").join(\"\");" },
  { mark: "adm-take-body", leg: "ad48", rel: "ui/app.js", line: "        : T(\"This account becomes the licence's owner at once.\")) + \"</p>\";" },
  { mark: "client-owned-name", leg: "ad49", rel: "src/licence-client.mjs", line: "  void 0;" },
  { mark: "seat-list-client-notes", leg: "ad49", rel: "src/licence-client.mjs", line: "      address: null }));" },
  { mark: "take-owned-said", leg: "ad49", rel: "shell/main.js", line: "    void by;" },
];

async function main() {
  /* a mark no plant carries is refused before anything runs, so a misspelt name never passes as a run of no plants */
  const unknown = PLANTS_ONLY ? PLANTS_ONLY.filter((m) => !PLANTS.some((p) => p.mark === m)) : [];
  if (unknown.length) { process.stderr.write("administration-tab: ADMIN_TAB_PLANTS names " + JSON.stringify(unknown) + ", which no plant carries\n"); process.exit(78); }
  const needChrome = Object.keys(LEGS).some((id) => !NODE_LEGS.has(id) && (!ONLY || ONLY === id));
  if (needChrome && !CHROME) { process.stderr.write("No Chrome browser found to drive\n"); process.exit(1); }
  const browser = needChrome ? await puppeteer.launch({ executablePath: CHROME, headless: true, args: ["--hide-scrollbars", "--no-sandbox", "--allow-file-access-from-files"] }) : null;
  try {
    for (const id of Object.keys(LEGS)) {
      if (ONLY && ONLY !== id) continue;
      try { await LEGS[id](browser); } catch (e) { check(false, id + " threw: " + String(e && e.message || e).slice(0, 300)); }
    }
  } finally { if (browser) await browser.close(); }
  if (!ONLY) {
    const { copyPlants } = await import("./plant-copy.mjs");
    copyPlants({ root: ROOT, self: SELF, label: "administration-tab", onlyVar: "ADMIN_TAB_ONLY", plants: PLANTS_ONLY ? PLANTS.filter((p) => PLANTS_ONLY.includes(p.mark)) : PLANTS, check, skip: (line) => { skipped++; process.stdout.write("  SKIP " + line + "\n"); }, timeout: 240000 });
  }
  process.stdout.write("#counts checks=" + checks + " skipped=" + skipped + " failed=" + fails + "\n");
  process.stdout.write("administration-tab: " + (checks - fails) + " of " + checks + " held" + (skipped ? ", " + skipped + " skipped" : "") + "\n");
  process.exit(fails ? 1 : 0);
}
main().catch((e) => { process.stderr.write(String(e && e.stack || e) + "\n"); process.exit(2); });
