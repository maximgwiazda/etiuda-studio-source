/* THE MAIN BUTTON IS PUBLISH FROM THE FIRST EDIT (board 938, condition U1).
 *
 *     node tests/publish-start.mjs
 *
 *   ps1  Publish is the main action button, a disc in the corner, on a project with no place.
 *   ps2  Publish on a catalog with no team stays the publish step, names the catalog and offers Make a team (was: its Team page; before
 *        that the place choice, Where the team meets, defaulting to the relay).
 *   ps8  With a team this Studio leads, the step lists it at once with its press (was: behind Add to a team…); the press puts the catalog
 *        on it and publishing comes back, saying so.
 *   ps9  Make a team from the step makes it, puts the catalog on it, and publishing comes back, saying so.
 *   ps3  The folder answer alone opens the picker. The relay publishes there. Cancelling, and a
 *        refused folder, leave the edit unpublished and say nothing false.
 *   ps4  A project on a real folder keeps it: the choice defaults to that folder, a relay mirror
 *        does not count as one, and nothing moves a real folder unless the lead chooses the relay.
 *        Sealing an existing real folder that Publish opened continues into Publish.
 *   ps5  The tour's Publish step finds #discPublish on a project with no place.
 *   ps6  Switching project while the relay answer is still out clears publishPlace, so a later
 *        folder pick in the other project does not open Publish.
 *   fd4  In evaluation with no relay licence and a provider offered, the relay's team cover offers signing in (the
 *        first-day review, F4; board 980, stage 4): its sentence and the door's Sign in, which opens the door and sends nothing;
 *        a licensed Studio, and a Studio with no provider offered press Seal as before; Publish's place
 *        choice offers it too. Its plants run in a scratch copy (tests/plant-copy.mjs), after the in-place plants below.
 *
 * Each plant: line in ui/app.js is removed here. The leg it guards goes red, and the file is put
 * back by sha256. The child runs one leg and does not plant again.
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { loadPage } from "./page-stand-in.mjs";
import { copyPlants, markHolder } from "./plant-copy.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const SELF = fileURLToPath(import.meta.url);
const APP_PATH = path.join(ROOT, "ui", "app.js");
const ONLY = process.env.PUBLISH_START_ONLY || "";

const MIRROR = "C:/etiuda/relay/" + "ab".repeat(16);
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

/* ps2. Publish on a catalog with no team stays the publish step (the owner's ruling, first-hour finding 10): it names the
   catalog, says what publishing does, offers Make a team, asks for no plan and leaves the screen where it was.
   MOVED 2026-12-01: was "Publish on a catalog with no team opens its Team page, which says it publishes nowhere yet and offers Make a team,
   and asks for no plan" (screen projects, home team, data-no-team, desks read). Before that, MOVED 2026-11-26: the place choice. */
LEGS.ps2 = async () => {
  const calls = [];
  const loaded = pageOf(makeApi(calls)), P = loaded.page;
  P.S.open = mockProject(null);
  P.S.teams = [];
  await P.ACTS.publish();
  const html = dlgOf(loaded);
  /* MOVED (the chief of staff's mend: one lede, no tail): was "Once a team is made, publishing comes back to this step." after the first sentence. */
  const says = html.indexOf("Test Project is not assigned to a team") >= 0 && html.indexOf(">Publishing sends a catalog to a team.</p>") >= 0;
  const offers = /data-act="pr-team-new"/.test(html) && !/pr-team-add/.test(html) && /data-act="cover-close"/.test(html);
  /* moved: the step lists what is in the draft under "In the draft" (ui/app.js prDraftHtml, from the plan read at the press), so the
     plan is read and held for this catalog, and no roster is, there being no team (was: no plan read and S.plan null) */
  const readsDraft = called(calls, "publishPlan") && !called(calls, "desks") && !!P.S.plan && P.S.plan.dir === P.S.open.dir
    && (P.S.plan.strip && P.S.plan.strip.groups && P.S.plan.strip.groups.length ? /data-pr-draft/.test(html) : true);
  const stays = P.S.screen === "project" && P.S.cover === "pr-noteam";
  /* the way to a team from a catalog with none is this step: the catalog's own left menu holds no row leading to Team (it had "no team yet") */
  P.paintRail();
  const rail = loaded.node("#rail").innerHTML;
  const noRailRow = />Review</.test(rail) && />Archive</.test(rail) && !/data-act="to-team"/.test(rail) && !/no team yet/.test(rail);
  check(noRailRow, "ps2a a catalog with no team has no row in its left menu leading to Team; Publish's step (ps2) is its way to one");
  check(says && offers && readsDraft && stays,
    "ps2 Publish on a catalog with no team stays the publish step: it names the catalog, says publishing sends a catalog to a team, offers Make a team,"
    + " reads the draft's changes but no team's roster, and leaves the screen: says=" + says + " offers=" + offers + " readsDraft=" + readsDraft + " stays=" + stays);

  const pl = pageOf(makeApi([]), "pl");
  pl.page.S.open = mockProject(null);
  pl.page.S.teams = [];
  await pl.page.ACTS.publish();
  const plHtml = dlgOf(pl);
  check(plHtml.indexOf("Katalog Test Project nie jest przypisany do żadnego zespołu") >= 0 && /Utwórz zespół/.test(plHtml) && plHtml.indexOf("folder") < 0,
    "ps2 the step is Polish, and offers no folder");
};

/* The cover as the page last drew it. */
const dlgOf = (loaded) => String(loaded.node("#dlg").innerHTML || "");

/* ps8. MOVED (the chief of staff's mend): was "the step says so and offers Add to a team…, which lists the team with its press"; the
   rows are listed at once now and the button is gone. With a team this Studio leads, the step lists it with its press; the press puts the
   catalog on that team and publishing comes back to its step, saying the catalog is on that team now. */
LEGS.ps8 = async () => {
  const calls = [];
  const TEAM = { id: "t-00000000000000c3", name: "Night shift", sealed: true, led: true, connection: "relay", relay: { rt: "cd".repeat(16), url: "https://etiuda.dev" }, catalogs: [], projects: [], teammates: [] };
  let chosen = false;
  const api = makeApi(calls, {}, {
    teamChoose: async (d, t) => { calls.push(["teamChoose", d, t]); chosen = true; return { error: null, team: { id: t } }; },
    teams: async () => ({ teams: [TEAM] }), projects: async () => ({ root: "C:/Projects", projects: [] }),
    open: async (d) => { calls.push(["open", d]); const p = mockProject(null); if (chosen) p.project.sealedTeam = TEAM.id; return p; },
  });
  const loaded = pageOf(api), P = loaded.page;
  P.S.open = mockProject(null);
  P.S.teams = [TEAM];
  await P.ACTS.publish();
  const first = dlgOf(loaded).replace(/&#39;/g, "'");
  const out = {};
  /* was: the line ending "or make a new one; publishing then comes back to this step." and the pr-team-add button, the rows not yet shown */
  out.line = first.indexOf(">Publishing sends a catalog to a team. Assign it to an existing team or create a new one.</p>") >= 0
    && !/pr-team-add/.test(first) && /data-act="pr-team-new"/.test(first) && !/Add to a team…/.test(first);
  const listed = first;
  out.listed = /data-act="pr-team-pick" data-team="t-00000000000000c3"/.test(listed) && listed.indexOf("Night shift") >= 0;
  await P.ACTS["pr-team-pick"]({ getAttribute: (k) => (k === "data-team" ? TEAM.id : null) });
  out.chose = calls.some((c) => c[0] === "teamChoose" && c[1] === "C:/Projects/test-project" && c[2] === TEAM.id);
  out.back = P.S.cover === "publish" && called(calls, "publishPlan") && !!P.S.plan;
  const press = dlgOf(loaded);
  out.said = press.indexOf("Test Project is assigned to Night shift and ready to publish.") >= 0;
  const ok = Object.values(out).every((v) => v === true);
  check(ok, "ps8 with a team this Studio leads the step lists it at once with its press, no Add to a team… button; the press puts the catalog on it and"
    + " publishing comes back to its step, saying the catalog is on that team now: " + JSON.stringify(out));
};

/* ps9. Make a team from the step: the press asks for the team's name, and its Confirm makes the team,
   the catalog goes on it, and publishing comes back to its step. */
LEGS.ps9 = async () => {
  const calls = [];
  const NEW = "t-00000000000000d4";
  let chosen = false, made = false;
  const api = makeApi(calls, {}, {
    teamNew: async (...a) => { calls.push(["teamNew"].concat(a)); made = true; return { error: null, created: true, relay: true, team: { id: NEW } }; },
    teamChoose: async (d, t) => { calls.push(["teamChoose", d, t]); chosen = true; return { error: null, team: { id: t } }; },
    teams: async () => ({ teams: made ? [{ id: NEW, name: "Day shift", sealed: true, led: true, connection: "relay", relay: { rt: "de".repeat(16), url: "https://etiuda.dev" }, catalogs: [], projects: [], teammates: [] }] : [] }),
    projects: async () => ({ root: "C:/Projects", projects: [] }),
    open: async () => { const p = mockProject(null); if (chosen) p.project.sealedTeam = NEW; return p; },
  });
  const loaded = pageOf(api), P = loaded.page;
  P.S.open = mockProject(null);
  P.S.teams = [];
  await P.ACTS.publish();
  await P.ACTS["pr-team-new"]();
  const asked = P.S.cover === "team" && P.S.teamWant === "new" && calls.every((c) => c[0] !== "teamNew");
  await P.ACTS["do-team-new"]();
  const out = { asked };
  out.cover = P.S.cover !== "team";
  out.made = calls.some((c) => c[0] === "teamNew" && c.length === 1);
  out.chose = calls.some((c) => c[0] === "teamChoose" && c[1] === "C:/Projects/test-project" && c[2] === NEW);
  out.back = P.S.cover === "publish" && called(calls, "publishPlan");
  out.said = dlgOf(loaded).indexOf("Test Project is assigned to Day shift and ready to publish.") >= 0;
  const ok = Object.values(out).every((v) => v === true);
  check(ok, "ps9 Make a team from the step asks for its name, makes the team, puts the catalog on it, and publishing comes back to its step, saying so: " + JSON.stringify(out));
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

/* nf1 is Overview's empty state: it offers Make a team, which makes a team on the relay, and no other way. Moved 2026-11-29
   with the canvas; was: "the map draws the relay as its one channel" (its fold, its three curves and its two desks). */
LEGS.nf1 = async () => {
  const seen = {};
  for (const lang of ["en", "pl"]) {
    const { page: P, node } = pageOf(makeApi([]), lang);
    P.S.screen = "projects"; P.S.projects = []; P.S.teams = [];
    P.paintProjects();
    const html = node("#main").innerHTML;
    seen[lang] = {
      make: html.indexOf('data-act="team-new"') >= 0 && html.indexOf(P.T("Make a team")) >= 0,
      noFolderWords: html.indexOf(P.T("A shared folder")) < 0 && html.indexOf(P.T("teammates share one folder")) < 0,
    };
  }
  const bad = [];
  for (const l of Object.keys(seen)) for (const k of Object.keys(seen[l])) if (seen[l][k] !== true) bad.push(l + " " + k);
  check(bad.length === 0,
    "nf1 Overview's empty state offers Make a team and no other way, in both languages: "
    + (bad.length ? "failing " + JSON.stringify(bad) : "every part holds"));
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
  { mark: "u1-publish-place", leg: "ps2", line: "      if (false) {" },
  { mark: "pr-rows-at-once", leg: "ps8", line: "    const rowsShown = \"\";" },
  { mark: "pr-pick-back", leg: "ps8", line: "      S.cover = null; paint();" },
  { mark: "pr-make-back", leg: "ps9", line: "        if (c && !c.error) { await openHomeTeam(); return; }" },
  { mark: "pr-noteam-make", leg: "ps2", line: "      + '<button class=\"btn\" data-act=\"team-new\">' + esc(T(\"Make a team\")) + \"</button></div>\";" },
  /* RE-AIMED 2026-11-29 with the map: the empty state's Make a team taken away (was: the folder channel put back into the map's chans). */
  { mark: "nf-chans", leg: "nf1", line: '      const make = "";' },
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
