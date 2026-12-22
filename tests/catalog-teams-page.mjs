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
 *   cp5   Publish before the press names every team with its computers, in a narrow window too
 *   cp6   after it, a team that has not got it stands first with its reason, the title counts, and Close stands where Confirm stood
 *   cp7   a team told of later moves up by itself, and with every team sent the title says so
 *   cp8   one team keeps its name, its count and the names of the computers waiting, under the same title
 *   cp9   the Overview shows the catalog on each of its teams, and none of them says it holds no catalog
 *   cp10  no line of the new parts is cut, in either language, at 1440 and 900 wide
 * CATALOG_TEAMS_SHOTS=<folder> writes the states, and adds no check.
 */
import "./licensed-env.mjs";
import { licensedOpts } from "./licensed.mjs";
import fs from "node:fs";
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
async function open(w, o) {
  const at = o || {}, page = await browser.newPage();
  await page.setViewport({ width: at.width || 1440, height: at.height || 900 });
  page.on("pageerror", (e) => errors.push(e.message));
  await page.evaluateOnNewDocument((w, lang) => {
    const copy = (v) => JSON.parse(JSON.stringify(v));
    window.W = w; window.CALLS = [];
    const find = (t) => w.projects[0].teams.find((x) => x.team === t);
    window.STUDIO = new Proxy({
      host: async () => ({ version: "0.1.0", lang, uiLang: lang, tabs: w.tabs ? { open: w.tabs.map((d) => ({ dir: d, name: "Harbour Lamps", rev: 1 })), on: "" } : undefined, theme: "light", signIn: ["microsoft"], tour: { offered: true, taken: true, at: 0 } }),
      projects: async () => ({ root: "C:/studio", projects: copy(w.projects), sample: "" }),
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
        return { error: null, rev: w.plan.next, edition: w.plan.edition, folder: w.plan.folder, teams: w.projects[0].teams.map((t) => Object.assign({ team: t.team, written: true, why: "", state: "sent" }, (w.said || {})[t.team])), held: !w.said };
      },
      onPublishSent: (fn) => { window.SENT = (v) => { const t = find(v.team); if (t && v.sent !== false) { t.owed = false; t.why = ""; t.rev = w.plan.next; } fn(v); }; },
    }, { get: (t, k) => (k in t ? t[k] : typeof k !== "string" || k === "then" ? undefined : /^on[A-Z]/.test(k) ? () => {} : async () => ({ error: null })) });
  }, w, at.lang || "en");
  await page.goto("file:///" + path.join(ROOT, "ui", "index.html").replace(/\\/g, "/"), { waitUntil: "load" });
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
async function window_(w, o) { const p = await open(w, o); await press(p, '[data-act="publish"]'); await waitFor(p, "#dlg.press #prCols"); await settle(p); return p; }
async function pressed(w, o) { const p = await window_(w, o); if (o && o.note) await p.evaluate((n) => { document.querySelector("#dlg textarea[data-lead]").value = n; }, o.note); await settle(p); await settle(p); await press(p, "#prGo"); await waitFor(p, "#prCols.ct-after"); return p; }
/** What of the new parts is cut: wider than its box, or past the window. */
const cut = (page) => page.evaluate(() => Array.from(document.querySelectorAll("[data-teams] *, .dlg.bub *, .pwc-top *, .pwc-dest, .pwc-dest *")).filter((e) => e.clientWidth && (e.scrollWidth > e.clientWidth + 1 || e.getBoundingClientRect().right > innerWidth + 1))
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
  const six = await list(p, ".ct-row .nm"), foot = await list(p, ".ct-foot .btn");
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
    const goes = await list(p, ".pwt-list li"), big = await said(p, ".pwd-big"), lead = await said(p, ".pwd-lead"), line = await said(p, ".pwc-line");
    const seen = await p.evaluate(() => { const r = document.querySelector(".pwc-pane.dest").getBoundingClientRect(); return r.width > 100 && r.height > 100 && r.bottom <= innerHeight; });
    check(goes.join("|") === "Harbour team 12 computers|Evening team 9 computers|Weekend team 6 computers" && big === "27 computers" && lead === "led by Iga Northfield" && seen
      && line === "Every computer on the 3 teams loads this revision by itself, between conversations.", "cp5 Publish names every team with its computers, " + width + " wide", [goes, big, lead, line, seen]);
    await p.close();
  }
});

await leg("cp6", async () => {
  const w = world([row(0), row(1, { relay: false }), row(2)], 3, { said: { [id(1)]: { written: false, why: "folder", state: "kept" } } });
  const p = await window_(w, {}), before = await p.$eval("#prGo", (b) => { const r = b.getBoundingClientRect(); return [Math.round(r.right), Math.round(r.bottom)]; });
  await p.evaluate(() => { document.querySelector("#dlg textarea[data-lead]").value = "The reply on broken glass is new."; });
  await settle(p); await settle(p); await press(p, "#prGo"); await waitFor(p, "#prCols.ct-after");
  const title = await said(p, ".pwc-title h2"), line = await said(p, ".pwc-line"), went = await list(p, ".pwt-list li"), note = await said(p, ".ct-note"), out = await said(p, ".pwc-out"), head = await said(p, "#pwcDestH");
  const tab = await said(p, "#tabs .tab.on .rev"), after = await p.$eval("#prGo", (b) => { const r = b.getBoundingClientRect(); return [Math.round(r.right), Math.round(r.bottom), b.innerText.trim()]; });
  const place = await p.evaluate(() => window.CALLS.find((c) => c[0] === "publish")[1].coverFolder), cancel = await p.$eval("#prCancel", (b) => b.hidden);
  check(title === "Revision " + NEXT + " is published on 2 of 3 teams" && line === "Studio sends it to the remaining team by itself. This window can be closed." && head === "Where it went"
    && went[0] === "Evening team not sent yet The folder cannot be reached just now. Studio tries again by itself." && went[2] === "Harbour team 12 of 12", "cp6 the team without it first, with its reason, and the title counts", [title, line, head, went]);
  check(after[0] === before[0] && after[1] === before[1] && after[2] === "Close" && cancel && note === "The reply on broken glass is new." && tab === "rev " + NEXT && new RegExp("^12 replies went out in rev " + NEXT).test(out) && place === "the place",
    "cp6 Close stands where Confirm stood, the note beside it as text, the tab on the new revision", [before, after, cancel, note, tab, out, place]);
  await p.close();
});

await leg("cp7", async () => {
  const p = await pressed(world([row(0), row(1), row(2)], 3, { said: { [id(1)]: { state: "waiting" }, [id(2)]: { state: "waiting" } } }));
  const one = [await said(p, ".pwc-title h2"), (await list(p, ".pwt-list li .c")).join("|")];
  const tell = (i, sent) => p.evaluate((t, s) => window.SENT({ dir: window.W.projects[0].dir, team: t, edition: window.W.plan.edition, ...(s ? {} : { sent: false }) }), id(i), sent);
  await tell(1, true); await tell(2, false); await settle(p);
  const two = [await said(p, ".pwc-title h2"), await said(p, ".pwt-list li")];
  await p.evaluate((t) => window.SENT({ dir: window.W.projects[0].dir, team: t, edition: window.W.plan.edition, sent: false, why: "other" }), id(2)); await settle(p);
  const beaten = [await said(p, ".pwc-line"), await said(p, ".pwt-list li .why")];
  check(beaten[0] === "Publish again to give everyone the same revision." && beaten[1] === "This team has a different revision, published from another computer. Publish again to give everyone the same revision.",
    "cp7 a team found to have another computer's revision says so, and the window no longer says that Studio sends it", beaten);
  await tell(2, true); await settle(p);
  const three = [await said(p, ".pwc-title h2"), await said(p, ".pwc-line"), await p.$$eval(".pwt-list .late", (l) => l.length)];
  check(one[0] === "Revision " + NEXT + " is published on 1 of 3 teams" && one[1].startsWith("Sending rev " + NEXT + "…|Sending rev") && two[0] === "Revision " + NEXT + " is published on 2 of 3 teams" && /^Weekend team not sent yet .*servers/.test(two[1])
    && three.join("|") === "Revision " + NEXT + " is published|Each computer loads it by itself, between conversations.|0", "cp7 each team's own word moves its row and the title, to every team having it", [one, two, three]);
  await p.close();
});

await leg("cp8", async () => {
  const w = world([row(0)], 1), roster = w.teams[0].teammates.map((m) => ({ id: m.id, name: m.name, admitted: true }));
  w.teams[0].teammates.slice(0, 2).forEach((m) => { m.catalog.rev = REV; });
  w.desks = { error: null, folder: row(0).folder, team: { id: id(0), name: NAMES[0], led: true, roster } };
  const p = await pressed(w), pane = await said(p, "#pwcDest"), quiet = await p.$eval("#prCols", (e) => e.classList.contains("ct-quiet"));
  check(await said(p, ".pwc-title h2") === "Revision " + NEXT + " is published" && /^Harbour team led by Iga Northfield 10 of 12 computers have revision/.test(pane) && /Ada Birch Ben Quay/.test(pane) && quiet, "cp8 one team keeps its name and the names still waiting, over the full width with no note", pane);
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

await browser.close();
if (errors.length) check(false, "the page threw nothing", errors.slice(0, 3)); else check(true, "the page threw nothing");
const EXPECTED = 22;
if (!ONLY && asserted !== EXPECTED) { failed++; process.stderr.write("  FAIL expected " + EXPECTED + " checks and made " + asserted + "\n"); }
process.stdout.write(asserted + " checks, " + failed + " failed\n");
process.exitCode = failed ? 1 : 0;
