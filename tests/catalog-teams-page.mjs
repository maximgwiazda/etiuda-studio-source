/* ONE CATALOG ON SEVERAL TEAMS, AS THE PAGE SHOWS IT (ui/catalog-teams.js), in headless Chrome.
 *
 *     node tests/catalog-teams-page.mjs
 *
 * gate-kind: node
 *
 * The designer's drawing and words are the oracle. ui/index.html with a stub window.STUDIO; the catalog, its plan and its revision are
 * src/studio.mjs's own, the teams and what the shell answers are invented here.
 *   cp1   Catalog details names every team, each with Remove, and the bubble that adds one lists only the led teams without the catalog;
 *         Confirm waits for one to be ticked, sends each in turn, and a team just added says it is being sent the revision in Remove's place
 *   cp2   above six teams the one in trouble comes first, then five by name, and Show all shows every one
 *   cp3   a team behind says its revision and why, "the folder" of a team in a folder alone
 *   cp4   Remove says the other teams keep the catalog, and of the last team that it then publishes nowhere
 *   cp13  and how many undecided proposals and flags of that team go with it, where there are any
 *   cp5   the publish window's Teams name every team with its computers, in a narrow window too
 *   cp6   after the press a team that has not got the revision says so with its reason, the section with it, and Close stands where Publish stood;
 *         of more than seven teams it comes first
 *   cp7   a team told of later changes its row by itself, and with every team sent the window says the revision is published
 *   cp8   one team keeps its name and its count, and names the people whose computers wait
 *   cp9   the Overview shows the catalog on each of its teams, and none of them says it holds no catalog
 *   cp10  no line of the new parts is cut, in either language, at 1440 and 900 wide
 *   cp14  a team of another leader: offered from the same bubble, its row says waiting, the revision it is on or how it ended, each with one act;
 *         the publish window names it beside the leader's own, and after the press it is one more row with its own outcome
 *   cp15  the leader of such a team reads the offer on the Overview and the Team page, says yes there, and stops the author with one press that names
 *         what goes back; an administrator stops the catalog on every team in Settings
 *   cp16  that leader makes a copy of their own from the row, no catalog open, and it opens; the row then opens that copy; there is none to make
 *         before a revision has come or once the offer is over, and the author and the leader are each told of it before they answer
 *   cp20  a leader invited to another team reads it once in a bubble under the menu and in Settings: who, to which team, until when, that the desk stays,
 *         what the other leader can do instead and who can remove the role; Close leaves the row, Decline takes both away, and one found to be over says so
 *   cp19  what a leader of another team passed on, as its author has it in Review
 *   cp18  what that leader passes on to the author: the press, no answer, the row with the author and its Undo, the author's answer, and what came back
 *   cp17  that leader, with no catalog of their own, opens the author's catalog from its row on the Overview, which counts what waits in it: Review and
 *         Statistics alone, each change with Reject and no Accept by press or key, a flag with Leave as it is alone, and who writes it said once
 * CATALOG_TEAMS_SHOTS=<folder> writes the states, and adds no check.
 */
import "./licensed-env.mjs";
import { licensedOpts } from "./licensed.mjs";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";
import * as Studio from "../src/studio.mjs";
import * as StatsView from "../src/stats.mjs";
import { viewInput } from "../src/publish.mjs";
import { clearScratch } from "./scratch.mjs";
import { publishAt } from "./plain-publish.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SCRATCH = path.join(ROOT, "scratch", "catalog-teams-page");
const SHOTS = process.env.CATALOG_TEAMS_SHOTS ? path.resolve(process.env.CATALOG_TEAMS_SHOTS) : "";
const ONLY = process.env.CATALOG_TEAMS_ONLY || "";
const CHROME = [process.env.ETIUDA_CHROME, "C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "/usr/bin/google-chrome", "/usr/bin/chromium", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].filter(Boolean).find((p) => fs.existsSync(p));
if (!CHROME) { process.stderr.write("No Chrome browser found to drive\n"); process.exit(1); }

let asserted = 0, failed = 0;
function check(cond, line, seen) {
  asserted++;
  if (cond) process.stdout.write("  ok   " + line + "\n");
  else { failed++; process.stderr.write("  FAIL " + line + (seen === undefined ? "" : ": " + JSON.stringify(seen)) + "\n"); }
}

/* ---- the world: one catalog, published once and changed since ---- */
clearScratch(SCRATCH);
const projects = path.join(SCRATCH, "projects"), share = path.join(SCRATCH, "share");
fs.mkdirSync(projects, { recursive: true }); fs.mkdirSync(share, { recursive: true });
const dir = (await Studio.newProject(projects, "Harbour Lamps", [{ code: "en", name: "English" }, { code: "pl", name: "Polski" }])).dir;
let first = "";
for (const [en, pl] of [["Opening", "Powitanie"], ["Orders", "Zamówienia"], ["Payments", "Płatności"]]) {
  const shelf = (await Studio.addTag(dir, "shelf", { en, pl })).tag.id;
  for (let i = 1; i <= 4; i++) { const c = await Studio.addCard(dir, shelf, en + " " + i, "Thank you for writing."); first = first || c.card.id; }
}
await publishAt(Studio, dir, share, { now: "2026-12-14T09:00:00.000Z", ...(await licensedOpts()) });
await Studio.saveCard(dir, first, { title: { en: "Opening, again", pl: "Powitanie" } });
const wire = (v) => JSON.parse(JSON.stringify(Object.assign({ error: null }, v)));
const opened = wire(await Studio.openProject(dir)), planned = wire(await Studio.publishPlan(dir, await licensedOpts()));
const REV = planned.rev, NEXT = planned.next, CAT = planned.id;
const EXTRA = ["Aurora", "Beacon", "Birch", "Canal", "Cedar", "Copper", "Delta", "Ember", "Fjord", "Garnet", "Heron", "Indigo", "Juniper", "Kestrel", "Lantern", "Maple", "Nimbus", "Orchard", "Pebble", "Quarry", "Rowan", "Saffron"];
const id = (i) => "t-" + (i + 1).toString(16).padStart(16, "0");
const NAMES = ["Harbour", "Evening", "Weekend"].concat(EXTRA).map((n) => n + " team");
const PEOPLE = ["Ada Birch", "Ben Quay", "Cleo Marsh", "Dev Rowe", "Eve Lind", "Finn Hale", "Gia Moss", "Hal Penn", "Ida Reed", "Jon Stone", "Kay West", "Lea Young"];
const team = (i, on, computers) => ({ id: id(i), name: NAMES[i], sealed: true, led: true, relay: { rt: "0".repeat(32) }, catalogs: on ? [CAT] : [], projects: on ? [{ id: CAT, dir, name: "Harbour Lamps", rev: REV }] : [],
  teammates: Array.from({ length: computers }, (_, k) => ({ id: "k-" + (i * 100 + k).toString(16).padStart(16, "0"), name: PEOPLE[k % PEOPLE.length], admitted: true,
    catalog: { title: "Harbour Lamps", rev: k * 5 < computers * 3 || i === 0 ? NEXT : REV, foreign: false, current: true } })) });
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const row = (i, more) => Object.assign({ team: id(i), relay: true, rev: REV, owed: false, why: "", folder: "C:/u/relay/" + "a".repeat(32), keyId: "k1" }, more || {});
/** `on` the teams' rows, `led` how many teams are led, `answer` what a publish says of each team. */
function world(on, led, more) {
  const size = (i) => (i < 3 ? [12, 9, 6][i] : 8 + (i * 7) % 5), has = new Set(on.map((r) => r.team));
  const teams = Array.from({ length: led }, (_, i) => team(i, has.has(id(i)), size(i)));
  const proj = { dir, id: CAT, name: "Harbour Lamps", fileName: planned.fileName, rev: REV, edition: planned.was, counts: planned.counts, langs: ["en", "pl"], editions: 1, checks: 0, changes: 1,
    team: on.length > 0, teams: on, folder: on.length ? on[0].folder : null, published: planned.published, lastEdition: planned.was };
  return Object.assign({ teams, projects: [proj], opened: Object.assign({}, opened, { project: Object.assign({}, opened.project, { teams: on, folder: proj.folder }) }),
    plan: Object.assign({}, planned, { teams: on, folder: proj.folder, place: "the place", toTeamBefore: true, lastKeyId: "k1", signing: { opens: true, keyId: "k1", print: "" } }) }, more || {});
}

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ["--hide-scrollbars", "--no-sandbox"] });
const errors = [];
/* The tree over a local port, for the legs whose bubble is hung by the engine's own module: a page from a file imports none. */
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".svg": "image/svg+xml", ".woff2": "font/woff2" };
const server = http.createServer((req, res) => {
  const file = path.resolve(ROOT, decodeURIComponent(String(req.url || "/").split("?")[0]).replace(/^\/+/, ""));
  if (!file.startsWith(ROOT + path.sep) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.statusCode = 404; res.end(); return; }
  res.setHeader("content-type", TYPES[path.extname(file)] || "application/octet-stream"); res.end(fs.readFileSync(file));
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
async function open(w, o) {
  const at = o || {}, page = await browser.newPage();
  await page.setViewport({ width: at.width || 1440, height: at.height || 900 });
  page.on("pageerror", (e) => errors.push(e.message));
  await page.evaluateOnNewDocument((w, lang) => {
    const copy = (v) => JSON.parse(JSON.stringify(v));
    window.W = w; window.CALLS = [];
    const find = (t) => w.projects[0].teams.concat(w.projects[0].others || []).find((x) => x.team === t);
    window.STUDIO = new Proxy({
      host: async () => ({ version: "0.1.0", lang, uiLang: lang, tabs: w.tabs ? { open: w.tabs.map((d) => ({ dir: d, name: "Harbour Lamps", rev: 1 })), on: "" } : undefined, theme: "light", signIn: ["microsoft"], tour: { offered: true, taken: true, at: 0 } }),
      baseTake: async (team, catalog) => { window.CALLS.push(["baseTake", String(team), String(catalog)]); if (w.copyNo) return { error: w.copyNo }; w.projects.push(w.copy.row); return Object.assign({ error: null }, copy(w.copy.opened)); },
      projects: async () => ({ root: "C:/studio", projects: copy(w.projects), authored: copy(w.authored || []), sample: "" }), reviewCount: async () => copy(w.count || { error: "none" }),
      proposalDecide: async (...a) => { window.CALLS.push(["decide", ...a]); return { error: null, ok: true, applied: [], rejected: Object.keys(a[2]), pending: [], decidedTo: null, answer: "a1" }; },
      passOn: async (...a) => { window.CALLS.push(["passOn", ...a]); if (w.passWaits) await new Promise((r) => (window.GO = (window.GO || []).concat([r]))); if (w.passNo) { const said = { frame: w.passNo, vars: {} }; w.passNo = ""; return { error: said.frame, said }; } Object.assign(w, w.after); return { error: null, ok: true, ids: ["i1"] }; },
      passBack: async (...a) => { window.CALLS.push(["passBack", ...a]); Object.assign(w, w.before); return { error: null, ok: true }; },
      answerUndo: async () => ({ error: null, undone: true, file: null, withdrawn: true }),
      flagKeep: async (...a) => { window.CALLS.push(["keep", ...a]); return { error: null, ok: true, settled: 1, answer: "a2" }; },
      open: async () => copy(w.opened), teams: async () => ({ teams: copy(w.teams) }), publishPlan: async () => copy(w.plan),
      licence: async () => ({ error: null, licence: { status: "active", org: "Harbour Ltd" }, by: "signin", provider: "microsoft", signIn: ["microsoft"], account: "iga@example.test", accountName: "Iga Northfield", holdsLicence: true }),
      desks: async () => (w.desks ? copy(w.desks) : { error: "asked for a team by a catalog on several" }),
      proposals: async () => copy(w.review || { proposals: [], inbox: "" }), proposalOpen: async (dir, file) => copy((w.files || {})[file] || { error: "no such file" }), stats: async () => copy(w.stats || { error: null, folder: null }), aiDrafts: async () => ({ drafts: [] }), aiSettings: async () => ({ provider: "" }),
      teamChoose: async (dir, team) => {
        window.CALLS.push(["choose", team]);
        const r = { team, relay: true, rev: null, owed: true, why: "", folder: "" };
        w.projects[0].teams.push(r); w.opened.project.teams = w.projects[0].teams; w.teams.find((t) => t.id === team).catalogs.push(w.projects[0].id);
        return { error: null, team, carried: true };
      },
      teamLeave: async (dir, team) => {
        window.CALLS.push(["leave", team]);
        w.projects[0].teams = w.projects[0].teams.filter((x) => x.team !== team); w.opened.project.teams = w.projects[0].teams;
        return { error: null };
      },
      publish: async (dir, o) => {
        window.CALLS.push(["publish", o]);
        if (window.HOLD) await window.HOLD;
        w.opened.project.rev = w.plan.next;
        const how = (t) => Object.assign({ state: "sent", why: "" }, (w.said || {})[t.team]), put = (t) => { const h = how(t); t.owed = h.state !== "sent"; t.why = h.why; if (!t.owed) t.rev = w.plan.next; };
        w.projects[0].teams.concat(w.projects[0].others || []).forEach(put);
        Object.assign(w.plan, { rev: w.plan.next, unchanged: true, teams: w.projects[0].teams, others: (w.projects[0].others || []).filter((x) => x.state === "on"), strip: Object.assign({}, w.plan.strip, { groups: [] }) });
        return { error: null, rev: w.plan.next, edition: w.plan.edition, folder: w.plan.folder, teams: w.projects[0].teams.map((t) => Object.assign({ team: t.team, written: true, why: "", state: "sent" }, (w.said || {})[t.team])), others: (w.plan.others || []).map((t) => Object.assign({}, t, { state: "sent", why: "" }, (w.said || {})[t.team])), held: !w.said };
      },
      ...(w.offers ? Object.fromEntries(["offers", "offerMake", "offerAlso", "offerAnswer", "offerStop", "offerStopAll", "authorStop"].map((k) => [k, async (...a) => {
        if (k !== "offers") window.CALLS.push([k, ...a.map((x) => String(x))]);
        if (k !== "offers" && w.next) { Object.assign(w.offers, w.next.offers || {}); if (w.next.others) w.projects[0].others = w.opened.project.others = w.next.others; }
        return Object.assign({ error: null }, copy(w.offers));
      }])) : {}),
      inviteSeen: async (id) => { window.CALLS.push(["inviteSeen", id]); return { error: null }; },
      inviteDecline: async (id) => { window.CALLS.push(["inviteDecline", id]);
        if (w.inviteNo) { if (w.inviteOver) w.offers.waiting = []; return { error: w.inviteNo }; }
        Object.assign(w.offers, (w.next || {}).offers || {}); return Object.assign({ error: null }, copy(w.offers)); },
      onPublishSent: (fn) => { window.SENT = (v) => { const t = find(v.team); if (t && v.sent !== false) { t.owed = false; t.why = ""; t.rev = w.plan.next; } else if (t) { t.owed = true; t.why = v.why || t.why; } fn(v); }; },
    }, { get: (t, k) => (k in t ? t[k] : typeof k !== "string" || k === "then" ? undefined : /^on[A-Z]/.test(k) ? () => {} : async () => ({ error: null })) });
  }, w, at.lang || "en");
  await page.goto(at.served ? "http://127.0.0.1:" + server.address().port + "/ui/index.html" : "file:///" + path.join(ROOT, "ui", "index.html").replace(/\\/g, "/"), { waitUntil: "load" });
  await page.waitForSelector("#rail a", { timeout: 15000 });
  await page.waitForFunction(() => !document.querySelector(".e-launch-veil"), { timeout: 15000 });
  if (at.overview) return page;
  await page.evaluate(() => document.querySelector('#rail [data-act="home"][data-v="library"]').click());
  await page.waitForSelector('#main [data-act="open"]', { timeout: 8000 });
  await page.evaluate(() => document.querySelector('#main [data-act="open"]').click());
  await page.waitForSelector('#rail a[data-v="settings"]', { timeout: 8000 });
  return page;
}
const said = (page, sel) => page.evaluate((s) => { const e = document.querySelector(s); return e ? e.innerText.replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim() : ""; }, sel);
const list = (page, sel) => page.evaluate((s) => Array.from(document.querySelectorAll(s)).map((e) => e.innerText.replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim()), sel);
const press = (page, sel) => page.evaluate((s) => document.querySelector(s).click(), sel);
const waitFor = (page, sel) => page.waitForSelector(sel, { timeout: 8000 });
const settle = (page) => page.evaluate(() => new Promise((r) => setTimeout(r, 450)));
async function details(w, o) { const p = await open(w, o); await press(p, '#rail a[data-v="settings"]'); await waitFor(p, "[data-teams]"); return p; }
const GO = '#pbGo:not([disabled]:not([aria-busy]))', PW = '.edw[data-kind="publish"] ', TEAM = PW + '[data-page="team"]', ROWS = TEAM + " .pb-row";
async function window_(w, o) { const p = await open(w, Object.assign({ served: true }, o)); /* its sections are drawn by the engine's own module */ await press(p, '[data-act="publish"]'); await waitFor(p, PW); await press(p, PW + '.edp-s[data-sec="team"]'); await settle(p); return p; }
async function pressed(w, o) {
  const p = await window_(w, o);
  if (o && o.note) await p.evaluate((q, n) => { const t = document.querySelector(q); t.value = n; t.dispatchEvent(new Event("input", { bubbles: true })); }, PW + "#pbNote-en", o.note);
  await settle(p); await settle(p); await press(p, PW + "#pbGo");
  await p.waitForFunction((q) => !document.querySelector(q), { timeout: 8000 }, PW + GO); await settle(p); return p; /* nothing being new, Publish is greyed */
}
/** What of the new parts is cut: wider than its box, or past the window. */
const cut = (page) => page.evaluate(() => Array.from(document.querySelectorAll("[data-teams] *, .dlg.bub *, .edw[data-kind=\"publish\"] .edp-page:not([hidden]) *, .edw[data-kind=\"publish\"] .edp-nav *")).filter((e) => e.clientWidth && (e.scrollWidth > e.clientWidth + 1 || e.getBoundingClientRect().right > innerWidth + 1))
  .map((e) => e.className + ":" + e.textContent.slice(0, 50)).slice(0, 5));
async function leg(name, fn) {
  if (ONLY && name !== ONLY) return;
  try { await fn(); } catch (e) { check(false, name + " threw: " + String(e && e.message || e).slice(0, 300)); }
}

await leg("cp1", async () => {
  const p = await details(world([row(0), row(1)], 5));
  const rows = await list(p, ".ct-row");
  await press(p, '[data-act="team-add-ask"]'); await waitFor(p, ".ct-pick");
  const offered = await list(p, ".ct-pick label"), shut = await p.$eval("#teamAddGo", (b) => b.disabled), title = await said(p, "#dlg h2"), line = await said(p, "#dlg .body p");
  await press(p, '.ct-pick input[data-team="' + id(2) + '"]'); await press(p, '.ct-pick input[data-team="' + id(4) + '"]');
  const free = await p.$eval("#teamAddGo", (b) => !b.disabled);
  await press(p, "#teamAddGo"); await p.waitForFunction(() => document.querySelectorAll(".ct-row").length === 4, { timeout: 8000 });
  const after = await list(p, ".ct-row"), calls = await p.evaluate(() => window.CALLS), gone = await p.$eval("#scrim", (e) => e.hidden);
  check(rows.join("|") === "Harbour team Remove|Evening team Remove" && offered.join() === "Beacon team,Aurora team,Weekend team".split(",").sort().join() && shut && free
    && title === "Add Harbour Lamps to a team" && line === "Each team added is sent rev " + REV + ".", "cp1 each team with Remove, and the bubble offers only the led teams without the catalog", [rows, offered, shut, free, title, line]);
  check(calls.map((c) => c[1]).join() === [id(2), id(4)].join() && after[2] === "Weekend team Sending rev " + REV + "…" && after[3] === "Beacon team Sending rev " + REV + "…" && gone,
    "cp1 each is added in turn and says it is being sent the revision, in Remove's place", [calls, after, gone]);
  await p.evaluate((t) => window.SENT({ dir: window.W.projects[0].dir, team: t, edition: "x" }), id(2));
  await p.waitForFunction(() => /Weekend team\s*Remove/.test(document.querySelectorAll(".ct-row")[2].innerText), { timeout: 8000 });
  check((await list(p, ".ct-row"))[3].includes("Sending"), "cp1 and takes Remove once the shell says it has it, the other still on its way");
  await p.close();
});

await leg("cp2", async () => {
  const p = await details(world(NAMES.map((_, i) => row(i, i === 1 ? { owed: true, why: "server" } : {})), 25));
  const six = await list(p, ".ct-row .nm"), foot = await list(p, "[data-row=\"teams\"] > .c .btn");
  await press(p, '[data-act="team-rows-all"]');
  const all = await list(p, ".ct-row .nm");
  check(six.join() === "Evening team,Aurora team,Beacon team,Birch team,Canal team,Cedar team" && foot.join() === "Show all: 25" && all.length === 25 && all[0] === "Evening team",
    "cp2 the team in trouble first, then five by name, and Show all for the rest", [six, foot, all.length]);
  await p.close();
});

await leg("cp3", async () => {
  const p = await details(world([row(0), row(1, { owed: true, why: "folder", relay: false }), row(2, { owed: true, why: "server" })], 3));
  const why = await list(p, ".ct-row .why");
  check(why.length === 2 && why[0] === "Still on rev " + REV + ". The folder cannot be reached just now. Studio tries again by itself." && /servers/.test(why[1]) && !/folder/.test(why[1]),
    "cp3 a team behind says its revision and why, the folder only of a team in a folder", why);
  await p.close();
  const o = await details(world([row(0), row(1, { owed: true, why: "other" }), row(2, { owed: true, why: "again" })], 3)), told = await list(o, ".ct-row .why"), over = await cut(o);
  if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await o.screenshot({ path: path.join(SHOTS, "other-revision-en-1440.png") }); }
  check(told[0] === "This team has a different revision, published from another computer. Publish again to give everyone the same revision."
    && told[1] === "Still on rev " + REV + ". Publish again to give everyone the same revision." && !over.length, "cp3 a team only a new publish can bring level says so in full, and never that Studio tries again", [told, over]);
  await o.close();
});

await leg("cp4", async () => {
  const p = await details(world([row(0), row(1)], 2)), ask = async () => { await press(p, '[data-act="team-catalog-leave"]'); await waitFor(p, '[data-act="do-team-catalog-leave"]'); return said(p, "#dlg .body"); };
  const several = await ask(), solid = await said(p, "#dlg .btn.solid");
  await press(p, '[data-act="do-team-catalog-leave"]'); await p.waitForFunction(() => document.querySelectorAll(".ct-row").length === 1, { timeout: 8000 });
  const last = await ask();
  await press(p, '[data-act="do-team-catalog-leave"]'); await p.waitForFunction(() => !document.querySelector(".ct-row") && document.querySelector('[data-act="team-add-ask"]'), { timeout: 8000 });
  check(/The other teams keep it\./.test(several) && !/publishes nowhere/.test(several) && solid === "Cancel" && /it publishes nowhere until it is given a team\./.test(last) && !/other teams/.test(last),
    "cp4 Remove says who keeps the catalog, and of the last team that it publishes nowhere", [several, last, solid]);
  await p.close();
});

await leg("cp13", async () => {
  /* Of the second team: two rows of one proposal, a proposal with a flag beside its one row, and a reply flagged by it. The first team's and the inbox's stay. */
  const p1 = (n, i, more) => Object.assign({ name: n, file: "C:/r/" + n, ok: true, pending: 2, flags: 0, desk: { id: "k-" + "1".repeat(16), name: "Eve Lind" }, team: i < 0 ? null : { id: id(i), name: NAMES[i] } }, more || {});
  const review = { inbox: "", flagsCounted: true, flags: [{ card: first, f: ["x"], teams: [id(1)], langs: ["en"], count: 1, desk: "Eve Lind", team: { id: id(1), name: NAMES[1] }, notes: [] }],
    proposals: [p1("a.ec", 1), p1("b.ec", 1, { flags: 1 }), p1("c.ec", 0), p1("d.ec", -1), p1("e.ec", 1, { pending: 0 })] };
  const ask = async (w, i, o) => { const p = await details(w, o); await press(p, '[data-act="team-catalog-leave"][data-team="' + id(i) + '"]'); await waitFor(p, '[data-act="do-team-catalog-leave"]'); const s = await said(p, "#dlg .body"), c = await cut(p);
    if (SHOTS && i === 1) await p.screenshot({ path: path.join(SHOTS, "remove-waiting-" + (o && o.lang || "en") + "-1440.png") });
    await p.close(); return [s, c]; };
  const [en, c1] = await ask(world([row(0), row(1), row(2)], 3, { review }), 1), [pl, c2] = await ask(world([row(0), row(1), row(2)], 3, { review }), 1, { lang: "pl" }), [none] = await ask(world([row(0), row(1), row(2)], 3, { review }), 2);
  check(/4 proposals from this team are still undecided and leave Review\./.test(en) && /4 nierozpatrzone propozycje tego zespołu znikną z części Do przejrzenia\./.test(pl) && !/proposal/.test(none) && !c1.length && !c2.length,
    "cp13 Remove says how many undecided proposals and flags of that team go with it, and nothing where there are none", [en, pl, none, c1, c2]);
});

await leg("cp5", async () => {
  for (const width of [1440, 900]) {
    const p = await window_(world([row(0), row(1), row(2)], 3), { width, height: width === 900 ? 640 : 900 });
    const goes = await list(p, ROWS), head = await said(p, TEAM), nav = await said(p, PW + '.edp-s[data-sec="team"]');
    const seen = await p.evaluate((q) => Array.from(document.querySelectorAll(q)).every((e) => { const r = e.getBoundingClientRect(); return r.width > 100 && r.height > 20 && r.bottom <= innerHeight; }), ROWS);
    check(goes.join("|") === "Harbour team 12 computers|Evening team 9 computers|Weekend team 6 computers" && /^3 teams Every computer loads the revision by itself, between conversations\. All 27 computers have rev 1/.test(head)
      && /^Teams 3 teams$/.test(nav) && seen, "cp5 the window's Teams name every team with its computers, " + width + " wide", [goes, head, nav, seen]);
    await p.close();
  }
});

await leg("cp6", async () => {
  const late = { [id(1)]: { written: false, why: "folder", state: "kept" } }, edge = (p, sel) => p.$eval(PW + sel, (b) => { const r = b.getBoundingClientRect(); return [Math.round(r.right), Math.round(r.bottom)]; });
  const p = await window_(world([row(0), row(1, { relay: false }), row(2)], 3, { said: late })), both = async () => [await edge(p, "#pbGo"), await edge(p, '.foot [data-act="ed-x"]')], before = await both();
  await p.evaluate((q) => { const t = document.querySelector(q); t.value = "The reply on broken glass is new."; t.dispatchEvent(new Event("input", { bubbles: true })); }, PW + "#pbNote-en");
  await settle(p); await settle(p); await press(p, PW + "#pbGo"); await p.waitForFunction((q) => !document.querySelector(q), { timeout: 8000 }, PW + GO); await settle(p);
  const went = await list(p, ROWS), nav = await said(p, PW + '.edp-s[data-sec="team"]'), tab = await said(p, "#tabs .tab.on .rev"), after = await both();
  const sent = await p.evaluate(() => window.CALLS.find((c) => c[0] === "publish")[1]), note = await p.$eval(PW + "#pbNote-en", (e) => e.value);
  check(went[0] === "Harbour team 12 computers" && went[1] === "Evening team The folder cannot be reached just now. Studio tries again by itself. Not sent yet" && /Not sent yet/.test(nav),
    "cp6 the team without it says so with its reason, and the section with it", [went, nav]);
  check(before.join() === after.join() && note === "" && tab === "rev " + NEXT && sent.coverFolder === "the place" && JSON.stringify(sent.leadNotes || {}).includes("The reply on broken glass is new."),
    "cp6 Close and Publish stand where they stood, the note gone with the revision, the tab on the new one", [before, after, note, tab, sent]);
  await p.close();
  const q = await pressed(world(NAMES.map((_, i) => row(i, i === 1 ? { relay: false } : {})), 25, { said: late })), all = await list(q, ROWS);
  check(all.length === 25 && /^Evening team .*Not sent yet$/.test(all[0]) && /^Harbour team/.test(all[1]), "cp6 of many teams the one without it comes first", all.slice(0, 3));
  await q.close();
});

await leg("cp7", async () => {
  const p = await pressed(world([row(0), row(1), row(2)], 3, { said: { [id(1)]: { state: "waiting" }, [id(2)]: { state: "waiting" } } }));
  const foot = () => said(p, PW + ".edp-status"), one = [await foot(), (await list(p, ROWS)).join("|")];
  const tell = (i, sent, why) => p.evaluate((t, s, why) => window.SENT({ dir: window.W.projects[0].dir, team: t, edition: window.W.plan.edition, ...(s ? {} : { sent: false }), ...(why ? { why } : {}) }), id(i), sent, why || "");
  await tell(1, true); await tell(2, false); await settle(p);
  const two = (await list(p, ROWS)).join("|");
  await tell(2, false, "other"); await settle(p);
  const beaten = (await list(p, ROWS))[2];
  check(/^Weekend team This team has a different revision, published from another computer\. Publish again to give everyone the same revision\. Not sent yet$/.test(beaten), "cp7 a team found to have another computer's revision says so", beaten);
  await tell(2, true); await settle(p);
  const three = [await foot(), (await list(p, ROWS)).join("|")];
  check(one[0] === "Sending rev " + NEXT + "…" && one[1] === "Harbour team 12 computers|Evening team Sending rev " + NEXT + "…|Weekend team Sending rev " + NEXT + "…"
    && /^Harbour team 12 computers\|Evening team 6 of 9\|Weekend team .*servers.* Not sent yet$/.test(two) && three[0] === "Rev " + NEXT + " is published" && three[1] === "Harbour team 12 computers|Evening team 6 of 9|Weekend team 4 of 6",
    "cp7 each team's own word changes its row, and with every team sent the window says the revision is published", [one, two, three]);
  await p.close();
});

await leg("cp8", async () => {
  const w = world([row(0)], 1), roster = w.teams[0].teammates.map((m) => ({ id: m.id, name: m.name, admitted: true }));
  w.teams[0].teammates.slice(0, 2).forEach((m) => { m.catalog.rev = REV; });
  w.desks = { error: null, folder: row(0).folder, team: { id: id(0), name: NAMES[0], led: true, roster } };
  const p = await pressed(w), pane = await said(p, TEAM);
  check(await said(p, PW + ".edp-status") === "Rev " + NEXT + " is published" && /^Harbour team Led by Iga Northfield\. 12 people\. /.test(pane) && pane.includes("10 of 12 computers have rev " + NEXT) && /Without this revision: 2 people Ada Birch, Ben Quay$/.test(pane),
    "cp8 one team keeps its name and names the people still without the revision", pane);
  await p.close();
});

await leg("cp9", async () => {
  const p = await open(world([row(0), row(2)], 3), { overview: true });
  await p.waitForSelector('[data-cv="team"]', { timeout: 8000 });
  await settle(p);
  const teams = await list(p, '[data-cv="team"] .tin'), wires = await p.$$eval(".wires path", (l) => l.length), cards = await p.$$eval("[data-catalog]", (l) => l.length);
  check(/Harbour Lamps/.test(teams[0]) && /holds no catalog/.test(teams[1]) && /Harbour Lamps/.test(teams[2]) && (cards === 0 || wires === 2 * cards), "cp9 each team that has the catalog shows it, and only the one without says it holds none", [teams, wires, cards]);
  await p.close();

  const q = await open(world([row(0), row(2)], 3, { tabs: [dir] }), { overview: true, lang: "pl" });
  await q.waitForSelector('.cv.open[data-cv="cat"]', { timeout: 8000 });
  await settle(q);
  const port = await q.$eval(".cv.open .cp > span", (e) => ({ text: e.innerText.replace(/\u00a0/g, " ").replace(/\s+/g, " "), tip: (e.querySelector("[title]") || e).getAttribute("title") }));
  check(port.text === "do zespo\u0142\u00f3w: Harbour team, Weekend team" && port.tip === "Harbour team, Weekend team", "cp9 a catalog on two teams names both in the plural, the whole list its tooltip", port);
  const landed = [];
  for (const i of [0, 2]) {
    await q.evaluate((n) => document.querySelector('.tcol [data-cv="team"][data-i="' + n + '"]').focus(), i);
    await q.keyboard.press("ArrowLeft");
    landed.push(await q.evaluate(() => [document.activeElement.getAttribute("data-cv"), document.activeElement.getAttribute("data-dir")]));
  }
  check(landed.every((l) => l[0] === "cat" && l[1] === dir), "cp9 Left from either team that carries it reaches the catalog", landed);
  await q.close();
});

await leg("cp10", async () => {
  const some = [];
  const late = { [id(1)]: { written: false, why: "folder", state: "kept" } };
  const all = NAMES.map((_, i) => row(i, i === 1 ? { owed: true, why: "folder", relay: false } : {}));
  const STATES = [["d3", details, () => world([row(0), row(1), row(2)], 8)], ["d25", details, () => world(all, 25)],
    ["dadd", async (w, o) => { const p = await details(w, o); await press(p, '[data-act="team-add-ask"]'); await waitFor(p, ".ct-pick"); await settle(p); return p; }, () => world([row(0), row(1), row(2)], 8)],
    ["drem", async (w, o) => { const p = await details(w, o); await p.evaluate(() => { const b = document.querySelectorAll('[data-act="team-catalog-leave"]'); b[b.length - 1].click(); }); await settle(p); return p; }, () => world([row(0), row(1), row(2)], 8)],
    ["p3", window_, () => world([row(0), row(1), row(2)], 3)], ["p25", window_, () => world(all, 25)],
    ["alate3", (w, o) => pressed(w, Object.assign({ note: "The reply on broken glass now says the lamp is replaced by Saturday." }, o)), () => world([row(0), row(1, { relay: false }), row(2)], 3, { said: late })],
    ["adone3", (w, o) => pressed(w, Object.assign({ note: "The reply on broken glass now says the lamp is replaced by Saturday." }, o)), () => world([row(0), row(1), row(2)], 3)],
    ["alate25", pressed, () => world(all, 25, { said: late })], ["over", (w, o) => open(w, Object.assign({ overview: true }, o)), () => world([row(0), row(2)], 3)]];
  for (const [name, go, w] of STATES) for (const lang of ["en", "pl"]) for (const width of [1440, 900]) {
    if (!SHOTS && name === "over") continue;
    const p = await go(w(), { lang, width, height: width === 900 ? 640 : 900 });
    await settle(p);
    const c = name === "over" ? [] : await cut(p);
    if (c.length) some.push([name, lang, width, c]);
    if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await p.screenshot({ path: path.join(SHOTS, name + "-" + lang + "-" + width + ".png") }); }
    await p.close();
  }
  check(!some.length, "cp10 nothing of the new parts is cut, in either language and at either width", some);
});

await leg("cp11", async () => {
  const from = (i) => ({ id: id(i), name: NAMES[i] }), change = (k) => ({ key: first + "/" + k, id: first, card: first, op: "change", scope: "field", field: "body", lang: "en", title: "Opening, again", was: "Thank you for writing.", becomes: "Thank you for writing to us, " + k + ".", fingerprint: k });
  const line = (i, name) => ({ file: "C:/u/" + name, name: "branch.ec", ok: true, pending: 1, flags: 0, desk: { id: "k-" + String(i).repeat(16), name }, team: from(i), rev: 2, edition: "2026-12-20" });
  const flag = { card: first, langs: ["en"], count: 1, changed: false, f: ["a".repeat(64)], desk: "Cleo Marsh", team: from(1), notes: [{ desk: "k-" + "3".repeat(16), label: "Cleo Marsh", name: "Cleo Marsh", lang: "en", note: "The hours are old.", team: from(1) }] };
  const make = (on) => world(on, 2, { review: { proposals: [line(0, "Ada Birch"), line(1, "Ben Quay")], inbox: "x", flags: [flag], flagsCounted: true },
    files: Object.fromEntries([[0, "Ada Birch"], [1, "Ben Quay"]].map(([i, n]) => ["C:/u/" + n, { error: null, ok: true, file: "C:/u/" + n, name: "branch.ec", deskName: n, desk: { id: "k-" + String(i).repeat(16), name: n }, team: from(i), edition: "2026-12-20", rev: 2, changes: [change("c" + i)] }])) });
  const look = async (on, shot) => { const p = await open(make(on)); await press(p, '#rail a[data-v="proposals"]'); await waitFor(p, ".rvw-g h2"); await settle(p);
    const heads = await list(p, ".rvw-g h2"); await p.evaluate(() => { const r = document.querySelector(".rvw-row.stk-flag"); if (r) r.click(); }); await settle(p); const card = await said(p, ".rvw-row.stk-flag");
    if (SHOTS && shot) { fs.mkdirSync(SHOTS, { recursive: true }); await p.screenshot({ path: path.join(SHOTS, "review-en-1440.png") }); }
    await p.close(); return [heads.join("|"), card]; };
  const two = await look([row(0), row(1)], true), one = await look([row(0)]);
  check(/Ada Birch suggests a change ?Harbour team/.test(two[0]) && /Ben Quay suggests a change ?Evening team/.test(two[0]) && /Cleo Marsh \(Evening team\)/.test(two[1]) && !/team\b/i.test(one[0].replace("The team", "")) && !/Evening/.test(one[1]),
    "cp11 on several teams Review names the team of each proposal and flag, on one team none", [two, one]);
});

/* A team led by somebody else, for its author: `state`, and what the page is told of it. */
const OT = "t-" + "f".repeat(16), OT2 = "t-" + "e".repeat(16), OFFER = "a".repeat(32);
const other = (state, more) => Object.assign({ offer: OFFER, team: OT, name: "Lighthouse team", leader: "Marta Quill", state, by: "", at: 1, rev: null, owed: false, why: "" }, more || {});
const elsewhere = (others, more) => { const w = world(more && more.own === 0 ? [] : [row(0)], 1, { offers: { heard: true, made: [], got: [], led: [], teams: [{ team: OT, label: "Lighthouse team", leader: "Marta Quill" }, { team: OT2, label: "Harvest team", leader: "Otto Vane" }] } });
  w.projects[0].others = others; w.opened.project.others = others; w.plan.others = others.filter((o) => o.state === "on"); return Object.assign(w, more || {}); };
const shoot = async (p, name) => { if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await p.screenshot({ path: path.join(SHOTS, name + ".png") }); } };
const calls = (p) => p.evaluate(() => window.CALLS);
const LANGS = SHOTS ? ["en", "pl"] : ["en"];

await leg("cp14", async () => {
  const some = [];
  for (const lang of LANGS) {
    const en = lang === "en", p = await details(elsewhere([], { next: { others: [other("asked")] } }), { lang });
    await press(p, '[data-act="team-add-ask"]'); await waitFor(p, ".ct-pick"); await settle(p); await shoot(p, "other-add-" + lang);
    const offered = await list(p, ".ct-pick label");
    await press(p, '.ct-pick input[data-team="' + OT + '"]'); await press(p, "#teamAddGo"); await waitFor(p, '[data-other-row]'); await settle(p); await shoot(p, "other-asked-" + lang);
    if (en) check(offered.join("|") === "Lighthouse team led by Marta Quill|Harvest team led by Otto Vane" && JSON.stringify(await calls(p)).includes('["offerMake",') && /Led by Marta Quill\. Offered\. Nothing is sent until the team leader accepts\./.test(await said(p, "[data-other-row]")) && /Withdraw/.test(await said(p, "[data-other-row]")),
      "cp14 a team of another leader is offered the catalog from the same bubble and waits", [offered, await said(p, "[data-other-row]")]);
    some.push(...await cut(p)); await p.close();
    for (const [name, o, re] of [["on", other("on", { rev: REV }), /On rev 1\. After a stop the team keeps the revision it has\./], ["late", other("on", { rev: REV, owed: true, why: "other" }), /Still on rev 1\. This team has a different revision, published from another computer\. Publish again/],
      ["again", other("asked", { again: true, againBy: "Olga Fenn", againAt: Date.UTC(2026, 11, 21, 12) }), /led by Marta Quill\. Offered again by an administrator: Olga Fenn, 21 Dec( 2026)?\. Offered\. Nothing is sent until the team leader accepts\./i],
      ["again-unnamed", other("on", { rev: REV, again: true, againBy: "", againAt: Date.UTC(2026, 11, 21, 12) }), /Offered again by an administrator, 21 Dec( 2026)?\. On rev 1\./],
      ["over", other("over", { by: "leader", rev: REV }), /Marta Quill stopped it\. New revisions no longer reach this team\./]]) {
      const q = await details(elsewhere([o]), { lang }); await waitFor(q, "[data-other-row]"); await settle(q); await shoot(q, "other-" + name + "-" + lang); some.push(...await cut(q));
      if (en) check(re.test(await said(q, "[data-other-row]")), "cp14 its row says " + name, await said(q, "[data-other-row]"));
      await q.close();
    }
    const lines = [];
    for (const why of ["server", "leader", "licence", "seat", "full", "refused", "key", "size", "number", "again"]) {
      const q = await details(elsewhere([other("on", { rev: REV, owed: true, why })]), { lang }); await waitFor(q, "[data-other-row]"); lines.push((await said(q, "[data-other-row] .why")).replace(/^.*? rev 1\. |^.*?Nadal wer\. 1\. /, "")); some.push(...await cut(q)); await q.close();
    }
    if (en) check(new Set(lines).size === lines.length && lines.filter((x) => /cannot be reached/.test(x)).length === 1 && lines.filter((x) => /Studio tries again by itself/.test(x)).length === 7,
      "cp14 what keeps a revision back is said as it is, and only what Studio tries again by itself says so", lines);
    const on = other("on", { rev: REV }), g = await window_(elsewhere([on]), { lang }); await settle(g); await shoot(g, "other-publish-" + lang); some.push(...await cut(g));
    if (en) check(/^2 teams/.test(await said(g, TEAM)) && /Lighthouse team led by Marta Quill/.test(await said(g, TEAM)), "cp14 the publish window names it beside the leader's own", await said(g, TEAM));
    await g.close();
    const a = await pressed(elsewhere([on], { said: { [OT]: { state: "kept", why: "other" } } }), { lang }); await settle(a); await shoot(a, "other-after-" + lang); some.push(...await cut(a));
    const w0 = await said(a, TEAM);
    await a.evaluate((t) => window.SENT({ dir: window.W.projects[0].dir, team: t, other: true, edition: window.W.plan.edition }), OT); await settle(a);
    if (en) check(/Lighthouse team led by Marta Quill This team has a different revision.* Not sent yet/.test(w0) && /Lighthouse team led by Marta Quill sent/.test(await said(a, TEAM)), "cp14 after the press it is one more row with its own outcome, which changes once it is sent", [w0, await said(a, TEAM)]);
    await a.close();
  }
  if (some.length) check(false, "cp14 nothing is cut", some);
});

await leg("cp15", async () => {
  const got = { offer: OFFER, catalog: "tide-tables", name: "Tide tables", team: id(0), label: "Harbour team", leader: "Iga Northfield", author: "Marta Quill", via: "author", at: 1, accepted: 0, ended: 0, by: null };
  const led = (more) => [Object.assign({ team: id(0), catalog: "tide-tables", offer: OFFER, name: "Tide tables", author: "Marta Quill", rev: 5, back: 4, ended: null }, more || {})];
  const base = { heard: true, made: [], got: [], led: [], teams: [{ team: OT, label: "Lighthouse team", leader: "Marta Quill" }] };
  for (const lang of LANGS) {
    const en = lang === "en", p = await open(world([row(0)], 1, { offers: Object.assign({}, base, { got: [Object.assign({ replaces: "Tide hours" }, got)] }), next: { offers: { got: [], led: led({ rev: null, back: null }) } } }), { lang, overview: true });
    await waitFor(p, "[data-offer-asked]"); await settle(p); await shoot(p, "leader-overview-" + lang);
    const line = await said(p, "[data-offer-asked]"), count = await said(p, '#rail [data-act="home"][data-v="team"]');
    await press(p, '[data-act="offer-see"]'); await waitFor(p, '[data-act="offer-accept"]'); await settle(p); await shoot(p, "leader-offer-" + lang);
    const asks = await said(p, '[data-tm="offer"]');
    await press(p, '[data-act="offer-accept"]'); await waitFor(p, '[data-tm="author"]'); await settle(p);
    if (en) check(/Marta Quill offers Harbour team the catalog Tide tables\./.test(line) && count === "Team 1" && /This team already has the catalog Tide hours, with the same id\. Accepting this offer replaces it\. Accept Decline/.test(asks) && JSON.stringify(await calls(p)).includes('["offerAnswer","' + OFFER + '","accept"]'), "cp15 the offer is read on the Overview and answered on the Team page", [line, asks]);
    await p.close();
    for (const [name, l, how, re] of [["stop", led(), "back", /rev 5\. Stop puts rev 4 back on every computer of the team, under your signature\. Stop Take as a base$/], ["ended", led({ ended: { at: 1, by: "author" } }), "back", /Marta Quill stopped sending this catalog\..*Put rev 4 back Keep rev 5$/],
      ["stopping", led({ stopping: true, rev: 4, back: null }), "", /^Tide tables, written by Marta Quill Stopped on this computer\. It takes effect when Studio is next online, and the team then has rev 4\.$/]]) {
      const q = await open(world([row(0)], 1, { offers: Object.assign({}, base, { led: l }), next: { offers: { led: [] } } }), { lang, overview: true });
      const over = await said(q, '[data-cv="team"] .tin');
      await press(q, '#rail [data-act="home"][data-v="team"]'); await waitFor(q, '[data-tm="author"]'); await settle(q); await shoot(q, "leader-" + name + "-" + lang);
      const says = await said(q, '[data-tm="author"]');
      if (how) await press(q, '[data-act="author-stop"][data-how="' + how + '"]'); await settle(q);
      if (en && name === "stop") check(re.test(says) && JSON.stringify(await calls(q)).includes('["authorStop","' + id(0) + '","tide-tables","back"]') && !(await said(q, '[data-tm="author"]')) && /Harbour Lamps rev 1 Tide tables rev 5$/.test(over), "cp15 one press stops the author, and says before it which revision goes back", [says, over]);
      else if (en) check(re.test(says), name === "ended" ? "cp15 an author who stopped leaves the choice to the leader" : "cp15 a stop that waits for the network says so and asks for nothing more", says);
      await q.close();
    }
    const s = await open(world([row(0)], 1, { offers: Object.assign({}, base, { all: [Object.assign({}, got, { accepted: 5 })] }) }), { lang, overview: true });
    await s.evaluate(() => { const b = document.querySelector('[data-act="settings"]'); if (b) b.click(); }); await settle(s);
    await s.evaluate(() => { const b = document.querySelector('.sx-nav [data-v="teams"], .sx-nav [data-sec="teams"], [data-act="sx-sec"][data-v="teams"]'); if (b) b.click(); }); await waitFor(s, "[data-offer-row]"); await settle(s); await shoot(s, "admin-settings-" + lang);
    const r = await said(s, "[data-offer-row]"); await press(s, '[data-act="offer-stop-all"]'); await settle(s);
    if (en) check(/Tide tables, written by Marta Quill/.test(r) && /Harbour team\. After a stop/.test(r) && JSON.stringify(await calls(s)).includes('["offerStopAll","' + OFFER + '"]'), "cp15 an administrator stops it on every team in Settings", r);
    await s.close();
  }
});

await leg("cp17", async () => {
  const AT = "C:/u/authored/" + id(0) + "/tide-tables", FILE = "C:/u/relay/desks/k-1/Tide.ec", card = opened.draft.cards.find((c) => c.id === first);
  const change = (n, path, was, becomes) => ({ key: "card:" + n + ":" + path, op: "change", scope: "card", kind: "card", id: n, path, title: "Opening, again", was, becomes, decided: false, conflict: false, fingerprint: "p" + path, goes: true, also: null, cardLang: "en", origLang: "en", from: was, to: becomes });
  const rows = [change(first, "body.en", "Thank you for writing.", "Thank you for writing to us.")], second = opened.draft.cards[1].id;
  const w = () => Object.assign(world([], 1), { projects: [], authored: [{ dir: AT, id: "tide-tables", name: "Tide tables", rev: 5, edition: "2026-12-20", team: id(0), author: "Marta Quill", ended: "" }], count: { error: null, files: 1, flags: 1, findings: 0, drafts: 0 },
    opened: Object.assign({}, opened, { dir: AT, name: "Tide tables", lint: { errors: 0, warnings: 0, awaiting: 0, suggestions: 0, rows: [] }, project: { id: "tide-tables", rev: 5, edition: "2026-12-20", teams: [row(0)], author: { name: "Marta Quill", offer: OFFER } } }),
    review: { error: null, inbox: "", flagsCounted: true, proposals: [{ file: FILE, name: "Tide.ec", ok: true, pending: 1, flags: 0, desk: { id: "k-1", name: "Dev Rowe" }, team: { id: id(0), name: NAMES[0] } }], flags: [{ card: second, title: "Opening 2", langs: ["en"], count: 1, notes: [{ name: "Ada Birch", note: "The day is wrong." }], f: ["f1"] }] },
    files: { [FILE]: { error: null, ok: true, file: FILE, name: "Tide.ec", desk: { id: "k-1", name: "Dev Rowe" }, deskName: "Dev Rowe", team: { id: id(0), name: NAMES[0] }, notes: [], based: true, changes: rows, pending: rows.map((r) => r.key) } } });
  for (const lang of ["en", "pl"]) for (const width of [1440, 900]) {
    const en = lang === "en" && width === 1440, p = await open(w(), { lang, width, overview: true }), at = "leader-reads-" + lang + "-" + width;
    await waitFor(p, "[data-in-author] .cc"); await settle(p); await shoot(p, at + "-overview");
    const line = await said(p, "[data-in-author]"), disc = await p.$eval("#discReview b", (b) => b.textContent);
    await press(p, "[data-in-author]"); await waitFor(p, "#stkList .rvw-row"); await settle(p); await shoot(p, at + "-review");
    const rail = await list(p, "#rail a[data-v]"), by = await said(p, ".rvw-by"), keys = await p.$$eval("#stkList [data-act='stk-a']", (l) => l.map((b) => b.textContent.trim())), discs = await p.evaluate(() => ["#discNew", "#discImport", "#discPublish"].every((x) => document.querySelector(x).hidden));
    if (!en) { await press(p, '#rail a[data-v="stats"]'); await settle(p); const wide = await p.evaluate(() => [...document.querySelectorAll("#main *")].filter((e) => e.getClientRects().length && e.getBoundingClientRect().right > innerWidth + 1).length); check(!wide && by, "cp17 nothing of it runs past the window, " + lang + " " + width, wide); await p.close(); continue; }
    check(/^Tide tables Review: 2 rev 5$/.test(line) && disc === "2", "cp17 the author's catalog stands on the Overview of a leader with none of their own, with what waits in it", [line, disc]);
    check(rail.join("|") === "Review 2|Statistics" && discs, "cp17 it opens with Review and Statistics alone, and no way to write, import or publish", [rail, discs]);
    check(by === "Marta Quill writes this catalog, so only they can accept a change to it." && keys.map((k) => k.replace(/^[ARS](?=[A-Z])/, "")).join() === "Pass on,Reject,Pass on,Leave as it is,Later", "cp17 a change offers Pass on and Reject, a flag Pass on and Leave as it is, nothing accepts either, and the page says who writes it", [by, keys]);
    await p.keyboard.down("Shift"); await p.keyboard.press("A"); await p.keyboard.up("Shift"); await settle(p);
    const none = (await p.evaluate(() => window.CALLS)).filter((c) => c[0] === "decide");
    await p.evaluate(() => [...document.querySelectorAll("#stkList [data-act='stk-a']")].find((b) => /Reject/.test(b.textContent)).click()); await settle(p);
    const did = (await p.evaluate(() => window.CALLS)).filter((c) => c[0] === "decide");
    check(!none.length && did.length === 1 && Object.values(did[0][3]).join() === "reject", "cp17 no key accepts it, and one press puts it aside", [none, did]);
    await press(p, '#rail a[data-v="stats"]'); await settle(p); await shoot(p, at + "-stats");
    check(/Statistics/.test(await said(p, "#main h1")), "cp17 Statistics opens beside it"); await p.close();
  }
  /* PASS ON: what the page asks, what it says of each answer, and where the row stands then. */
  const flagRow = w().review.flags[0], fileNow = (state) => ({ [FILE]: Object.assign({}, w().files[FILE], { changes: rows.map((r) => Object.assign({}, r, state ? { decided: true, passed: { id: "i1", state, at: 1 } } : {})), pending: [] }) });
  const reviewNow = (state, flag) => ({ error: null, inbox: "", flagsCounted: true, proposals: [Object.assign({}, w().review.proposals[0], state ? { pending: 0, passed: [state] } : {})], flags: flag ? [] : [flagRow], ...(flag ? { passedFlags: [{ card: second, count: 1, f: ["f1"], ids: ["i2"], state: flag }] } : {}) });
  const lines = (p) => p.$$eval("#stkList .rvw-g", (gs) => gs.map((g) => g.querySelector("h2").textContent.trim() + ": " + [...g.querySelectorAll(".rvw-row")].map((r) => (r.querySelector(".rvw-said") || { textContent: "waits" }).textContent.trim() + (r.querySelector(".rvw-link") ? " +Undo" : "")).join("; ")));
  const NO = "Etiuda's servers did not answer, so nothing was passed on. Try again in a moment.";
  for (const lang of ["en", "pl"]) for (const width of [1440, 900]) {
    const en = lang === "en" && width === 1440, first1 = w(), p = await open(Object.assign(first1, { passNo: NO, before: { review: first1.review, files: first1.files }, after: { review: reviewNow("with"), files: fileNow("with") } }), { lang, width, overview: true }), at = "leader-passes-" + lang + "-" + width;
    await waitFor(p, "[data-in-author] .cc"); await press(p, "[data-in-author]"); await waitFor(p, "#stkList .rvw-row"); await settle(p);
    const passes = () => p.evaluate(() => document.querySelector('#stkList [data-key^="row:"] [data-a="pass"]').click());
    await passes(); await settle(p);
    const no = await said(p, "#stkList .rvw-row.hand"), stays = await lines(p); await shoot(p, at + "-refused");
    await (en ? p.keyboard.press("a") : passes()); await settle(p);
    const asked = (await p.evaluate(() => window.CALLS)).filter((c) => c[0] === "passOn"), on = await lines(p), waits = await said(p, "#stkLede"); await shoot(p, at + "-with");
    if (!en) { const wide = await p.evaluate(() => [...document.querySelectorAll("#main *")].filter((e) => e.getClientRects().length && e.getBoundingClientRect().right > innerWidth + 1).length); check(!wide && (lang === "en" || !on.some((l) => /author|Passed|With/.test(l))), "cp18 passed on, nothing of it runs past the window or stays in English, " + lang + " " + width, [wide, on]); await p.close(); continue; }
    check(no.includes(NO) && !/Not saved/.test(no) && stays.length === 2 && stays.every((l) => /: waits$/.test(l)), "cp18 with no answer the change stays where it was and says why", [no, stays]);
    check(asked.length === 2 && JSON.stringify(asked[1][2]) === JSON.stringify({ file: FILE, seen: { [rows[0].key]: "pbody.en" } }) && on.length === 2 && on[1] === "Passed on to the author: With the author +Undo" && /1 decision waits/.test(waits), "cp18 passed on, the change stands under its own heading with the author, and waits no more", [asked, on, waits]);
    await p.evaluate(() => document.querySelector('[data-act="stk-pass-back"]').click()); await settle(p);
    const back = (await p.evaluate(() => window.CALLS)).filter((c) => c[0] === "passBack"), again = await lines(p);
    check(back.length === 1 && JSON.stringify(back[0][2]) === '["i1"]' && again.length === 2 && again.every((l) => /: waits$/.test(l)), "cp18 Undo takes it back, and it waits for the leader again", [back, again]);
    /* Two presses, the second before the first is answered: both are asked, each on its own row, and both rows say they are at work. */
    await p.evaluate(() => { window.W.passWaits = true; window.CALLS.length = 0; });
    const busy = () => p.$$eval("#stkList [data-act='stk-a']", (l) => l.filter((b) => b.getAttribute("aria-busy") === "true" && b.disabled).map((b) => b.getAttribute("data-key").split(":")[0]).join());
    await passes(); const at1 = await busy(); await p.evaluate(() => document.querySelector('#stkList [data-key^="flag:"] [data-a="pass"]').click()); await shoot(p, at + "-busy");
    const at2 = await busy(), both = (await p.evaluate(() => window.CALLS)).filter((c) => c[0] === "passOn").length;
    await p.evaluate(() => { window.W.passWaits = false; window.GO.forEach((r) => r()); }); await settle(p);
    check(at1 === "row" && at2 === "row,flag" && both === 2 && (await busy()) === "", "cp18 a second row is passed on while the first is still asked, and each shows it is at work", [at1, at2, both, await busy()]);
    const heard = {};
    for (const [state, flag] of [["yes", "no"], ["no", "yes"]]) {
      await p.evaluate((r, f) => Object.assign(window.W, { review: r, files: f }), reviewNow(state, flag), fileNow(state));
      await p.waitForFunction((want) => (document.querySelector("#stkList") || { textContent: "" }).textContent.includes(want), { timeout: 15000 }, state === "yes" ? "Accepted by the author" : "Rejected by the author").catch(() => {}); await settle(p);
      heard[state] = await lines(p); await shoot(p, at + "-answered-" + state);
    }
    check(same(heard, { yes: ["Passed on to the author: Accepted by the author; Left as it is by the author"], no: ["Passed on to the author: Rejected by the author; Changed by the author"] }), "cp18 the author's answers are heard while the page is open, and none is taken back then", heard);
    await p.evaluate((r, f) => Object.assign(window.W, { review: r, files: f }), reviewNow("part", "no"), fileNow("part"));
    await p.waitForFunction(() => /in part/.test(document.querySelector("#stkList").textContent), { timeout: 15000 }).catch(() => {}); await settle(p); await shoot(p, at + "-answered-part");
    check((await lines(p)).join() === "Passed on to the author: Accepted in part by the author; Left as it is by the author", "cp18 a change of which the author accepted some says so", await lines(p));
    const byline = () => p.$eval(".rvw-by", (e) => !e.hidden), idle = await byline();
    await p.evaluate((r, f) => Object.assign(window.W, { review: r, files: f }), Object.assign(reviewNow("", ""), { cameFlags: [{ card: second, late: true }], passedUnread: ["passed.json"] }), { [FILE]: Object.assign({}, w().files[FILE], { changes: rows.map((r) => Object.assign({}, r, { came: "late" })) }) });
    await p.waitForFunction(() => document.querySelectorAll("#stkList [data-came]").length === 2, { timeout: 15000 }).catch(() => {}); await settle(p); await shoot(p, at + "-late");
    check(await p.$$eval("#stkList [data-came]", (l) => l.map((x) => x.textContent).join()) === "Came back, answer not known,Came back, answer not known", "cp18 what the server let go too long after it was last read does not claim that nobody answered");
    check(/^passed\.json could not be read, so what was passed on may be missing here or shown as still waiting\.$/.test(await said(p, "#stkList [data-unread]")), "cp18 a record of what was passed on that does not read is named in Review", await said(p, "#stkList [data-unread]"));
    await p.evaluate((r, f) => Object.assign(window.W, { review: r, files: f }), Object.assign(reviewNow("", ""), { cameFlags: [second] }), { [FILE]: Object.assign({}, w().files[FILE], { changes: rows.map((r) => Object.assign({}, r, { came: true })) }) });
    await p.waitForFunction(() => [...document.querySelectorAll("#stkList [data-came]")].filter((x) => /unanswered/.test(x.textContent)).length === 2, { timeout: 15000 }).catch(() => {});
    check(await p.$$eval("#stkList [data-came]", (l) => l.map((x) => x.textContent).join()) === "Came back unanswered,Came back unanswered", "cp18 what came back unanswered waits again and says so");
    check(idle === false && (await byline()) === true, "cp18 who writes the catalog is said over rows that wait, and not where none does", [idle, await byline()]);
    await p.evaluate((r, f) => { document.querySelector('#stkList [data-key^="flag:"] [data-a="no"]').click(); Object.assign(window.W, { review: r, files: f }); }, Object.assign(reviewNow("with", ""), { flags: [] }), fileNow("with")); await settle(p);
    const beside = await lines(p);
    const could = await p.evaluate(() => document.querySelectorAll('#stkList [data-act="stk-unanswer"]').length);
    await p.evaluate((r) => Object.assign(window.W, { review: r }), Object.assign(reviewNow("with", ""), { flags: [], flagsSent: ["f1"] }));
    await p.waitForFunction(() => !document.querySelector('#stkList [data-act="stk-unanswer"]'), { timeout: 15000 }).catch(() => {});
    check(could === 1 && beside.some((l) => /With the author/.test(l)) && !(await p.$('#stkList [data-act="stk-unanswer"]')), "cp18 an answer given beside what is with the author leaves that row in place, and offers no Undo once the team has received it", [could, beside]); await p.close();
  }
  const keysOf = async (more) => { const x = w(); more(x); const p = await open(x, { overview: true }); await waitFor(p, "[data-in-author] .cc"); await press(p, "[data-in-author]"); await waitFor(p, "#stkList .rvw-row"); await settle(p); const k = await p.$$eval("#stkList [data-act='stk-a']", (l) => l.map((b) => b.getAttribute("data-a")).filter((a) => a !== "later").join()); await p.close(); return k; };
  const only = { "the author has stopped": await keysOf((x) => { x.opened.project.author.ended = 1; }), "no revision to compare": await keysOf((x) => { x.files[FILE].based = false; }), "a field that does not go": await keysOf((x) => { x.files[FILE].changes = [Object.assign({}, rows[0], { goes: false })]; }) };
  check(same(only, { "the author has stopped": "no,no", "no revision to compare": "no,pass,no", "a field that does not go": "no,pass,no" }), "cp18 where it cannot go to the author, Pass on is not offered", only);
  const x = w(); x.opened.project.author.ended = 1; const p = await open(x, { overview: true }); await waitFor(p, "[data-in-author] .cc"); await press(p, "[data-in-author]"); await waitFor(p, "#stkList .rvw-row"); await settle(p);
  const saysNow = () => p.$eval(".rvw-by", (e) => (e.hidden ? "" : e.textContent)), over = await saysNow();
  await p.evaluate(() => { window.W.review = Object.assign({}, window.W.review, { proposals: [], flags: [] }); }); await p.waitForFunction(() => !document.querySelector("#stkList .rvw-row"), { timeout: 15000 }).catch(() => {}); await settle(p);
  check(over === "Marta Quill no longer sends this catalog, so a change to it cannot be accepted." && !(await p.$("#stkList .rvw-row")) && (await saysNow()) === "", "cp18 that the author has stopped is said over rows that wait, and not where none does", [over, await saysNow()]); await p.close();
});
/* What a leader of another team passed on, as its author has it: the rows of Review as any other's, under that leader's name and team. */
await leg("cp19", async () => {
  const IN = dir + "/inbox/passed-" + "1".repeat(32) + ".ec", c = opened.draft.cards[0].id, from = { id: id(5), name: "Quay team" };
  const rows = [{ key: "card:" + c + ":body.en", op: "change", scope: "card", kind: "card", id: c, path: "body.en", title: "Opening, again", was: "Thank you.", becomes: "Thank you for writing.", decided: false, conflict: false, fingerprint: "p1", goes: true, also: null, cardLang: "en", origLang: "en", from: "Thank you.", to: "Thank you for writing." }];
  for (const lang of ["en", "pl"]) {
    const p = await open(Object.assign(world([row(0)], 1), { review: { error: null, inbox: dir + "/inbox", flagsCounted: true, proposals: [{ file: IN, name: "passed-1.ec", ok: true, pending: 1, flags: 0, desk: null, team: from, passedIn: { leader: "Iga Northfield" } }], flags: [{ card: opened.draft.cards[1].id, title: "Opening 2", desk: "Iga Northfield", team: from, langs: ["en"], count: 1, notes: [{ name: "Iga Northfield", team: from, note: "The day is wrong." }], f: ["f7"] }] },
      files: { [IN]: { error: null, ok: true, file: IN, name: "passed-1.ec", desk: null, deskName: "", team: from, passedIn: { leader: "Iga Northfield" }, based: false, notes: [], changes: rows, pending: rows.map((r) => r.key) } } }), { lang });
    await press(p, '#rail a[data-v="proposals"]'); await waitFor(p, "#stkList .rvw-row"); await settle(p); await shoot(p, "author-has-" + lang);
    const text = await said(p, "#stkList"), acts = await p.$$eval('#stkList [data-key^="row:"] [data-act="stk-a"]', (l) => l.map((b) => b.getAttribute("data-a")).join()), asks = !!(await p.$("#stk .stk-from"));
    if (lang === "en") check(/Iga Northfield suggests a change ?Quay team/.test(text) && /The day is wrong/.test(text) && /^yes,no/.test(acts) && !/passed-|\.ec/.test(text) && !asks, "cp19 the author has a passed change and flag under that leader's name and team, to accept or reject as any other", [text, acts, asks]);
    else check(/Iga Northfield/.test(text) && !/suggests|passed-/.test(text), "cp19 and in Polish", text);
    if (lang === "en") {
      await p.evaluate(() => { document.querySelector('#stkList [data-key^="row:"] [data-a="no"]').click(); window.W.review = Object.assign({}, window.W.review, { proposals: [] }); }); await settle(p);
      const could = await p.evaluate(() => document.querySelectorAll('#stkList [data-act="stk-unanswer"]').length), did = (await calls(p)).find((x) => x[0] === "decide");
      await p.evaluate((f) => { window.W.review = Object.assign({}, window.W.review, { filesSent: [f] }); }, IN.split("/").pop());
      await p.waitForFunction(() => !document.querySelector('#stkList [data-act="stk-unanswer"]'), { timeout: 15000 }).catch(() => {});
      check(could === 1 && did && did[4] === "Iga Northfield" && !(await p.$('#stkList [data-act="stk-unanswer"]')), "cp19 it is decided as that leader's, and offers no Undo once the answer has gone", [could, did]);
      await p.evaluate(() => { document.querySelector('#stkList [data-key^="flag:"] [data-a="no"]').click(); window.W.review = Object.assign({}, window.W.review, { flags: [] }); }); await settle(p);
      await p.evaluate(() => { [...document.querySelectorAll('#stkList [data-act="stk-unanswer"]')].pop().click(); }); await settle(p); await shoot(p, "author-withdrawn");
      const line = await said(p, "#undo"), seen = await p.$eval("#undo", (e) => !e.hidden && e.getClientRects().length > 0);
      check(seen && /^Undone\. This is no longer open, so it does not wait here again\./.test(line) && !/Undo$/.test(line), "cp19 an answer undone after its leader took the text back says that nothing waits any more", [seen, line]);
    }
    await p.close();
  }
});

await leg("cp16", async () => {
  const COPY = "C:/studio/Tide tables 2", led = (more) => [Object.assign({ team: id(0), catalog: "tide-tables", offer: OFFER, name: "Tide tables", author: "Marta Quill", rev: 5, back: 4, ended: null }, more || {})];
  const base = { heard: true, made: [], got: [], led: led(), teams: [{ team: OT, label: "Lighthouse team", leader: "Marta Quill" }] };
  const row2 = Object.assign({}, world([row(0)], 1).projects[0], { dir: COPY, id: "own-copy", name: "Tide tables 2", rev: 0, edition: "", team: false, teams: [], folder: null, published: false, base: { from: "tide-tables", team: id(0), rev: 5 } });
  const copyOf = { row: row2, opened: Object.assign({}, opened, { dir: COPY, name: "Tide tables 2", project: Object.assign({}, opened.project, { id: "own-copy", rev: 0, teams: [], folder: null, base: row2.base }) }) };
  const at = async (offers, lang, more) => { const p = await open(world([row(0)], 1, Object.assign({ offers: Object.assign({}, base, offers), copy: copyOf }, more)), { lang, overview: true });
    await press(p, '#rail [data-act="home"][data-v="team"]'); await waitFor(p, '[data-tm="author"], [data-tm="offer"]'); await settle(p); return p; };
  const take = '[data-act="offer-base-take"]', some = [];
  for (const lang of LANGS) {
    const en = lang === "en", p = await at({}, lang);
    await shoot(p, "copy-take-" + lang); some.push(...await cut(p));
    const says = await said(p, '[data-tm="author"] .ct-foot');
    await press(p, take); await p.waitForFunction(() => !document.querySelector('[data-tm="author"]'), { timeout: 8000 }).catch(() => {}); await settle(p);
    const did = await calls(p), on = await p.evaluate(() => document.body.innerText.includes("Tide tables 2")), still = await p.$('[data-tm="author"]');
    if (en) check(/^Stop Take as a base$/.test(says) && did.filter((c) => c[0] === "baseTake").length === 1 && JSON.stringify(did).includes('["baseTake","' + id(0) + '","tide-tables"]') && on && !still, "cp16 the row makes the leader's own copy and opens it", [says, did, on, !!still]);
    await press(p, '[data-act="to-projects"]'); await settle(p); const go = await p.$('#rail [data-act="home"][data-v="overview"]'); if (go) await go.evaluate((x) => x.click()); await settle(p); await shoot(p, "copy-overview-" + lang);
    const chips = await list(p, "#main .cc.out"); if (en) check(chips.includes("your own copy: Tide tables, written by Marta Quill"), "cp16 on the Overview the copy says what it was made from", chips);
    await p.close();
    const h = await at({}, lang, { projects: world([row(0)], 1).projects.concat([row2]) }); await shoot(h, "copy-held-" + lang); some.push(...await cut(h));
    const held = await h.evaluate(() => { const b = document.querySelector('[data-tm="author"] [data-act="open"]'); return b ? [b.getAttribute("data-dir"), b.textContent] : null; });
    if (en) check(!(await h.$(take)) && held && held[0] === COPY && held[1] === "Open Tide tables 2", "cp16 where the copy is made, the row opens it by its name", held);
    await h.close();
    if (en) {
      const none = {};
      for (const [name, l] of [["no revision yet", { rev: null, back: null }], ["the author stopped", { ended: { at: 1, by: "author" } }], ["stopped here", { stopping: true, rev: 4, back: null }]]) { const q = await at({ led: led(l) }, lang); if (await q.$(take)) none[name] = 1; await q.close(); }
      check(!Object.keys(none).length, "cp16 there is no copy to make before a revision has come, nor once the offer is over", none);
      const no = await at({}, lang, { copyNo: "That offer is no longer open. Nothing was changed." }); await press(no, take); await settle(no);
      check(/That offer is no longer open\. Nothing was changed\./.test(await said(no, "body")) && !!(await no.$('[data-tm="author"]')), "cp16 a refusal is said where the leader pressed", (await said(no, "body")).slice(0, 300)); await no.close();
    }
    const g = await at({ led: [], got: [{ offer: OFFER, catalog: "tide-tables", name: "Tide tables", team: id(0), label: "Harbour team", leader: "Iga Northfield", author: "Marta Quill", via: "author", at: 1, accepted: 0, ended: 0, by: null }] }, lang);
    await shoot(g, "copy-offer-" + lang); some.push(...await cut(g)); await g.close();
  }
  check(!some.length, "cp16 nothing is cut", some);
});

await leg("cp20", async () => {
  const W = { id: "f".repeat(32), name: "Marta Quill", label: "Lighthouse team", until: Date.UTC(2027, 0, 12, 12), owner: false, same: true, closed: false };
  const base = { heard: true, made: [], got: [], led: [], teams: [] }, on = (more, extra) => world([row(0)], 1, Object.assign({ offers: Object.assign({}, base, { waiting: [Object.assign({}, W, more)] }) }, extra));
  const some = [], cutIn = (p) => p.evaluate(() => Array.from(document.querySelectorAll("#invBub *, [data-row^=invite] *")).filter((e) => e.clientWidth && e.scrollWidth > e.clientWidth + 1).map((e) => e.className + ":" + e.textContent.slice(0, 50)));
  const settings = async (p) => { await p.evaluate(() => { document.querySelector("#btnMenu").click(); }); await settle(p); await press(p, '[data-act="settings"]'); await waitFor(p, '#main [data-row="licence"]'); await settle(p); };
  for (const lang of ["en", "pl"]) {
    const en = lang === "en", p = await open(on(), { overview: true, lang, served: true });
    await waitFor(p, "#invBub"); await settle(p); await shoot(p, "invited-bubble-" + lang);
    const bub = await said(p, "#invBub"), focus = await p.evaluate(() => !!document.activeElement.closest("#invBub")), at = await p.evaluate(() => { const b = document.querySelector("#invBub"), q = b.getBoundingClientRect(), m = document.querySelector("#btnMenu").getBoundingClientRect();
      return { shown: getComputedStyle(b).visibility === "visible" && getComputedStyle(b).opacity === "1", under: q.top >= m.bottom - 1 && q.top < m.bottom + 24, inside: q.left >= 0 && q.right <= innerWidth && q.bottom <= innerHeight }; });
    check(at.shown && at.under && at.inside, "cp20 the bubble hangs under the menu button, whole and in view", at);
    if (en) check(bub === "Invitation to Lighthouse team From Marta Quill. Open until 12 Jan 2027. A team leader cannot join another team, so your desk stays on its present team. "
      + "The inviting leader can offer your team a catalog instead. An administrator can remove the team leader role. Decline Close" && !focus, "cp20 the bubble says the whole of it, and takes no focus", bub);
    else check(/^Zaproszenie do zespołu Lighthouse team Od: Marta Quill\. Zaproszenie ważne do/.test(bub) && /Odrzuć/.test(bub), "cp20 and in Polish", bub);
    const gaps = await p.evaluate(() => { const q = (e) => e.getBoundingClientRect(), b = document.querySelector("#invBub"), t = [...b.querySelectorAll("h3,.vb-out")].map(q), a = b.querySelector(".tour-actions"), k = q(a.querySelector(".btn"));
      return { between: t.slice(1).map((r, i) => Math.round(r.top - t[i].bottom)), above: Math.round(q(a).top - t[t.length - 1].bottom), below: Math.round(k.top - q(a).top - 1) }; });
    check(new Set(gaps.between).size === 1 && gaps.above === gaps.below, "cp20 one gap from title to last line, and the line above the buttons has the same space on both sides", gaps);
    some.push(...await cutIn(p));
    await press(p, '#invBub [data-act="invite-close"]'); await settle(p);
    const gone = !(await p.$("#invBub")); await settings(p); await shoot(p, "invited-row-" + lang);
    const line = await said(p, '[data-row="invite-0"]'); const inks = await p.evaluate(() => [...document.querySelectorAll('[data-row="invite-0"] :is(small,.sx-sub .n)')].map((e) => getComputedStyle(e).color));
    check(inks.length === 3 && new Set(inks).size === 1, "cp20 the row's three lines are all the grey of a row's small text", inks); some.push(...await cutIn(p));
    if (en) check(gone && /^Invitation to Lighthouse team Decline From Marta Quill|^Invitation to Lighthouse team From Marta Quill/.test(line) && /Decline/.test(line) && (await calls(p)).some((c) => c[0] === "inviteSeen" && c[1] === W.id), "cp20 closed, it is not said again and its row stands in Settings", line);
    await p.evaluate(() => { window.W.next = { offers: { waiting: [] } }; }); await press(p, '[data-row="invite-0"] [data-act="invite-decline"]'); await settle(p);
    if (en) check(!(await p.$('[data-row="invite-0"]')) && (await calls(p)).filter((c) => c[0] === "inviteDecline" && c[1] === W.id).length === 1, "cp20 one press declines, and the row goes");
    await p.close();
  }
  const over = await open(on(null, { inviteNo: "This invitation is no longer open. The leader who sent it can send a new one.", inviteOver: true }), { overview: true });
  await waitFor(over, "#invBub"); await press(over, '#invBub [data-act="invite-decline"]'); await settle(over);
  check(await said(over, "#invBub") === "Invitation to Lighthouse team This invitation is no longer open. The leader who sent it can send a new one. Close", "cp20 one found to be over says so with Close alone", await said(over, "#invBub"));
  await press(over, '#invBub [data-act="invite-close"]'); await settle(over); check(!(await over.$("#invBub")), "cp20 and Close takes it away");
  const no = await open(on(null, { inviteNo: "Etiuda's servers did not answer." }), { overview: true });
  await waitFor(no, "#invBub"); await press(no, '#invBub [data-act="invite-decline"]'); await settle(no);
  check(/stays on its present team/.test(await said(no, "#invBub")) && /did not answer\. Decline Close$/.test(await said(no, "#invBub")), "cp20 one that could not be sent keeps its words and its press", await said(no, "#invBub"));
  const far = await open(on({ same: false, owner: true, name: null, label: null }), { overview: true }); await waitFor(far, "#invBub");
  check(await said(far, "#invBub") === "Invitation to another team Open until 12 Jan 2027. A team leader cannot join another team, so your desk stays on its present team. Decline Close",
    "cp20 with no name, from another licence, to an owner: nothing that would not be true", await said(far, "#invBub"));
  const shut = await open(on({ closed: true }), { overview: true }); await settle(shut); check(!(await shut.$("#invBub")), "cp20 one closed before is not said at the next start");
  check(!some.length, "cp20 nothing is cut", some);
});

await leg("cp12", async () => {
  const day = (back) => new Date(Date.now() - back * 86400000).toISOString().slice(0, 10), days = { from: day(29), to: day(0) };
  const answer = (name, n) => ({ name, data: { format: 1, kind: "etiuda-desk-stats", desk: name, period: days, sync: day(0) + " 09:00", cards: [{ id: first, n, at: day(1) }], intents: [], misses: 1, langs: { en: n }, since: day(29), pairs: [], catalog: { id: CAT, rev: REV }, hash: "h" } });
  const views = StatsView.viewsOf([answer("k-1", 5), answer("k-2", 7)], Object.assign(viewInput(dir), { days, today: day(0) }));
  const p = await open(world([row(0), row(1)], 2, { stats: { error: null, folder: "x", folders: ["x", "y"], head: [], rows: [], refused: [], quiet: [{ desk: "Dev Rowe", since: "-", team: id(1) }], unknown: [], live: { n: 2, time: "09:00" }, span: "rolling-30", days, spanOmit: [], spanOmitDay: [], away: [], part: [], refusal: null, notPaths: [],
    removedLeft: [], views, teams: [{ id: id(0), name: NAMES[0], desks: 1, uses: 5, misses: 1 }, { id: id(1), name: NAMES[1], desks: 1, uses: 7, misses: 1 }], blocks: [], spanTrack: {}, spanPresets: [] } }));
  await press(p, '#rail a[data-v="stats"]'); await waitFor(p, '[data-row="use"]'); await settle(p);
  const use = await said(p, '[data-row="use"]'), parts = await said(p, '[data-row="teams"]'), miss = await said(p, ".st-miss");
  if (SHOTS) await p.screenshot({ path: path.join(SHOTS, "statistics-en-1440.png") });
  check(/12 times/.test(use) && /Evening team 7 Harbour team 5/.test(parts) && /Dev Rowe \(Evening team\)/.test(miss), "cp12 Statistics says the total, then each team apart, and names the team of a person left out", [use, parts, miss]);
  await p.close();
});

await browser.close(); server.close();
if (errors.length) check(false, "the page threw nothing", errors.slice(0, 3)); else check(true, "the page threw nothing");
const EXPECTED = 87;
if (!ONLY && asserted !== EXPECTED) { failed++; process.stderr.write("  FAIL expected " + EXPECTED + " checks and made " + asserted + "\n"); }
process.stdout.write(asserted + " checks, " + failed + " failed\n");
process.exitCode = failed ? 1 : 0;
