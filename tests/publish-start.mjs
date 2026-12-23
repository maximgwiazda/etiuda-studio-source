/* THE MAIN BUTTON IS PUBLISH FROM THE FIRST EDIT (board 938, condition U1).
 *
 *     node tests/publish-start.mjs
 *
 *   ps1  Publish is the main action button, a disc in the corner, on a project with no place.
 *   ps2  Publish on a catalog with no team opens the publish window, whose Team section says so and offers New team.
 *   ps8  With a team this Studio leads, that section lists it at once with its press; the press puts the catalog on it, and the window
 *        stands at the same section with the team, Publish the next press.
 *   ps9  New team from the window makes it, puts the catalog on it, and leaves the window the same way.
 *   ps5  The tour's Publish step finds #discPublish on a project with no place.
 *
 * Each plant: line in ui/ is removed here. The leg it guards goes red, and the file is put
 * back by sha256. The child runs one leg and does not plant again.
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { loadPage, publishWindow } from "./page-stand-in.mjs";
import { copyPlants, markHolder } from "./plant-copy.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const SELF = fileURLToPath(import.meta.url);
const ONLY = process.env.PUBLISH_START_ONLY || "";

const REAL = "C:/Share/real-team";

/* ETIUDA_PLANTS=off (a merge's area run, and this file's own plant children) skips the plants phase and counts each plant
   it would have run; the release profile runs with plants on, so the phase still runs there. */
const PLANTS_OFF = process.env.ETIUDA_PLANTS === "off";
let asserted = 0, failed = 0, skipped = 0;
function check(cond, line) {
  asserted++;
  if (cond) process.stdout.write("  ok   " + line + "\n");
  else { failed++; process.stdout.write("  FAIL " + line + "\n"); }
}
function skip(line) {
  skipped++;
  process.stdout.write("  SKIP  " + line + "\n");
}

function mockProject(folder) {
  return {
    dir: "C:/Projects/test-project",
    name: "Test Project",
    editions: [],
    counts: { cards: 0, intents: 0, cats: 0, rv: 0 },
    lint: { errors: 0, warnings: 0, notes: 0, suggestions: 0 },
    draft: { langs: [{ code: "en", name: "English" }], cards: [], rules: [] },
    project: { id: "p-0123456789abcdef", title: "Test Project", rev: 0, folder: folder || null, fileName: "test.ec" },
  };
}

function noTeam(folder) {
  return {
    folder: folder || null, signing: "test-key", file: "none", inside: false, team: null,
    requests: [], canKeep: true, mark: null, restorable: null,
  };
}

const PLAN = {
  rev: 0, next: 1, name: "Test Project", edition: "2026-10-28a", after: "2026-10-28b", was: "",
  editions: 0, published: "", folder: REAL, fileName: "test.ec", fileFixed: true,
  where: { folder: REAL, local: false, cloud: "", exists: true, writable: true },
  lint: { errors: 0, warnings: 0, suggestions: 0, notes: 0, rows: [] },
  changes: { first: true, groups: [] },
  strip: { first: true, groups: [] },
  awaiting: [], langs: ["en"],
  signing: { keyId: "test-key", print: "0123456789abcdef", opens: true },
};

function makeApi(calls, overrides, more) {
  const o = overrides || {};
  const base = {
    publishPlan: async (d) => { calls.push(["publishPlan", d]); return o.publishPlan ? o.publishPlan(d) : PLAN; },
    desks: async (d) => { calls.push(["desks", d]); return o.desks ? o.desks(d) : noTeam(null); },
    reveal: async () => null,
  };
  Object.assign(base, more || {});
  return new Proxy(base, { get: (t, k) => (k in t ? t[k] : async () => null) });
}

function pageOf(api, lang) {
  const loaded = loadPage({ api, uiLang: lang || "en" });
  const P = loaded.page;
  P.S.host = { langs: { builtIn: ["en", "pl"], endonyms: { en: "English", pl: "Polski" } }, tour: { offered: true } };
  P.S.screen = "project";
  P.S.section = "cards";
  P.S.lang = lang || "en";
  return loaded;
}

const vOf = (v) => ({ getAttribute: (k) => (k === "data-v" ? v : null) });
const called = (calls, name) => calls.some((c) => c[0] === name);

const LEGS = {};

/* ps1. Publish is the main action button on a project with no place: since 26 November a filled disc in the corner (it was the toolbar
   row's filled button), saying the rev it makes, and no button asks for the folder. */
LEGS.ps1 = async () => {
  const { page: P, node } = pageOf(makeApi([]));
  P.S.open = mockProject(null);
  P.paintChrome();
  P.paintDiscs();
  const chrome = node("#chrome").innerHTML;
  const disc = node("#discPublish");
  const said = disc.attrs["aria-label"] || "";
  const hasPublish = /Publish/.test(said) && said.indexOf("rev" + String.fromCharCode(160) + "1") >= 0 && /<svg/.test(disc.innerHTML) && !/data-act="publish"/.test(chrome);
  const noFolderBtn = !/data-act="settings-folder"/.test(chrome);
  check(hasPublish && noFolderBtn,
    "ps1 Publish is the main action button, a disc, on a project with no place: hasPublish=" + hasPublish + " noFolderBtn=" + noFolderBtn + " said=" + said);
};

/* The window's Team section, plain. */
const teamOf = (P) => publishWindow(P).sec("team").replace(/&#39;/g, "'").split("\u00a0").join(" ");

/* ps2. Publish on a catalog with no team opens the window over it: the draft's plan is read, the Team section says there is no team yet
   and offers New team and no folder, and the screen stays where it was. */
LEGS.ps2 = async () => {
  const calls = [];
  const loaded = pageOf(makeApi(calls)), P = loaded.page;
  P.S.open = mockProject(null);
  P.S.teams = [];
  await P.ACTS.publish();
  const win = publishWindow(P), team = teamOf(P);
  const says = team.indexOf("Not on a team yet") >= 0 && team.indexOf("A catalog is published to a team, and there is no team yet.") >= 0 && win.says.team.warn;
  const offers = /data-act="pr-team-new"/.test(team) && !/data-act="pr-team-pick"/.test(team) && !/folder/.test(team);
  const stays = P.S.screen === "project" && !P.S.cover && called(calls, "publishPlan");
  await P.ACTS["do-publish"]();
  const led = win.w.sec === "team" && !called(calls, "publish");
  /* the catalog's own left menu holds no row leading to Team */
  P.paintRail();
  const rail = loaded.node("#rail").innerHTML;
  const noRailRow = />Review</.test(rail) && />Archive</.test(rail) && !/data-act="to-team"/.test(rail) && !/no team yet/.test(rail);
  check(noRailRow, "ps2a a catalog with no team has no row in its left menu leading to Team; the publish window (ps2) is its way to one");
  check(says && offers && stays && led,
    "ps2 Publish on a catalog with no team opens the window over it, whose Team section says so and offers New team; its Publish leads there and sends nothing: says="
    + says + " offers=" + offers + " stays=" + stays + " led=" + led);

  const pl = pageOf(makeApi([]), "pl");
  pl.page.S.open = mockProject(null);
  pl.page.S.teams = [];
  await pl.page.ACTS.publish();
  const plTeam = teamOf(pl.page);
  check(plTeam.indexOf("Jeszcze bez zespołu") >= 0 && /Nowy zespół…/.test(plTeam) && plTeam.indexOf("folder") < 0,
    "ps2 the section is Polish, and offers no folder");
};

/* ps8. With a team this Studio leads, the section lists it with its press; the press puts the catalog on that team and the window stands
   at the same section, the team in it. */
LEGS.ps8 = async () => {
  const calls = [];
  const TEAM = { id: "t-00000000000000c3", name: "Night shift", sealed: true, led: true, connection: "relay", relay: { rt: "cd".repeat(16), url: "https://etiuda.dev" }, catalogs: [], projects: [], teammates: [] };
  let chosen = false;
  const api = makeApi(calls, { publishPlan: () => Object.assign({}, PLAN, { teams: chosen ? [{ team: TEAM.id, relay: true }] : [] }) }, {
    teamChoose: async (d, t) => { calls.push(["teamChoose", d, t]); chosen = true; return { error: null, team: { id: t } }; },
    teams: async () => ({ teams: [TEAM] }), projects: async () => ({ root: "C:/Projects", projects: [] }),
    open: async (d) => { calls.push(["open", d]); const p = mockProject(null); if (chosen) p.project.teams = [{ team: TEAM.id }]; return p; },
  });
  const loaded = pageOf(api), P = loaded.page;
  P.S.open = mockProject(null);
  P.S.teams = [TEAM];
  await P.ACTS.publish();
  const first = teamOf(P), out = {};
  out.line = first.indexOf("Choose the team that gets this catalog.") >= 0 && /data-act="pr-team-new"/.test(first);
  out.listed = /data-act="pr-team-pick" data-team="t-00000000000000c3"/.test(first) && first.indexOf("Night shift") >= 0;
  await P.ACTS["pr-team-pick"]({ getAttribute: (k) => (k === "data-team" ? TEAM.id : null) });
  out.chose = calls.some((c) => c[0] === "teamChoose" && c[1] === "C:/Projects/test-project" && c[2] === TEAM.id);
  const win = publishWindow(P);
  out.back = !P.S.cover && win.w.sec === "team" && /id="pbGo"/.test(win.foot);
  out.said = /Night shift/.test(teamOf(P)) && !/Not on a team yet/.test(teamOf(P)) && win.says.team.text === "Night shift";
  const ok = Object.values(out).every((v) => v === true);
  check(ok, "ps8 with a team this Studio leads the window lists it at once with its press; the press puts the catalog on it and the window stands at that team,"
    + " Publish the next press: " + JSON.stringify(out));
};

/* ps9. New team from the window: the press asks for the team's name, its Confirm makes the team, the catalog goes on it, and the window
   stands at it. */
LEGS.ps9 = async () => {
  const calls = [];
  const NEW = "t-00000000000000d4";
  let chosen = false, made = false;
  const api = makeApi(calls, { publishPlan: () => Object.assign({}, PLAN, { teams: chosen ? [{ team: NEW, relay: true }] : [] }) }, {
    teamNew: async (...a) => { calls.push(["teamNew"].concat(a)); made = true; return { error: null, created: true, relay: true, team: { id: NEW } }; },
    teamChoose: async (d, t) => { calls.push(["teamChoose", d, t]); chosen = true; return { error: null, team: { id: t } }; },
    teams: async () => ({ teams: made ? [{ id: NEW, name: "Day shift", sealed: true, led: true, connection: "relay", relay: { rt: "de".repeat(16), url: "https://etiuda.dev" }, catalogs: [], projects: [], teammates: [] }] : [] }),
    projects: async () => ({ root: "C:/Projects", projects: [] }),
    open: async () => { const p = mockProject(null); if (chosen) p.project.teams = [{ team: NEW }]; return p; },
  });
  const loaded = pageOf(api), P = loaded.page;
  P.S.open = mockProject(null);
  P.S.teams = [];
  await P.ACTS.publish();
  await P.ACTS["pr-team-new"]();
  const asked = P.S.cover === "team" && P.S.teamWant === "new" && calls.every((c) => c[0] !== "teamNew");
  await P.ACTS["do-team-new"]();
  const out = { asked };
  out.cover = !P.S.cover;
  out.made = calls.some((c) => c[0] === "teamNew" && c.length === 1);
  out.chose = calls.some((c) => c[0] === "teamChoose" && c[1] === "C:/Projects/test-project" && c[2] === NEW);
  const win = publishWindow(P);
  out.back = win.w.sec === "team" && /id="pbGo"/.test(win.foot);
  out.said = win.says.team.text === "Day shift";
  const ok = Object.values(out).every((v) => v === true);
  check(ok, "ps9 New team from the window asks for its name, makes the team, puts the catalog on it, and the window stands at it: " + JSON.stringify(out));
};

/* ps5. The tour's Publish step has its target once the main button is Publish: the action button, #discPublish. */
LEGS.ps5 = async () => {
  const { page: P, doc } = pageOf(makeApi([]));
  P.S.open = mockProject(null);
  P.paintChrome();
  P.paintDiscs();
  const orig = doc.querySelector.bind(doc);
  doc.querySelector = (sel) => {
    if (sel === "#discPublish") return /Publish/.test(orig(sel).attrs["aria-label"] || "") ? orig(sel) : null;
    return orig(sel);
  };
  const TOUR = P.__get("TOUR");
  const step = TOUR.find((s) => s.id === "publish");
  const src = step ? Function.prototype.toString.call(step.ring) : "";
  check(!!step && src.indexOf("#discPublish") >= 0,
    "ps5 the tour's Publish step points at #discPublish");
  /* Where its target is found on the live page, and what the step does, is tests/tour-walk.mjs's. */
};

const PLANTS = [
  {
    mark: "u1-publish-btn", leg: "ps1",
    line: '    discBtn($("#discPublish"), I("folder"), T("Choose the folder your team reads from"), true);',
  },
  {
    mark: "u1-publish-btn", leg: "ps5",
    line: '    discBtn($("#discPublish"), I("folder"), T("Choose the folder your team reads from"), true);',
  },
  { mark: "pr-pick-back", leg: "ps8", line: "      S.cover = null; paint();" },
  { mark: "pr-make-back", leg: "ps9", line: "        if (c && !c.error) { await openHomeTeam(); return; }" },
];

/* fd4's plants retired with teamTrialWanted in S-3. */
const COPY_PLANTS = [];

function runPlantsPhase() {
  for (const p of PLANTS) {
    let file;
    try { file = path.join(ROOT, markHolder(ROOT, "ui/app.js", p.mark)); } catch (e) { check(false, String(e.message)); continue; }
    const was = fs.readFileSync(file);
    const wantSha = crypto.createHash("sha256").update(was).digest("hex");
    const text = was.toString("utf8");
    const nl = text.indexOf("\r\n") >= 0 ? "\r\n" : "\n";
    const lines = text.split(nl);
    const hit = lines.findIndex((l) => l.indexOf("/* plant:" + p.mark + " */") >= 0);
    if (hit < 0) { check(false, "plant " + p.mark + " not found"); continue; }
    lines[hit] = p.line;
    fs.writeFileSync(file, lines.join(nl));
    let red = false, back = false, detail = "";
    try {
      const child = spawnSync(process.execPath, [SELF], {
        cwd: ROOT, encoding: "utf8", timeout: 120000,
        env: Object.assign({}, process.env, { PUBLISH_START_ONLY: p.leg, ETIUDA_PLANTS: "off" }),
      });
      const out = String(child.stdout || "") + String(child.stderr || "");
      red = child.status !== 0 && out.indexOf("FAIL " + p.leg) >= 0;
      if (!red) detail = " status=" + child.status + " tail=" + out.slice(-400).replace(/\s+/g, " ");
    } finally {
      fs.writeFileSync(file, was);
    }
    back = crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex") === wantSha;
    check(red && back, "plant " + p.mark + " turns " + p.leg + " red and restores by sha256: red=" + red + " back=" + back + detail);
  }
}

async function main() {
  if (ONLY) {
    try {
      if (LEGS[ONLY]) await LEGS[ONLY]();
      else check(false, "unknown leg: " + ONLY);
    } catch (e) {
      check(false, ONLY + " threw: " + ((e && e.stack) || e));
    }
  } else {
    for (const name of Object.keys(LEGS)) {
      try { await LEGS[name](); }
      catch (e) { check(false, name + " threw: " + ((e && e.stack) || e)); }
    }
    if (!PLANTS_OFF) runPlantsPhase();
    else for (const p of PLANTS) skip("plant " + p.mark + " turns " + p.leg + " red and restores by sha256 (ETIUDA_PLANTS=off)");
    copyPlants({ root: ROOT, self: SELF, label: "publish-start", onlyVar: "PUBLISH_START_ONLY", plants: COPY_PLANTS, check, skip });
  }
  console.log("#counts checks=" + asserted + " skipped=" + skipped + " failed=" + failed);
  process.exit(failed > 0 ? 1 : 0);
}

main().catch((e) => {
  console.error("harness error: " + ((e && e.stack) || e));
  process.exit(1);
});
