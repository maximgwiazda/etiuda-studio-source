/* THE ADMINISTRATION PAGE: who is offered it, and its reads and acts through the real preload and shell with the licence service in memory,
 * in headless Chrome; the client's and the shell's side of each administrative act, in node.
 *
 *     node tests/administration-tab.mjs            ADMIN_TAB_ONLY=<id> runs one check (the plants use it)
 *
 * gate-kind: node
 *
 * Headless Chrome on ui/index.html with window.STUDIO stubbed (no Electron window), the page's channels going to shell/main.js under a
 * stand-in Electron: a press is the element's own click(). The organisation is invented.
 *
 *   ad1 Repertoire is the one tab at the start, and the first; the Menu offers Administration, with its key, to a signed-in owner of an
 *       ordinary licence and to no one else, and Keyboard shortcuts lists that key only for them; the Menu's row and the key each open the
 *       page in a tab with its own glyph and a cross after the catalogs, and the cross closes it; English and Polish
 *   ad19 the shell: a seat/list refusal is handed on as its reason
 *   ad20 the client signs Change team leader over requests.mjs teamLeaderBytes, to a pseudonym or to no team leader ("-"), sending
 *       nothing for what is no team id or no pseudonym
 *   ad100 whose figures team leaders see: the shell keeps what its quiet check last read and answers it with the licence, never read being the
 *       whole team only; a change made here is kept at once where it is the licence this person sits on, and no other
 *   ad101 under Who may take a seat, the owner and a co-administrator choose it, a refused change stands as it was with why under it, the
 *       directory's administrator chooses as they do; English and Polish
 *   ad30 no Polish string of these pairs holds a fixed name: every person, address, organisation and day is a slot
 *   ad32 the client signs the search, a co-administrator added by address and by pseudonym, one removed, the transfer and a removal from
 *       the licence over requests.mjs's bytes with the licence named, and reads each answer as the service recorded it (no code kept); the
 *       shell answers the co-administrator's and the transfer's, keeping an address it added for its handle
 *   ad44 a team leader's act on a co-administrator, refused "administrator" by the service, is said in the designer's words with the person's
 *        name, English and Polish
 *   ad41 the client signs Sign out everywhere (person/signout) for one person with the licence named and sends nothing malformed
 *   ad43 the shell's own Sign out everywhere (studio:licence-people-act), loaded under a stand-in Electron with the directory's ways stood
 *        in: a kept sign-in goes the kept way alone and keeps its rotation; each refusal (no role, another company's directory, the token,
 *        the directory not reached, the clock, a sign-in to renew, any other) in its own sentence; no answer from the licence service sent
 *        once more the kept way, never by a browser sign-in, then said as not known; a dead seal dropped and the browser's way once; a
 *        scope refused keeps the seal; none kept goes the browser's way alone; a second press while a browser sign-in is open, no provider
 *        and no pseudonym refused; another licence by Studio's key; the page told whether a sign-in is kept; no seal or token in any answer
 *   ad31 the client keeps what a person administers, and what an administrator's seat/list adds, only whole; Cancel transfer, Dismiss and
 *       Withdraw are signed over requests.mjs's bytes with the licence the key was opened on; the shell names the licence last chosen on
 *       this computer, else the one owned, else the first
 *   ad46 the shell's own reads for the directory's administrator, signed in with a seat or by the administrator's card: the seats, the
 *        organisation's teams and its people asked by Studio's key on the licence the card or the sign-in names, and the chooser told that
 *        licence as "directory"
 *   ad49 the client signs Take ownership (owner/take) over requests.mjs's bytes with the licence named, and keeps seat/list's notes and
 *       noOwner only whole; the shell answers it through the administrator's one act, saying "owned" with the owner's name and "no-owner"
 *       in the designer's words, English and Polish
 *   ad70 to ad73 the Administration page, its reads and acts through shell/preload.js and shell/main.js with the service in memory: Release
 *       seats sends exactly the people chosen; Sign out everywhere refused in its second part keeps that part chosen and reads both lists
 *       again; Remove from licence on a team leader reads both lists again on the service's word; Export to Excel writes exactly the
 *       workbook the page built, and the shell refuses what is no workbook or too large
 *   ad102 Release seat on a team leader names the teams left with no team leader, for one person and for several
 *   ad104 the same acts on the one a team waits for say that the change of team leader is withdrawn and who leads the team
 *   ad103 people waiting for a free seat are not said to wait for the team leader's Studio
 *   ad74 Change team leader on the page sends make only for someone the page's data says leads no team, and its bubble then says so
 *   ad75 under another account the page shows none of the names it read for the one before while it reads again
 *   ad76 Make co-administrator, Transfer ownership to them and Remove as co-administrator, each from a person's row, send that person alone
 *        on the licence shown
 *   ad77 Enter on a person's row releases, removes, signs out and changes no one, and opens no act's bubble
 *   ad96 the client signs the request for an absent owner's ownership (owner/request), and keeps seat/list's away and
 *        request and what came of a request only whole
 *   ad97 an owner who does not sign in is shown to a co-administrator alone, with Request ownership, through the real shell; Cancel sends
 *        nothing, a refusal is said, the request stands with its day; what came of it is said once at the start and closed by Done
 *   ad88 a list of 10,000 people takes its row height from Settings' Density, Comfortable and Compact: at the top, the middle and the end the
 *        rows in sight stand one under another with none missing, End and Page Up keep the row in hand in sight, and an opened row pushes
 *        the next below its card
 *
 * WHAT IT CANNOT SEE: the real window, how the page looks to the eye, and the real service's answers to the press
 * (tests/licence-service.mjs). ad43 stands in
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
import { seatEnv, keyByShell } from "./seated.mjs";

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
const NODE_LEGS = new Set(["ad84", "ad100", "ad19", "ad20", "ad30", "ad31", "ad32", "ad41", "ad43", "ad44", "ad46", "ad49", "ad96", "ad60", "ad61"]);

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
  /* A refusal as the shell hands it on (shell/main.js leadSeatsNow): no seats and the reason. */
  const seats = o.seatsRefused ? { seats: [], reason: "slow-down" } : Object.assign({ ok: true, seats: SEATS, counts: { held: 7, of: 10 } }, o.admin || {}); /* one seat: the licence's one count */
  /* `o.before(page)` runs before the page loads; the channels named in `o.via` go to window.__viaShell, which such a leg exposes. */
  if (o.before) await o.before(page);
  await page.evaluateOnNewDocument((lic, seats, via) => {
    const no = () => {};
    window.__asked = [];
    /* The administrator's acts on what waits and lapsed, and the licence chosen, each kept in window.__adm as [act, value]. */
    window.__adm = [];
    /* window.__admRefuse refuses an act as the shell does, with its sentence. */
    /* window.__shown keeps the licence each act names beside it (ownership 7), as [act, licence]. */
    window.__shown = [];
    const adm = (k) => async (v, shown) => { window.__adm.push([k, v === undefined ? null : v && typeof v === "object" ? JSON.stringify(v) : v]);
      if (k !== "choose") window.__shown.push([k, shown === undefined ? null : shown]);
      if (window.__admRefuse && k !== "choose") return window.__admRefuse === true ? { error: "The licence service did not accept this, so nothing was changed." } : { error: window.__admRefuse, said: Object.assign({ frame: window.__admRefuse, vars: window.__admRefuseVars || {} }, window.__admWhy ? { why: window.__admWhy } : {}) };
      return k === "choose" ? { administers: lic.administers, adminLicence: v } : JSON.parse(JSON.stringify(seats)); };
    window.STUDIO = new Proxy({
      host: async () => Object.assign({ version: "0.1.0", tour: { offered: true, taken: true, at: 0 }, signIn: ["microsoft", "google"] }, lic.__pl ? { lang: "pl" } : {}),
      licenceChoose: adm("choose"), licenceTransferCancel: adm("cancel"), licenceLapseDismiss: adm("dismiss"), licenceCoadminWithdraw: adm("withdraw"),
      licenceCoadminAdd: adm("co-add"), licenceCoadminRemove: adm("co-remove"), licenceTransfer: adm("transfer"), licenceTake: adm("take"),
      projects: async () => ({ root: "C:/studio", projects: [], sample: "" }), teams: async () => ({ teams: [] }),
      licence: async () => Object.assign({}, lic, window.__licNow || {}), licenceCheck: async () => lic, licenceSeats: async () => JSON.parse(JSON.stringify(seats)),
      /* window.__licNow, where set, is laid over the licence the shell answers, and window.__licChanged(), the shell's signal, reads it again. */
      onLicenceChanged: (fn) => { window.__licChanged = fn; },
    }, { get: (t, k) => (via.indexOf(k) >= 0 ? (...a) => { window.__asked.push(k);
      /* Bytes cross to node as a list, kept here as the page handed them. */
      return window.__viaShell(k, ...a.map((x) => (x instanceof Uint8Array ? (window.__handed = Array.from(x), { u8: window.__handed }) : x))); } : k in t ? (...a) => { window.__asked.push(k); return t[k](...a); } : typeof k !== "string" || k === "then" ? undefined
      : /^on[A-Z]/.test(k) ? no : async () => { window.__asked.push(k); return { error: null }; }) });
  }, Object.assign({}, lic, o.pl ? { __pl: true } : {}), o.seats || seats, o.via || []);
  await page.goto("file:///" + HTML_FILE.replace(/\\/g, "/"), { waitUntil: "load" });
  await page.waitForFunction(() => !document.querySelector(".e-launch-veil"), { timeout: 10000 }).catch(() => {});
  await page.evaluate(() => { document.body.classList.remove("e-launch", "e-launch-out"); });
  await page.waitForFunction(() => !!document.querySelector('#tabs [data-act="to-projects"]'), { timeout: 8000 }).catch(() => {});
  await W(150);
  return { page, errors };
}
const press = (page, sel) => page.evaluate((sel) => { const el = document.querySelector(sel); if (el) el.click(); return !!el; }, sel);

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
      const own = await boot(browser, { pl });
      const start = await tabsOf(own.page), menu = await menuOf(own.page);
      /* by the Menu's row */
      await own.page.evaluate(() => { document.querySelector("#btnMenu").click(); document.querySelector('#menuList [data-act="to-admin"]').click(); });
      await W(400);
      const opened = await tabsOf(own.page), onAdmin = await own.page.evaluate(() => !!document.querySelector("#main.org"));
      /* the cross closes it */
      await own.page.evaluate(() => { const x = document.querySelector('#tabs [data-act="to-admin"] .x[data-act="close-screen"]'); if (x) x.click(); });
      await W(400);
      const closed = await tabsOf(own.page);
      /* by its key */
      await own.page.keyboard.down("Control"); await own.page.keyboard.down("Shift"); await own.page.keyboard.press("KeyA");
      await own.page.keyboard.up("Shift"); await own.page.keyboard.up("Control");
      await W(400);
      const keyed = await tabsOf(own.page), keyedOn = await own.page.evaluate(() => !!document.querySelector("#main.org"));
      await toKeys(own.page);
      const keysRow = await own.page.evaluate(() => !!document.querySelector('#sxPage [data-bind="administration"]'));
      await own.page.close();
      const not = await boot(browser, { owner: false, pl });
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
  async ad19() {
    const shell = fs.readFileSync(path.join(ROOT, "shell", "main.js"), "utf8").replace(/\r\n/g, "\n");
    const at = shell.indexOf("async function leadSeatsNow() {"), seatsNow = at < 0 ? "" : shell.slice(at, shell.indexOf("\n}", at) + 2);
    check(/const C = await licenceClient\(\), a = await C\.seatList\(wire\.licenceRequest, open, Date\.now\(\)\);\n  if \(a\.ok !== true\) return \{ seats: \[\], reason: a\.reason \};/.test(seatsNow),
      "ad19 the shell hands a seat/list refusal on as its reason", { found: at >= 0 });
  },
  async ad20() {
    const C = await import(pathToFileURL(path.join(ROOT, "src", "licence-client.mjs")).href);
    const Q = await import(pathToFileURL(path.join(ROOT, "service", "licence", "requests.mjs")).href);
    const keys = crypto.generateKeyPairSync("ed25519");
    const open = { privateKey: keys.privateKey, public: keys.publicKey.export({ format: "der", type: "spki" }).subarray(-32).toString("hex") };
    const sent = [];
    const ask = async (route, bytes) => { sent.push({ route, body: JSON.parse(Buffer.from(bytes).toString("utf8")) }); return { status: 200, bytes: Buffer.from(JSON.stringify({ ok: true, order: "ef".repeat(16), moved: 2, desks: 1 })) }; };
    const pressed = await C.teamLeader(ask, open, team(1), BEN, 1_800_000_000_000);
    const p = sent[0] && sent[0].body;
    const holds = !!p && crypto.verify(null, Q.teamLeaderBytes({ team: team(1), to: BEN, lead: open.public, t: p.t }), keys.publicKey, Buffer.from(String(p.sig), "hex"));
    const none = await C.teamLeader(ask, open, team(2), "-", 1_800_000_000_000), q = sent[1] && sent[1].body;
    const noneHolds = !!q && q.to === "-" && q.team === team(2) && none.ok === true
      && crypto.verify(null, Q.teamLeaderBytes({ team: team(2), to: "-", lead: open.public, t: q.t }), keys.publicKey, Buffer.from(String(q.sig), "hex"));
    const n = sent.length, badTeam = await C.teamLeader(ask, open, "bad", BEN, 1), badTo = await C.teamLeader(ask, open, team(1), "nobody", 1);
    const f = { press: sent[0] && sent[0].route === "team/leader" && JSON.stringify(Object.keys(p).sort()) === JSON.stringify(["lead", "sig", "t", "team", "to"]) && p.team === team(1) && p.to === BEN
        && p.lead === open.public && holds && pressed.ok === true && pressed.order === "ef".repeat(16),
      none: noneHolds, nothing: sent.length === n && badTeam.ok === false && badTo.ok === false };
    check(Object.values(f).every(Boolean), "ad20 the client signs Change team leader over teamLeaderBytes, to a pseudonym or to no team leader, sending nothing for no team id or no pseudonym", { f, p, q, pressed });
  },
};

/* SEVERAL LICENCES, AND WHAT WAITS OR LAPSED (screens 11 to 13): three licences, the second unnamed; Ada a co-administrator the transfer
   waits on, Cleo one seated nowhere, an address pending, and a lapsed transfer and address. The days are the service's. */
const REF = (c) => c.repeat(16);
/* THE ACTS ON ONE PERSON as the licence service answered them (tests/licence-service.mjs CA14 records the file). */
const RECORD = JSON.parse(fs.readFileSync(path.join(ROOT, "tests", "fixtures", "admin-person-answers.json"), "utf8")).cases;
const LICS = [{ licence: REF("1a"), name: "Harbour Ltd", role: "owner", held: 421, of: 450 },
  { licence: REF("2b"), name: null, role: "directory", held: 12, of: 20 }, { licence: REF("3c"), name: "Quay Freight", role: "coadmin", held: 38, of: 40 }];
const LAPSED = { as: "owner", coadmins: [], transfer: null, lapsed: [{ lapse: REF("7a"), at: "2026-12-01", to: BEN, name: "Ben Moss", address: "ben@example.test" },
  { lapse: REF("7b"), at: "2026-12-02", coadmin: REF("5f"), address: "gone@example.test" }, { lapse: REF("7c"), at: "2026-12-03", coadmin: REF("5c"), address: null }] };
const NEW_KEYS = ["Co-administrator", "Directory administrator", "Organisation not named", "Uses no seat", "Becomes the owner on opening Studio before {DATE}",
  "Cancel transfer", "Becomes a co-administrator on signing in with a work account or Gmail before {DATE}", "The transfer to {PERSON} lapsed: they did not open Studio within 30 days.",
  "{ADDRESS} was not added: nobody signed in with it as a work account or Gmail within 30 days.", "Address added on another computer",
  "A co-administrator address added on {DATE} lapsed: nobody signed in with it as a work account or Gmail within 30 days.",
  "Find a person", "Remove from licence", "Remove {PERSON} from the licence", "Add a co-administrator", "takes effect at once · uses no seat",
  "co-administrator since {DATE}",
  "{PERSON} loses access to this tab at once. Their teams and work are unchanged.", "Remove co-administrator", "Transfer ownership of {ORG}",
  "Co-administrator · teams led: {N}", "Co-administrator · uses no seat",
  "{PERSON} becomes the owner when they next open Studio. Until then you remain the owner and can cancel; afterwards, a co-administrator."];
const text = (page, sel) => page.evaluate((sel) => Array.from(document.querySelectorAll(sel)).map((e) => e.innerText.replace(/\s+/g, " ").trim()), sel);
Object.assign(LEGS, {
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
      shell: ["coadmin-add", "coadmin-remove", "transfer"].every((k) => shell.includes('answer("studio:licence-' + k + '"') && pre.includes('"studio:licence-' + k + '"'))
        && /keepTyped\("coadmin", a\.coadmin, \{ address, at: Date\.now\(\) \}, R\)/.test(shell) };
    check(Object.values(f).every(Boolean), "ad32 the client signs the search, a co-administrator added by address and by pseudonym, one removed, the transfer and a removal from the"
      + " licence, each over requests.mjs's bytes with the licence named, reads each answer as the service recorded it, keeps no code, and sends nothing malformed;"
      + " the shell answers the co-administrator's and the transfer's, keeping an address it added for its handle", f);
  },
  async ad30() {
    const src = fs.readFileSync(path.join(ROOT, "ui", "lang.js"), "utf8");
    const bad = [];
    for (const k of NEW_KEYS) {
      const m = src.match(new RegExp("^\\s*" + JSON.stringify(k).replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ":\\s*(\"(?:[^\"\\\\]|\\\\.)*\")", "m"));
      if (!m) { bad.push(k + ": no pair"); continue; }
      const pl = JSON.parse(m[1]).replace(/\{[A-Z]+\}/g, "");
      /* A capitalised word inside a sentence is a name unless it is the product's own or Gmail's; an address, a digit run but the 30 days, a name. */
      const inner = pl.split(/[.:]\s+/).flatMap((x) => x.split(/\s+/).slice(1)).filter((w) => /^\p{Lu}/u.test(w) && !/^(Studi[oa]|Gmail)\.?$/.test(w));
      if (inner.length || /@/.test(pl) || /\d/.test(pl.replace(/\b30\b/, ""))) bad.push(k + ": " + JSON.stringify(inner));
    }
    check(bad.length === 0, "ad30 no Polish string of the new pairs holds a fixed name: every person, address, organisation and day is a slot", bad);
  },
});

/* THE LICENCE'S PEOPLE as the service answered them (RECORD), read through Studio's own client and handed as the shell hands them: the
   seats and the person Sign out everywhere names in ad43. */
const PEOPLE = await (async () => {
  const C = await import(pathToFileURL(path.join(ROOT, "src", "licence-client.mjs")).href);
  const keys = crypto.generateKeyPairSync("ed25519");
  const open = { privateKey: keys.privateKey, public: keys.publicKey.export({ format: "der", type: "spki" }).subarray(-32).toString("hex"), licence: REF("1a") };
  const via = (r) => async () => ({ status: r.status, bytes: Buffer.from(JSON.stringify(r.body)) });
  const list = await C.seatList(via(RECORD.seatList), open, 1_800_000_000_000);
  const found = {};
  for (const [q, k] of [["colleague", "seatFind"], ["jan", "seatFindLeader"], ["nobody", "seatFindNone"]]) {
    const r = await C.seatFind(via(RECORD[k]), open, q, 1_800_000_000_000);
    found[q] = { people: r.people, more: r.more };
  }
  const seats = { seats: list.seats, counts: list.counts, as: list.as, lapsed: list.lapsed, transfer: list.transfer || null,
    coadmins: list.coadmins.map((x) => (x.coadmin ? Object.assign({ address: "new.ca14@contoso.example" }, x) : x)) };
  const by = (q, f) => found[q].people.find(f);
  return { seats, found, ida: by("colleague", (x) => x.team), ola: by("colleague", (x) => x.coadmin), nik: by("colleague", (x) => !x.team && !x.coadmin),
    jan: found.jan.people[0], asCo: Object.assign({}, seats, { as: "coadmin" }) };
})();
const OWNED = [{ licence: REF("1a"), name: "Harbour Ltd", role: "owner", held: 5, of: 15 }];
/* A LICENCE OF THE DIRECTORY'S SEATS as its administrator's Studio reads it: the service's own answers (tests/licence-service.mjs DA1), read
   through Studio's own client and handed on as the shell hands them (shell/main.js leadSeatsNow and adminSeatsOf). */
const DIRP = await (async () => {
  const C = await import(pathToFileURL(path.join(ROOT, "src", "licence-client.mjs")).href);
  const R = JSON.parse(fs.readFileSync(path.join(ROOT, "tests", "fixtures", "directory-admin-answers.json"), "utf8")).cases;
  const keys = crypto.generateKeyPairSync("ed25519");
  const open = { privateKey: keys.privateKey, public: keys.publicKey.export({ format: "der", type: "spki" }).subarray(-32).toString("hex"), licence: REF("1a") };
  const via = (r) => async () => ({ status: r.status, bytes: Buffer.from(JSON.stringify(r.body)) });
  const list = await C.seatList(via(R.seatList), open, 1_800_000_000_000);
  const seats = Object.assign({ seats: list.seats, counts: list.counts, orgDesks: list.orgDesks },
    list.as ? { as: list.as, coadmins: list.coadmins, lapsed: list.lapsed, transfer: list.transfer || null } : {});
  const card = await C.licenceAdmin(via(R.card), open, "microsoft", "id-token", 1_800_000_000_000);
  return { seats, teams: R.orgTeams.body.teams, card: card.card };
})();
Object.assign(LEGS, {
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
    const f = {
      sent: n === 1 && sent[0].route === "person/signout" && JSON.stringify(Object.keys(b).sort()) === '["lead","licence","persons","sig","t"]'
        && b.licence === REF1 && JSON.stringify(b.persons) === JSON.stringify([ida])
        && crypto.verify(null, Buffer.from(Q.personSignoutBytes(b)), keys.publicKey, Buffer.from(String(b.sig), "hex")),
      answered: !!out && out.ok === true,
      nothing: !!bad && bad.ok === false && sent.length === n,
    };
    check(Object.values(f).every(Boolean), "ad41 the client signs Sign out everywhere for one person over requests.mjs's bytes with the licence named and sends nothing malformed", f);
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
    const done = (r) => !!r && !!r.answer && r.answer.error === null && "reread" in r.answer && r.answer.unknown !== true;
    /* No answer from the licence service: a part that went the kept way is sent once more, one by a browser sign-in never; then nothing is known. */
    const unknown = (r, calls) => !!r && !!r.answer && r.answer.error === null && r.answer.unknown === true && r.calls.join() === calls;
    const K = "kept:" + SECRET.seal + ":" + ida + ":microsoft:true", B = "browser:" + ida + ":microsoft";
    const all = [o.ok, o.dead, o.deadNext, o.deadCancelled, o.scope, o.none, o.noneNo, o.noneEmpty, o.noProvider, o.noPerson, o.ordinary].concat(Object.values(o.no));
    const texts = all.map((r) => JSON.stringify(r.answer) + r.licText).concat([JSON.stringify(o.busy.first), JSON.stringify(o.busy.second)]);
    const f = {
      /* The kept way alone, with the kept seal, the person and the licence named; its rotation kept here, the sign-in still kept. */
      success: done(o.ok) && o.ok.calls.join() === K && o.ok.seal === SECRET.rotated && o.ok.kept === true && o.keptAtStart === true,
      /* Each refusal of the kept way said as itself, the seal kept and nothing else asked. */
      refusals: KEPT_NO.every(([reason, k]) => (NO_ANSWER.has(reason) ? unknown(o.no[reason], K + "," + K) : saidAs(o.no[reason], k) && o.no[reason].calls.join() === K)
        && o.no[reason].seal === SECRET.seal && o.no[reason].kept === true),
      distinct: new Set(Object.values(SAID_EN)).size === Object.keys(SAID_EN).length,
      /* A dead seal: dropped, the same press the browser's way once and answered; the next press the browser's way alone. */
      dead: done(o.dead) && o.dead.calls.join() === K + "," + B && o.dead.seal === "" && o.dead.kept === false,
      deadNext: done(o.deadNext) && o.deadNext.calls.join() === B && o.deadNext.kept === false,
      deadRefused: saidAs(o.deadCancelled, "signin-cancelled") && o.deadCancelled.calls.join() === K + "," + B && o.deadCancelled.kept === false,
      /* A scope refused for consent or an interaction: the browser's way this press, the seal kept for the ordinary renewal. */
      scope: done(o.scope) && o.scope.calls.join() === K + "," + B && o.scope.seal === SECRET.seal && o.scope.kept === true,
      /* None kept: the page is told so, and the browser's way alone; its refusal said as itself, an empty answer not confirmed. */
      none: o.noneAtStart === false && done(o.none) && o.none.calls.join() === B && o.none.kept === false
        && saidAs(o.noneNo, "signout-no-role") && o.noneNo.calls.join() === B && unknown(o.noneEmpty, B),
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
  async ad46() {
    const o = await directoryAnswers();
    const each = (L) => ["seats:" + L, "org:" + L, "people:" + L].join();
    const read = (r, L, rows) => !!r && r.asked.join() === each(L) && r.as === "directory" && r.seats === DIRP.seats.seats.length && r.orgAs === "directory"
      && r.teams === DIRP.teams.length && r.people === DIRP.seats.seats.length && r.adminLicence === L && JSON.stringify(r.administers) === JSON.stringify(rows);
    const card = DIRP.card, f = {
      signin: read(o.dirSignin, DIRECTORY[0].licence, DIRECTORY),
      card: !!card && /^[0-9a-f]{32}$/.test(String(card.licence)) && read(o.dirCard, card.licence,
        [{ licence: card.licence, name: card.org, role: "directory", held: card.seats.held, of: card.seats.of }]),
    };
    check(Object.values(f).every(Boolean), "ad46 the shell's own reads for the directory's administrator, signed in with a seat and by the administrator's card: the seats,"
      + " the organisation's teams and its people asked by Studio's key on the licence named, the card's licence the chooser's one, as \"directory\"", { f, signin: o.dirSignin, card: o.dirCard });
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
  const M = { owner, people, sent: [], refuse: null, led: false, coadmins: [], admin: [], requests: [], dismissed: [],
    lapsed: [], lead2: pid(2), teams: () => [{ team: T1, name: "North", lead: owner, since: 1, size: people.filter((p) => p.teams.includes(T1)).length },
      { team: T2, name: "South", lead: people.some((p) => p.person === pid(2)) ? pid(2) : null, since: 1, size: people.filter((p) => p.teams.includes(T2)).length }] };
  const res = (status, body) => ({ status, bytes: Buffer.from(JSON.stringify(body)) });
  M.ask = async (route, bytes) => {
    const b = JSON.parse(Buffer.from(bytes).toString("utf8"));
    /* M.hold: neither read is answered while it stands */
    if (M.hold && (route === "org/teams" || route === "org/people")) await new Promise((r) => { M.release = r; });
    if (route === "org/teams") { M.sent.push(route); const t = M.teams();
      return res(200, { ok: true, as: "owner", you: owner, owner, counts: { held: people.filter((p) => p.seat === "held").length, of: n + 5 }, window: 30,
        leaders: t.map((x) => x.lead).filter(Boolean), orgDesks: false, coadmins: M.coadmins, lapsed: M.lapsed, transfer: null, notes: [], teams: t, ...(M.frame || {}),
        ...(M.domains ? { inviteDomains: M.domains } : {}) }); }
    if (route === "licence/set" && typeof b.statsPeople === "boolean") {
      (M.stats = M.stats || []).push([b.statsPeople, b.licence, typeof b.sig]);
      if (M.statsNo) return res(409, { ok: false, reason: M.statsNo });
      M.frame = Object.assign({}, M.frame, { statsPeople: b.statsPeople });
      return res(200, { ok: true, statsPeople: b.statsPeople });
    }
    if (route === "licence/set" && b.inviteDomains) { (M.set = M.set || []).push([b.inviteDomains, b.licence, typeof b.sig]); M.domains = b.inviteDomains; return res(200, { ok: true, inviteDomains: M.domains }); }
    if (route === "org/people") { M.sent.push(route); return res(200, { ok: true, people: JSON.parse(JSON.stringify(people)) }); }
    if (route === "team/leader") { (M.leader = M.leader || []).push({ team: b.team, to: b.to, make: b.make === true }); return res(200, { ok: true, order: "ab".repeat(16), moved: 1, desks: 0 }); }
    /* The acts on one person, each kept in M.admin as [route, whom, licence]; the seats read after each, as the shell does. */
    if (route === "coadmin/add" || route === "coadmin/remove" || route === "owner/transfer") {
      const who = b.person || b.to || b.address || null;
      M.admin.push([route, who, b.licence]);
      if (route === "coadmin/add" && b.person) M.coadmins.push({ person: b.person, name: (people.find((p) => p.person === b.person) || {}).name || null, since: "2026-12-20" });
      if (route === "coadmin/remove") M.coadmins = M.coadmins.filter((c) => c.person !== b.person);
      return res(200, route !== "coadmin/remove" ? { ok: true } : Object.assign({ ok: true }, M.withdrawn ? { withdrawn: M.withdrawn } : {}, M.standing ? { standing: M.standing } : {}));
    }
    /* The ownership asked for: M.requestNo refuses it, else M.request stands; what came of one, closed. */
    if (route === "owner/request") { M.requests.push(b); if (M.requestNo) return res(409, { ok: false, reason: M.requestNo }); M.frame.request = M.request; return res(200, { ok: true, request: { asked: 1, ends: 2, mail: "sent" } }); }
    if (route === "lapse/dismiss") { M.dismissed.push([b.lapse, b.licence]); return res(200, { ok: true }); }
    if (route === "seat/list") return res(200, { ok: true, seats: [], counts: { held: people.filter((p) => p.seat === "held").length, of: n + 5 } });
    /* The orders on a team's people, each request kept in M.orders as it was signed. M.keep says who is kept and why; M.teamNo refuses the whole
       request; M.cut drops that many answers. */
    if (route === "team/people") {
      (M.orders = M.orders || []).push({ act: b.act, team: b.team, into: b.into, persons: b.persons, licence: b.licence });
      if (M.cut > 0) { M.cut--; throw new Error("cut"); }
      if (M.teamNo) return res(409, { ok: false, reason: M.teamNo });
      const at = 1797811200000, said = b.persons.map((id) => {
        const p = people.find((x) => x.person === id), why = !p ? "gone" : (M.keep || {})[id];
        if (why) return { person: id, did: "kept", why };
        if (b.act === "withdraw") { p.orders = (p.orders || []).filter((o) => o.team !== b.team); return { person: id, did: "done" }; }
        const to = b.act === "move" ? b.into : b.act === "add" ? b.team : null, off = b.act === "add" ? null : b.team;
        p.teams = p.teams.filter((t) => t !== off).concat(to ? [to] : []);
        p.orders = [].concat(off ? [{ team: off, kind: "leaving", at }] : [], to ? [{ team: to, kind: "joining", at }] : []);
        return { person: id, did: "done" };
      });
      return res(200, { ok: true, people: said });
    }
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
/** The page with the organisation through the real preload and shell: `run(page, M)` is handed the page with People open; `prep(M)`, where
 *  given, sets the service in memory before the page first reads it. */
async function orgPage(browser, n, run, prep, state, lic) {
  return orgShell(async (ask, O, put) => {
    put(state || {});
    const M = orgMemory(n);
    if (prep) prep(M);
    O.ask = M.ask;
    let api = null;
    const fake = (name) => (name === "electron" ? { contextBridge: { exposeInMainWorld: (k, v) => { if (k === "STUDIO") api = v; } },
      ipcRenderer: { invoke: (ch, ...a) => ask(ch, ...a), on() {}, send() {}, removeListener() {}, removeAllListeners() {} }, webUtils: {} } : null);
    new Function("require", fs.readFileSync(path.join(ROOT, "shell", "preload.js"), "utf8"))(fake);
    const via = ["licenceOrg", "licencePeople", "licencePeopleAct", "orgExport", "licenceOrgLeader", "licenceLeadMake", "licenceLeadStop", "licenceTeamLapseDismiss",
      "licenceCoadminAdd", "licenceCoadminRemove", "licenceTransfer", "licenceLapseDismiss", "licenceTeamPeople", "licenceCoadminWithdraw", "licenceTransferCancel", "licenceInviteDomains", "licenceStatsPeople", "licenceOwnerRequest", "peoplePictures"];
    const { page, errors } = await boot(browser, { administers: OWNED, via, lic, size: [1440, 900],
      before: async (pg) => { await pg.exposeFunction("__viaShell", (k, ...a) => api[k](...a.map((x) => (x && Array.isArray(x.u8) ? Uint8Array.from(x.u8) : x)))); } });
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
  await confirmAct(page);
}
/** Confirm in the act's bubble, then waits until the run has ended and the lists stand read again. */
async function confirmAct(page) {
  await page.waitForFunction(() => !!document.querySelector('#ogActBub [data-act="og-act-go"]:not([disabled])'), { timeout: 5000 }).catch(() => {});
  await W(120);
  await press(page, '#ogActBub [data-act="og-act-go"]');
  /* Ended: the bubble closed, or Close alone stands in it (a run shows Stop after this part in its place). */
  await page.waitForFunction(() => { const b = document.querySelector("#ogActBub"); return !b || !!b.querySelector('.primary[data-act="og-act-close"]'); }, { timeout: 15000 }).catch(() => {});
  await W(400);
}
/** Opens a person's row menu as a right click does, presses the item by its words and confirms in its bubble. */
async function rowAct(page, id, item) {
  await page.evaluate((id) => window.orgPeople.show(id), id);
  await W(60);
  await page.evaluate((id) => { const r = document.querySelector('#ogList [data-op-row][data-id="' + id + '"]'); if (!r) return; const b = r.getBoundingClientRect();
    r.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true, button: 2, clientX: b.left + 60, clientY: b.top + b.height / 2 })); }, id);
  await page.waitForFunction(() => { const m = document.querySelector("#ctxMenu"); return m && !m.hidden; }, { timeout: 5000 }).catch(() => {});
  const items = await page.evaluate(() => Array.from(document.querySelectorAll('#ctxMenu [role="menuitem"]')).map((x) => x.textContent.trim()));
  const hit = await page.evaluate((item) => { const b = Array.from(document.querySelectorAll('#ctxMenu [role="menuitem"]')).find((x) => x.textContent.trim() === item); if (b) b.click(); return !!b; }, item);
  const bub = hit ? await page.evaluate(() => { const b = document.querySelector("#ogActBub"); return b ? b.innerText.replace(/\s+/g, " ").slice(0, 300) : null; }) : null;
  if (hit) await confirmAct(page);
  const after = await page.evaluate(() => { const b = document.querySelector("#ogActBub"); return b ? b.innerText : ""; });
  return { items, hit, bub, after: after.replace(/\s+/g, " ").slice(0, 300) };
}
/** A person's right-click menu, its items read and the menu closed. */
async function rowMenu(page, id, item) {
  await page.evaluate((id) => window.orgPeople.show(id), id); await W(60);
  await page.evaluate((id) => { const r = document.querySelector('#ogList [data-op-row][data-id="' + id + '"]'); if (!r) return; const b = r.getBoundingClientRect();
    r.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true, button: 2, clientX: b.left + 60, clientY: b.top + b.height / 2 })); }, id);
  await page.waitForFunction(() => { const m = document.querySelector("#ctxMenu"); return m && !m.hidden; }, { timeout: 5000 }).catch(() => {});
  const items = await page.evaluate((item) => { const all = Array.from(document.querySelectorAll('#ctxMenu [role="menuitem"]')), b = item && all.find((x) => x.textContent.trim() === item); if (b) b.click(); return all.map((x) => x.textContent.trim()); }, item || "");
  if (!item) { await page.keyboard.press("Escape"); await W(80); }
  return items;
}
/** The list of one team, opened from the line of a person on it. */
async function toTeam(page, id, t) {
  await page.evaluate((id) => window.orgPeople.show(id), id); await W(150);
  await press(page, '#ogList .op-tline [data-op="show-team"][data-team="' + t + '"]'); await W(250);
}
const pickTeamRow = async (page, t) => { await press(page, '#ogActBub [data-act="og-act-pick"][data-v="' + t + '"]'); await W(120); };
/** One item of a person's menu, the team chosen where the bubble offers teams, then Confirm; the bubble's title and the teams it offered. */
async function orderAct(page, id, item, pick) {
  await rowMenu(page, id, item); await W(150);
  const got = await page.evaluate(() => { const b = document.querySelector("#ogActBub"); return { title: b ? b.querySelector("h3").textContent : "", rows: Array.from(document.querySelectorAll("#ogActRows li"), (l) => ({ name: l.querySelector("b").textContent, no: !l.hasAttribute("data-act") })) }; });
  if (pick) await pickTeamRow(page, pick);
  await confirmAct(page);
  return got;
}
/** What the page says after an act: the bubble's line, its buttons and the control it hangs from; the screen reader's live line; and whether
 *  those words stand anywhere else on the page, as a line at its foot would. */
const saidNow = (page) => page.evaluate(() => { const b = document.querySelector("#ogActBub"), at = document.querySelector("#main [data-og-pressed]"), said = document.querySelector("#ogSaid"), words = (e) => e.textContent.replace(/\s+/g, " ").trim(), live = said ? words(said) : "";
  return { note: b && b.getAttribute("data-og-act") === "note" ? words(b.querySelector("[data-og-act-said]")) : "", bub: !!b, buttons: b ? Array.from(b.querySelectorAll("button"), words) : [],
    at: at ? at.getAttribute("data-act-name") || at.getAttribute("data-op") || at.getAttribute("data-act") : "", live,
    foot: live ? Array.from(document.querySelectorAll("#main *")).filter((e) => !said.contains(e) && !e.closest("#ogLayer") && words(e) === live).map((e) => e.outerHTML.slice(0, 120)).join() : "" }; });
const noted = (page) => page.waitForFunction(() => !!document.querySelector('#ogActBub[data-og-act="note"]'), { timeout: 8000 }).catch(() => {});
const rowDay = (page, id) => page.evaluate((id) => { window.orgPeople.show(id); return new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => {
  const el = document.querySelector('#ogList [data-op-row][data-id="' + id + '"] .op-d'); r(el ? el.textContent : null); }))); }, id);
Object.assign(LEGS, {
  /* Release seats on three chosen people and the owner: exactly the three are sent, in one part, and their rows then say the seat is released. */
  /* The people's pictures on the page's lists, through the real preload and shell with the service in memory. */
  async ad96(browser) {
    const shots = process.env.PICTURE_SHOTS || "";
    /* Two faces the browser itself encodes, as Studio's own are: 96 by 96 JPEG. */
    const drawer = await browser.newPage();
    const drawn = await drawer.evaluate(() => [["#c85a3c", "#f2e4c9"], ["#3d6b8f", "#e8d8c0"]].map(([ground, figure]) => { const c = document.createElement("canvas"); c.width = c.height = 96; const g = c.getContext("2d");
      g.fillStyle = ground; g.fillRect(0, 0, 96, 96); g.fillStyle = figure; g.beginPath(); g.arc(48, 40, 22, 0, 7); g.fill(); g.fillRect(20, 66, 56, 30); return c.toDataURL("image/jpeg", 0.85).split(",")[1]; }));
    await drawer.close();
    /* As a program sends them: normalised, without what the canvas writes beside the picture. */
    const Q = await import(pathToFileURL(path.join(ROOT, "service", "licence", "requests.mjs")).href);
    const made = {}, sha = (b) => crypto.createHash("sha256").update(b).digest("hex");
    const out = await orgPage(browser, 8, async (page, M, errors) => {
      await page.waitForFunction(() => !!document.querySelector("#ogList .op-n .si-av img"), { timeout: 8000 }).catch(() => {});
      const face = (id) => page.evaluate((id) => { const row = document.querySelector('#ogList [data-op-row][data-id="' + id + '"]'), round = row && row.querySelector(".si-av"), img = round && round.querySelector("img");
        const r = round && round.getBoundingClientRect(), i = img && img.getBoundingClientRect();
        return round ? { src: img ? img.getAttribute("src") : "", said: round.textContent.trim(), size: r.width + "x" + r.height, fills: !!img && i.width === r.width && i.height === r.height && img.naturalWidth === 96 } : null; }, id);
      const list = { one: await face(pid(1)), two: await face(pid(2)), none: await face(pid(3)) };
      if (shots) await page.screenshot({ path: path.join(shots, "administration-people.png") });
      await press(page, '#rail [data-act="og-view"][data-v="org"]');
      await page.waitForFunction(() => !!document.querySelector("#ogBoard .bav img"), { timeout: 8000 }).catch(() => {});
      const board = await page.evaluate(() => Array.from(document.querySelectorAll("#ogBoard img")).map((x) => x.getAttribute("src").slice(0, 23)));
      const chips = await page.evaluate((ids) => ids.map((id) => !!document.querySelector('#ogBoard .pchip[data-p="' + id + '"] img')), [pid(1), pid(2), pid(3)]);
      if (shots) await page.screenshot({ path: path.join(shots, "administration-teams.png") });
      return { list, board, chips, asked: M.askedPictures, errors };
    }, (M) => {
      const under = M.ask, draw = (p) => { made[p] = made[p] || Buffer.from(Q.pictureNormalise(Buffer.from(drawn[p === pid(1) ? 0 : 1], "base64"))); return made[p]; };
      M.askedPictures = [];
      M.ask = async (route, bytes) => {
        const b = JSON.parse(Buffer.from(bytes).toString("utf8"));
        if (route === "person/pictures") { M.askedPictures.push([b.view, b.people.length]); return { status: 200, bytes: Buffer.from(JSON.stringify({ ok: true,
          pictures: b.people.map((p) => ({ person: p, hash: sha(draw(p)), picture: draw(p).toString("base64") })) })) }; }
        const r = await under(route, bytes);
        if (route !== "org/people") return r;
        const j = JSON.parse(String(r.bytes));
        for (const p of j.people) if (p.person === pid(1) || p.person === pid(2)) p.picture = sha(draw(p.person));
        return { status: r.status, bytes: Buffer.from(JSON.stringify(j)) };
      };
    }, { signinPerson: "c".repeat(32) });
    const url = (p) => "data:image/jpeg;base64," + made[p].toString("base64");
    const shown = (f, p) => !!f && f.src === url(p) && f.fills;
    const f = { one: shown(out.list.one, pid(1)), two: shown(out.list.two, pid(2)), none: !!out.list.none && out.list.none.src === "" && out.list.none.said.length > 0,
      size: !!out.list.one && out.list.one.size === out.list.none.size, board: out.board.length > 0 && out.board.every((s) => s === "data:image/jpeg;base64,"),
      chips: out.chips.join() === "true,true,false", asked: JSON.stringify(out.asked) === '[["org",2]]', clean: out.errors.length === 0 };
    check(Object.values(f).every(Boolean), "ad96 the Administration page shows each listed person's picture in their round, the size the initials have, in the list and on the board, fetched once for the two who have one; the rest keep their initials", { f, list: JSON.stringify(out.list).slice(0, 400), board: out.board.length, asked: out.asked });
  },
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
  /* An order is sent for exactly the person and the team it names: Add from a person on no team, Move and Remove from the team they were pressed
     on, and a move read from the picker; the person's row then says what waits, and nothing else is said. */
  async ad81(browser) {
    const T1 = team(0x70), T2 = team(0x71), T3 = team(0x72), T4 = team(0x73);
    const out = await orgPage(browser, 8, async (page, M, errors) => {
      const items = await rowMenu(page, pid(7)), free = await rowMenu(page, pid(8));
      /* The bubble offers its teams with none chosen: Confirm is off, and Enter in the field, where the hand is, sends nothing. */
      await rowMenu(page, pid(8), "Add to a team"); await W(150);
      await page.keyboard.press("Enter"); await W(150);
      const unpicked = await page.evaluate(() => { const b = document.querySelector("#ogActBub"), go = b && b.querySelector('[data-act="og-act-go"]'); return { hand: document.activeElement.hasAttribute("data-og-act-q"), off: !!go && go.disabled, chosen: b ? b.querySelectorAll('#ogActRows [aria-selected="true"], #ogActRows .tick').length : -1, rows: document.querySelectorAll("#ogActRows li").length }; });
      unpicked.sent = (M.orders || []).length;
      await page.keyboard.press("Escape"); await W(100);
      const add = await orderAct(page, pid(8), "Add to a team", T2);
      const move = await orderAct(page, pid(4), "Move from South to another team", T1);
      await toTeam(page, pid(2), T2);
      const off = await orderAct(page, pid(6), "Remove from South");
      const row = await page.evaluate((id) => { const r = document.querySelector('#ogList [data-op-row][data-id="' + id + '"] .op-tm'); return r ? r.querySelector(".op-tw").textContent + "|" + r.title : null; }, pid(6));
      /* The team's list, its All chip and its line on the board count alike, someone leaving and the team leader among them. */
      const counts = await page.evaluate((t) => { const n = (s) => ((s ? s.textContent : "").match(/\d+/) || [""])[0]; return { head: n(document.querySelector("#ogList .op-path")), all: n(document.querySelector('#ogList [data-op="filter"][data-v="all"] i')),
        board: n(document.querySelector('#ogBoardIn [data-t="' + t + '"] .n')), listed: document.querySelectorAll("#ogList [data-op-row]").length, noTeam: !!document.querySelector('#ogList [data-op="filter"][data-v="noteam"]') }; }, T2);
      /* Taken off their only team, they can be added to another while that still waits. */
      const menu = await page.evaluate((id) => { const r = document.querySelector('#ogList [data-op-row][data-id="' + id + '"]'), b = r.getBoundingClientRect();
        r.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true, button: 2, clientX: b.left + 60, clientY: b.top + b.height / 2 }));
        return Array.from(document.querySelectorAll("#ctxMenu > *"), (x) => (x.tagName === "HR" ? "-" : x.querySelector("span:not(.ic)").textContent + (x.hasAttribute("data-danger") ? "!" : ""))); }, pid(6));
      await page.keyboard.press("Escape"); await W(80);
      const orders = (M.orders || []).slice(), said = await saidNow(page);
      const again = await orderAct(page, pid(6), "Add to a team", T1);
      return { items, free, unpicked, add, move, off, row, counts, menu, again, last: M.orders[M.orders.length - 1], orders, said, errors };
    }, (M) => { M.people.find((p) => p.person === pid(8)).teams = [];
      const was = M.teams; M.teams = () => was().concat([{ team: T3, name: "Empty", lead: null, since: 1, size: 0 }, { team: T4, name: "East", lead: pid(1), since: 1, size: 1 }]); });
    const one = (o) => o && [o.act, o.team, o.into, (o.persons || []).join(), o.licence].join("|");
    const f = { onlyMove: !out.items.includes("Add to a team") && out.items.includes("Move from North to another team"), onlyAdd: out.free.includes("Add to a team") && !out.free.some((x) => /^Move from|^Remove from (?!licence)/.test(x)),
      sent: JSON.stringify(out.orders.map(one)) === JSON.stringify([["add", T2, undefined, pid(8), REF("1a")].join("|"), ["move", T2, T1, pid(4), REF("1a")].join("|"), ["off", T2, undefined, pid(6), REF("1a")].join("|")]),
      leaderless: !!out.add.rows && out.add.rows.some((r) => r.name === "Empty" && r.no) && !out.add.rows.some((r) => r.name === "South" && r.no),
      shown: out.row === "leaving|leaving \u00b7 waiting for Person 002's Studio", unpicked: out.unpicked.hand && out.unpicked.off && out.unpicked.chosen === 0 && out.unpicked.rows > 1 && out.unpicked.sent === 0,
      counts: out.counts.listed > 1 && [out.counts.head, out.counts.all, out.counts.board].every((n) => n === String(out.counts.listed)) && !out.counts.noTeam,
      menu: out.menu.join() === ["Close", "Sign out everywhere", "Release seat", "-", "Add to a team", "-", "Make team leader", "Make co-administrator", "-", "Export to Excel", "Copy name", "Copy email address", "-", "Remove from licence!"].join(),
      again: one(out.last) === ["add", T1, undefined, pid(6), REF("1a")].join("|") && !out.again.rows.some((r) => r.name === "South"), quiet: !out.said.bub, clean: out.errors.length === 0 };
    check(Object.values(f).every(Boolean), "ad81 Add, Move and Remove are sent for exactly the person and the team named, Add only for someone on no team, a team with no team leader not to be chosen and none chosen to begin with; the row then says what waits, the counts agree, and someone leaving their only team can be added to another", { f, out });
  },
  /* Several, some of them kept: the team leader is left out before the press; those the service kept are named with the reason, a refused request
     and a part with no answer are said, and nobody is told of a change that was not made. */
  async ad82(browser) {
    const T1 = team(0x70), T2 = team(0x71), T3 = team(0x72);
    const out = await orgPage(browser, 10, async (page, M, errors) => {
      await toTeam(page, pid(2), T2);
      await tickRows(page, [pid(2), pid(4), pid(6), pid(8)]);
      const words = () => page.evaluate(() => { const b = document.querySelector("#ogActBub"); return b ? b.innerText.replace(/\s+/g, " ") : ""; });
      await press(page, '#ogList [data-op="bar-act"][data-act-name="team-move"]'); await W(150);
      const before = await words();
      await pickTeamRow(page, T1); await confirmAct(page);
      const some = await words(), sent = (M.orders || []).slice();
      await press(page, '#ogActBub [data-act="og-act-close"]'); await W(150);
      M.keep = {}; M.teamNo = "moving";
      await tickRows(page, [pid(10)]);
      await press(page, '#ogList [data-op="bar-act"][data-act-name="team-move"]'); await W(150);
      await pickTeamRow(page, T1); await confirmAct(page);
      const refused = await words();
      await press(page, '#ogActBub [data-act="og-act-close"]'); await W(150);
      M.teamNo = null; M.cut = 2; /* the one refused is still chosen */
      await press(page, '#ogList [data-op="bar-act"][data-act-name="team-move"]'); await W(150);
      await pickTeamRow(page, T1); await confirmAct(page);
      return { before, some, sent, refused, cut: await words(), errors };
    }, (M) => { M.keep = { [pid(6)]: "on-team", [pid(8)]: "on-team" }; const p = (i) => M.people.find((x) => x.person === pid(i)); p(6).teams = [T2, T1]; p(8).teams = [T2, T3];
      const was = M.teams; M.teams = () => was().concat([{ team: T3, name: "West", lead: M.owner, since: 1, size: 1 }]); });
    const f = { leaderOut: /Left out: [^.]*Person 002/.test(out.before), sent: out.sent.length === 1 && out.sent[0].act === "move" && out.sent[0].team === T2 && out.sent[0].into === T1 && out.sent[0].persons.slice().sort().join() === [pid(4), pid(6), pid(8)].sort().join(),
      kept: out.some.includes("1 of 3 done") && out.some.includes("Left out: Person 006: already on North; Person 008: already on another team Owner Ash leads.") && !/Person 004/.test(out.some), plain: !/people: 3/.test(out.before),
      refused: out.refused.includes("The team or its leader changed while this was open, so nothing was changed."), cut: out.cut.includes("did not confirm the change"), clean: out.errors.length === 0 };
    check(Object.values(f).every(Boolean), "ad82 a move of several says who was kept and why, a refused request and a part with no answer; the team leader is left out before the press and is not sent", { f, out });
  },
  /* Withdraw them: exactly those whose order on this team can still be withdrawn, and one completed meanwhile is told. The opened person's own
     Withdraw names the team of its line. */
  async ad83(browser) {
    const T2 = team(0x71), at = 1797811200000;
    const out = await orgPage(browser, 8, async (page, M, errors) => {
      await toTeam(page, pid(2), T2);
      const head = await page.evaluate(() => { const w = document.querySelector("#ogList [data-op-wait]"); return w ? w.innerText.replace(/\s+/g, " ") : null; });
      const leaving = await page.evaluate((id) => !!document.querySelector('#ogList [data-op-row][data-id="' + id + '"]'), pid(3));
      await press(page, '#ogList [data-op="team-withdraw-all"]'); await noted(page); await W(200);
      const told = await saidNow(page), first = (M.orders || []).slice();
      await press(page, '#ogActBub [data-act="og-act-close"]'); await W(100);
      const lines = async (id) => { await page.evaluate((id) => window.orgPeople.show(id), id); await W(200);
        return page.evaluate(() => Array.from(document.querySelectorAll("#ogList .op-tline"), (l) => [l.querySelector("small").textContent, Array.from(l.querySelectorAll(".op-tacts .op-link"), (b) => b.textContent).join()].join("|"))); };
      const fixed = await lines(pid(5)), waits = await lines(pid(6));
      M.keep = {};
      await press(page, '#ogList .op-tline [data-act-name="withdraw"]'); await W(500);
      const after = await page.evaluate(() => Array.from(document.querySelectorAll("#ogList .op-tline small"), (l) => l.textContent).join());
      return { after, head, leaving, told, first, fixed, waits, orders: M.orders, errors };
    }, (M) => { const p = (i) => M.people.find((x) => x.person === pid(i)), on = (o) => Object.assign({ team: T2, kind: "joining", at }, o);
      p(3).orders = [on({ kind: "leaving" })]; p(4).orders = [on()]; p(5).orders = [on({ kind: "leaving", fixed: true })]; p(6).orders = [on()]; M.keep = { [pid(6)]: "done" };
      const was = M.teams; M.teams = () => was().map((t) => (t.team === T2 ? Object.assign(t, { orders: { n: 4, at } }) : t)); });
    const f = { head: /^4 changes to its people wait for Person 002's Studio\. Asked .+\. ?Withdraw them$/.test(out.head || ""), leaving: out.leaving,
      sent: out.first.length === 1 && out.first[0].act === "withdraw" && out.first[0].team === T2 && out.first[0].persons.slice().sort().join() === [pid(3), pid(4), pid(6)].sort().join(),
      told: out.told.note.includes("Left out: Person 006: the change is already completed."), fixed: out.fixed.some((x) => x === "leaving \u00b7 waiting for Person 002's Studio|"), waits: out.waits.join() === "joining \u00b7 waiting for Person 002's Studio|Withdraw",
      gone: out.after === "under Person 002", own: out.orders.length === 2 && out.orders[1].act === "withdraw" && out.orders[1].team === T2 && out.orders[1].persons.join() === pid(6), clean: out.errors.length === 0 };
    check(Object.values(f).every(Boolean), "ad83 Withdraw them names exactly the people whose order on the team can be withdrawn and says who was not; an opened person's Withdraw names the team of its line, and one that is fixed has none", { f, out });
  },
  /* Changes to a team's people asked for more than 14 days ago do not end: the team stands under Needs a decision and everywhere says they wait, since
     the day they were asked for (the service sends that day, and the 14-day mark beside it), with Withdraw them. */
  async ad89(browser) {
    const T2 = team(0x71), at = Date.parse("2026-11-20T12:00:00Z"), lapsed = at + 14 * 864e5;
    const out = await orgPage(browser, 8, async (page, M, errors) => {
      const need = await page.evaluate(() => { const g = Array.from(document.querySelectorAll('a')).filter((a) => a.querySelector(".ring") && a.querySelector(".why")); return g.map((a) => (a.innerText + "|" + a.title).replace(/\s+/g, " ")); });
      const line = await page.evaluate(() => Array.from(document.querySelectorAll("#ogBoard .pw"), (x) => x.className + ":" + x.textContent.trim()));
      await toTeam(page, pid(2), T2);
      const head = await page.evaluate(() => ((document.querySelector("#ogList [data-op-wait]") || {}).innerText || "").replace(/\s+/g, " ")), fact = await page.evaluate(() => ((document.querySelector("#ogList .op-fact") || {}).innerText || "").replace(/\s+/g, " "));
      await page.evaluate((id) => window.orgPeople.show(id), pid(4)); await W(200);
      const own = await page.evaluate(() => Array.from(document.querySelectorAll("#ogList .op-tline"), (l) => l.innerText.replace(/\s+/g, " ")).join());
      const all = await page.evaluate(() => document.body.innerText + Array.from(document.querySelectorAll("[title]"), (x) => x.title).join(" "));
      await toTeam(page, pid(2), T2);
      await press(page, '#ogList [data-op="team-withdraw-all"]'); await noted(page); await W(200);
      return { need, line, head, fact, own, lapsed: /lapsed/i.test(all), sent: (M.orders || []).map((o) => [o.act, o.team, o.persons.join()].join("|")), errors };
    }, (M) => { M.people.find((x) => x.person === pid(4)).orders = [{ team: T2, kind: "joining", at, lapsed }];
      const was = M.teams; M.teams = () => was().map((t) => (t.team === T2 ? Object.assign(t, { orders: { n: 1, at, lapsed } }) : t)); });
    const f = { need: out.need.length === 1 && /1 waiting\|Still waiting since 20\s.*Person 002's Studio makes the changes when it next opens\.$/.test(out.need[0]), line: out.line.length === 1 && /amber.*:.*1\swaiting/.test(out.line[0]),
      head: /^Still waiting since [^.]*20[^.]*\. Person 002's Studio makes the changes when it next opens\. ?Withdraw them$/.test(out.head), fact: /Team leader/.test(out.fact), own: /joining \u00b7 waiting for Person 002's Studio/.test(out.own) && /Withdraw/.test(out.own),
      never: !out.lapsed, sent: out.sent.join() === ["withdraw", T2, pid(4)].join("|"), clean: out.errors.length === 0 };
    check(Object.values(f).every(Boolean), "ad89 changes to a team's people waiting past 14 days are still waiting since the day they were asked for, under Needs a decision, on the team and on the person, and can be withdrawn", { f, out });
  },
  /* A CHANGE OF TEAM LEADER WAITING FOR THE PERSON ACTED ON ends with that act, and is said to: with who stays the team's leader, or, where none is, beside the line naming the teams
     left with none. A team that waits for somebody else has its next leader chosen and is named by neither, and its leader is not said to lead no team. */
  async ad104(browser) {
    const T3 = team(0x72), T4 = team(0x73), T5 = team(0x74), T6 = team(0x75), T7 = team(0x76), out = await orgPage(browser, 8, async (page, M, errors) => {
      const words = async () => { await W(150); const said = await page.evaluate(() => { const b = document.querySelector("#ogActBub"); return b ? b.innerText.replace(/\s+/g, " ") : ""; });
        await press(page, '#ogActBub [data-act="og-act-close"]'); await W(100); return said; };
      const read = async (id, item) => { await rowMenu(page, id, item); return words(); };
      const r = {}; for (const [k, item] of [["release", "Release seat"], ["remove", "Remove from licence"], ["stop", "Remove as team leader"]]) r[k] = [await read(pid(6), item), await read(pid(8), item), await read(pid(5), item)];
      await press(page, '#ogList [data-op="clear"]').catch(() => {}); await tickRows(page, [pid(5), pid(6)]);
      await press(page, '#ogList [data-op="bar-act"][data-act-name="release"]'); r.many = await words();
      await toTeam(page, pid(3), T5);
      const erased = await page.evaluate(() => ((document.querySelector("#ogList .op-fact") || {}).innerText || "").replace(/\s+/g, " "));
      return Object.assign(r, { erased, errors });
    }, (M) => { M.people.find((x) => x.person === pid(3)).teams = [T5]; const was = M.teams, t = (id, name, lead, to) => ({ team: id, name, lead, since: 1, size: 0, waiting: { order: "ab".repeat(16), to, name: null, at: 1797811200000 } });
      M.teams = () => was().concat([t(T3, "East", null, pid(6)), t(T6, "Quay", pid(5), pid(6)), t(T4, "West", M.owner, pid(8)), t(T7, "York", M.owner, pid(8)),
        { team: T5, name: "Mid", lead: M.owner, since: 1, size: 1, lapsed: { to: null, name: null, at: 1797811200000 } }]);
      const ask = M.ask; M.ask = async (route, bytes) => { const r = await ask(route, bytes); if (route !== "org/teams") return r; const o = JSON.parse(r.bytes.toString("utf8")); o.leaders.push(pid(5), pid(6), pid(8)); return { status: r.status, bytes: Buffer.from(JSON.stringify(o)) }; }; });
    const gap = "East will have no team leader until one is chosen.", all = [out.release, out.remove, out.stop], none = /leads no team/, NL2 = "Until new team leaders are chosen, nobody can join these teams. Members keep the catalogs they have. Without a new team leader, sharing within a team may stop in time.";
    const f = { none: all.every(([a]) => a.includes(gap) && a.includes("The change of team leader for East is withdrawn.") && a.includes("The change of team leader for Quay is withdrawn, and Person 005 stays its team leader.")),
      kept: all.every(([, b]) => b.includes("The changes of team leader for West, York are withdrawn, and these teams keep their team leaders.") && !/until one is chosen|access as team leader/.test(b)),
      chosen: all.every(([, , c]) => c && !/Quay|until one is chosen|withdrawn/.test(c)) && [out.release, out.stop].every(([, , c]) => c.includes("Person 005's access as team leader ends at once.") && !c.includes("nobody can join")),
      stop: !none.test(out.stop.join()) && out.stop[1].includes("They stay on the licence"),
      many: out.many.includes("The changes of team leader for East, Quay are withdrawn.") && out.many.includes("East, Quay will have no team leader until one is chosen.") && out.many.includes(NL2),
      erased: /Owner Ash Team leader/.test(out.erased) && !/lapsed/.test(out.erased), clean: out.errors.length === 0 };
    check(Object.values(f).every(Boolean), "ad104 releasing, removing or stopping the one a team waits for says that the change of team leader is withdrawn, who stays its leader or that it has none, and names no team whose next leader is somebody else;"
      + " a change that ended with its new leader erased is not told with no name", { f, many: out.many, erased: out.erased, out });
  },
  /* People the service could give no free seat are not said to wait for the team leader's Studio: the team's head, their row and Needs a decision say no
     seat is free, with their number where there are several or where other changes do wait for that Studio, which are then counted and dated alone. */
  async ad103(browser) {
    const T2 = team(0x71), old = Date.parse("2026-11-20T12:00:00Z"), at = Date.parse("2026-12-15T12:00:00Z"), lapsed = old + 14 * 864e5;
    const seen = (list) => orgPage(browser, 8, async (page, M, errors) => {
      const need = await page.evaluate(() => Array.from(document.querySelectorAll("a")).filter((a) => a.querySelector(".ring") && a.querySelector(".why")).map((a) => a.title.replace(/\s+/g, " ")).join());
      await toTeam(page, pid(2), T2);
      return page.evaluate((id) => { const words = (e) => (e ? e.innerText.replace(/\s+/g, " ").trim() : ""), row = document.querySelector('#ogList [data-op-row][data-id="' + id + '"]');
        return { head: words(document.querySelector("#ogList [data-op-wait]")), row: row ? row.getAttribute("aria-label") : "", tip: row ? Array.from(row.querySelectorAll("[title]"), (e) => e.title).join("|") : "" }; }, pid(4)).then((r) => Object.assign(r, { need, clean: errors.length === 0 }));
    }, (M) => { for (const [i, o] of list) M.people.find((x) => x.person === pid(i)).orders = [Object.assign({ team: T2, kind: "joining" }, o)];
      const was = M.teams; M.teams = () => was().map((t) => (t.team === T2 ? Object.assign(t, { orders: { n: list.length, at: old, lapsed } }) : t)); });
    const none = { at: old, lapsed, why: "no-seat" };
    const one = await seen([[4, none]]), all = await seen([[4, none], [6, none]]), some = await seen([[4, none], [6, none], [8, { at }]]);
    const no = "Not admitted: no seat is free", f = { one: one.head === no + " Withdraw them", all: all.head === no + " (2) Withdraw them",
      some: /^1 change to its people waits for Person 002's Studio\. Asked [^.]*15[^.]*\. Not admitted: no seat is free \(2\) ?Withdraw them$/.test(some.head),
      row: one.row.includes(no) && !/Studio/.test(one.row) && one.tip.includes(no) && !/Studio/.test(one.tip), need: [one, all, some].every((r) => r.need === no), clean: one.clean && all.clean && some.clean };
    check(Object.values(f).every(Boolean), "ad103 people the service had no free seat for are said to wait for a seat and not for the team leader's Studio, on the team, on their row and under Needs a decision, by number beside changes that do wait for it", { f, one, all, some });
  },
  /* A team pressed under Needs a decision from another place is drawn as from Organisation: its heading, the place marked in the panel and the board. */
  async ad90(browser) {
    const T2 = team(0x71), at = Date.parse("2026-11-20T12:00:00Z");
    const out = await orgPage(browser, 8, async (page, M, errors) => {
      const read = () => page.evaluate(() => { const g = (s) => { const e = document.querySelector(s); return e ? e.getBoundingClientRect() : null; }, bd = g("#ogBoard"), pane = document.querySelector("#ogPane");
        return { head: document.querySelector("#main .og-head").innerText.replace(/\s+/g, " "), rail: Array.from(document.querySelectorAll('#rail [aria-current="page"]'), (a) => a.getAttribute("data-act") + ":" + a.getAttribute("data-v")).join(),
          board: bd && [bd.left, bd.width].map(Math.round).join(), cards: Array.from(document.querySelectorAll("#ogBoardIn > *"), (e) => { const r = e.getBoundingClientRect(); return Math.round(r.left) + "x" + Math.round(r.top); }).join(" "), pane: !!pane && !pane.hidden }; });
      const from = {};
      for (const v of ["org", "people", "leaders", "admins"]) {
        await press(page, '#rail [data-act="og-view"][data-v="' + v + '"]'); await W(300);
        await press(page, '#rail [data-act="og-need"][data-v="' + T2 + '"]'); await W(400);
        from[v] = await read();
      }
      return { from, errors };
    }, (M) => { const was = M.teams; M.teams = () => was().map((t) => (t.team === T2 ? Object.assign(t, { orders: { n: 1, at, lapsed: at + 14 * 864e5 } }) : t)); });
    const want = JSON.stringify(out.from.org), f = { org: /og-need/.test(out.from.org.rail) && out.from.org.pane, clean: out.errors.length === 0 };
    for (const v of ["people", "leaders", "admins"]) f[v] = JSON.stringify(out.from[v]) === want;
    check(Object.values(f).every(Boolean), "ad90 a team pressed under Needs a decision from People, Team leaders or Administrators is drawn as from Organisation, the heading, the panel and the board together", { f, out });
  },
  /* Administrators: everyone chosen there is the administrators with a seat to act on, never the co-administrator without one or an address;
     Withdraw names the address of its row, and Cancel transfer the person it stands beside. */
  async ad85(browser) {
    const HA = "4a".repeat(16), HB = "4b".repeat(16), CO = pid(3), NONE = P("c7");
    const out = await orgPage(browser, 8, async (page, M, errors) => {
      await press(page, '#rail [data-act="og-view"][data-v="admins"]'); await W(300);
      const rows = await page.evaluate(() => Array.from(document.querySelectorAll("#ogList [data-op-row]")).sort((a, b) => parseFloat(a.style.top) - parseFloat(b.style.top)).map((r) => [r.getAttribute("data-id"), r.querySelector("[data-op=tick]") ? "tick" : "", r.innerText.replace(/\s+/g, " ")]));
      const foot = (await text(page, "#ogList .op-foot > span:first-child")).join();
      await press(page, '#ogList [data-op="all"]'); await W(100);
      await barAct(page, "signout");
      const named = (M.named || []).slice();
      await press(page, '#ogList [data-id="@' + HB + '"] [data-act-name="co-withdraw"]'); await W(500);
      await press(page, '#ogList [data-id="' + CO + '"] [data-act-name="transfer-cancel"]'); await W(500);
      return { rows, foot, named, calls: M.calls, errors };
    }, (M) => { const ask = M.ask; M.calls = [];
      const lapses = "2027-01-10";
      M.coadmins = [{ person: CO, name: "Person 003", address: "p3@example.test", since: "2026-12-01" }, { person: NONE, name: "No Seat", address: "none@example.test", since: "2026-12-01" },
        { coadmin: HA, added: "2026-12-11", lapses, address: null }, { coadmin: HB, added: "2026-12-11", lapses, address: null }];
      M.ask = async (route, bytes) => { const b = JSON.parse(Buffer.from(bytes).toString("utf8"));
        if (route === "coadmin/withdraw" || route === "coadmin/remove" || route === "owner/transfer/cancel") { M.calls.push([route, b.coadmin || b.to]); return { status: 200, bytes: Buffer.from(JSON.stringify({ ok: true })) }; }
        const r = await ask(route, bytes);
        if (route !== "org/teams") return r;
        const o = JSON.parse(r.bytes.toString("utf8")); o.transfer = { to: CO, name: "Person 003", asked: "2026-12-14", lapses };
        return { status: 200, bytes: Buffer.from(JSON.stringify(o)) }; }; });
    const f = { rows: out.rows.map((r) => r[0] + r[1]).join() === [out.rows[0] && out.rows[0][0] + "tick", NONE, CO + "tick", "@" + HA, "@" + HB].join() && /Owner Ash/.test(out.rows[0][2]), foot: out.foot === "listed: 3",
      signedOut: out.named.length === 1 && out.named[0].join() === CO, calls: out.calls.length === 2 && out.calls[0][1] === HB && out.calls[1][1] === CO, clean: out.errors.length === 0 };
    check(Object.values(f).every(Boolean), "ad85 under Administrators everyone chosen is those with a seat alone; Withdraw names its own row's address and Cancel transfer the person it stands beside", { f, out });
  },
  /* Through the shell: an order named on another licence than the one shown sends nothing, nor does one of a wrong shape; one with no answer is
     sent once more. */
  async ad84() {
    const T1 = team(0x70), T2 = team(0x71), ch = "studio:licence-team-people";
    const out = await orgShell(async (ask, O, put) => {
      put({});
      let n = 0;
      O.ask = async (route, bytes) => { const b = JSON.parse(Buffer.from(bytes).toString("utf8")); O.sent.push([route, b.act, b.team, b.into || "", (b.persons || []).length].join(":")); if (++n === 1) throw new Error("cut");
        return { status: 200, bytes: Buffer.from(JSON.stringify({ ok: true, people: b.persons.map((person) => ({ person, did: "done" })) })) }; };
      const R = REF("1a"), done = await ask(ch, "move", T1, T2, [P("33")], R), sent = O.sent.slice();
      O.sent = [];
      const moved = await ask(ch, "off", T1, "", [P("33")], REF("2b"));
      const wrong = [];
      for (const a of [["end", T1, "", [P("33")], R], ["move", T1, "", [P("33")], R], ["move", T1, T1, [P("33")], R], ["add", T1, T2, [P("33")], R], ["off", T1, "", [], R], ["off", T1, "", null, R],
        ["off", { toString: () => T1 }, "", [P("33")], R], ["off", T1, "", [P("33"), P("33")], R], ["off", T1, "", Array.from({ length: 51 }, (_, i) => pid(i + 1)), R]]) wrong.push(await ask(ch, ...a));
      return { done, sent, moved, wrong, after: O.sent.slice() };
    });
    const f = { done: JSON.stringify(out.done && out.done.people) === JSON.stringify([{ person: P("33"), did: "done" }]) && out.sent.join() === [1, 2].map(() => ["team/people", "move", T1, T2, 1].join(":")).join(),
      moved: !!out.moved && !!out.moved.error && !("people" in out.moved), wrong: out.wrong.every((r) => !!r && !!r.error), nothing: out.after.length === 0 };
    check(Object.values(f).every(Boolean), "ad84 through the shell an order on a licence no longer shown, or of a wrong shape, sends nothing; one with no answer is sent once more", { f, out });
  },
  /* Nothing at the page's foot: a release the rows then show leaves no bubble and no line on the page, only the screen reader's live line;
     a release that can reach no one is said in the bubble at the button pressed, with Close alone, and nothing is sent. */
  async ad78(browser) {
    const out = await orgPage(browser, 8, async (page, M, errors) => {
      await tickRows(page, [pid(3), pid(5)]);
      await barAct(page, "release");
      const done = await saidNow(page);
      await page.evaluate(() => { if (window.orgPeople.clear) window.orgPeople.clear(); });
      await tickRows(page, [M.owner]);
      const before = M.sent.length;
      await press(page, '#ogList [data-op="bar-act"][data-act-name="release"]');
      await noted(page);
      const none = await saidNow(page);
      await press(page, '#ogActBub [data-act="og-act-close"]'); await W(150);
      return { done, none, closed: !(await page.$("#ogActBub")), sent: M.sent.slice(before).filter((x) => x.includes(":")), errors };
    });
    const f = { quiet: !out.done.bub && !out.done.foot && out.done.live === "2 seats released",
      told: out.none.note === "None of the selected seats can be released." && out.none.buttons.join() === "Close" && out.none.at === "release" && !out.none.foot,
      closed: out.closed, nothing: out.sent.length === 0, clean: out.errors.length === 0 };
    check(Object.values(f).every(Boolean), "ad78 a release the rows show says nothing on the page but the live line; one that reaches no one is said in the bubble at its button, with Close alone, and sends nothing", { f, out });
  },
  /* A notice is closed by Close: a team's lapsed change of leader and Administrators' lapsed transfer, each refused, are said in the bubble at
     that Close; a change of leader then taken by the service leaves no bubble and no line on the page, only the live line. */
  async ad79(browser) {
    const T1 = team(0x70), LAPSE = "7c".repeat(16), out = await orgPage(browser, 8, async (page, M, errors) => {
      const refuse = async (sel) => {
        await page.waitForFunction((s) => !!document.querySelector(s), { timeout: 8000 }, sel).catch(() => {});
        const label = (await text(page, sel)).join("|");
        await press(page, sel); await noted(page);
        const said = await saidNow(page);
        await press(page, '#ogActBub [data-act="og-act-close"]'); await W(150);
        return Object.assign({ label, closed: !(await page.$("#ogActBub")) }, said);
      };
      await press(page, '#rail [data-act="og-view"][data-v="admins"]');
      const added = await page.evaluate((v) => ((document.querySelector('#main [data-og-lapsed="' + v + '"] span') || {}).textContent || "").replace(/\s+/g, " "), "7e".repeat(16));
      const line = await refuse('#main [data-act="og-dismiss"][data-v="' + LAPSE + '"]');
      await press(page, '#rail [data-act="og-view"][data-v="org"]'); await W(300);
      await press(page, '#ogBoardIn .tcard .th[data-t="' + T1 + '"]');
      const lapsed = await refuse('#ogList [data-op="team-act"][data-act-name="dismiss-lapse"]');
      await press(page, '#ogList [data-op="team-act"][data-act-name="leader"]');
      await page.waitForFunction(() => !!document.querySelector("#ogActRows [data-v]"), { timeout: 8000 }).catch(() => {});
      await press(page, "#ogActRows [data-v]");
      await confirmAct(page);
      return { added, line, lapsed, leader: M.leader || [], changed: await saidNow(page), errors };
    }, (M) => { const teams = M.teams, ask = M.ask;
      M.lapsed = [{ lapse: LAPSE, at: "2026-12-10", to: pid(1), name: "Person 001" }, { lapse: "7e".repeat(16), at: "2026-12-10", coadmin: REF("5f") }];
      M.teams = () => teams().map((t) => (t.team === T1 ? Object.assign(t, { lapsed: { to: pid(1), name: "Person 001", at: Date.parse("2026-12-10") } }) : t));
      M.ask = async (route, bytes) => (/^(team|lapse)\/dismiss$/.test(route) ? { status: 409, bytes: Buffer.from(JSON.stringify({ ok: false, reason: "stale" })) } : ask(route, bytes)); });
    const told = (x, at) => x.label === "Close" && /^This computer's clock is more than five minutes out/.test(x.note) && x.buttons.join() === "Close" && x.at === at && !x.foot && x.closed;
    const f = { added: /address added on 10 Nov/.test(out.added), line: told(out.line, "og-dismiss"), lapsed: told(out.lapsed, "dismiss-lapse"),
      changed: out.leader.length === 1 && !out.changed.bub && !out.changed.foot && out.changed.live === "Waiting for Person 001 to take North over", clean: out.errors.length === 0 };
    check(Object.values(f).every(Boolean), "ad79 an address nobody signed in with is said with the day it was added, 30 days before it lapsed; the notice of a lapsed change of leader and the one under Administrators are each closed by Close, and a refusal of it is said in the bubble at that Close; a change of team leader taken says nothing on the page but the live line", { f, out });
  },
  /* What comes in while an act is being sent waits its turn: an export finished during a release of sixty leaves the running bubble with its
     count and Stop, there still after another tab was in front; the release's own refusal is said, and then the export's file. A notice's
     refusal that comes in while another tab is in front is said on the return, though the notice it was pressed on is gone. */
  async ad80(browser) {
    const LAPSE = "7c".repeat(16), file = path.join(SHELL_SCRATCH, "export", "people.xlsx"), was = process.env.STUDIO_TEST_ORG_EXPORT, go = {};
    const held = (k) => new Promise((r) => { go[k] = r; });
    process.env.STUDIO_TEST_ORG_EXPORT = file;
    let out;
    try {
      out = await orgPage(browser, 60, async (page, M, errors) => {
        const bubble = () => page.evaluate(() => { const b = document.querySelector("#ogActBub"); return b ? b.getAttribute("data-og-act") + "|" + b.innerText.replace(/\s+/g, " ") : ""; });
        const away = async () => { await page.evaluate(() => { const b = document.createElement("button"); b.setAttribute("data-act", "to-screen"); b.setAttribute("data-v", "settings"); document.body.appendChild(b); b.click(); b.remove(); }); await W(300);
          return page.evaluate(() => !document.querySelector("#main.org")); };
        const back = async () => { await press(page, '#tabs [data-act="to-admin"]'); await page.waitForFunction(() => !!document.querySelector("#main.org #ogStage"), { timeout: 8000 }).catch(() => {}); await W(400); };
        const close = async () => { await press(page, '#ogActBub [data-act="og-act-close"]'); await W(200); };
        await press(page, '#ogList [data-op="all"]'); await W(100);
        await press(page, '#ogList [data-op="bar-act"][data-act-name="release"]'); await W(200);
        await press(page, '#ogActBub [data-act="og-act-go"]'); await W(200);
        fs.mkdirSync(path.dirname(file), { recursive: true });
        await press(page, '#main [data-act="og-export"]');
        for (let i = 0; i < 80 && !fs.existsSync(file); i++) await W(50);
        await W(400);
        const during = await bubble(), left = await away();
        await back();
        const returned = await bubble();
        go.release(); await page.waitForFunction(() => { const b = document.querySelector("#ogActBub"); return !b || !!b.querySelector('.primary[data-act="og-act-close"]'); }, { timeout: 8000 }).catch(() => {});
        await W(400);
        const own = await bubble(); await close();
        const then = await saidNow(page); await close();
        const none = await bubble();
        await press(page, '#rail [data-act="og-view"][data-v="admins"]'); await W(200);
        await press(page, '#main [data-act="og-dismiss"][data-v="' + LAPSE + '"]'); await W(200);
        const left2 = await away();
        M.lapsed = []; go.dismiss(); await W(500);
        await back();
        const late = await saidNow(page), gone = !(await page.$('#main [data-act="og-dismiss"]')); await close();
        return { during, left: left && left2, returned, own, then, none, late, gone, end: await bubble(), errors };
      }, (M) => { const ask = M.ask;
        M.lapsed = [{ lapse: LAPSE, at: "2026-12-10", to: pid(1), name: "Person 001" }];
        M.refuse = (persons) => persons.length < 50;
        M.ask = async (route, bytes) => {
          if (route === "seat/free" && !go.release) await held("release");
          if (route === "lapse/dismiss") { await held("dismiss"); return { status: 409, bytes: Buffer.from(JSON.stringify({ ok: false, reason: "stale" })) }; }
          return ask(route, bytes); }; });
    } finally { fs.rmSync(file, { force: true }); if (was === undefined) delete process.env.STUDIO_TEST_ORG_EXPORT; else process.env.STUDIO_TEST_ORG_EXPORT = was; }
    const running = (b) => b.indexOf("release|") === 0 && b.includes("0 of 60 done") && b.includes("Stop after this part"), stale = /This computer's clock is more than five minutes out/;
    const f = { running: running(out.during), left: out.left, returned: running(out.returned), own: out.own.indexOf("release|") === 0 && stale.test(out.own),
      then: /^\d+ people written to people\.xlsx$/.test(out.then.note) && out.then.at === "og-export", none: out.none === "",
      late: stale.test(out.late.note) && out.gone, end: out.end === "", clean: out.errors.length === 0 };
    check(Object.values(f).every(Boolean), "ad80 what comes in while a release is being sent leaves its bubble, count and Stop, also after another tab was in front; the release's own refusal is said and then what waited; a refusal that comes in while another tab is in front is said on the return", { f, out });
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
        await press(page, '#main [data-act="og-export"]');
        await noted(page);
        const handed = await page.evaluate(() => window.__handed || null), said = await saidNow(page);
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
      said: res.said.note === "9 people written to people.xlsx" && res.said.buttons.join() === "Close" && res.said.at === "og-export" && !res.said.foot,
      refused: !!(res.notBook && res.notBook.error) && !res.notAfter && !!(res.tooBig && res.tooBig.error) && !res.bigAfter,
      written: !!res.small && !res.small.error && path.resolve(res.small.file) === path.resolve(out) && JSON.stringify(res.smallBytes) === JSON.stringify([0x50, 0x4b, 0x03, 0x04, 1, 2, 3]),
      clean: res.errors.length === 0 };
    check(Object.values(f).every(Boolean), "ad73 Export to Excel on the page writes through the shell exactly the workbook the page handed over and says it by the file's name in the bubble at the button, with Close; no workbook, or one over the shell's size, is refused and writes nothing",
      { f, said: res.said, handed: res.handed && res.handed.length, wrote: res.wrote && res.wrote.length, notBook: res.notBook, tooBig: res.tooBig && res.tooBig.error, small: res.small });
  },
  /* The other domains an invitation may be emailed to, one field: typed with commas, sent as domains for the licence shown, and what is no domain
     is refused with nothing sent. Over it, who may take a seat: everyone at the company, whose Microsoft directory's guests are said to wait for a
     team leader only while that is chosen. */
  async ad92(browser) {
    const out = await orgPage(browser, 4, async (page, M, errors) => {
      const read = () => page.evaluate(() => ({ value: (document.querySelector("#main #ogDomains") || {}).value, row: ((document.querySelector("#main [data-og-licence]") || {}).textContent || "").replace(/\u00a0/g, " "),
        said: ((document.querySelector("#main [data-domains-refused]") || {}).textContent || "").replace(/\u00a0/g, " ") }));
      const type = async (v) => { await page.evaluate((v) => { const f = document.querySelector("#main #ogDomains"); f.value = v; f.dispatchEvent(new Event("input", { bubbles: true })); f.dispatchEvent(new Event("change", { bubbles: true })); }, v); await W(700); };
      const before = await read();
      await type(" @New.Example,other.example, new.example ");
      const after = await read(), sent = (M.set || []).slice();
      await type("not a domain");
      const bad = await read(), later = (M.set || []).length, who = [];
      /* The choice is pressed; the third answer is of a company with no Microsoft directory. */
      for (const [v, directory] of [["on", true], ["off", true], ["on", false]]) {
        await page.evaluate((directory) => { window.STUDIO.licenceSwitch = async (on) => Object.assign({}, await window.STUDIO.licence(), { orgDesks: on, signinDirectory: directory }); }, directory);
        await press(page, '#main [data-og-licence] [data-act="lic-switch"][data-v="' + v + '"]'); await W(400);
        who.push(await page.evaluate(() => [(document.querySelector('#main [data-og-licence] .radio.on') || {}).textContent, (document.querySelector("#main [data-og-guests]") || {}).textContent || ""].join("|")));
      }
      return { before, after, sent, bad, later, who, errors };
    }, (M) => { M.domains = ["harbour.example"]; }, {}, { orgDesks: false, orgDesksAsk: false, signinDirectory: true });
    const f = { shown: out.before.value === "harbour.example" && /Other domains that can be invited/.test(out.before.row) && /The organisation's own domains are always allowed\./.test(out.before.row),
      sent: out.sent.length === 1 && out.sent[0][0].join() === "new.example,other.example" && /^[0-9a-f]{32}$/.test(String(out.sent[0][1])) && out.sent[0][2] === "string",
      after: out.after.value === "new.example, other.example" && out.after.said === "",
      refused: out.later === 1 && /Write domains such as example\.com/.test(out.bad.said) && out.bad.value === "not a domain", clean: out.errors.length === 0,
      who: out.who.join(" / ") === "Anyone at the company|Guests and people from other companies in the Microsoft directory get a seat once a team leader accepts them. / People a team leader adds| / Anyone at the company|" };
    check(Object.values(f).every(Boolean), "ad92 Administration's one field of other domains shows the list, sends what is typed as domains on the licence shown and keeps what is no domain at the field with why, sending nothing; over it, that guests of a Microsoft directory wait for a team leader is said only while anyone at the company may take a seat", { f, out });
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
      said: /This makes Person 004 a team leader\./.test(out.newMakes || "") && out.oldMakes === null, clean: out.errors.length === 0 };
    check(Object.values(f).every(Boolean), "ad74 Change team leader on the page sends make for someone who leads no team, saying so in the bubble, and not for a team leader", { f, out });
  },
  /* Release seat on a team leader says, as Remove from licence does, which teams are left with no team leader, for one person and for several; for
     someone who leads none it says nothing of it. */
  async ad102(browser) {
    const out = await orgPage(browser, 8, async (page, M, errors) => {
      const words = () => page.evaluate(() => { const b = document.querySelector("#ogActBub"); return b ? b.innerText.replace(/\s+/g, " ") : ""; });
      const shut = async () => { await press(page, '#ogActBub [data-act="og-act-close"]'); await W(100); };
      const one = async (id, item) => { await rowMenu(page, id, item); await W(150); const said = await words(); await shut(); return said; };
      const led = await one(pid(2), "Release seat"), none = await one(pid(4), "Release seat"), gone = await one(pid(2), "Remove from licence");
      const several = async (ids) => { await press(page, '#ogList [data-op="clear"]'); await tickRows(page, ids);
        await press(page, '#ogList [data-op="bar-act"][data-act-name="release"]'); await W(150); const said = await words(); await shut(); return said; };
      const many = await several([pid(2), pid(4)]);
      return { led, none, gone, many, sent: M.named || [], errors };
    });
    const gap = "South will have no team leader until one is chosen.", ends = "Person 002's access as team leader ends at once.",
      stops = "Until a new team leader is chosen, nobody can join the team. Members keep the catalogs they have. Without a new team leader, sharing between them may stop in time.";
    const f = { led: out.led.includes(gap + " " + ends + " " + stops) && out.led.includes("The seat is free at once"), none: !!out.none && !/team leader/.test(out.none), gone: out.gone.includes(gap),
      many: out.many.includes("The seats are free at once") && out.many.includes(gap + " " + stops) && !out.many.includes(ends), nothing: out.sent.length === 0, clean: out.errors.length === 0 };
    check(Object.values(f).every(Boolean), "ad102 Release seat names the teams a team leader leaves with no team leader, as Remove from licence does, for one person and for several, and says nothing of it for someone who leads none", { f, many: out.many, out });
  },
  /* The team's own people are named in full in every bubble that names one: to be made a team leader, to stop being one, to
     join a team and to leave one. */
  async ad95(browser) {
    const T1 = team(0x70), T2 = team(0x71);
    const out = await orgPage(browser, 8, async (page, M, errors) => {
      const read = async (id, item, pick) => {
        await rowMenu(page, id, item); await W(150);
        if (pick) await pickTeamRow(page, pick);
        const said = await page.evaluate(() => { const b = document.querySelector("#ogActBub"); return b ? b.innerText.replace(/\s+/g, " ") : ""; });
        await press(page, '#ogActBub [data-act="og-act-close"]'); await W(100);
        return said;
      };
      const make = await read(pid(4), "Make team leader"), stop = await read(pid(6), "Remove as team leader"), add = await read(pid(8), "Add to a team", T1);
      const led = await read(pid(2), "Remove as team leader");
      await toTeam(page, pid(4), T2);
      const off = await read(pid(4), "Remove from South");
      return { make, stop, led, add, off, errors };
    }, (M) => { M.people.find((x) => x.person === pid(8)).teams = []; const ask = M.ask; M.ask = async (route, bytes) => { const r = await ask(route, bytes); if (route !== "org/teams") return r;
      const o = JSON.parse(r.bytes.toString("utf8")); o.leaders.push(pid(6)); return { status: r.status, bytes: Buffer.from(JSON.stringify(o)) }; }; });
    const ends = "access as team leader ends at once. Until a new team leader is chosen, nobody can join the team. Members keep the catalogs they have. Without a new team leader, sharing between them may stop in time.";
    const f = { make: out.make.includes("Person 004 can then be given teams to lead."), stop: out.stop.includes("Person 006 leads no team, so no team is affected.") && !out.stop.includes(ends),
      led: out.led.includes("South will have no team leader until one is chosen. Person 002's " + ends) && out.led.includes("They stay on the licence and on the teams they are a member of."),
      add: out.add.includes("Person 008 gets North's catalogs once Owner Ash's Studio lets them in."), off: out.off.includes("Person 004 stays on the licence and keeps the seat.")
        && out.off.includes("once Person 002's Studio takes them off."), clean: out.errors.length === 0 };
    check(Object.values(f).every(Boolean), "ad95 the bubbles that make or remove a team leader, add to a team and remove from one name the person in full", { f, out });
  },
  /* A removal says where it was pressed, under a heading naming the removed person, which waiting addresses went with it and which co-administrators that person added still stand,
     a line each; one with neither says nothing. */
  async ad99(browser) {
    const out = await orgPage(browser, 6, async (page, M, errors) => {
      const remove = async (id, withdrawn, standing) => {
        Object.assign(M, { withdrawn, standing });
        await rowMenu(page, id, "Remove as co-administrator"); await W(150);
        await confirmAct(page);
        const said = await page.evaluate(() => { const b = document.querySelector("#ogActBub"); return b ? [b.getAttribute("data-og-act"), (b.querySelector("h3") || {}).textContent || ""].concat(Array.from(b.querySelectorAll("[data-og-act-said]"), (p) => p.textContent)).join("|") : ""; });
        if (said) { await press(page, '#ogActBub [data-act="og-act-close"]'); await W(100); }
        return said;
      };
      const both = await remove(pid(3), 2, 1), stand = await remove(pid(4), 0, 3), none = await remove(pid(5), 0, 0);
      return { both, stand, none, sent: M.admin.length, errors };
    }, (M) => { for (const i of [3, 4, 5]) M.coadmins.push({ person: pid(i), name: "Person 00" + i, since: "2026-12-01" }); });
    const gone = (who) => "Co-administrator addresses added by " + who + " and not yet used to sign in were removed too:\u00a0";
    const still = (who) => "Co-administrators added by " + who + " who still administer the licence:\u00a0";
    const f = { both: out.both === "note|Co-administrator removed: Person 003|" + gone("Person 003") + "2.|" + still("Person 003") + "1.", stand: out.stand === "note|Co-administrator removed: Person 004|" + still("Person 004") + "3.",
      none: out.none === "", sent: out.sent === 3, clean: out.errors.length === 0 };
    check(Object.values(f).every(Boolean), "ad99 removing a co-administrator says where it was pressed how many addresses they had added went too and how many co-administrators they added still administer, a line each, and nothing where neither", { f, out });
  },
  /* Another account on this Studio: while the page reads again, it shows nothing it read for the one before. */
  async ad75(browser) {
    const out = await orgPage(browser, 6, async (page, M, errors) => {
      const before = await page.evaluate(() => /Person 003/.test(document.querySelector("#main").textContent));
      M.hold = true;
      await page.evaluate(() => { window.__licNow = { accountName: "Another Account" }; if (window.__licChanged) window.__licChanged(); });
      await W(500);
      await page.evaluate(() => { const a = document.querySelector('#tabs [data-act="to-admin"]'); if (a) { a.click(); return; }
        document.querySelector("#btnMenu").click(); const m = document.querySelector('#menuList [data-act="to-admin"]'); if (m) m.click(); });
      await W(800);
      await press(page, '#rail [data-act="og-view"][data-v="people"]'); await W(500);
      const shown = await page.evaluate(() => ({ names: /Person 0\d\d|Owner Ash/.test(document.body.textContent), rows: document.querySelectorAll("#ogList [data-op-row]").length,
        page: !!document.querySelector("#main.org") }));
      return { before, shown, errors };
    });
    const f = { read: out.before === true, gone: out.shown.names === false && out.shown.rows === 0, page: out.shown.page === true, clean: out.errors.length === 0 };
    check(Object.values(f).every(Boolean), "ad75 under another account the page shows none of the names read for the one before while it reads again", { f, out });
  },
  /* The acts on one person from their row's menu, through the real shell: each sends that person, on the licence shown, and no one else. */
  async ad76(browser) {
    const L = OWNED[0].licence, CO = pid(3), NEW = pid(5);
    const out = await orgPage(browser, 8, async (page, M, errors) => {
      const add = await rowAct(page, NEW, "Make co-administrator"), afterAdd = M.admin.slice();
      const transfer = await rowAct(page, CO, "Transfer ownership to them"), afterTransfer = M.admin.slice();
      const remove = await rowAct(page, CO, "Remove as co-administrator");
      return { add, transfer, remove, afterAdd, afterTransfer, admin: M.admin.slice(), errors };
    }, (M) => { M.coadmins = [{ person: CO, name: "Person 003", address: "p3@example.test", since: "2026-12-01" }]; });
    const one = (list, route, who) => list.length === 1 && list[0][0] === route && list[0][1] === who && list[0][2] === L;
    const f = { add: out.add.hit && one(out.afterAdd, "coadmin/add", NEW),
      transfer: out.transfer.hit && one(out.afterTransfer.slice(1), "owner/transfer", CO),
      remove: out.remove.hit && one(out.admin.slice(2), "coadmin/remove", CO),
      clean: out.errors.length === 0 };
    check(Object.values(f).every(Boolean), "ad76 Make co-administrator, Transfer ownership to them and Remove as co-administrator, each from a person's row, send that person"
      + " alone on the licence shown", { f, out });
  },
  /* Remove from licence on a team leader, one other and the owner: exactly the two are sent; the answer says a team leader went, so both lists are
     read again, and neither is listed after. */
  /* Enter on a person's row opens the person and acts on no one. */
  async ad96() {
    const C = await import(pathToFileURL(path.join(ROOT, "src", "licence-client.mjs")).href);
    const Q = await import(pathToFileURL(path.join(ROOT, "service", "licence", "requests.mjs")).href);
    const keys = crypto.generateKeyPairSync("ed25519"), REF1 = "ab".repeat(16);
    const open = { privateKey: keys.privateKey, public: keys.publicKey.export({ format: "der", type: "spki" }).subarray(-32).toString("hex"), licence: REF1 };
    const sent = [];
    let reply = { ok: true, request: { asked: 1, ends: 2, mail: "sent" } };
    const ask = async (route, bytes) => { sent.push({ route, body: JSON.parse(Buffer.from(bytes).toString("utf8")) });
      return { status: reply.ok ? 200 : 409, bytes: Buffer.from(JSON.stringify(reply)) }; };
    const asked = C.requestOwnership ? await C.requestOwnership(ask, open, "pl", 1_800_000_000_000) : null;
    const b = sent[0] ? sent[0].body : {};
    /* seat/list's away and request, each kept only whole. */
    const listed = async (more) => { reply = Object.assign({ ok: true, seats: [], counts: { held: 1, of: 5 }, as: "coadmin", coadmins: [], lapsed: [] }, more); return C.seatList(ask, open, 1_800_000_000_002); };
    const AWAY = { since: "2026-10-01", days: 60 }, REQ = { by: ADA, name: "Ada Lark", address: "ada@example.test", you: true, asked: "2026-12-01", ends: "2026-12-08", mail: "sent" };
    const whole = await listed({ away: AWAY, request: REQ }), bad = await listed({ away: { since: "x", days: 60 }, request: Object.assign({}, REQ, { ends: "soon" }) });
    /* What came of a request, kept with the sign-in and forgotten by an answer that names none. */
    const T1 = { note: REF("8a"), licence: REF1, org: "Harbour Ltd", kind: "passed", name: "Ada Lark", address: "ada@example.test", at: "2026-12-08", pays: true };
    const kept = C.keepWho({}, { ok: true, told: [T1, Object.assign({}, T1, { note: "short" }), Object.assign({}, T1, { kind: "other" }), Object.assign({}, T1, { at: 5 })] }).signinTold;
    const gone = C.keepWho({ signinTold: [T1] }, { ok: true });
    reply = { ok: false, reason: "removed", told: [T1] };
    const refusedTold = C.toldKept ? C.toldKept((await C.signIn(ask, open, "microsoft", "a.b.c", 1_800_000_000_003, "5a".repeat(32))).told) : null;
    const f = {
      sent: !!sent[0] && sent[0].route === "owner/request" && JSON.stringify(Object.keys(b).sort()) === '["lang","lead","licence","sig","t"]' && b.licence === REF1 && b.lang === "pl"
        && crypto.verify(null, Buffer.from(Q.ownerRequestBytes(b)), keys.publicKey, Buffer.from(String(b.sig), "hex")),
      answered: !!asked && asked.ok === true && asked.request.mail === "sent",
      whole: JSON.stringify([whole.away, whole.request]) === JSON.stringify([AWAY, REQ]),
      bad: bad.ok === true && !("away" in bad) && !("request" in bad),
      told: JSON.stringify(kept) === JSON.stringify([T1]) && !("signinTold" in gone) && JSON.stringify(refusedTold) === JSON.stringify([T1]),
    };
    check(Object.values(f).every(Boolean), "ad96 the client signs the request for an absent owner's ownership over requests.mjs's bytes with the licence named"
      + " and the email's language, and keeps seat/list's away and request and what came of a request only whole", { f, b, whole, bad, kept });
  },
  async ad97(browser) {
    const L = OWNED[0].licence, ME = pid(3), AWAY = { since: "2026-10-01", days: 60 }, NOTE = REF("8a");
    const REQ = { by: ME, name: "Person 003", address: "p3@example.test", you: true, asked: "2026-12-01", ends: "2026-12-08", mail: "sent" };
    const prep = (frame) => (M) => { M.coadmins = [{ person: ME, name: "Person 003", address: "p3@example.test", since: "2026-11-01" }]; M.frame = Object.assign({ as: "coadmin", you: ME }, frame); };
    const head = (page) => page.evaluate(() => { const b = document.querySelector("[data-og-away]"); return b ? b.innerText.replace(/\s+/g, " ").trim() : ""; });
    const admins = async (page) => { await press(page, '#rail [data-act="og-view"][data-v="admins"]'); await W(250); };
    const bubble = (page) => page.evaluate(() => { const b = document.querySelector("#ogActBub"); return b ? b.innerText.replace(/\s+/g, " ").trim() : ""; });
    const out = await orgPage(browser, 6, async (page, M, errors, api) => {
      const need = await page.evaluate(() => Array.from(document.querySelectorAll('#rail [data-act="og-need"]')).map((x) => x.innerText.replace(/\s+/g, " ").trim()));
      await admins(page);
      const away = await head(page);
      await press(page, '[data-og-away] [data-act="og-act"]'); await W(200);
      const said = await bubble(page);
      await press(page, '#ogActBub .tour-skip'); await W(150);
      const stopped = { bub: await bubble(page), sent: M.requests.length };
      M.requestNo = "asked";
      await press(page, '[data-og-away] [data-act="og-act"]'); await W(150); await confirmAct(page);
      const refused = await bubble(page);
      await press(page, '#ogActBub [data-act="og-act-close"]'); M.requestNo = "transfer";
      await press(page, '[data-og-away] [data-act="og-act"]'); await W(150); await confirmAct(page);
      const moving = await bubble(page);
      await press(page, '#ogActBub [data-act="og-act-close"]'); M.requestNo = "";
      await press(page, '[data-og-away] [data-act="og-act"]'); await W(150); await confirmAct(page);
      const after = await head(page), bubAfter = await bubble(page), button = await page.evaluate(() => !!document.querySelector('[data-og-away] [data-act="og-act"]'));
      /* The same through the shell: what came of a request, by its licence's name, and closed by Done at the service. */
      const told = (await api.licence()).told, closed = await api.licenceToldClose(NOTE), left = (await api.licence()).told;
      return { need, away, said, stopped, refused, moving, after, bubAfter, button, requests: M.requests, told, closed: !!closed && !closed.error, left, dismissed: M.dismissed, errors };
    }, (M) => { prep({ away: AWAY })(M); M.request = REQ; }, { signinTold: [{ note: NOTE, licence: L, org: "Harbour Ltd", kind: "passed", name: "Ada Lark", address: null, at: "2026-12-08" }, { note: REF("8c"), licence: REF("9d"), org: "Quay Ltd", kind: "passed", name: "Bo", address: null, at: "2026-12-08", pays: true }] });
    const other = await orgPage(browser, 6, async (page) => { await admins(page); return { head: await head(page), button: await page.evaluate(() => !!document.querySelector('[data-og-away] [data-act="og-act"]')) }; },
      prep({ away: AWAY, request: Object.assign({}, REQ, { by: pid(4), name: "Person 004", you: false, mail: "sent" }) }));
    /* While the email is still to go no day is named. */
    const unsent = await orgPage(browser, 6, async (page) => { await admins(page); return head(page); }, prep({ away: AWAY, request: Object.assign({}, REQ, { mail: "failed" }) }));
    const owner = await orgPage(browser, 6, async (page) => { await admins(page); return head(page); });
    /* What came of it, said once at the start until Done, which closes it at the service. */
    const start = {};
    for (const kind of ["asked", "ended", "passed", "became"]) for (const pl of [false, true]) {
      const asked = [], note = REF((pl ? "b" : "a") + kind.length + kind.charCodeAt(0).toString(16)).slice(0, 32), b = await boot(browser, { pl, lic: { told: [{ note, licence: L, kind, name: "Ada Lark", address: null, at: "2026-12-08", org: "Harbour Ltd", admin: true }] }, via: ["licenceToldClose"],
        before: async (pg) => { await pg.exposeFunction("__viaShell", (k, ...a) => { asked.push([k, ...a]); return { told: [] }; }); } });
      const said = await b.page.evaluate(() => { const e = document.querySelector("#sLeft"); return e ? e.querySelector("p").textContent : ""; });
      await press(b.page, '#sLeft [data-act="left-done"]'); await W(200);
      start[kind + (pl ? ".pl" : "")] = { note, said, gone: await b.page.evaluate(() => !document.querySelector("#sLeft")), asked, errors: b.errors };
      await b.page.close();
    }
    /* To one who no longer administers the licence and still pays for it, also where a refused sign-in's answer told it. */
    for (const by of ["signin", "key"]) {
      const b = await boot(browser, { lic: Object.assign({ by, told: [{ note: REF("8d"), licence: L, kind: "passed", name: "Ada Lark", address: null, at: "2026-12-08", org: "Harbour Ltd", pays: true }] }, by === "key" ? { licence: { status: "none" }, provider: null } : {}) });
      start["left." + by] = await b.page.evaluate(() => { const e = document.querySelector("#sLeft"); return e ? e.querySelector("p").textContent : ""; }); await b.page.close();
    }
    const S = (k, ...w) => w.every((x) => start[k].said.replace(/\u00a0/g, " ").includes(x)) && start[k].gone && JSON.stringify(start[k].asked) === JSON.stringify([["licenceToldClose", start[k].note]]) && !start[k].errors.length;
    const f = {
      need: out.need.length === 1 && /^Ownership owner away$/.test(out.need[0]),
      away: /The owner has not signed in for 60 days/.test(out.away) && /Request ownership/.test(out.away),
      said: /Request ownership of Harbour Ltd/.test(out.said) && /Owner Ash . last signed in 1/.test(out.said) && /Owner Ash is emailed now\. Unless they sign in within 7 days, ownership transfers to you\./.test(out.said)
        && /7 days, ownership transfers to you\. Cancel Confirm$/.test(out.said),
      stopped: out.stopped.bub === "" && out.stopped.sent === 0,
      refused: /Another co-administrator has already asked for ownership, so nothing was requested\./.test(out.refused),
      moving: /A transfer of ownership is already open, so nothing was requested\./.test(out.moving),
      unsent: /asked for ownership on 1/.test(unsent) && /may not have been sent, so the 7 days have not started/.test(unsent) && !/passes to/.test(unsent),
      startLeft: ["signin", "key"].every((by) => /passed to Ada Lark/.test(start["left." + by]) && /still pays for the licence/.test(start["left." + by]) && !/now a co-administrator/.test(start["left." + by])),
      sent: out.requests.length === 3 && out.requests.every((r) => r.licence === L && r.lang === "en" && !("idToken" in r)),
      after: /This account asked for ownership on 1/.test(out.after) && /The owner was emailed\./.test(out.after) && out.bubAfter === "" && out.button === false,
      told: JSON.stringify(out.told) === JSON.stringify([{ note: NOTE, licence: L, org: "Harbour Ltd", kind: "passed", name: "Ada Lark", address: null, at: "2026-12-08", admin: true }, { note: REF("8c"), licence: REF("9d"), org: "Quay Ltd", kind: "passed", name: "Bo", address: null, at: "2026-12-08", pays: true }])
        && out.closed && out.left.length === 1
        && JSON.stringify(out.dismissed) === JSON.stringify([[NOTE, L]]),
      other: /Person 004 asked for ownership on 1/.test(other.head) && /The owner was emailed/.test(other.head) && !other.button,
      owner: owner === "",
      startAsked: S("asked", "Ada Lark", "Harbour Ltd", "the request has ended") && S("asked.pl", "Od: Ada Lark.", "Harbour Ltd", "prośba wygasła"),
      startEnded: S("ended", "The owner has signed in", "Harbour Ltd") && S("ended.pl", "Właściciel się zalogował", "Harbour Ltd"),
      startPassed: S("passed", "passed to Ada Lark", "now a co-administrator") && S("passed.pl", "Ada Lark ma własność licencji Harbour Ltd od", "współadministratorem"),
      startBecame: S("became", "This account has owned", "Harbour Ltd") && S("became.pl", "To konto ma własność", "Harbour Ltd"),
      clean: out.errors.length === 0,
    };
    check(Object.values(f).every(Boolean), "ad97 an owner who does not sign in is shown to a co-administrator alone, with Request ownership: Cancel sends nothing, a refusal has its own"
      + " sentence, the request stands with its day and its email and takes no second press; what came of it is said at the start once, and Done closes it at the service; English and Polish", { f, start: f.startAsked && f.startPassed && f.startLeft ? null : start, out, other, unsent });
  },
  /* Whose figures team leaders see, as the shell keeps and answers it. */
  async ad100() {
    const out = await orgShell(async (ask, O, put) => {
      let lead = "", said = {}, held = null;
      const sent = [], res = (status, body) => ({ status, bytes: Buffer.from(JSON.stringify(body)) });
      O.ask = async (route, bytes) => {
        const b = JSON.parse(Buffer.from(bytes).toString("utf8"));
        lead = b.lead || lead;
        if (route === "check") { const a = res(200, Object.assign({ ok: true, administers: OWNED }, said)); if (held) { held.asked(); await held.go; } return a; }
        if (route === "licence/set") { sent.push([b.statsPeople, b.licence, typeof b.sig]); return said.no ? res(409, { ok: false, reason: said.no }) : res(200, { ok: true, statsPeople: b.statsPeople }); }
        if (route === "seat/list") return res(200, { ok: true, seats: [], counts: { held: 1, of: 2 } });
        return res(404, { ok: false, reason: "none" });
      };
      const now = async () => (await ask("studio:licence")).statsPeople;
      O.check = true;
      put({ licenceRef: REF("1a") });
      await ask("studio:licence-seats");
      put({ licenceRef: REF("1a"), lead });
      const got = { never: await now() };
      for (const [k, v] of [["read", { statsPeople: true }], ["silent", {}], ["off", { statsPeople: false }]]) {
        said = v;
        await ask("studio:licence-check");
        got[k] = await now();
      }
      said = {};
      got.changed = (await ask("studio:licence-stats-people", true, REF("1a"))).statsPeople;
      got.kept = await now();
      said = { no: "stale" };
      got.refused = !!(await ask("studio:licence-stats-people", false, REF("1a"))).error;
      got.stood = await now();
      /* A licence administered from here on which this person holds no seat. */
      said = {};
      put({ licenceRef: REF("2b"), lead, statsPeople: false });
      got.other = (await ask("studio:licence-stats-people", true, REF("1a"))).statsPeople;
      got.mine = await now();
      /* A check answered before the choice and landing after it. */
      put({ licenceRef: REF("1a"), lead, statsPeople: false });
      said = { statsPeople: false };
      let go = null;
      const asked = new Promise((r) => { held = { asked: r }; });
      held.go = new Promise((r) => { go = r; });
      const check1 = ask("studio:licence-check");
      await asked;
      said = {}; held = null;
      await ask("studio:licence-stats-people", true, REF("1a"));
      go(); await check1;
      got.raced = await now();
      said = { statsPeople: false };
      await ask("studio:licence-check");
      got.next = await now();
      said = {};
      /* An owner on a trial, who lists no licence to administer. */
      put({ licenceRef: REF("1a"), lead, signinOwner: true, signinAdministers: [], adminLicence: "" });
      got.trial = (await ask("studio:licence-stats-people", true)).statsPeople;
      got.tried = await now();
      /* Neither owner nor co-administrator: nothing is sent. */
      put({ licenceRef: REF("1a"), lead, signinOwner: false, signinAdministers: [] });
      got.nobody = !!(await ask("studio:licence-stats-people", true)).error;
      /* The directory's administrator, signed in with a seat, then by the administrator's card with none. */
      put({ licenceRef: REF("1a"), lead, signinOwner: false, signinAdministers: DIRECTORY, statsPeople: true });
      got.directory = (await ask("studio:licence-stats-people", false, REF("1a"))).statsPeople;
      got.seated = await now();
      put({ by: "admin", lead, adminCard: { licence: REF("1a"), org: "Harbour Ltd", seats: { held: 1, of: 2 } } });
      got.card = (await ask("studio:licence-stats-people", true, REF("1a"))).statsPeople;
      return { got, sent };
    });
    const want = { never: false, read: true, silent: true, off: false, changed: true, kept: true, refused: true, stood: true, other: true, mine: false, raced: true, next: false, trial: true, tried: true, nobody: true, directory: false, seated: false, card: true };
    check(JSON.stringify(out.got) === JSON.stringify(want) && out.sent.length === 7 && out.sent.every((x) => x[1] === REF("1a") && x[2] === "string"),
      "ad100 the shell answers whose figures team leaders see as its check last read it, the whole team only where it never did, and keeps a change made"
      + " here for the licence its person sits on alone, over a check that began before it", out);
  },
  /* The control in Administration, People. */
  async ad101(browser) {
    const run = (frame, pl, state) => orgPage(browser, 4, async (page, M, errors) => {
      const read = () => page.evaluate(() => {
        const t = (e) => (e ? e.textContent.replace(/\u00a0/g, " ").trim() : ""), box = document.querySelector("#main [data-og-licence]");
        const row = document.querySelector("#main [data-og-stats]"), lbl = row ? row.previousElementSibling : null;
        const radios = row ? Array.from(row.querySelectorAll('[role="radio"]')) : [];
        return { label: t(lbl), words: radios.map(t), on: radios.filter((r) => r.getAttribute("aria-checked") === "true").map(t).join(), under: !!box && !!row && box.contains(row) && box.firstElementChild !== lbl, said: t(document.querySelector("#main [data-stats-refused]")) };
      });
      const pick = async (v) => { await press(page, '#main [data-og-stats] [data-act="og-stats"][data-v="' + v + '"]'); await W(600); return read(); };
      const before = await read();
      if (!before.words.length) return { before, sent: M.stats || [], errors };
      const off = await pick("off");
      M.statsNo = "stale";
      const refused = await pick("on");
      M.statsNo = null;
      const back = await pick("on");
      return { before, off, refused, back, sent: M.stats || [], errors };
    }, (M) => { M.frame = frame; }, state || {}, pl ? { __pl: true } : {});
    const en = await run({ statsPeople: true }), pl = await run({ as: "coadmin", statsPeople: true }, true),
      dir = await run({ as: "directory", statsPeople: true }, false, { signinOwner: false, signinAdministers: DIRECTORY });
    const at = (o, label, words) => o.before.label === label && o.before.words.join("|") === words.join("|") && o.before.on === words[0] && o.before.under && o.before.said === ""
      && !!o.off && o.off.on === words[1] && o.off.said === "" && o.refused.on === words[1] && o.refused.said !== "" && o.back.on === words[0] && o.back.said === ""
      && o.sent.map((x) => x[0]).join() === "false,true,true" && o.sent.every((x) => /^[0-9a-f]{16,32}$/.test(String(x[1])) && x[2] === "string") && o.errors.length === 0;
    const f = { en: at(en, "Statistics team leaders see", ["Whole team and each person", "Whole team only"]), refused: !!en.refused && en.refused.said === SAID_EN.stale,
      pl: at(pl, "Statystyki dla liderów zespołów", ["Cały zespół i każda osoba", "Tylko cały zespół"]), polish: !!pl.refused && pl.refused.said === plOf(SAID_EN.stale),
      directory: at(dir, "Statistics team leaders see", ["Whole team and each person", "Whole team only"]) };
    check(Object.values(f).every(Boolean), "ad101 under Who may take a seat the owner and a co-administrator choose whose statistics team leaders see, a refused change stands as it was"
      + " with why under it, the directory's administrator chooses as they do, English and Polish", { f, en, pl, dir });
  },
  async ad98(browser) {
    const { page, errors } = await boot(browser, {});
    const N = 5000;
    /* The team page's list of who keeps a seat, by the class its drawing gives it (ui/team-page.js tpReductionHtml). */
    const named = fs.readFileSync(path.join(ROOT, "ui", "team-page.js"), "utf8").includes('<div class="tp-hits tp-stay">');
    const out = await page.evaluate(async (N) => {
      const two = () => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok)));
      const host = document.querySelector("#main");
      host.innerHTML = '<div class="tp-hits tp-stay">' + Array.from({ length: N }, (_, i) => '<div class="wrow"><div class="t"><b>Person ' + i + "</b><small>p" + i + "@example.test</small></div></div>").join("") + "</div>";
      await two();
      const rows = host.querySelectorAll(".wrow"), seen = (r) => r.querySelector("b").checkVisibility({ contentVisibilityAuto: true });
      const first = seen(rows[0]), far = seen(rows[N - 1]);
      rows[N - 1].scrollIntoView(); await two(); await two();
      const reached = seen(rows[N - 1]), text = rows[N - 1].textContent;
      host.innerHTML = "";
      return { first, far, reached, text };
    }, N);
    await page.close();
    check(named && out.first === true && out.far === false && out.reached === true && out.text.includes("Person 4999") && errors.length === 0,
      "ad98 of 5,000 rows on who keeps a seat only those in sight are drawn, and the last is drawn when scrolled to: " + JSON.stringify({ named, out, errors }));
  },
  async ad88(browser) {
    const { page, errors } = await boot(browser, {});
    const N = 10000, f = {}, seen = {};
    await page.evaluate((N) => {
      const box = document.createElement("div");
      box.style.cssText = "position:fixed;left:0;top:0;z-index:9999;width:900px;height:600px;background:var(--panel)";
      document.body.appendChild(box);
      const id = (i) => i.toString(16).padStart(32, "0");
      const people = Array.from({ length: N }, (_, i) => ({ person: id(i), name: "Person " + i, address: "p" + i + "@example.test", proved: "2026-11-02", seat: "held", teams: [] }));
      window.__list = () => window.orgPeople.draw(box, { org: { teams: [], leaders: [], coadmins: [], owner: id(0), you: id(0) }, people, today: "2026-11-05" });
    }, N);
    const read = (at) => page.evaluate(async (at) => {
      const sc = document.querySelector("[data-op-list]"), tick = () => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok)));
      if (at != null) { sc.scrollTop = at * (sc.scrollHeight - sc.clientHeight); await tick(); }
      const v = sc.getBoundingClientRect(), hand = document.activeElement && document.activeElement.closest(".op-rw");
      const rows = Array.from(sc.querySelectorAll(".op-rw")).map((e) => { const r = e.getBoundingClientRect(); return { i: +e.getAttribute("aria-rowindex") - 2, t: r.top - v.top, b: r.bottom - v.top, line: e.querySelector(".op-r1").getBoundingClientRect().height, open: e.classList.contains("open") }; })
        .sort((a, b) => a.i - b.i).filter((r) => r.b > 0 && r.t < sc.clientHeight);
      return { rows, vh: sc.clientHeight, all: sc.scrollHeight, hand: hand ? { i: +hand.getAttribute("aria-rowindex") - 2, t: hand.getBoundingClientRect().top - v.top, b: hand.getBoundingClientRect().bottom - v.top } : null };
    }, at);
    const whole = (r, h) => r.rows.length >= Math.floor(r.vh / h) && r.rows[0].t <= 0.5 && r.rows[r.rows.length - 1].b >= r.vh - 0.5
      && r.rows.every((x, k) => Math.abs(x.b - x.t - h) < 0.6 && Math.abs(x.line - (h - 1)) < 0.6 && (!k || (x.i === r.rows[k - 1].i + 1 && Math.abs(x.t - r.rows[k - 1].b) < 0.6)));
    const inSight = (r) => !!r.hand && r.hand.t >= -0.5 && r.hand.b <= r.vh + 0.5;
    for (const [d, h] of [["comfortable", 43], ["compact", 33], ["comfortable", 43]]) {
      await page.evaluate((d) => { const b = document.createElement("button"); b.setAttribute("data-act", "set-density"); b.setAttribute("data-v", d); document.body.appendChild(b); b.click(); b.remove(); }, d);
      await W(200);
      await page.evaluate(() => window.__list()); await W(150);
      const top = await read(0), mid = await read(0.5), end = await read(1);
      const at = { top: whole(top, h) && top.rows[0].i === 0, mid: whole(mid, h) && Math.abs(mid.rows[0].i - Math.floor(0.5 * (N * h - mid.vh) / h)) <= 1,
        end: whole(end, h) && end.rows[end.rows.length - 1].i === N - 1, all: Math.abs(end.all - N * h) <= 1 };
      await read(0);
      await page.evaluate(() => document.querySelector(".op-rw").focus());
      await page.keyboard.press("End"); await W(120);
      const last = await read(null);
      await page.keyboard.press("PageUp"); await W(120);
      const up = await read(null);
      at.endKey = inSight(last) && last.hand.i === N - 1;
      at.pageUp = inSight(up) && up.hand.i === N - 1 - (Math.floor(up.vh / h) - 1);
      await page.keyboard.press("Enter"); await W(200);
      const opened = await read(null), k = opened.rows.findIndex((x) => x.open);
      at.opened = k >= 0 && opened.rows[k].b - opened.rows[k].t > h + 20 && (k + 1 >= opened.rows.length || Math.abs(opened.rows[k + 1].t - opened.rows[k].b) < 0.6);
      await page.keyboard.press("Enter"); await W(150);
      f[d + (f[d] ? " again" : "")] = Object.values(at).every(Boolean);
      seen[d] = { at, first: top.rows.slice(0, 2), end: end.rows.slice(-1), all: end.all, last: last.hand, up: up.hand, k };
    }
    f.clean = errors.length === 0; seen.errors = errors;
    await page.close();
    check(Object.values(f).every(Boolean), "ad88 a list of 10,000 people takes its row height from Settings' Density, with none missing at the top, the middle and the end, the row in hand"
      + " in sight after End and Page Up, and an opened row's card over no other row", { f, seen });
  },
  async ad77(browser) {
    const ID = pid(4);
    const out = await orgPage(browser, 8, async (page, M, errors) => {
      await page.evaluate((id) => window.orgPeople.show(id), ID);
      await W(80);
      const before = M.sent.length;
      const at = await page.evaluate((id) => { const r = document.querySelector('#ogList [data-op-row][data-id="' + id + '"]'); if (r) r.focus(); return !!r; }, ID);
      await page.keyboard.press("Enter");
      await W(400);
      const key = { sent: M.sent.slice(before), bubble: await page.evaluate(() => !!document.querySelector("#ogActBub")) };
      return { at, key, named: M.named || [], admin: M.admin.slice(), leader: M.leader || [], errors };
    });
    const f = { pressed: out.at, key: out.key.sent.every((r) => r === "org/teams" || r === "org/people") && !out.key.bubble,
      nobody: out.named.length === 0 && out.admin.length === 0 && out.leader.length === 0, clean: out.errors.length === 0 };
    check(Object.values(f).every(Boolean), "ad77 Enter on a person's row releases, removes, signs out and changes no one, and opens no act's bubble", { f, out });
  },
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

/* SIGN OUT EVERYWHERE THROUGH THE SHELL ITSELF (ad43, ad46): shell/main.js under a stand-in Electron, as tests/sign-in.mjs loads it, from a
   scratch copy of the tree whose src/licence-client.mjs takes the directory's two ways, the provider and seat/list from this file
   (globalThis.__adDirectory), asks the organisation's routes through globalThis.__adOrg, and is the real client in all else. No window and no network: Electron's net records and refuses. */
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
/* The licence service's own "no answer", after which nothing is known of the part (shell/main.js NO_ANSWER). */
const NO_ANSWER = new Set(["unreached", "fault"]);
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
    "export const signOutDirectoryFlow = (...a) => D().signOutDirectoryFlow(...a);",
    /* The organisation's reads and acts: the real client's, asking through globalThis.__adOrg.ask where a leg sets one (orgShell). */
    'import * as R from "./licence-client-real.mjs";', "const O = () => globalThis.__adOrg;",
    "export const orgTeams = (ask, ...a) => R.orgTeams(O() ? O().ask : ask, ...a);", "export const setInviteDomains = (ask, ...a) => R.setInviteDomains(O() ? O().ask : ask, ...a);",
    "export const orgPeople = (ask, ...a) => R.orgPeople(O() ? O().ask : ask, ...a);",
    "export const setStatsPeople = (ask, ...a) => R.setStatsPeople(O() ? O().ask : ask, ...a);",
    /* The quiet check only where a leg asks for it (O().check). */
    "export const quietCheck = (ask, ...a) => R.quietCheck(O() && O().check ? O().ask : ask, ...a);",
    "export const fetchPictures = (ask, ...a) => R.fetchPictures(O() ? O().ask : ask, ...a);",
    "export const peopleAct = (ask, ...a) => R.peopleAct(O() ? O().ask : ask, ...a);",
    "export const seatList = (ask, ...a) => (D().seatList ? D().seatList(ask, ...a) : R.seatList(O() ? O().ask : ask, ...a));",
    ...["teamLeader", "teamLeaderMaking", "makeLead", "stopLead", "dismissTeamLapse", "dismissLapse", "addCoadmin", "removeCoadmin", "transferOwner", "teamPeople", "withdrawCoadmin", "cancelTransfer", "requestOwnership"].map((f) => "export const " + f + " = (ask, ...a) => R." + f + "(O() ? O().ask : ask, ...a);"), ""].join("\n"));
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
    seatList: async () => JSON.parse(JSON.stringify(Object.assign({ ok: true }, PEOPLE.seats))),
    orgRead: [] };
  /* The organisation's reads and acts go by the real client, answered here: an act on an ordinary licence by Studio's key, kept in D.calls,
     and each read by the licence its request names, kept in D.orgRead (ad46). */
  const held = { held: DIRP.seats.counts ? DIRP.seats.counts.held : 1, of: DIRP.seats.counts ? DIRP.seats.counts.of : 1 };
  globalThis.__adOrg = { ask: async (route, bytes) => {
    const b = JSON.parse(Buffer.from(bytes).toString("utf8")), body = (o) => ({ status: 200, bytes: Buffer.from(JSON.stringify(o)) });
    if (route === "org/teams") { D.orgRead.push("org:" + b.licence);
      return body({ ok: true, as: "directory", counts: held, teams: DIRP.teams.map((t) => ({ team: t.team, name: t.name || null, lead: t.lead || null, size: t.size || 0 })) }); }
    if (route === "org/people") { D.orgRead.push("people:" + b.licence);
      return body({ ok: true, people: DIRP.seats.seats.map((x) => ({ person: x.person, name: x.name || null, address: x.address || null, seat: "held", proved: null, teams: [] })) }); }
    const persons = Array.isArray(b.persons) ? b.persons : Array.isArray(b.each) ? b.each.map((x) => x && x.person) : [];
    D.calls.push(["key", persons.join("+")]);
    return body({ ok: true, people: persons.map((person) => ({ person, did: "done" })), seats: held });
  } };
  const main = path.join(tree, "shell", "main.js"), load = Module._load;
  Module._load = function (req) {
    if (req === "electron") return stub;
    if (/studio-thread\.cjs$/.test(req)) return { call: () => Promise.resolve({}) };
    return load.apply(this, arguments);
  };
  const out = { net };
  try {
    let mod = null;
    try { dropEntry(main); mod = keyByShell(nodeRequire(main), ud); } finally { Module._load = load; }
    const ev = { senderFrame: { parent: null, url: pathToFileURL(path.join(tree, "ui", "index.html")).href }, sender: undefined };
    const ask = async (ch, ...a) => handlers[ch](ev, ...a);
    await mod.makeKey();
    const stateAt = path.join(ud, "licence-service.json"), tokenAt = path.join(ud, "signin-token.json");
    const put = (o) => { fs.rmSync(tokenAt, { force: true });
      fs.writeFileSync(stateAt, JSON.stringify(Object.assign({ by: "signin", provider: "microsoft", signinAdministers: DIRECTORY }, o))); };
    const sealNow = () => { for (const f of [tokenAt, stateAt]) { try { const s = JSON.parse(fs.readFileSync(f, "utf8")).refreshSealed; if (s) return s; } catch { /* none here */ } } return ""; };
    const ida = PEOPLE.ida.person, SHOWN = DIRECTORY[0].licence;
    /* One press of Sign out everywhere on the page, for one person on the licence shown: what the kept way and the browser's answer, if asked. */
    const press = async (kept, browser, person = ida) => {
      D.calls.length = 0; D.kept = kept || never("kept"); D.browser = browser || never("browser");
      const answer = await ask("studio:licence-people-act", "signout", [person], SHOWN), lic = await ask("studio:licence");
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
    const first = ask("studio:licence-people-act", "signout", [ida], SHOWN);
    for (let i = 0; i < 200 && !release; i++) await W(10);
    const firstCalls = D.calls.length;
    const second = await ask("studio:licence-people-act", "signout", [ida], SHOWN), secondCalls = D.calls.length - firstCalls;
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
      D.orgRead.length = 0;
      const asked = [];
      D.seatList = async (a, open) => { asked.push("seats:" + open.licence); return JSON.parse(JSON.stringify(Object.assign({ ok: true }, DIRP.seats))); };
      const seats = await ask("studio:licence-seats"), org = await ask("studio:licence-org"), people = await ask("studio:licence-people");
      const lic = await ask("studio:licence");
      return { asked: asked.concat(D.orgRead), as: seats && seats.as, seats: (seats && seats.seats || []).length, orgAs: org && org.org ? org.org.as : null,
        teams: org && org.org ? org.org.teams.length : -1, people: (people && people.people || []).length,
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
    delete globalThis.__adOrg;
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
    try { dropEntry(main); mod = keyByShell(nodeRequire(main), ud); } finally { Module._load = load; }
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
  /* Whose figures team leaders see (ad100): kept from the check, answered with the licence, and kept for this person's licence alone. */
  { mark: "stats-directory-shell", leg: "ad100", rel: "shell/main.js", line: "  if (typeof on !== \"boolean\" || !adminHere(was)) throw R.refuse(licenceSaid(\"refused\"));" },
  { mark: "stats-keep", leg: "ad100", rel: "src/licence-client.mjs", line: "  void 0;" },
  { mark: "stats-state", leg: "ad100", rel: "shell/main.js", line: "    statsPeople: false," },
  { mark: "stats-chosen", leg: "ad100", rel: "shell/main.js", line: "  return state;" },
  { mark: "stats-own", leg: "ad100", rel: "shell/main.js", line: "  writeServiceState(Object.assign({}, st, { statsPeople: on }));" },
  { mark: "seat-find-client", leg: "ad32", rel: "src/licence-client.mjs", line: "      leader: x.leader === true, coadmin: x.coadmin === true, owner: x.owner === true, you: x.you === true, code: x.code }));" },
  { mark: "coadmin-add-typed", leg: "ad32", rel: "shell/main.js", line: "    void keepTyped;" },
  { mark: "said-administrator", leg: "ad44", rel: "shell/main.js", line: "  \"administrator\": \"Nothing was changed.\"," },
  { mark: "directory-kept-same", leg: "ad43", rel: "shell/main.js", line: "  if (st.provider) {" },
  { mark: "directory-said", leg: "ad43", rel: "shell/main.js", line: "  if (a.ok !== true) throw R.refuse(licenceSaid(\"refused\"));" },
  { mark: "org-directory", leg: "ad46", rel: "shell/main.js", line: "  if (!adminHere(st)) return { st, open: null };" },
  { mark: "directory-dead-dropped", leg: "ad43", rel: "shell/main.js", line: "      void now;" },
  { mark: "directory-dead-browser", leg: "ad43", rel: "shell/main.js", line: "  if (!r && !st.refreshSealed) {" },
  { mark: "directory-browser-kept", leg: "ad43", rel: "shell/main.js", line: "    } else if (r && r.browser === true) { writeServiceState(Object.assign({}, now, { refreshSealed: \"\" })); r = null; }" },
  { mark: "signout-client-named", leg: "ad41", rel: "src/licence-client.mjs", line: "  return call(ask, \"person/signout\", { persons, lead, t, sig: signHex(open, Q.personSignoutBytes({ persons, lead, t })) });" },
  { mark: "keep-administers", leg: "ad31", rel: "src/licence-client.mjs", line: "  next.signinAdministers = a.administers;" },
  { mark: "seat-list-client-coadmins", leg: "ad31", rel: "src/licence-client.mjs", line: "      ? { coadmin: x.coadmin, added: x.added, lapses: x.lapses } : x)).filter(Boolean);" },
  { mark: "adm-tab", leg: "ad1", rel: "ui/app.js", line: "      + \"\"" },
  { mark: "team-leader-client-none", leg: "ad20", rel: "src/licence-client.mjs", line: "  if (!TEAM_RE.test(String(team)) || !PERSON_RE.test(String(to))) return { ok: false, reason: \"no-team\" };" },
  /* The directory's administrator's reads (ad46). */
  { mark: "admin-card-licence", leg: "ad46", rel: "src/licence-client.mjs", line: "  const licence = null;" },
  { mark: "admin-card-administers", leg: "ad46", rel: "shell/main.js", line: "  const c = null;" },
  { mark: "seats-card", leg: "ad46", rel: "shell/main.js", line: "  if (st.by !== \"signin\" || (st.signinOwner !== true && !admin)) return { seats: [] };" },
  { mark: "team-leader-client", leg: "ad20", rel: "src/licence-client.mjs", line: "  return call(ask, \"team/leader\", { team: String(team), to: String(to), lead, t, sig: \"00\".repeat(64) });" },
  /* A licence whose owner was erased (ad49): what the client and the shell carry of the refusal and the lines. */
  { mark: "client-owned-name", leg: "ad49", rel: "src/licence-client.mjs", line: "  void 0;" },
  { mark: "seat-list-client-notes", leg: "ad49", rel: "src/licence-client.mjs", line: "      address: null }));" },
  { mark: "take-owned-said", leg: "ad49", rel: "shell/main.js", line: "    void by;" },
  /* An owner who does not sign in (ad96): the request's body, and what the client keeps of it. */
  { mark: "owner-request-body", leg: "ad96", rel: "src/licence-client.mjs", line: "  return call(ask, \"owner/request\", Object.assign({}, b, { sig: signHex(open, Q.ownerRequestBytes(b)) }, namedLicence(open)));" },
  { mark: "seat-list-client-away", leg: "ad96", rel: "src/licence-client.mjs", line: "    address: null, you: q.you === true, asked: q.asked, ends: q.ends, mail: String(q.mail) } } : {};" },
  { mark: "told-client-keep", leg: "ad96", rel: "src/licence-client.mjs", line: "  if (told.length) next.signinTold = told;" },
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
