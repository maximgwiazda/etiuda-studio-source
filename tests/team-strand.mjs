/* A FIRST TEAM FROM THE LIBRARY, A CATALOG TAKEN OFF, AND A FIRST PUBLISH (board 974, C11, C13, C12).
 *
 *     node tests/team-strand.mjs
 *
 * gate-kind: node
 *
 * 974c11   a lead with one catalog and no team presses Make a team on the Library and the team is made on Confirm, asking its name alone
 *          and sending nothing of a catalog or a name (was: the team cover opened at once; before that, it landed on Team at that
 *          catalog's own Make a team)
 * 974c11b  with two catalogs and no team, the same press makes the team the same way, with no question about which catalog
 *          (was: the same cover opened; before that, it asked which catalog)
 * 974c13   taking the only catalog off a sealed relay team leaves Catalog details matching the disk:
 *          no Part way off, no Writes to row (was: it read no folder chosen yet), and Publish opens the catalog's Team page (was: the place cover)
 * 974c13b  the same, while a second catalog stays on the team
 * 974c13e  a team act failing after its team file lands leaves no stale Part way off, Moving to or Writes to row
 * 974c12   a project with no editions on a relay team (made on its own, the catalog joined by chooseTeam; was startRelayTeam on the project): the Team section names the first publish
 *          and offers its press
 * 974c12d  an admitted desk whose team lists a catalog with no edition says it waits for the lead's
 *          first edition, and that catalog is not offered as a linked copy
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { clearScratch, dropScratch } from "./scratch.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
/* The string table's pairs (ui/lang.js, its PL block): a settled sentence is found by its key, whole or by its opening words,
   and its Polish read beside it, so a change of wording needs no second copy here. */
const TABLE = (() => {
  const t = fs.readFileSync(path.join(ROOT, "ui", "lang.js"), "utf8"), a = t.indexOf("const PL = {"), b = t.indexOf("const PL_FEW = {");
  return new Map([...t.slice(a, b).matchAll(/^ {4}("(?:[^"\\\n]|\\.)*"):\s*\n?\s*("(?:[^"\\]|\\.)*")/gm)].map((m) => [JSON.parse(m[1]), JSON.parse(m[2])]));
})();
const tableSaid = (start, vars) => {
  const k = TABLE.has(start) ? [start] : [...TABLE.keys()].filter((x) => x.startsWith(start));
  if (k.length !== 1) throw new Error("tests/team-strand.mjs: " + k.length + " keys of the table open with " + JSON.stringify(start));
  const fill = (t) => Object.keys(vars || {}).reduce((a, n) => a.split("{" + n + "}").join(vars[n]), t);
  return { en: fill(k[0]), pl: fill(TABLE.get(k[0])) };
};
const SCRATCH = path.join(ROOT, "scratch", "team-strand");
const NL = "\n";
const ONLY = process.env.TEAM_STRAND_ONLY || "";
const RELAY_FOLDER = "C:\\Users\\lead\\AppData\\Etiuda\\relay\\0123456789abcdef0123456789abcdef";
const FOLDER_SENTENCE = "This catalog is on no team, so it publishes nowhere yet. Put it on a team, or make one first."; /* was "this catalog has no folder yet: choose the folder the team reads from first" until 2026-11-26 (no folder is chosen now) */
const FIRST_PUBLISH = "Teammates receive this catalog once it is first published.";
const WAITING = tableSaid("Waiting for the team leader to publish the first revision.").en;

let asserted = 0, failed = 0;
function check(cond, line) {
  asserted++;
  if (cond) process.stdout.write("  ok   " + line + NL);
  else { failed++; process.stderr.write("  FAIL " + line + NL); }
}
async function leg(id, fn) {
  if (ONLY && id !== ONLY) return;
  try { await fn(); }
  catch (err) { check(false, id + " (threw: " + String(err && err.message || err).split(NL)[0].slice(0, 240) + ")"); }
}

const vault = {
  available() { return true; },
  seal: (t) => Buffer.from("sealed:" + Buffer.from(String(t)).reverse().toString("hex")),
  open: (b) => Buffer.from(String(Buffer.from(b)).slice(7), "hex").reverse().toString(),
};

function libraryRow(dir, name) {
  return { dir, name, id: "c-" + name.toLowerCase(), counts: { cards: 0 }, rev: 0 };
}
function langsOf() {
  return {
    rows: [{ code: "en", name: "English", primary: true, cards: 0, intents: 0, cats: 0, readable: true }],
    of: { cards: 0, intents: 0, cats: 0 },
    reads: "en, pl",
    commentLang: "en",
  };
}
function opened(dir, name, project) {
  return {
    dir, name,
    project: Object.assign({ id: "c-" + String(name || "").toLowerCase(), folder: null, rev: 0, fileName: "", sealedTeam: null, relay: null, name }, project || {}),
    draft: { tags: [], cards: [], langs: [{ code: "en", name: "English", primary: true }], id: "c-" + String(name || "").toLowerCase() },
    editions: [],
    langs: langsOf(),
    counts: { cards: 0 },
    lint: { findings: [] },
    cloud: null,
    linked: null,
  };
}
function bareDesks() {
  return {
    error: null, folder: null, id: "c-lantern", mark: null, signing: "", file: "none", reason: "",
    inside: false, keyHeld: false, canKeep: true, restorable: null, requests: [], team: null,
  };
}
function actsIn(html) {
  return [...String(html).matchAll(/data-act="([^"]+)"/g)].map((m) => m[1]);
}
const ENT = { "&#39;": "'", "&quot;": '"', "&lt;": "<", "&gt;": ">", "&amp;": "&" };
const textOf = (html) => String(html).replace(/<[^>]*>/g, " ").replace(/&#39;|&quot;|&lt;|&gt;|&amp;/g, (m) => ENT[m]);
const attr = (map) => ({ getAttribute: (k) => (Object.prototype.hasOwnProperty.call(map, k) ? map[k] : null) });

async function main() {
  const { loadPage } = await import("./page-stand-in.mjs");

  /* MOVED, 2026-11-26 (findings 29 and 31: a team is made on its own, a catalog is put on afterwards). Was: a lead with one catalog and no
     team presses Make a team on the Library and lands on Team at that catalog's own Make a team; with two catalogs the same press asks which
     catalog starts the team. Now: the same press opens the team cover at once and asks nothing of a catalog, with one catalog or two. */
  await leg("974c11", async () => {
    const made = [];
    const dir = "C:\\catalogs\\Lantern";
    const home = loadPage({
      uiLang: "en",
      api: {
        open: async (d) => opened(d, "Lantern"),
        desks: async () => bareDesks(),
        proposals: async () => ({ proposals: [], inbox: "" }),
        teamNew: async (...a) => { made.push(a.length); return { created: true, relay: true, team: { id: "t-0123456789abcdef" } }; },
      },
    });
    const P = home.page;
    const mainHtml = () => home.node("#main").innerHTML;
    Object.assign(P.S, {
      screen: "projects", section: "cards", projects: [libraryRow(dir, "Lantern")], teams: [], teamTab: 0,
      host: { tour: { offered: true } },
    });
    P.paintProjects();
    const library = mainHtml();
    check(/data-act="team-new"/.test(library) && /New team…/.test(library),
      "974c11 the Library's team card offers New team");
    await P.ACTS["team-new"]();
    const asks = P.S.cover === "team" && made.length === 0 && !/Lantern/.test(textOf(P.teamCoverHtml()));
    await P.ACTS["do-team-new"]();
    check(asks && !P.S.cover && made.join() === "0",
      "974c11 the press asks for the name and no catalog, and Confirm makes the team, sending neither that catalog nor a name");
    check(P.S.teamPickDir === "" && !/team-start-at|Which catalog/.test(mainHtml()),
      "974c11 no catalog is picked for the team, and nothing asks for one");
  });

  await leg("974c11b", async () => {
    const made = [];
    const lantern = "C:\\catalogs\\Lantern";
    const beacon = "C:\\catalogs\\Beacon";
    const home = loadPage({
      uiLang: "en",
      api: {
        open: async (d) => opened(d, d.endsWith("Beacon") ? "Beacon" : "Lantern"),
        desks: async () => bareDesks(),
        proposals: async () => ({ proposals: [], inbox: "" }),
        teamNew: async (...a) => { made.push(a.length); return { created: true, relay: true, team: { id: "t-0123456789abcdef" } }; },
      },
    });
    const P = home.page;
    const mainHtml = () => home.node("#main").innerHTML;
    Object.assign(P.S, {
      screen: "projects", section: "cards",
      projects: [libraryRow(lantern, "Lantern"), libraryRow(beacon, "Beacon")],
      teams: [], teamTab: 0, host: { tour: { offered: true } },
    });
    P.paintProjects();
    await P.ACTS["team-new"]();
    const cover = P.S.cover === "team" ? P.teamCoverHtml() : "";
    await P.ACTS["do-team-new"]();
    check(!!cover && !P.S.cover && made.join() === "0" && actsIn(mainHtml()).indexOf("team-start-at") < 0,
      "974c11b two catalogs ask no question about which one starts the team: Confirm makes it");
    /* Was: "974c11b neither catalog is named", read over the cover and the page behind it. The Overview behind the cover
       now names each catalog on its own card, which is right; the claim is the cover's: it names neither catalog, and
       neither the cover nor the page asks which one. */
    check(!/Lantern|Beacon|Which catalog/.test(textOf(cover)) && !/Which catalog/.test(textOf(mainHtml())),
      "974c11b the team cover names neither catalog, and nothing asks which catalog");
  });

  async function takenOff(id, second) {
    const dir = "C:\\catalogs\\Lantern";
    const other = "C:\\catalogs\\Beacon";
    const teamId = "t-0123456789abcdef";
    const catId = "c-lantern";
    const otherId = "c-beacon";
    const team = {
      id: teamId, sealed: true, led: true, connection: "relay", teammates: [],
      catalogs: second ? [catId, otherId] : [catId],
      projects: second
        ? [{ id: catId, dir, name: "Lantern" }, { id: otherId, dir: other, name: "Beacon" }]
        : [{ id: catId, dir, name: "Lantern" }],
      relay: { url: "https://relay.etiuda.test/relay/v1", rt: "0123456789abcdef0123456789abcdef" },
    };
    const afterTeam = second
      ? Object.assign({}, team, { catalogs: [otherId], projects: [{ id: otherId, dir: other, name: "Beacon" }] })
      : Object.assign({}, team, { catalogs: [], projects: [] });
    let openedCalls = 0;
    const home = loadPage({
      uiLang: "en",
      api: {
        teamLeave: async () => ({ error: null }),
        teams: async () => ({ teams: [afterTeam] }),
        projects: async () => ({ projects: [libraryRow(dir, "Lantern")] }),
        open: async (d) => {
          openedCalls++;
          return opened(d, "Lantern", { id: catId, folder: null, sealedTeam: null, relay: null, moving: null });
        },
        desks: async () => bareDesks(),
        proposals: async () => ({ proposals: [], inbox: "" }),
        publishPlan: async () => ({ error: FOLDER_SENTENCE }),
      },
    });
    const P = home.page;
    const mainHtml = () => home.node("#main").innerHTML;
    const held = opened(dir, "Lantern", {
      id: catId, folder: RELAY_FOLDER, sealedTeam: teamId,
      relay: { rt: "0123456789abcdef0123456789abcdef", url: "https://relay.etiuda.test/relay/v1" },
    });
    Object.assign(P.S, {
      screen: "project", section: "settings", open: held, teams: [team], projects: [libraryRow(dir, "Lantern")],
      desks: {
        error: null, folder: RELAY_FOLDER, file: "ours", team: { id: teamId, sealed: true, catalogs: second ? 2 : 1, roster: [] },
        requests: [],
      },
      host: { tour: { offered: true } }, cover: null, err: null,
    });
    P.paintProjectSettings();
    const before = mainHtml();
    check(/Etiuda(?:'|&#39;)s servers/.test(before) && /data-act="team-catalog-leave"/.test(before),
      id + " before the press, Catalog details names the relay and offers taking off");
    await P.ACTS["team-catalog-leave"](attr({ "data-dir": dir, "data-team": teamId, "data-cat": catId }));
    await P.ACTS["do-team-catalog-leave"]();
    const after = mainHtml();
    check(!/Part way off/.test(after), id + " after taking off, no Part way off remains");
    check(!/Writes to/.test(after) && !/Etiuda(?:'|&#39;)s servers/.test(after),
      id + " after taking off, Catalog details has no Writes to row (was: it read no folder chosen yet)");
    if (second) check(!/also carries/.test(after), id + " the other catalog is not still named as carried from a stale row");
    await P.ACTS.publish();
    /* MOVED 2026-12-01 (Publish explains itself in place, first-hour finding 10): was "Publish on a catalog with no team opens its Team page (was: the
       place cover)", screen projects, home team, no cover. */
    check(P.S.cover === "pr-noteam" && !!P.S.prNoTeam && P.S.plan == null, id + " Publish on a catalog with no team stays its publish step, saying it is on no team (was: its Team page; before that the place cover) (cover: " + String(P.S.cover) + ", open reads: " + openedCalls + ")");
  }

  await leg("974c13", async () => { await takenOff("974c13", false); });
  await leg("974c13b", async () => { await takenOff("974c13b", true); });

  await leg("974c13e", async () => {
    const dir = "C:\\catalogs\\Lantern";
    const team1Id = "t-00000000000000a1";
    const team2Id = "t-00000000000000a2";
    const catId = "c-lantern";
    const team1 = {
      id: team1Id, connection: "folder", folder: "C:\\quay", sealed: true, led: true,
      catalogs: [catId], projects: [{ id: catId, dir, name: "Lantern" }],
    };
    const team2 = {
      id: team2Id, connection: "relay", sealed: true, led: true,
      catalogs: [], projects: [],
      relay: { url: "https://relay.etiuda.test/relay/v1", rt: "0123456789abcdef0123456789abcdef" },
    };

    let diskMoved = false;
    const homeMove = loadPage({
      uiLang: "en",
      api: {
        teamMoveCatalog: async () => {
          diskMoved = true;
          return { error: "Relay sync failed after move" };
        },
        open: async (d) => {
          return diskMoved
            ? opened(d, "Lantern", { id: catId, sealedTeam: team2Id, moving: null })
            : opened(d, "Lantern", { id: catId, sealedTeam: team1Id, moving: { from: team1Id, to: team2Id } });
        },
        desks: async () => bareDesks(),
        proposals: async () => ({ proposals: [], inbox: "" }),
      },
    });
    const PM = homeMove.page;
    Object.assign(PM.S, {
      screen: "project", section: "settings",
      open: opened(dir, "Lantern", { id: catId, sealedTeam: team1Id, moving: { from: team1Id, to: team2Id } }),
      teams: [team1, team2], projects: [libraryRow(dir, "Lantern")],
      desks: bareDesks(),
      host: { tour: { offered: true } }, cover: null, err: null,
    });
    PM.paintProjectSettings();
    check(/Moving to/.test(homeMove.node("#main").innerHTML),
      "974c13e before finish, Catalog details shows Moving to");
    await PM.ACTS["team-move-finish"]();
    const afterMove = homeMove.node("#main").innerHTML;
    check(!/Moving to/.test(afterMove),
      "974c13e move failing after its team file lands leaves no stale Moving to row");

    let diskLeft = false;
    const homeLeave = loadPage({
      uiLang: "en",
      api: {
        teamLeave: async () => {
          diskLeft = true;
          return { error: "Relay unregister failed after leave" };
        },
        open: async (d) => {
          return diskLeft
            ? opened(d, "Lantern", { id: catId, sealedTeam: null, folder: null, relay: null })
            : opened(d, "Lantern", { id: catId, sealedTeam: team1Id, folder: "C:\\quay", relay: null });
        },
        desks: async () => bareDesks(),
        proposals: async () => ({ proposals: [], inbox: "" }),
      },
    });
    const PL = homeLeave.page;
    const team1NoLantern = Object.assign({}, team1, { catalogs: [], projects: [] });
    Object.assign(PL.S, {
      screen: "project", section: "settings",
      open: opened(dir, "Lantern", { id: catId, sealedTeam: team1Id, folder: "C:\\quay", relay: null }),
      teams: [team1NoLantern], projects: [libraryRow(dir, "Lantern")],
      desks: bareDesks(),
      host: { tour: { offered: true } }, cover: null, err: null,
    });
    PL.paintProjectSettings();
    check(/Part way off/.test(homeLeave.node("#main").innerHTML),
      "974c13e before finish taking off, Catalog details shows Part way off");
    await PL.ACTS["team-leave-finish"]();
    const afterLeave = homeLeave.node("#main").innerHTML;
    check(!/Part way off/.test(afterLeave),
      "974c13e leave failing after its team file lands leaves no stale Part way off row");
    check(!/C:\\quay/.test(afterLeave) && !/Writes to/.test(afterLeave),
      "974c13e leave failing after its team file lands leaves no stale Writes to row");
  });

  await leg("974c12", async () => {
    clearScratch(SCRATCH);
    fs.mkdirSync(SCRATCH, { recursive: true });
    const Sign = await import("../src/sign.mjs");
    const Studio = await import("../src/studio.mjs");
    const pair = await Sign.makePair();
    const keyAt = path.join(SCRATCH, "signing-key.json");
    fs.writeFileSync(keyAt, JSON.stringify(Sign.osFile(pair, vault.seal(pair.der)), null, 1) + NL);
    const secret = vault.open(Buffer.from(Sign.readKeyFile(keyAt).doc.private, "base64"));
    const homeDir = path.join(SCRATCH, "projects");
    const made = await Studio.newProject(homeDir, "Lantern", ["en"]);
    const teamId = "t-" + crypto.randomBytes(8).toString("hex");
    const rt = crypto.randomBytes(16).toString("hex");
    const mirror = path.join(SCRATCH, "relay-mirror", rt);
    /* MOVED 2026-11-26 with the folder remnants' retirement. Was: startRelayTeam(made.dir, ...) made the team and took the catalog in one call. Now: the team is made on its own
       and the catalog joins it by chooseTeam. */
    const teamKeys = { [teamId]: { 1: crypto.randomBytes(32) } };
    await Studio.startRelayTeam(null, { key: keyAt, passphrase: secret, teamId, mirror, rt, url: "https://relay.etiuda.test/relay/v1", teamKeys });
    await Studio.chooseTeam(made.dir, { key: keyAt, passphrase: secret, teamId, folder: mirror, work: mirror,
      relay: { rt, url: "https://relay.etiuda.test/relay/v1" }, elsewhere: [], teamKeys });
    const open = JSON.parse(JSON.stringify(await Studio.openProject(made.dir)));
    const facts = await Studio.teamFacts(made.dir, { key: keyAt, passphrase: secret });
    check(Array.isArray(open.editions) && open.editions.length === 0,
      "974c12 the project has no edition");
    check(!!facts && facts.file === "ours" && !!facts.team && facts.team.sealed === true,
      "974c12 the team made on its own and joined by chooseTeam is a sealed team this Studio leads (was: startRelayTeam leaves a sealed team this Studio leads)");
    const home = loadPage({ api: { proposals: async () => ({ proposals: [], inbox: "" }) }, uiLang: "en" });
    Object.assign(home.page.S, {
      open, desks: facts, screen: "projects", home: "team", teamDir: open.dir, host: { tour: { offered: true } },
    });
    home.page.paintDesks();
    const html = home.node("#main").innerHTML;
    /* MOVED 2026-12-02 (the Team page does nothing to a catalog, the owner's ruling; publishing is the catalog's own act):
       was "the Team section names the first publish" (FIRST_PUBLISH and data-first-publish) and "offers the publish press". The sentence of
       what the team receives links the catalog to the Library, where Publish stands, and says it is not published yet. */
    check(/data-act="tp-lib"[^>]*>[^<]*<\/button>, not published yet/.test(html) && html.indexOf(FIRST_PUBLISH) < 0,
      "974c12 the Team page says beside the catalog's link that it is not published yet");
    check(!/data-act="publish"/.test(html),
      "974c12 the Team page offers no publish press (a catalog act, in the Library)");
  });

  await leg("974c12d", async () => {
    clearScratch(SCRATCH);
    fs.mkdirSync(SCRATCH, { recursive: true });
    const Store = await import("../src/team-store.mjs");
    const Member = await import("../src/member.mjs");
    const Relay = await import("../src/relay.mjs");
    const ud = path.join(SCRATCH, "desk");
    fs.mkdirSync(ud, { recursive: true });
    const teamId = "t-" + crypto.randomBytes(8).toString("hex");
    const tf = Store.teamsFile(ud);
    const lead = { keyId: "studio-lantern", public: "ab".repeat(32) };
    Store.keepFollowing(tf, vault, teamId, {
      relay: { rt: "ab".repeat(16), url: Relay.RELAY_URL }, member: "k-" + crypto.randomBytes(8).toString("hex"),
      leadName: "Lantern lead",
    }, { lead, chain: [], keys: {} });
    Store.markFollowing(tf, teamId, "following");
    const mirror = Member.followMirror(tf, teamId);
    fs.mkdirSync(mirror, { recursive: true });
    fs.writeFileSync(path.join(mirror, "etiuda-team.json"), JSON.stringify({ id: teamId, catalogs: ["c-wick"], channel: { kind: "relay", rt: "ab".repeat(16), url: Relay.RELAY_URL } }) + NL);
    const view = Member.followView(tf, vault);
    check(!!view && view.state === "following" && Array.isArray(view.catalogs) && view.catalogs.length === 0
      && Array.isArray(view.pending) && view.pending.length === 1 && view.pending[0] === "c-wick",
      "974c12d a catalog the team lists and has not published is pending, and catalogs stays the editions");
    const home = loadPage({ api: {}, uiLang: "en" });
    home.page.S.follow = {
      state: "following", leadName: "Lantern lead", catalogs: [], pending: ["c-wick"],
    };
    const html = home.page.followedRowHtml();
    check(textOf(html).indexOf(WAITING) >= 0 && /data-waiting-edition/.test(html),
      "974c12d an admitted desk says it waits for the lead's first edition");
    check(!/Make a linked copy/.test(html),
      "974c12d a catalog with no edition is not offered as a linked copy");
  });

  process.stdout.write("team-strand: " + asserted + " assertions, " + failed + " failed" + NL);
  dropScratch(SCRATCH, "team-strand");
  process.exit(failed ? 1 : 0);
}

main().catch((err) => {
  process.stderr.write("team-strand: " + String(err && err.stack || err) + NL);
  process.exit(1);
});
