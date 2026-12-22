/* EVERY LIST OF ROWS ANSWERS THE ARROWS, ENTER, THE RIGHT CLICK AND THE DOUBLE CLICK ONE WAY: node tests/studio-lists-keys.mjs
 *
 * gate-kind: node
 *
 * The owner's rulings on lists: the arrows walk the rows and Enter does what a click does; the right click, the Menu key and Shift+F10
 * offer the row's acts; a double click does only the harmless main act, and nothing removes on a double click or on Enter; in a list
 * that offers a menu the everyday acts come first and a removal last under a line, and a switch shows as a checkable item.
 *
 * Headless Chrome on ui/index.html served over a local port, its bridge answered by the real module over scratch catalogs (src/studio.mjs)
 * and, for the team page, a stand-in team; every word invented; 1440 by 900, reduced motion. Presses are the pointer's and the
 * keyboard's own (puppeteer).
 *
 *   one check a list and ruling, named <list>.<ruling>:
 *     a  the rows stand as one stop in the Tab order and the arrows, Home and End walk them, never past either end
 *     e  Enter on a focused row does what a click on the row does, and removes nothing
 *     m  a right click, the Menu key and Shift+F10 on a row offer the same acts, in the desk's one order: the main act first, the other acts,
 *        a line, the copies and Show in folder, and a removal last under a line
 *     d  a double click on a row's body does the main act once and removes nothing
 *   lists: rp Replies, sc Scenarios, ct the categories in Replies, lb the Library, ar the Archive, pa Paths, va Variables, lg a catalog's languages,
 *          tm the Team page's members, tw its waiting invitations, pq the Proposals table
 *          rv Review (which keeps its own keys for the arrows), ch the publish window's list of changes
 *   sw a switch offered by a list is a checkable menu item (role menuitemcheckbox, aria-checked), and nothing else is
 *   im on Import, Enter straight after a file is chosen sends, as its button says, and Tab still reaches "Another file…"
 *
 * LEFT AS THEY WERE, by the owner's word on lists: the read-only tables (Statistics, Audit, the diffs, Find results, the bulk and import
 * tables), the editors' sub-lists (next replies, finders, their own Alt keys) and the rows of Settings. They offer no act on a row.
 *
 * STUDIO_LISTS_ONLY=<list> runs one list. STUDIO_LISTS_SHOTS=<folder> writes shots of the Library, the Archive, the Team page's members and the
 * Proposals table, each with a row focused and then with its menu open, in the light and the dark theme;
 * STUDIO_LISTS_SHOTS_ONLY=a,b names the lists, STUDIO_LISTS_SHOTS_THEMES=light the themes and STUDIO_LISTS_SHOTS_PREFIX=v2- a prefix for the file names.
 * WHAT IT CANNOT SEE: the real window, which is the window legs'. Node only.
 */
import "./licensed-env.mjs";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";
import { clearScratch, dropScratch } from "./scratch.mjs";
import { publishFull } from "../src/publish.mjs";

const SELF = fileURLToPath(import.meta.url);
const ROOT = path.resolve(path.dirname(SELF), "..");
const SCRATCH = path.join(ROOT, "scratch", "studio-lists-keys");
const ONLY = process.env.STUDIO_LISTS_ONLY || "";
const SHOTS = process.env.STUDIO_LISTS_SHOTS ? path.resolve(process.env.STUDIO_LISTS_SHOTS) : "";
const executablePath = [process.env.ETIUDA_CHROME, "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe", "/usr/bin/google-chrome", "/usr/bin/chromium",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].filter(Boolean).find((p) => fs.existsSync(p));
if (!executablePath) { process.stderr.write("No Chrome browser found to drive\n"); process.exit(1); }

let checks = 0, fails = 0;
function check(id, ok, line, detail) {
  checks++;
  if (!ok) fails++;
  process.stdout.write((ok ? "  ok   " : "  FAIL ") + id + " " + line + (ok || detail === undefined ? "" : ": " + JSON.stringify(detail).slice(0, 3000)) + "\n");
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const held = (f) => Object.keys(f).length > 0 && Object.values(f).every((v) => v === true);

/* ---- the tree served read-only ----------------------------------------------------------------------------------------------- */
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css", ".svg": "image/svg+xml",
  ".json": "application/json", ".png": "image/png", ".woff2": "font/woff2" };
const server = http.createServer((req, res) => {
  const rel = decodeURIComponent(String(req.url || "/").split("?")[0]).replace(/^\/+/, "");
  const file = path.resolve(ROOT, rel);
  if (!file.startsWith(ROOT + path.sep) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.statusCode = 404; res.end(); return; }
  res.setHeader("content-type", TYPES[path.extname(file)] || "application/octet-stream");
  res.setHeader("cache-control", "no-store");
  res.end(fs.readFileSync(file));
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const URL_PAGE = "http://127.0.0.1:" + server.address().port + "/ui/index.html";

/* ---- two catalogs: Quayside (replies, scenarios, categories) and Harbourmaster (three revisions, three paths, three languages) ---- */
clearScratch(SCRATCH);
const S = await import("../src/studio.mjs");
const root = path.join(SCRATCH, "projects");
fs.mkdirSync(root, { recursive: true });
const q = await S.newProject(root, "Quayside", [{ code: "en", name: "English" }, { code: "pl", name: "Polish" }]);
const dir = q.dir;
const moor = (await S.addTag(dir, "shelf", { en: "Moorings", pl: "Cumowanie" })).tag.id;
const tide = (await S.addTag(dir, "shelf", { en: "Tides", pl: "Pływy" })).tag.id;
await S.addTag(dir, "shelf", { en: "Fees", pl: "Opłaty" });
await S.addTag(dir, "request", { en: "asking about a berth", pl: "pytaniem o miejsce" });
await S.addTag(dir, "request", { en: "asking about the fees", pl: "pytaniem o opłaty" });
await S.addTag(dir, "request", { en: "asking about the tide", pl: "pytaniem o pływy" });
for (const [shelf, t, p] of [[moor, "Berth ready", "Miejsce gotowe"], [moor, "Berth taken", "Miejsce zajęte"], [tide, "Low water", "Niska woda"],
  [tide, "High water", "Wysoka woda"], [moor, "Key at the office", "Klucz w biurze"]]) {
  const id = (await S.addCard(dir, shelf, t, "The " + t.toLowerCase() + " line.")).card.id;
  await S.saveCard(dir, id, { title: { pl: p }, body: { pl: "Zdanie: " + p.toLowerCase() + "." } });
}
const hm = await S.newProject(root, "Harbourmaster", [{ code: "en", name: "English" }, { code: "pl", name: "Polish" }, { code: "de", name: "German" }]);
const shelf = (await S.addTag(hm.dir, "shelf", { en: "Berths", pl: "Miejsca", de: "Liegeplätze" })).tag.id;
const HC = [];
for (const t of ["Gate code", "Fuel dock", "Old crane", "New pontoon", "Pump out", "Ice house"])
  HC.push((await S.addCard(hm.dir, shelf, t, "The " + t.toLowerCase() + " line.")).card.id);
await S.saveCard(hm.dir, HC[0], { next: [HC[1]] });
await S.saveCard(hm.dir, HC[2], { next: [HC[3]] });
await S.saveCard(hm.dir, HC[4], { next: [HC[5]] });
await publishFull({ project: hm.dir, notes: "First", now: "2026-10-01T10:00:00.000Z" });
await S.saveCard(hm.dir, HC[1], { title: { en: "Fuel dock, new hours" } });
await publishFull({ project: hm.dir, notes: "Second", now: "2026-10-02T10:00:00.000Z" });
await S.saveCard(hm.dir, HC[3], { title: { en: "New pontoon, wider" } });
await publishFull({ project: hm.dir, notes: "Third", now: "2026-10-03T10:00:00.000Z" });
await S.newProject(root, "Lanternside", [{ code: "en", name: "English" }]);
/* Chandlery: three promises (a row each in Review), published once and then changed three ways (the publish window's list). */
const cd = (await S.newProject(root, "Chandlery", [{ code: "en", name: "English" }, { code: "pl", name: "Polish" }])).dir;
const cdShelf = (await S.addTag(cd, "shelf", { en: "Repairs", pl: "Naprawy" })).tag.id;
const CDC = [];
for (const [t, tp, b, bp] of [
  ["Late parcel", "Spóźniona paczka", "We will refund the delivery cost if it does not arrive by Friday.", "Zwrócimy koszt dostawy, jeśli nie dotrze do piątku."],
  ["Broken shade", "Stłuczony klosz", "We will send a new shade free of charge this week.", "Wyślemy nowy klosz bezpłatnie w tym tygodniu."],
  ["Spare bulb", "Zapasowa żarówka", "We guarantee a new bulb within three days.", "Gwarantujemy nową żarówkę w ciągu trzech dni."]])
  CDC.push((await S.addCard(cd, cdShelf, t, b, "plain", { title: { en: t, pl: tp }, body: { en: b, pl: bp } })).card.id);
const cdShare = path.join(root, "share");
fs.mkdirSync(cdShare, { recursive: true });
await S.setPublishFolder(cd, cdShare);
await S.publishProject(cd, { now: "2026-12-09T10:20:00.000Z" });
await S.saveCard(cd, CDC[0], { body: { en: "We will refund the delivery cost if it does not arrive by Saturday.", pl: "Zwrócimy koszt dostawy, jeśli nie dotrze do soboty." } });
await S.saveCard(cd, CDC[1], { body: { en: "We will send a new shade free of charge next week.", pl: "Wyślemy nowy klosz bezpłatnie w przyszłym tygodniu." } });
await S.renameTag(cd, cdShelf, { en: "Repairs and spares", pl: "Naprawy i części" });

const wire = (p) => Promise.resolve(p).then((v) => JSON.parse(JSON.stringify(Object.assign({ error: null }, v))))
  .catch((e) => ({ error: e && e.message ? e.message : String(e), said: (e && e.said) || null }));
const VERBS = ["addTag", "saveTag", "deleteTag", "deleteTags", "moveTag", "addCard", "saveCard", "deleteCard", "deleteCards", "retireCard", "retireCards",
  "restoreCard", "duplicateCard", "undoBulk", "undoDelete", "cardHistory", "renameTag", "diffEditions", "restoreEdition", "addLang", "moveLang", "publishPlan", "changesSince", "undoChange", "leaveFinding"];
let ON = { dir, name: "Quayside" };
const CALLS = [];
/* The team the Team page lists: four people, each on one computer. */
const NOW = Date.now(), H = 3600000;
const deskId = (i) => "k-" + (0xa0000 + i).toString(16).padStart(16, "0");
const PEOPLE = ["Ada Lark", "Ben Moss", "Cleo Ng", "Dan Roe"];
const teamWorld = () => {
  const rows = [], mates = [], seats = {};
  PEOPLE.forEach((name, i) => {
    const id = deskId(i), who = String(i + 1).repeat(64);
    rows.push({ id, name, own: "", key: id.slice(2), admitted: true, kind: "desk", door: "invitation", version: "2.1.0", below: false, waiting: false });
    seats[id] = { state: "seated", held: true, free: false, person: who, joined: NOW - 20 * 86400000 };
    mates.push({ id, name, kind: "desk", admitted: true, version: "2.1.0", lastHeard: new Date(NOW - (i + 1) * H).toISOString(),
      catalog: { id: "harbour", title: "Harbourmaster", rev: 3, current: true, behind: false }, person: who });
  });
  const proj = { id: "harbour", name: "Harbourmaster", dir: hm.dir, rev: 3 };
  const team = { id: "t-00000000000000a1", name: "Harbour desk", connection: "relay", relay: { rt: "0".repeat(32), url: "https://relay.test" }, catalogs: ["harbour"],
    sealed: true, led: true, project: proj, projects: [proj], teammates: mates, count: mates.length, liveInvites: 0 };
  const facts = { folder: "C:/ud/relay/0123456789abcdef0123456789abcdef", file: "ours", signing: "studio-aaaa111122223333", keyHeld: true, lead: "aaaa111122223333",
    relayLicence: "holds", team: { id: team.id, name: team.name, epoch: 2, catalogs: 1, sealed: true, lists: true, exportsSealed: true, relay: true, roster: rows },
    requests: [], tried: [], invites: [], uses: [], seats: { signedIn: true, desks: seats, removal: {} } };
  return { teams: [team], facts };
};
let TEAM = false, PROPOSALS = false, PUB = false, THEME = "light";
const handlers = {
  prefs: async () => ({ theme: THEME, lang: "en", tourSeen: true }),
  projects: async () => { const l = S.listProjects(root); if (PUB) l.projects.forEach((p) => { p.teams = [{ team: "t-0123456789abcdef" }]; }); return Object.assign({ made: true }, l); },
  open: async (d) => {
    const o = await wire(S.openProject(d));
    if (PUB && o.project) o.project.teams = [{ team: "t-0123456789abcdef" }];
    return Object.assign({}, o, { lint: Object.assign({ errors: 0, warnings: 0, rows: [] }, o.lint || {}), awaiting: o.awaiting || [] });
  },
  tabs: async () => [],
  host: async () => ({ version: "0.1.0", theme: THEME, lang: "en", signIn: TEAM ? ["microsoft", "google"] : [], providers: [], tour: { offered: true, taken: true },
    langs: { builtIn: ["en", "pl", "de"], endonyms: { en: "English", pl: "Polski", de: "Deutsch" } }, tabs: { open: [ON], on: ON.dir } }),
  licence: async () => ({ ok: true, by: "signin", provider: "google", email: "alex@example.invalid", name: "Alex", signinOwner: true, licence: { status: "active" } }),
  publish: async () => ({ error: "Held by the leg: nothing is published." }),
  teams: async () => (PUB ? { ok: true, teams: [{ id: "t-0123456789abcdef", name: "North quay", projects: [{ id: "chandlery", dir: cd, name: "Chandlery" }], teammates: [] }] } : TEAM ? { ok: true, teams: teamWorld().teams } : { ok: true, teams: [] }),
  desks: async () => (TEAM ? JSON.parse(JSON.stringify(teamWorld().facts)) : { error: null }),
  peopleList: async () => (TEAM ? { people: PEOPLE.map((name, i) => ({ person: String(i + 1).repeat(64), name, address: name.split(" ")[0].toLowerCase() + "@example.test",
    signedIn: NOW - H, seated: true, added: true })), confirms: [], invites: [1, 2, 3].map((n) => ({ invite: "i" + n, address: "guest" + n + "@example.test", at: NOW - n * H })) }
    : { people: [], invites: [], confirms: [] }),
  proposals: async () => (PROPOSALS ? { inbox: path.join(ON.dir, "inbox"), proposals: [1, 2, 3].map((n) => ({ file: "offer-" + n + ".json", name: "Offer " + n,
    ok: true, pending: n, proposes: { cards: n }, rev: 3, edition: "2026-10-03", desk: { name: PEOPLE[n - 1] } })) } : []),
  proposalOpen: async (d, f) => { return { error: "an invented refusal" }; },
  aiDrafts: async () => [], aiSettings: async () => ({}),
  tour: async () => ({ offered: true, taken: true }), seatNames: async () => [], lintProject: async () => [], shortcuts: async () => ({}),
};
VERBS.forEach((k) => { handlers[k] = (...a) => wire(S[k] ? S[k](...a) : {}); });
handlers.archive = (d) => wire(S.archiveTimeline(d));
handlers.archiveStory = (...a) => wire(S.archiveStory(...a));
handlers.removeLang = (d, c, ok) => wire(S.removeLang(d, c, { confirm: !!ok }));

/** A page on the catalog `on`, its first screen waited for. */
async function boot(browser, on, wait) {
  ON = on;
  const page = await browser.newPage();
  const errs = [];
  page.on("pageerror", (e) => errs.push(e.message));
  await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }, { name: "prefers-color-scheme", value: THEME }]);
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
  await page.exposeFunction("__studio", async (k, args) => {
    const fn = handlers[k];
    CALLS.push([k, (args || [])[0], (args || [])[1]]);
    if (!fn) return { ok: true };
    try { return await fn(...(args || [])); } catch (e) { return { error: String((e && e.message) || e) }; }
  });
  await page.evaluateOnNewDocument(() => {
    try { localStorage.setItem("studio.tourDone", "1"); } catch (e) { /* no storage */ }
    window.STUDIO = new Proxy({}, { get(_t, k) {
      if (typeof k !== "string") return undefined;
      if (/^on[A-Z]/.test(k)) return () => {};
      return (...a) => window.__studio(k, JSON.parse(JSON.stringify(a.map((x) => (x === undefined ? null : x)))));
    } });
  });
  await page.goto(URL_PAGE, { waitUntil: "load" });
  await page.waitForFunction(() => document.querySelectorAll("#main tr.pick, #main .pad").length >= 1, { timeout: 20000 });
  await page.waitForFunction(() => !document.querySelector(".e-launch-veil") && !document.body.classList.contains("e-launch")
    && !document.body.classList.contains("e-launch-out"), { timeout: 20000 }).catch(() => {});
  await sleep(300);
  page.__errs = errs;
  if (wait) await wait(page);
  return page;
}
const frames = (page) => page.evaluate(() => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok))));
/** An act pressed as its own button would press it, from a button made for the press and taken away after. */
const act = async (page, name, v, file) => {
  await page.evaluate((n, v, f) => { const b = document.createElement("button"); b.setAttribute("data-act", n); if (v != null) b.setAttribute("data-v", v);
    if (f != null) b.setAttribute("data-file", f);
    b.style.cssText = "position:fixed;left:-99px;top:-99px"; document.body.appendChild(b); b.click(); b.remove(); }, name, v, file);
  await sleep(500); await frames(page);
};
const section = (page, v) => act(page, "section", v);
const home = (page, v) => act(page, "home", v);
async function mouse(page, sel, o) {
  const p = await page.evaluate((s, dx) => {
    const e = document.querySelector(s);
    if (!e) return null;
    e.scrollIntoView({ block: "nearest" });
    const r = e.getBoundingClientRect();
    return { x: r.left + (dx == null ? Math.min(6, r.width / 2) : dx), y: r.top + r.height / 2 };
  }, sel, o && o.dx);
  if (!p) throw new Error("nothing shown for " + sel);
  await page.mouse.click(p.x, p.y, { button: (o && o.button) || "left", count: (o && o.count) || 1 });
  await sleep(300); await frames(page);
}
/** A press on row `i` of `sel`, near its left, where no button of the row is. */
async function rowMouse(page, sel, i, o) {
  await page.evaluate((s, i) => { document.querySelectorAll("[data-lm]").forEach((e) => e.removeAttribute("data-lm")); document.querySelectorAll(s)[i].setAttribute("data-lm", "1"); }, sel, i);
  await mouse(page, "[data-lm]", o);
}
const shut = async (page) => { await page.keyboard.press("Escape"); await sleep(150); };
const closeAll = async (page) => {
  await shut(page);
  await page.evaluate(() => { document.querySelectorAll('.edw [data-act="ed-x"]').forEach((b) => b.click()); });
  await sleep(250);
};

/* ---- the four rulings, driven the same way on every list ---------------------------------------------------------------------- */
const rowsAt = (page, sel) => page.evaluate((s) => Array.from(document.querySelectorAll(s)).filter((r) => !r.closest("[hidden]")).map((r, i) => ({ i, tab: r.tabIndex })), sel);
const hand = (page, sel) => page.evaluate((s) => { const a = document.activeElement; return a ? Array.from(document.querySelectorAll(s)).indexOf(a) : -1; }, sel);
const focusRow = async (page, sel, i) => { await page.evaluate((s, i) => { document.querySelectorAll(s)[i].focus(); }, sel, i); await sleep(60); };
/** The menu standing now: its words, "-" for a line, and the roles its items carry. */
const menuNow = (page) => page.evaluate(() => {
  const box = document.querySelector("#ctxMenu");
  if (!box || box.hidden) return null;
  const kids = Array.from(box.children);
  return { words: kids.map((e) => (e.tagName === "HR" ? "-" : (e.querySelector("span:not(.ic)") || e).textContent.replace(/\u00a0/g, " ").trim())),
    roles: kids.map((e) => e.getAttribute("role") || ""), checked: kids.map((e) => e.getAttribute("aria-checked")), first: document.activeElement === kids.find((e) => e.tagName !== "HR") };
});
/** a: the rows stand as one Tab stop and the arrows, Home and End walk them, never past either end. */
async function walk(page, sel) {
  const rows = await rowsAt(page, sel), n = rows.length, f = { many: n >= 3, stop: rows.filter((r) => r.tab === 0).length === 1 };
  if (n < 3) return f;
  await focusRow(page, sel, 0);
  await page.keyboard.press("ArrowDown"); f.down = (await hand(page, sel)) === 1;
  await page.keyboard.press("ArrowDown"); f.down2 = (await hand(page, sel)) === 2;
  await page.keyboard.press("ArrowUp"); f.up = (await hand(page, sel)) === 1;
  f.stopMoved = (await rowsAt(page, sel)).filter((r) => r.tab === 0).map((r) => r.i).join() === "1";
  await page.keyboard.press("End"); f.end = (await hand(page, sel)) === n - 1;
  await page.keyboard.press("ArrowDown"); f.edge = (await hand(page, sel)) === n - 1;
  await page.keyboard.press("Home"); f.home = (await hand(page, sel)) === 0;
  await page.keyboard.press("ArrowUp"); f.top = (await hand(page, sel)) === 0;
  return f;
}
/** The words of a menu in the one order: no act stands after a copy or Show in folder but the removal, which is last under a line. */
const isCopy = (x) => /^Copy |^Show in folder$/.test(x);
function ordered(w, last) {
  const body = last ? w.slice(0, -2) : w.slice();
  const lastAct = Math.max(...body.map((x, i) => (x !== "-" && !isCopy(x) ? i : -1)));
  const firstCopy = body.findIndex(isCopy);
  return (firstCopy < 0 || lastAct < firstCopy) && body[0] !== "-" && body.every((x, i) => x !== "-" || (body[i - 1] !== "-" && i < body.length - 1));
}
/** m: the right click, the Menu key and Shift+F10 on row `i` offer the same acts. `last` is the word of a removal, which stands last under a line. */
async function menus(page, sel, i, last, first) {
  const f = {}, seen = {};
  await page.evaluate((s, i) => document.querySelectorAll(s)[i].scrollIntoView({ block: "center" }), sel, i);
  await sleep(100);
  const tag = await page.evaluate((s, i) => { const r = document.querySelectorAll(s)[i]; r.setAttribute("data-lk", "1"); return !!r; }, sel, i);
  await mouse(page, "[data-lk]", { button: "right" });
  seen.mouse = await menuNow(page); await shut(page);
  await focusRow(page, sel, i);
  await page.keyboard.press("ContextMenu"); await sleep(250);
  seen.key = await menuNow(page); await shut(page);
  await focusRow(page, sel, i);
  await page.keyboard.down("Shift"); await page.keyboard.press("F10"); await page.keyboard.up("Shift"); await sleep(250);
  seen.shiftF10 = await menuNow(page); await shut(page);
  await page.evaluate(() => document.querySelectorAll("[data-lk]").forEach((e) => e.removeAttribute("data-lk")));
  const w = seen.mouse && seen.mouse.words;
  f.tag = tag;
  f.offered = !!w && w.filter((x) => x !== "-").length > 0;
  f.same = !!seen.key && !!seen.shiftF10 && JSON.stringify(seen.key.words) === JSON.stringify(w) && JSON.stringify(seen.shiftF10.words) === JSON.stringify(w);
  f.handOnFirst = !!seen.key && seen.key.first && !!seen.shiftF10 && seen.shiftF10.first;
  if (last) f.last = !!w && w[w.length - 1] === last && w[w.length - 2] === "-";
  /* ONE ORDER, AS THE DESK'S: the main act first, the other acts, a line, the copies and Show in folder, a line, and the removal last */
  if (first) f.first = !!w && w[0] === first;
  f.order = !!w && ordered(w, last);
  f.noneChecked = !!seen.mouse && seen.mouse.roles.every((r) => r === "menuitem" || r === "separator" || r === "");
  return { f, seen };
}

const browser = await puppeteer.launch({ executablePath, headless: true, args: ["--hide-scrollbars", "--no-sandbox"] });
const want = (id) => (!ONLY || ONLY === id);
async function leg(id, fn) {
  if (!want(id)) return;
  try { await fn(); } catch (e) { check(id, false, "threw: " + String((e && e.message) || e).slice(0, 400)); }
}
const calls = (k) => CALLS.filter((c) => c[0] === k);

try {
  /* ---- the three tables of Fold 331 answer the rulings already (ui/app.js wireRows): held here so one helper keeps all of them ---- */
  /* Replies walk their categories' rows and the replies under each alike; the menu and the double click are read on the first reply */
  for (const [id, sec, what, rows, del] of [["rp", "cards", "Replies", '#main .reg tr[data-k][data-id]', "Delete reply"], ["sc", "intents", "Scenarios", '#main .reg tr[data-k][data-id]', "Delete"],
    ["ct", "cards", "Categories, folded in Replies", '#main tr.cat[data-k="c"]', "Delete"]]) {
    await leg(id, async () => {
      /* a category's row stands in Replies; folded, the arrows walk the categories alone */
      const page = await boot(browser, { dir, name: "Quayside" }, async (p) => { if (sec !== "cards") await section(p, sec); if (id === "ct") await act(p, "reg-fold-all"); });
      const a = await walk(page, rows);
      check(id + ".a", held(a), what + ": the rows are one Tab stop and the arrows, Home and End walk them", a);
      const before = (await rowsAt(page, rows)).length;
      await focusRow(page, rows, 0);
      await page.keyboard.press("Enter"); await sleep(500); await frames(page);
      const opened = await page.evaluate(() => Array.from(document.querySelectorAll(".edw")).filter((w) => w.getClientRects().length > 0).length);
      check(id + ".e", opened === 1 && (await rowsAt(page, rows)).length === before, what + ": Enter opens the row's editor and removes nothing", { opened });
      await closeAll(page);
      const m = await menus(page, rows, 1, del, "Edit");
      const w = m.seen.mouse ? m.seen.mouse.words : [];
      const f = Object.assign({}, m.f, { delLast: w.length > 2 && /^Delete/.test(w[w.length - 1]) && w[w.length - 2] === "-" });
      /* a category's one switch, its supporting mark, is the one checkable item its menu holds */
      if (id === "ct") f.noneChecked = !!m.seen.mouse && m.seen.mouse.roles.every((r, i) => r !== "menuitemcheckbox" || m.seen.mouse.words[i] === "Supporting category");
      check(id + ".m", held(f), what + ": a right click, the Menu key and Shift+F10 offer the same acts, the delete last under a line", { f, w });
      await closeAll(page);
      /* on the row's body: a category's left edge is its fold button */
      await rowMouse(page, rows, 1, { count: 2, dx: id === "ct" ? 120 : 10 });
      await sleep(400);
      const dbl = await page.evaluate(() => Array.from(document.querySelectorAll(".edw")).filter((w) => w.getClientRects().length > 0).length);
      check(id + ".d", dbl === 1 && (await rowsAt(page, rows)).length === before, what + ": a double click opens the editor once and removes nothing", { dbl });
      await page.close();
    });
  }

  /* ---- the Library: one row a catalog; a click opens it, so Enter and a double click open it once ---- */
  await leg("lb", async () => {
    const page = await boot(browser, { dir, name: "Quayside" }, (p) => home(p, "library"));
    const rows = "#main .lib-pane tr.pick";
    const n = (await rowsAt(page, rows)).length;
    const a = await walk(page, rows);
    check("lb.a", held(a), "Library: the rows are one Tab stop and the arrows, Home and End walk them", a);
    CALLS.length = 0;
    await focusRow(page, rows, 1);
    const target = await page.evaluate((s) => document.querySelectorAll(s)[1].getAttribute("data-dir"), rows);
    await page.keyboard.press("Enter"); await sleep(600);
    check("lb.e", calls("open").length === 1 && calls("open")[0][1] === target, "Library: Enter opens that catalog once and removes nothing", { c: CALLS.slice(0, 4), target });
    await home(page, "library");
    const m = await menus(page, rows, 1, "Remove", "Open");
    check("lb.m", held(m.f), "Library: a right click, the Menu key and Shift+F10 offer the same acts, Remove last under a line", m);
    await home(page, "library");
    CALLS.length = 0;
    await rowMouse(page, rows, 2, { count: 2, dx: 6 });
    await sleep(500);
    const opened = calls("open").length;
    const gone = await page.evaluate(() => !!document.querySelector("#undo:not([hidden])"));
    await page.close();
    const after = S.listProjects(root).projects.length;
    check("lb.d", opened === 1 && !gone && after === n, "Library: a double click on a row opens that catalog once and removes nothing", { opened, gone, after, n });
  });

  /* ---- the Archive: a row a revision, folded; Enter unfolds it, a click chooses it for the acts in the bar ---- */
  await leg("ar", async () => {
    const page = await boot(browser, { dir: hm.dir, name: "Harbourmaster" }, (p) => section(p, "archive"));
    const rows = "#main .reg tr.cat[data-list]", folded = async (p) => { await sleep(500); await act(p, "ar-fold-all"); await sleep(200); };
    await folded(page);
    const a = await walk(page, rows);
    check("ar.a", held(a), "Archive: the rows are one Tab stop and the arrows, Home and End walk them", a);
    await focusRow(page, rows, 1);
    await page.keyboard.press("Enter"); await sleep(400);
    const picked = await page.evaluate((s) => Array.from(document.querySelectorAll(s)).map((r) => r.getAttribute("aria-expanded")), rows);
    check("ar.e", picked.join() === "false,true,false", "Archive: Enter unfolds the revision, as its arrow does", { picked });
    const m = await menus(page, rows, 0, "", "Expand");
    const mf = Object.assign({}, m.f, { restore: m.seen.mouse.words.indexOf("Restore to the draft") > 0 });
    check("ar.m", held(mf), "Archive: a right click, the Menu key and Shift+F10 offer the same acts, Expand first and Restore to the draft among them", mf);
    await page.close();
    const p2 = await boot(browser, { dir: hm.dir, name: "Harbourmaster" }, (p) => section(p, "archive"));
    await rowMouse(p2, rows, 2, { count: 2, dx: 6 });
    const after = await p2.evaluate((s) => Array.from(document.querySelectorAll(s)).map((r) => r.classList.contains("sel")), rows);
    await p2.close();
    check("ar.d", after.length === 3 && calls("restoreEdition").length === 0, "Archive: a double click on a row restores nothing", { after });
  });

  /* ---- Paths: one row a path; a click shows its map ---- */
  await leg("pa", async () => {
    const page = await boot(browser, { dir: hm.dir, name: "Harbourmaster" }, (p) => section(p, "paths"));
    const rows = '#main tr[data-act="paths-show"]';
    const a = await walk(page, rows);
    check("pa.a", held(a), "Paths: the rows are one Tab stop and the arrows, Home and End walk them", a);
    await focusRow(page, rows, 1);
    await page.keyboard.press("Enter"); await sleep(500);
    const map = await page.evaluate(() => !!document.querySelector("#pmCanvas"));
    check("pa.e", map, "Paths: Enter shows that path's map, as a click does", { map });
    await page.close();
    const p2 = await boot(browser, { dir: hm.dir, name: "Harbourmaster" }, (p) => section(p, "paths"));
    const m = await menus(p2, rows, 1, null, "Show on the Paths map");
    check("pa.m", held(m.f), "Paths: a right click, the Menu key and Shift+F10 offer the same acts", m);
    await p2.close();
    const p3 = await boot(browser, { dir: hm.dir, name: "Harbourmaster" }, (p) => section(p, "paths"));
    await rowMouse(p3, rows, 1, { count: 2, dx: 8 });
    const map2 = await p3.evaluate(() => !!document.querySelector("#pmCanvas"));
    await p3.close();
    check("pa.d", map2, "Paths: a double click on a row shows its map and nothing else", { map2 });
  });

  /* ---- Variables: one row a variable; a click opens it ---- */
  await leg("va", async () => {
    const page = await boot(browser, { dir, name: "Quayside" }, (p) => section(p, "variables"));
    /* the groups' rows walk with the variables under them: the team's, empty here, and Etiuda's own */
    const rows = '#main .reg tr[data-k][data-id]';
    const opened = () => page.evaluate(() => { const e = document.querySelector('.edw[data-wk^="variable"]:not([hidden]) :is(.vr-tok,[data-vr="name"])'); return e ? e.value || e.textContent : ""; });
    const back = async () => { await page.evaluate(() => { const b = document.querySelector('.edw[data-wk^="variable"]:not([hidden]) [data-act="ve-cancel"]'); if (b) b.click(); }); await sleep(400); };
    const nameAt = (i) => page.evaluate((s, i) => document.querySelectorAll(s)[i].getAttribute("data-id"), rows, i);
    const a = await walk(page, rows);
    check("va.a", held(a), "Variables: the rows are one Tab stop and the arrows, Home and End walk them", a);
    const n1 = await nameAt(2);
    await focusRow(page, rows, 2);
    await page.keyboard.press("Enter"); await sleep(400);
    const on1 = await opened();
    check("va.e", on1.indexOf(n1) >= 0, "Variables: Enter opens that variable, as a double click does", { on1: on1.slice(0, 80), n1 });
    await back();
    const m = await menus(page, rows, 2, null, "Edit");
    check("va.m", held(m.f), "Variables: a right click, the Menu key and Shift+F10 offer the same acts", m);
    const n2 = await nameAt(3);
    await rowMouse(page, rows, 3, { count: 2, dx: 120 });
    await sleep(300);
    const on2 = await opened();
    await page.close();
    check("va.d", on2.indexOf(n2) >= 0, "Variables: a double click on a row opens that variable and nothing else", { on2: on2.slice(0, 80), n2 });
  });

  /* ---- a catalog's languages: no act opens, so Enter and a double click do nothing; Remove stands last under a line ---- */
  await leg("lg", async () => {
    const page = await boot(browser, { dir: hm.dir, name: "Harbourmaster" }, (p) => section(p, "settings"));
    const rows = '#main [data-ctx="lang"]';
    const a = await walk(page, rows);
    check("lg.a", held(a), "Languages: the rows are one Tab stop and the arrows, Home and End walk them", a);
    const n = (await rowsAt(page, rows)).length;
    await focusRow(page, rows, 1);
    await page.keyboard.press("Enter"); await sleep(300);
    const warned = await page.evaluate(() => !!document.querySelector(".lsgo"));
    check("lg.e", !warned && (await rowsAt(page, rows)).length === n && calls("removeLang").length === 0, "Languages: Enter removes nothing and asks nothing", { warned });
    const m = await menus(page, rows, 1, "Remove", "Move up");
    check("lg.m", held(m.f), "Languages: a right click, the Menu key and Shift+F10 offer the same acts, Remove last under a line", m);
    await rowMouse(page, rows, 0, { count: 2, dx: 6 });
    const warned2 = await page.evaluate(() => !!document.querySelector(".lsgo"));
    await page.close();
    check("lg.d", !warned2 && calls("removeLang").length === 0, "Languages: a double click removes nothing and asks nothing", { warned2 });
  });

  /* ---- the Team page's members: one row a person; a click opens it in place ---- */
  await leg("tm", async () => {
    TEAM = true;
    try {
      const page = await boot(browser, { dir, name: "Quayside" }, (p) => home(p, "team"));
      await page.waitForFunction(() => document.querySelectorAll('#main [data-act="tp-row"]').length >= 3, { timeout: 8000 }).catch(() => {});
      const rows = '#main [data-act="tp-row"]';
      const a = await walk(page, rows);
      check("tm.a", held(a), "Team: the members are one Tab stop and the arrows, Home and End walk them", a);
      await focusRow(page, rows, 1);
      await page.keyboard.press("Enter"); await sleep(500);
      const open = await page.evaluate((s) => Array.from(document.querySelectorAll(s)).map((r) => r.classList.contains("open")), rows);
      check("tm.e", open.join() === "false,true,false,false", "Team: Enter opens that member's row, as a click does", { open });
      const m = await menus(page, rows, 2, "Remove from team", "Open");
      check("tm.m", held(m.f) && m.seen.mouse.words.indexOf("Copy the email address") > 0, "Team: a right click, the Menu key and Shift+F10 offer what the row's chevron opens: Open, the copies, Remove from team last", m);
      await page.evaluate(() => document.querySelectorAll('#main [data-act="tp-row"].open').forEach((r) => r.click()));
      await sleep(400);
      await rowMouse(page, rows, 0, { count: 2, dx: 8 });
      const open2 = await page.evaluate((s) => Array.from(document.querySelectorAll(s)).filter((r) => r.classList.contains("open")).length, rows);
      await page.close();
      check("tm.d", open2 === 1, "Team: a double click on a member's row opens it once and nothing else", { open2 });
    } finally { TEAM = false; }
  });

  /* ---- the Team page's waiting rows: an invitation each, whose one act is to withdraw it ---- */
  await leg("tw", async () => {
    TEAM = true;
    try {
      const page = await boot(browser, { dir, name: "Quayside" }, (p) => home(p, "team"));
      await page.waitForFunction(() => document.querySelectorAll("#main .tm-state .tm-w").length >= 3, { timeout: 8000 }).catch(() => {});
      const rows = "#main .tm-state .tm-w";
      const a = await walk(page, rows);
      check("tw.a", held(a), "Waiting: the invitations are one Tab stop and the arrows, Home and End walk them", a);
      CALLS.length = 0;
      await focusRow(page, rows, 1);
      await page.keyboard.press("Enter"); await sleep(400);
      check("tw.e", calls("personInviteWithdraw").length === 0 && (await rowsAt(page, rows)).length === 3, "Waiting: Enter does nothing, as a click on the row does, and withdraws nothing", { c: CALLS });
      const m = await menus(page, rows, 1, "Withdraw");
      check("tw.m", held(m.f), "Waiting: a right click, the Menu key and Shift+F10 offer the same acts, Withdraw last", m);
      await rowMouse(page, rows, 0, { count: 2, dx: 6 });
      check("tw.d", calls("personInviteWithdraw").length === 0 && (await rowsAt(page, rows)).length === 3, "Waiting: a double click withdraws nothing", { c: CALLS });
      await page.close();
    } finally { TEAM = false; }
  });

  /* ---- the Proposals table: a file a row; its Open is the main act ---- */
  await leg("pq", async () => {
    PROPOSALS = true;
    try {
      const page = await boot(browser, { dir, name: "Quayside" });
      await act(page, "arrive-review", null, "offer-1.json");
      const rows = '#main tr[data-ctx="proposal"]';
      await page.waitForFunction((s) => document.querySelectorAll(s).length >= 3, { timeout: 6000 }, rows).catch(() => {});
      const a = await walk(page, rows);
      check("pq.a", held(a), "Proposals: the rows are one Tab stop and the arrows, Home and End walk them", a);
      CALLS.length = 0;
      await focusRow(page, rows, 1);
      await page.keyboard.press("Enter"); await sleep(400);
      check("pq.e", calls("proposalOpen").length === 1 && calls("proposalOpen")[0][2] === "offer-2.json", "Proposals: Enter opens that file, as its Open does", { c: CALLS });
      const m = await menus(page, rows, 0, null, "Open");
      check("pq.m", held(m.f), "Proposals: a right click, the Menu key and Shift+F10 offer the same acts", m);
      CALLS.length = 0;
      await rowMouse(page, rows, 1, { count: 2, dx: 6 });
      await sleep(300);
      check("pq.d", calls("proposalOpen").length === 1, "Proposals: a double click on a row opens that file once", { c: CALLS });
      await page.close();
    } finally { PROPOSALS = false; }
  });

  /* ---- Review: three promises, a row each; the arrows are Review's own, Enter and a click bring a card to the hand ---- */
  await leg("rv", async () => {
    const cards = "#stkStage .rvw-row[data-act]";
    const handKey = (p) => p.evaluate(() => { const h = document.querySelector("#stkStage .rvw-row.hand"); return h ? h.getAttribute("data-key") : null; });
    const keyOfNth = (p, i) => p.evaluate((s, i) => document.querySelectorAll(s)[i].getAttribute("data-key"), cards, i);
    /* a point on card i that no other card covers */
    const cardMouse = async (p, i, o) => {
      const pt = await p.evaluate((s, i) => {
        const c = document.querySelectorAll(s)[i], r = c.getBoundingClientRect();
        for (let y = r.top + 4; y < r.bottom - 2; y += 3) for (let x = r.left + 8; x < r.right; x += 40) {
          const e = document.elementFromPoint(x, y);
          if (e && e.closest(".rvw-row") === c && !e.closest("button")) return { x, y };
        }
        return null;
      }, cards, i);
      if (!pt) throw new Error("no uncovered point on card " + i);
      await p.mouse.click(pt.x, pt.y, { button: (o && o.button) || "left", count: (o && o.count) || 1 });
      await sleep(400); await frames(p);
    };
    const mk = () => boot(browser, { dir: cd, name: "Chandlery" }, (p) => section(p, "proposals"));
    let page = await mk();
    await page.waitForFunction((s) => document.querySelectorAll(s).length >= 3, { timeout: 8000 }, cards).catch(() => {});
    const n = (await rowsAt(page, cards)).length;
    const f = { many: n >= 3, oneStop: (await rowsAt(page, cards)).filter((r) => r.tab === 0).length === 1,
      stopIsHand: await page.evaluate(() => document.querySelector("#stkStage .rvw-row.hand").tabIndex === 0) };
    const h0 = await handKey(page);
    await page.evaluate(() => document.querySelector("#stkStage .rvw-row.hand").focus());
    await page.keyboard.press("ArrowDown"); await sleep(500);
    const h1 = await handKey(page);
    await page.keyboard.press("ArrowUp"); await sleep(500);
    const h2 = await handKey(page);
    f.ownKeys = !!h0 && h1 !== h0 && h2 === h0;
    check("rv.a", held(f), "Review: the cards are one Tab stop, on the hand, and Review's own Up and Down still move it", { f, h0, h1, h2 });
    /* Enter on a focused card that is not the hand brings it to the hand and answers nothing */
    CALLS.length = 0;
    const other = await page.evaluate(() => { const c = Array.from(document.querySelectorAll("#stkStage .rvw-row[data-act]")).find((x) => !x.classList.contains("hand")); c.focus(); return c.getAttribute("data-key"); });
    await page.keyboard.press("Enter"); await sleep(500);
    const h3 = await handKey(page);
    check("rv.e", h3 === other && (await rowsAt(page, cards)).length === n && calls("leaveFinding").length === 0, "Review: Enter on a card brings it to the hand, as a click does, and answers nothing", { h3, other });
    /* the menu of the hand: its own buttons, the one that declines last under a line */
    await sleep(400);
    const handIdx = await page.evaluate(() => Array.from(document.querySelectorAll("#stkStage .rvw-row[data-act]")).findIndex((c) => c.classList.contains("hand")));
    const m = await menus(page, cards, handIdx, "Not a commitment", "Mark as a commitment");
    const w = m.seen.mouse ? m.seen.mouse.words : [];
    const mf = Object.assign({}, m.f, { acts: w.indexOf("Later") >= 0 && w.indexOf("Mark as a commitment") >= 0 });
    check("rv.m", held(mf), "Review: a right click, the Menu key and Shift+F10 on a card offer its own buttons, Not a commitment last under a line", { mf, w });
    /* a double click on a card that is not the hand brings it there; the second press lands on nothing the first showed */
    await page.close();
    page = await mk();
    await page.waitForFunction((s) => document.querySelectorAll(s).length >= 3, { timeout: 8000 }, cards).catch(() => {});
    CALLS.length = 0;
    const idx = await page.evaluate(() => Array.from(document.querySelectorAll("#stkStage .rvw-row[data-act]")).findIndex((c) => !c.classList.contains("hand")));
    const want = await keyOfNth(page, idx);
    await cardMouse(page, idx, { count: 2 });
    const h4 = await handKey(page);
    const left = (await rowsAt(page, cards)).length;
    check("rv.d", h4 === want && left === n && calls("leaveFinding").length === 0, "Review: a double click on a card brings it to the hand and answers nothing", { h4, want, left, n });
    await page.close();
  });

  /* ---- the publish window's list of changes: one row a change; its Undo is its menu ---- */
  await leg("ch", async () => {
    PUB = true;
    try {
      const mk = async () => {
        const p = await boot(browser, { dir: cd, name: "Chandlery" });
        await p.evaluate(() => document.querySelector("#discPublish").click());
        await p.waitForSelector('#dlg [data-act="do-publish"]', { timeout: 8000 });
        await sleep(400);
        await p.evaluate(() => document.querySelector('#dlg .pwc-cnt[data-k="c"]').click());
        await p.waitForSelector("#dlg .pwc-list .pwc-chg", { timeout: 8000 });
        await sleep(300);
        return p;
      };
      const rows = "#dlg .pwc-list .pwc-chg";
      let page = await mk();
      const a = await walk(page, rows);
      check("ch.a", held(a), "Changes: the rows are one Tab stop and the arrows, Home and End walk them", a);
      CALLS.length = 0;
      await focusRow(page, rows, 1);
      await page.keyboard.press("Enter"); await sleep(400);
      const still = await page.evaluate(() => !!document.querySelector('#dlg [data-act="do-publish"]'));
      check("ch.e", still && calls("publish").length === 0 && calls("undoChange").length === 0, "Changes: Enter on a row does what a click on it does, nothing: it publishes and undoes nothing", { c: CALLS.map((c) => c[0]) });
      const m = await menus(page, rows, 0, null, "Undo");
      const w = m.seen.mouse ? m.seen.mouse.words : [];
      check("ch.m", held(m.f) && w.indexOf("Undo") >= 0, "Changes: a right click, the Menu key and Shift+F10 on a row offer the same acts, with its Undo", { m, w });
      CALLS.length = 0;
      await rowMouse(page, rows, 1, { count: 2, dx: 6 });
      check("ch.d", calls("undoChange").length === 0 && calls("publish").length === 0 && (await rowsAt(page, rows)).length >= 3, "Changes: a double click on a row undoes and publishes nothing", { c: CALLS.map((c) => c[0]) });
      await page.close();
      /* an act of the menu does what its button does: the change is undone */
      page = await mk();
      const before = (await rowsAt(page, rows)).length;
      await page.evaluate((s) => document.querySelectorAll(s)[0].setAttribute("data-lk", "1"), rows);
      await mouse(page, "[data-lk]", { button: "right" });
      await page.evaluate(() => { const b = Array.from(document.querySelectorAll("#ctxMenu .mi")).find((x) => /Undo/.test(x.textContent)); if (b) b.click(); });
      await sleep(800); await frames(page);
      check("ch.u", calls("undoChange").length === 1 && (await rowsAt(page, rows)).length < before, "Changes: the menu's Undo does what the row's Undo does", { c: CALLS.map((c) => c[0]), before });
      await page.close();
    } finally { PUB = false; }
  });

  /* ---- shots, when asked for ---- */
  await leg("shots", async () => {
    if (!SHOTS) return;
    fs.mkdirSync(SHOTS, { recursive: true });
    const scenes = [
      ["library", { dir, name: "Quayside" }, (p) => home(p, "library"), "#main .lib-pane tr.pick", 1, {}],
      ["archive", { dir: hm.dir, name: "Harbourmaster" }, (p) => section(p, "archive"), "#main .reg tr.cat[data-list]", 1, {}],
      ["team-members", { dir, name: "Quayside" }, (p) => home(p, "team"), '#main [data-act="tp-row"]', 1, { team: true }],
      ["proposals", { dir, name: "Quayside" }, (p) => act(p, "arrive-review", null, "offer-1.json"), '#main tr[data-ctx="proposal"]', 1, { proposals: true }],
    ];
    const only = (process.env.STUDIO_LISTS_SHOTS_ONLY || "").split(",").filter(Boolean), prefix = process.env.STUDIO_LISTS_SHOTS_PREFIX || "";
    const themes = (process.env.STUDIO_LISTS_SHOTS_THEMES || "light,dark").split(",").filter(Boolean);
    for (const theme of themes) for (const [name, on, wait, rows, i, flags] of scenes) {
      if (only.length && only.indexOf(name) < 0) continue;
      TEAM = !!flags.team; PROPOSALS = !!flags.proposals; THEME = theme;
      try {
        const page = await boot(browser, on, wait);
        if (flags.team) await page.waitForFunction(() => document.querySelectorAll('#main [data-act="tp-row"]').length >= 3, { timeout: 8000 }).catch(() => {});
        await page.keyboard.press("Shift");
        await focusRow(page, rows, i);
        await page.keyboard.press("ArrowDown"); await page.keyboard.press("ArrowUp"); await sleep(200);
        await page.screenshot({ path: path.join(SHOTS, prefix + "ring-" + name + "-" + theme + "-en.png") });
        await page.keyboard.press("ContextMenu"); await sleep(300);
        await page.screenshot({ path: path.join(SHOTS, prefix + "menu-" + name + "-" + theme + "-en.png") });
        await page.close();
      } finally { TEAM = false; PROPOSALS = false; THEME = "light"; }
    }
    check("shots", fs.readdirSync(SHOTS).length >= 6, "the shots written", fs.readdirSync(SHOTS));
  });

  /* ---- Import: the hand does not stay on the button that asked for the file ---- */
  await leg("im", async () => {
    const csv = path.join(SCRATCH, "offered.csv");
    fs.writeFileSync(csv, "Title,Category,Text\nParking,Visitors,Parking is free for two hours.\nSeats,Visitors,Seats can be chosen.\n");
    handlers.importPick = async () => ({ file: csv });
    handlers.importRead = (file, ch, into) => wire(S.importRead(root, file, ch, into));
    handlers.importSend = async () => ({ error: "Held by the leg: nothing is sent." });
    const page = await boot(browser, { dir, name: "Quayside" });
    await act(page, "import");
    const f = {};
    for (const [name, sel] of [["door", '#main .im-door [data-act="im-pick"]'], ["again", '#main .im-again [data-act="im-pick"]']]) {
      await mouse(page, sel);
      await page.waitForSelector("#main .im-again", { timeout: 8000 });
      await sleep(400);
      const before = CALLS.length;
      await page.keyboard.press("Enter");
      await sleep(500);
      const sent = CALLS.slice(before).map((c) => c[0]).filter((k) => k === "importPick" || k === "importSend");
      f[name] = sent.join() === "importSend";
      f[name + "Sent"] = sent.join();
    }
    let reached = false;
    for (let i = 0; i < 40 && !reached; i++) {
      await page.keyboard.press("Tab");
      reached = await page.evaluate(() => !!document.activeElement && !!document.activeElement.closest(".im-again"));
    }
    f.reached = reached;
    check("im", f.door && f.again && f.reached, "Enter straight after a file is chosen sends, and Tab still reaches Another file", f);
    await page.close();
  });

  /* ---- a switch in a list is a checkable item, and nothing else is ---- */
  await leg("sw", async () => {
    const page = await boot(browser, { dir, name: "Quayside" });
    const out = await page.evaluate(async () => {
      const host = document.createElement("div");
      host.style.cssText = "position:fixed;left:300px;top:100px;z-index:5";
      host.innerHTML = '<div id="swl"><div class="swr" data-k="a">one</div><div class="swr" data-k="b">two</div></div>';
      document.body.appendChild(host);
      let n = 0;
      window.StudioRows.wire(document.getElementById("swl"), { name: "sw-probe", rows: ".swr", key: (r) => r.getAttribute("data-k"),
        main: () => null, menu: (r) => ({ acts: [{ label: "Edit", run: () => { n++; } },
          { label: "Supporting", run: () => { n++; }, checked: r.getAttribute("data-k") === "a" },
          { label: "Remove", run: () => { n++; }, danger: true }] }) });
      const row = document.querySelector(".swr");
      row.focus();
      row.dispatchEvent(new KeyboardEvent("keydown", { key: "ContextMenu", bubbles: true, cancelable: true }));
      await new Promise((r) => setTimeout(r, 200));
      const box = document.getElementById("ctxMenu");
      const kids = Array.from(box.children);
      return { shown: !box.hidden, words: kids.map((e) => (e.tagName === "HR" ? "-" : e.textContent.trim())),
        roles: kids.map((e) => e.getAttribute("role") || ""), checked: kids.map((e) => e.getAttribute("aria-checked")), first: document.activeElement === kids.find((e) => e.tagName !== "HR") };
    });
    check("sw", out.shown && out.words.join("|").indexOf("Supporting") > 0 && out.roles.join() === "menuitem,menuitemcheckbox,separator,menuitem"
      && out.checked.join() === ",true,," && out.words[out.words.length - 1] === "Remove" && out.words[out.words.length - 2] === "-",
      "a switch in a list is a menu item with role menuitemcheckbox and aria-checked; the others are plain items; Remove last under a line", out);
    await page.close();
  });
} finally {
  await browser.close();
  server.close();
  dropScratch(SCRATCH, "studio-lists-keys");
}
process.stdout.write((fails ? "FAILED " : "ok ") + checks + " checks, " + fails + " failed\n");
process.exit(fails ? 1 : 0);
