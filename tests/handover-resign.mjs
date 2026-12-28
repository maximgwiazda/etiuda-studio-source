/* A HANDOVER RE-SIGNS A SEALED TEAM'S EDITIONS UNDER THE NEW LEAD.
 *
 *     node tests/handover-resign.mjs
 *
 * gate-kind: node
 *
 * THE CLAIM. handoverTeam on a sealed team that keeps a recovery copy re-signs each edition sealed at the root under the new
 * lead key, sealed again under the team key, and the head it signs lists them; the team key comes from the recovery copy the
 * old key opens, so a Studio that keeps no team key of its own (`teamKeys` empty) hands over the same as one that does.
 * hr1 is that handover with no `teamKeys`; hr2 is the control with the current team key kept. Each also reports what becomes
 * of an older revision sealed at an earlier epoch, which a removal leaves at the root by design (editionsToReseal).
 *
 * hr3: a sealed team whose key opens nowhere is still handed over, its editions left as they are and their catalogs named in
 * `unsigned`, each once. hr4: with no head before, the handover writes one. hr5: a handover resumed after a restart, through
 * shell/main.js on stand-ins, keeps that list on the team, the Team screen's next view says it, and a publish again clears it.
 * hr6: a handover stopped in its re-sign after the team file names the new lead completes when called again. hr7: the same stop,
 * its record at (iii), is finished by the shell's resume over the real handoverTeam. hr8: that resume dates the team's catalogs by
 * when the handover was pressed, and one changed here since keeps its own later date.
 *
 * Plants, each in a scratch copy (tests/plant-copy.mjs), turn hr6 red: the resume left out, and the re-sign's test of an edition
 * the old lead signed left out, so the second call signs again what the first already signed. ETIUDA_PLANTS=off skips them.
 * HANDOVER_RESIGN_ONLY=<leg> runs that leg alone.
 * Invented teams, keys and catalogs only.
 */
import { quietSync } from "./reg-stand-on.mjs";
import { ON_RELAY, EMPTY_RING } from "./relay-team.mjs";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as Engine from "../src/engine.mjs";
import * as T from "../src/team.mjs";
import { makeKeyFile, readKeyFile, unlockKey, signCatalog, signatureHolds, recoverySecret } from "../src/sign.mjs";
import { HEAD_NAME, headOf } from "../src/relay.mjs";
import * as Store from "../src/team-store.mjs";
import { clearScratch, dropScratch } from "./scratch.mjs";
import { loadPage } from "./page-stand-in.mjs";
import { seatEnv } from "./seated.mjs";
import { cacheMark, dropSince } from "./cache-drop.mjs";
import { copyPlants } from "./plant-copy.mjs";
import { onTeamRecord } from "./plain-publish.mjs";

const SELF = fileURLToPath(import.meta.url);
const HERE = path.dirname(SELF);
const ONLY = process.env.HANDOVER_RESIGN_ONLY || "";
const runs = (leg) => !ONLY || ONLY === leg;
const ROOT = path.resolve(HERE, "..");
const SCRATCH = path.join(ROOT, "scratch", "handover-resign");
const NL = String.fromCharCode(10);
const PASS = "a passphrase for the lead's key in this leg";

let asserted = 0, failed = 0;
function check(cond, line) {
  if (ONLY && line.indexOf(ONLY + " ") !== 0) return;
  asserted++;
  if (cond) process.stdout.write("  ok   " + line + NL);
  else { failed++; process.stderr.write("  FAIL " + line + NL); }
}

/* A sealed team at epoch 2 with a recovery copy under the old key, two catalogs: for each, rev 2 sealed at epoch 2, and for
   the first also rev 1 sealed at epoch 1, all signed by the old lead; a head the old lead signed naming both rev 2. */
async function handover(name, keepKey, mode) {
  const dir = path.join(SCRATCH, name);
  fs.mkdirSync(dir, { recursive: true });
  const oldKeyPath = path.join(dir, "old-key.json"), newKeyPath = path.join(dir, "new-key.json");
  fs.writeFileSync(oldKeyPath, JSON.stringify(await makeKeyFile({ passphrase: PASS }), null, 1) + NL);
  fs.writeFileSync(newKeyPath, JSON.stringify(await makeKeyFile({ passphrase: PASS }), null, 1) + NL);
  const oldOpen = unlockKey(readKeyFile(oldKeyPath), PASS), newOpen = unlockKey(readKeyFile(newKeyPath), PASS);
  const teamId = "t-" + crypto.randomBytes(8).toString("hex"), cats = ["harbour-lamps", "salt-quay"];
  const key1 = crypto.randomBytes(32), key2 = crypto.randomBytes(32);
  let team = T.withChannel(T.newTeam({ id: teamId, catalogs: cats, lead: { keyId: oldOpen.keyId, public: oldOpen.public }, sealed: true, exportsSealed: false }), ON_RELAY, EMPTY_RING);
  if (mode !== "lost") team = T.withRecovery(team, key1, recoverySecret(oldOpen));
  await T.writeTeam(dir, team, { key: oldKeyPath, passphrase: PASS });
  const held1 = (await T.heldTeam(dir, { key: oldKeyPath })).team;
  const next = await T.newEpoch(held1, { key: oldKeyPath, secret: PASS, teamKey: key2 });
  const team2 = (await T.writeTeam(dir, next.team, { key: oldKeyPath, passphrase: PASS })).team;
  const Rng = await import("../src/ring.mjs");
  for (const c of cats) Rng.addToRing(path.join(dir, "etiuda-ring.json"), await Rng.entryFor(readKeyFile(oldKeyPath), c));

  const seal = Engine.sealRules();
  const put = async (file, doc, key, epoch) => {
    const signed = await signCatalog(doc, { privateKey: oldOpen.privateKey, keyId: oldOpen.keyId });
    fs.writeFileSync(path.join(dir, file), JSON.stringify(seal.sealCatalog(key, teamId, epoch, JSON.stringify(signed))) + NL);
  };
  await put("harbour-lamps-1.ec", { id: "harbour-lamps", rev: 1, date: "2026-11-01" }, key1, 1);
  await put("harbour-lamps-2.ec", { id: "harbour-lamps", rev: 2, date: "2026-11-02" }, key2, 2);
  await put("salt-quay-2.ec", { id: "salt-quay", rev: 2, date: "2026-11-02" }, key2, 2);
  /* Lost: a second edition of the first catalog at this epoch, so its catalog is named once however many of its files stay. */
  if (mode === "lost") await put("harbour-lamps-3.ec", { id: "harbour-lamps", rev: 3, date: "2026-11-03" }, key2, 2);
  /* The library: the first catalog's project names its published file and its own name; the second's has neither, so it is
     found by the catalog id its file name begins with and named by its folder. */
  const projects = path.join(SCRATCH, name + "-projects");
  const project = (folderName, doc) => {
    const at = path.join(projects, folderName);
    fs.mkdirSync(at, { recursive: true });
    fs.writeFileSync(path.join(at, "project.json"), JSON.stringify(onTeamRecord(Object.assign({ rev: 2, draft: "draft.json", folder: dir }, doc), teamId), null, 1) + NL);
    fs.writeFileSync(path.join(at, "draft.json"), "{}" + NL);
  };
  project("Harbour Lamps", { id: "harbour-lamps", displayName: "Harbour Lamps", fileName: "harbour-lamps-2.ec" });
  project("salt-quay-folder", { id: "salt-quay" });
  if (mode !== "nohead") fs.writeFileSync(path.join(dir, HEAD_NAME), JSON.stringify(headOf(oldOpen, team2, Date.now(), [
    { catalog: "harbour-lamps", rev: 2, edition: "2026-11-02", published: "2026-11-02" },
    { catalog: "salt-quay", rev: 2, edition: "2026-11-02", published: "2026-11-02" }]), null, 1) + NL);

  const opts = { key: newKeyPath, passphrase: PASS, oldKey: oldKeyPath, oldPassphrase: PASS, folder: dir, projectsRoot: projects };
  if (keepKey) opts.teamKeys = { [teamId]: { 2: new Uint8Array(key2) } };
  const bytesOf = (n) => fs.readFileSync(path.join(dir, n)).toString("hex");
  const before = {};
  for (const n of fs.readdirSync(dir).filter((x) => /\.ec$/.test(x))) before[n] = bytesOf(n);
  let err = "", ho = null, first = "", firstLead = "", between = null;
  const handoverTeam = (await import("../src/studio.mjs")).handoverTeam;
  /* Interrupted: the last edition cannot be replaced, so the first call stops in the re-sign after the team file is written; the
     file is then writable again and, where the mode is "interrupted", the handover is called again with the same options. */
  if (mode === "interrupted" || mode === "stopped") {
    const stuck = path.join(dir, "salt-quay-2.ec");
    fs.chmodSync(stuck, 0o444);
    try { await handoverTeam(dir, opts); first = "returned"; } catch (e) { first = String(e && e.message || e); }
    finally { fs.chmodSync(stuck, 0o644); }
    try { firstLead = (await T.heldTeam(dir, { key: newKeyPath })).team.lead.public === newOpen.public ? "NEW" : "OLD"; } catch { firstLead = "unread"; }
    between = { edition: bytesOf("harbour-lamps-2.ec"), team: fs.readFileSync(T.teamPath(dir)).toString("hex") };
  }
  if (mode !== "stopped") {
    try { ho = await handoverTeam(dir, opts); } catch (e) { err = String(e && e.message || e); }
  }
  /* What the first call finished, the second leaves byte for byte: the edition it re-signed and the team file it wrote. */
  const untouched = between ? { edition: bytesOf("harbour-lamps-2.ec") === between.edition, team: fs.readFileSync(T.teamPath(dir)).toString("hex") === between.team } : null;
  let teamLead = "none";
  try {
    const pub = (await T.heldTeam(dir, { key: newKeyPath })).team.lead.public;
    teamLead = pub === newOpen.public ? "NEW" : pub === oldOpen.public ? "OLD" : "other";
  } catch { teamLead = "unread"; }

  /* Who signed each file now: NEW, OLD, or a reason it could not be read. */
  const signer = (file, key) => {
    let doc = null;
    try { doc = JSON.parse(seal.openSealed(key, JSON.parse(fs.readFileSync(path.join(dir, file), "utf8")))); } catch { return "unopened"; }
    const holds = (pub) => { try { return signatureHolds(doc, pub); } catch { return false; } };
    return holds(newOpen.public) ? "NEW" : holds(oldOpen.public) ? "OLD" : "nobody";
  };
  let head = null;
  try { head = JSON.parse(fs.readFileSync(path.join(dir, HEAD_NAME), "utf8")); } catch { head = null; }
  const listed = head && Array.isArray(head.editions) ? head.editions.map((e) => e.catalog + "@" + e.rev).sort().join(",") : "none";
  return {
    err,
    current: { "harbour-lamps-2.ec": signer("harbour-lamps-2.ec", key2), "salt-quay-2.ec": signer("salt-quay-2.ec", key2) },
    older: signer("harbour-lamps-1.ec", key1),
    headBy: head && head.sig ? (head.sig.keyId === newOpen.keyId ? "NEW" : head.sig.keyId === oldOpen.keyId ? "OLD" : "other") : "none",
    listed,
    teamLead,
    unsigned: ho && Array.isArray(ho.unsigned) ? ho.unsigned.map((u) => u.name + "=" + u.catalog).sort().join(",") : "absent",
    same: ["harbour-lamps-2.ec", "harbour-lamps-3.ec", "salt-quay-2.ec"].filter((n) => before[n]).every((n) => bytesOf(n) === before[n]),
    first, firstLead, untouched, at: { dir, oldKeyPath, newKeyPath, teamId, projects }
  };
}

const said = (r) => "current editions signed by " + JSON.stringify(r.current) + ", head signed by " + r.headBy + " listing " + r.listed
  + "; the rev 1 sealed at epoch 1 is signed by " + r.older + (r.err ? "; threw: " + r.err : "");
const allNew = (r) => !r.err && Object.values(r.current).every((v) => v === "NEW") && r.headBy === "NEW"
  && r.listed === "harbour-lamps@2,salt-quay@2" && r.teamLead === "NEW" && r.unsigned === "";

clearScratch(SCRATCH);
if (runs("hr1")) {
  const bare = await handover("no-team-keys", false);
  check(allNew(bare), "hr1 a handover with no team key kept re-signs every sealed edition at the root under the new lead, the team key "
    + "opened from the recovery copy, and its head lists them: " + said(bare));
}
if (runs("hr2")) {
  const kept = await handover("team-key-kept", true);
  check(allNew(kept), "hr2 CONTROL: the same handover with the current team key kept: " + said(kept));
}
if (runs("hr4")) {
  const fresh = await handover("no-previous-head", false, "nohead");
  check(allNew(fresh), "hr4 the same handover with no head at the folder writes one, signed by the new lead, naming the editions it "
    + "re-signed: " + said(fresh));
}
if (runs("hr3")) {
  const lost = await handover("no-key-opens", false, "lost");
  check(!lost.err && lost.same && lost.unsigned === "Harbour Lamps=harbour-lamps,salt-quay-folder=salt-quay" && lost.teamLead === "NEW" && lost.headBy === "NEW",
    "hr3 a sealed team whose key opens neither from a recovery copy nor from `teamKeys` is still handed over, the team file and the "
    + "head under the new lead, its editions left byte for byte and named in the result's `unsigned` by catalog, each once: one by its "
    + "project's published file name and its own name, one by the catalog id its file name begins with and its folder's name: "
    + said(lost) + "; team file led by " + lost.teamLead + ", unsigned " + lost.unsigned + ", editions unchanged " + lost.same);
}
/* hr6: A HANDOVER STOPPED IN ITS RE-SIGN, after the team file names the new lead, is finished by calling it again: the second call
   finds the team already handed to the new key and goes on to the re-sign. */
if (runs("hr6")) {
  const broken = await handover("interrupted", false, "interrupted");
  check(broken.first !== "returned" && broken.firstLead === "NEW" && allNew(broken) && broken.untouched.edition && broken.untouched.team,
    "hr6 a handover stopped in its re-sign after the team file names the new lead completes when called again: every current edition "
    + "and the head under the new lead, and the edition the first call re-signed and the team file it wrote left byte for byte: the first call "
    + (broken.first === "returned" ? "was not stopped" : "stopped (" + broken.first.slice(0, 120) + ")")
    + " with the team file led by " + broken.firstLead + "; then " + said(broken) + "; left as the first call wrote them " + JSON.stringify(broken.untouched));
}
/* hr5: A HANDOVER RESUMED AFTER A RESTART keeps its list on the team, and the Team screen's next view says it. shell/main.js runs on
   stand-ins for Electron and the thread: the thread's handoverTeam answers with one catalog left unsigned, as hr3's would. */
const nodeRequire = createRequire(import.meta.url);
const VAULT = {
  isEncryptionAvailable: () => true, available: () => true,
  seal: (t) => Buffer.from("sealed:" + Buffer.from(String(t), "utf8").toString("hex"), "utf8"),
  open: (b) => { const t = Buffer.from(b).toString("utf8"); if (!t.startsWith("sealed:")) throw new Error("not sealed here"); return Buffer.from(t.slice(7), "hex").toString("utf8"); },
  encryptString: (t) => Buffer.from("sealed:" + Buffer.from(String(t), "utf8").toString("hex"), "utf8"),
  decryptString: (b) => { const t = Buffer.from(b).toString("utf8"); if (!t.startsWith("sealed:")) throw new Error("not sealed here"); return Buffer.from(t.slice(7), "hex").toString("utf8"); },
};
async function loadShell(ud, thread) {
  const Module = nodeRequire("node:module");
  const main = path.join(ROOT, "shell", "main.js"), ui = path.join(ROOT, "ui", "index.html");
  const got = { handlers: {}, windows: [] };
  class Win {
    constructor() { this.webContents = { id: 1, on() {}, once() {}, send() {}, setWindowOpenHandler() {}, getURL: () => pathToFileURL(ui).href }; got.windows.push(this); }
    on() {} once() {} isDestroyed() { return false; } isMaximized() { return false; } isMinimized() { return false; }
    close() {} focus() {} restore() {} loadFile() {} show() {} showInactive() {} setMinimumSize() {}
  }
  const electron = {
    app: { commandLine: { appendSwitch() {}, hasSwitch: () => false, removeSwitch() {} }, getPath: () => ud, getVersion: () => "0.0.0",
      getLocale: () => "en-GB", requestSingleInstanceLock: () => true, whenReady: () => Promise.resolve(), on() {}, quit() {}, exit() {} },
    BrowserWindow: Object.assign(Win, { fromWebContents: () => got.windows[0] || null, getAllWindows: () => got.windows }),
    Menu: { setApplicationMenu() {}, buildFromTemplate: () => ({ popup() {} }) },
    dialog: { showMessageBox: () => Promise.resolve({ response: 0 }), showOpenDialog: () => Promise.resolve({ canceled: true, filePaths: [] }),
      showSaveDialog: () => Promise.resolve({ canceled: true, filePath: "" }) },
    nativeTheme: { themeSource: "system", shouldUseDarkColors: false }, clipboard: { writeText() {} }, safeStorage: VAULT,
    screen: { getAllDisplays: () => [], getPrimaryDisplay: () => ({}), on() {}, removeListener() {} },
    session: { defaultSession: { setPermissionRequestHandler() {}, setPermissionCheckHandler() {}, setDevicePermissionHandler() {},
      setSpellCheckerLanguages() {}, setSpellCheckerDictionaryDownloadURL() {}, setSpellCheckerEnabled() {} } },
    shell: { openPath: () => Promise.resolve(""), trashItem: () => Promise.resolve() },
    ipcMain: { handle: (ch, fn) => { got.handlers[ch] = fn; }, on() {} },
    net: { fetch: () => Promise.reject(new Error("network forbidden")) },
  };
  const quiet = { on() {}, unref() {}, kill() {}, pid: 0, stdout: { on() {} }, stderr: { on() {} }, stdin: { end() {}, write() {} } };
  const cp = { execFileSync: quietSync, execSync: () => "", spawnSync: () => ({ status: 0, stdout: "", stderr: "" }), execFile: () => quiet, spawn: () => quiet, exec: () => quiet, fork: () => quiet };
  const env = { STUDIO_NO_PROXY_SERVER: "off", STUDIO_TEST_OFFSCREEN: "1", STUDIO_KEY_PASSPHRASE: PASS,
    STUDIO_PROJECTS: path.join(ud, "projects"), STUDIO_SIGNING_KEY: path.join(ud, "signing-key.json"), STUDIO_TEST_RELAY_SYNC: "none" };
  /* A Studio that works, signed in under a seat (tests/seated.mjs), as a lead's does. */
  Object.assign(env, await seatEnv(ud, true, {}));
  const was = {};
  for (const k of Object.keys(env)) { was[k] = process.env[k]; process.env[k] = env[k]; }
  const load = Module._load, before = cacheMark();
  const dropCache = () => dropSince(before, main);
  Module._load = function (req) {
    if (req === "electron") return electron;
    if (req === "node:child_process" || req === "child_process") return cp;
    if (/studio-thread\.cjs$/.test(req)) return { call: async (verb, ...a) => thread(verb, ...a) };
    return load.apply(this, arguments);
  };
  const restore = () => { Module._load = load; dropCache(); for (const k of Object.keys(was)) { if (was[k] === undefined) delete process.env[k]; else process.env[k] = was[k]; } };
  try {
    dropCache();
    const shell = nodeRequire(main);
    const event = { senderFrame: { parent: null, url: pathToFileURL(ui).href }, sender: got.windows[0] && got.windows[0].webContents };
    return { shell, ask: async (ch, ...a) => { const fn = got.handlers[ch]; if (!fn) throw new Error("no handler for " + ch); return fn(event, ...a); },
      done: async () => { try { if (shell.endRelay) await Promise.race([shell.endRelay(), new Promise((r) => setTimeout(r, 3000))]); } catch { /* exit stops it */ } restore(); } };
  } catch (err) { restore(); throw err; }
}

async function resumed() {
  const ud = path.join(SCRATCH, "resume-ud"), share = path.join(SCRATCH, "resume-share"), home = path.join(ud, "projects", "Harbour Lamps");
  for (const d of [ud, share, home]) fs.mkdirSync(d, { recursive: true });
  const teamId = "t-" + crypto.randomBytes(8).toString("hex");
  const newKey = path.join(ud, "signing-key.json"), oldKey = path.join(ud, "old-key.json");
  fs.writeFileSync(newKey, JSON.stringify(await makeKeyFile({ passphrase: PASS }), null, 1) + NL);
  fs.writeFileSync(oldKey, JSON.stringify(await makeKeyFile({ passphrase: PASS }), null, 1) + NL);
  const nk = readKeyFile(newKey), ok = readKeyFile(oldKey);
  fs.writeFileSync(path.join(home, "project.json"), JSON.stringify(onTeamRecord({ id: "harbour-lamps", rev: 2, draft: "draft.json", folder: share,
    displayName: "Harbour Lamps" }, teamId), null, 1) + NL);
  fs.writeFileSync(path.join(home, "draft.json"), "{}" + NL);
  const tf = Store.teamsFile(ud);
  Store.chooseSealed(tf, teamId, true, share);
  fs.writeFileSync(path.join(ud, "studio.json"), JSON.stringify({ handover: { team: teamId, projectDir: home, folder: share,
    sealed: true, step: "(iii)", oldKeyFile: oldKey, oldPub: ok.public, newPub: nk.public, newKeyId: nk.keyId, reason: "" } }, null, 1) + NL);
  const asked = [];
  const thread = async (verb) => {
    asked.push(verb);
    if (verb === "handoverTeam") return { team: { id: teamId, sealed: true }, written: null, box: "kept", desks: [],
      unsigned: [{ catalog: "harbour-lamps", name: "Harbour Lamps" }] };
    /* A relay team, as every team the Team screen draws now is. */
    if (verb === "teamFacts") return { team: { id: teamId, epoch: 2, roster: [], sealed: true, relay: true }, folder: share, file: "ours", requests: [], signing: true, lead: nk.public };
    return null;
  };
  const out = {};
  const sh = await loadShell(ud, thread);
  try {
    out.ran = sh.shell.resumeWhenHeld();
    for (let i = 0; i < 100 && JSON.parse(fs.readFileSync(path.join(ud, "studio.json"), "utf8")).handover; i++) await new Promise((r) => setTimeout(r, 50));
    out.ended = !JSON.parse(fs.readFileSync(path.join(ud, "studio.json"), "utf8")).handover;
    out.kept = Store.unsignedOf(tf, teamId).map((u) => u.name + "=" + u.catalog).join(",");
    const view = await sh.ask("studio:desks", home);
    out.view = view && Array.isArray(view.unsigned) ? view.unsigned.join(",") : JSON.stringify(view).slice(0, 200);
    out.page = {};
    for (const lang of ["en", "pl"]) {
      const P = loadPage({ api: {}, uiLang: lang });
      Object.assign(P.page.S, { open: { dir: home, draft: { langs: [{ code: "en", name: "English" }], cards: [] }, editions: [],
        project: { rev: 0 }, counts: { cards: 0, intents: 0, cats: 0 }, lint: { errors: 0, warnings: 0 } },
        host: { tour: { offered: true } }, screen: "projects", home: "team", teamDir: home, cover: null, err: null, dkNote: null, q: "", desks: view });
      P.page.paintMain();
      const html = P.node("#main").innerHTML, at = html.indexOf("data-handover-unsigned");
      out.page[lang] = at >= 0 ? html.slice(at, html.indexOf("</p>", at)).replace(/^[^>]*>/, "") : "absent";
    }
    /* Published again: the catalog leaves the list, and the next view says nothing. */
    Store.dropUnsigned(tf, teamId, "harbour-lamps");
    const after = await sh.ask("studio:desks", home);
    out.cleared = !!after && Array.isArray(after.unsigned) && after.unsigned.length === 0;
  } finally { await sh.done(); }
  out.asked = asked.filter((v, i) => asked.indexOf(v) === i).join(",");
  return out;
}
if (runs("hr5")) {
  const rs = await resumed();
  check(rs.ran === "ran" && rs.ended && rs.kept === "Harbour Lamps=harbour-lamps" && rs.view === "Harbour Lamps"
    && rs.page.en === "Desks can open these catalogs again once they are published: Harbour Lamps."
    && rs.page.pl === "Stanowiska otworzą te katalogi po ich ponownym opublikowaniu: Harbour Lamps." && rs.cleared,
    "hr5 a handover resumed after a restart keeps on the team the catalogs it could not sign again, the Team screen's next view says "
    + "them by name in English and Polish, and once the catalog is published again the next view says nothing: " + JSON.stringify(rs));
}

/* hr7: THE SAME STOP, RESUMED AFTER A RESTART. The record is at (iii) over a team file that already names the new lead, and the
   thread runs the real handoverTeam; once resumeWhenHeld has run, the record is gone. */
async function resumedOverNewLead(pressed) {
  const fx = await handover("stopped-resume" + (pressed ? "-dated" : ""), false, "stopped");
  const ud = path.join(SCRATCH, "resume-new-lead-ud" + (pressed ? "-dated" : ""));
  fs.mkdirSync(path.join(ud, "projects"), { recursive: true });
  const pressedOn = path.join(fx.at.projects, "Harbour Lamps"), other = path.join(ud, "projects", "salt-quay-folder"), record = (d) => path.join(d, "project.json");
  if (pressed) {
    fs.cpSync(path.join(fx.at.projects, "salt-quay-folder"), other, { recursive: true });
    for (const [d, at] of [[pressedOn, pressed - 60000], [other, pressed + 60000]]) {
      const p = JSON.parse(fs.readFileSync(record(d), "utf8"));
      p.teams.forEach((r) => { r.relay = { rt: "ab".repeat(16), lead: readKeyFile(fx.at.oldKeyPath).public }; });
      fs.writeFileSync(record(d), JSON.stringify(Object.assign(p, { lastChange: new Date(at).toISOString() }), null, 1) + NL);
    }
  }
  fs.copyFileSync(fx.at.newKeyPath, path.join(ud, "signing-key.json"));
  const nk = readKeyFile(fx.at.newKeyPath), ok = readKeyFile(fx.at.oldKeyPath);
  const tf = Store.teamsFile(ud);
  Store.chooseSealed(tf, fx.at.teamId, true, fx.at.dir);
  fs.writeFileSync(path.join(ud, "studio.json"), JSON.stringify({ handover: { team: fx.at.teamId, projectDir: path.join(fx.at.projects, "Harbour Lamps"),
    folder: fx.at.dir, sealed: true, step: "(iii)", oldKeyFile: fx.at.oldKeyPath, oldPub: ok.public, newPub: nk.public,
    newKeyId: nk.keyId, reason: "", ...(pressed ? { t: pressed } : {}) } }, null, 1) + NL);
  const studio = await import("../src/studio.mjs");
  const out = { first: fx.first === "returned" ? "not stopped" : "stopped", firstLead: fx.firstLead, threw: "" };
  const thread = async (verb, ...a) => {
    if (verb !== "handoverTeam") return null;
    try { return await studio.handoverTeam(...a); } catch (e) { out.threw = String(e && e.message || e).slice(0, 160); throw e; }
  };
  const sh = await loadShell(ud, thread);
  try {
    out.ran = sh.shell.resumeWhenHeld();
    for (let i = 0; i < 100 && JSON.parse(fs.readFileSync(path.join(ud, "studio.json"), "utf8")).handover && !out.threw; i++) await new Promise((r) => setTimeout(r, 50));
    await new Promise((r) => setTimeout(r, 100));
    const left = JSON.parse(fs.readFileSync(path.join(ud, "studio.json"), "utf8")).handover;
    out.ended = !left;
    out.step = left ? left.step : "";
    if (pressed) out.dates = [pressedOn, other].map((d) => JSON.parse(fs.readFileSync(record(d), "utf8"))).map((p) => [p.teams.every((r) => r.relay.lead === nk.public), Date.parse(p.lastChange) - pressed]);
  } finally { await sh.done(); }
  return out;
}
if (runs("hr7")) {
  const ro = await resumedOverNewLead();
  check(ro.first === "stopped" && ro.firstLead === "NEW" && ro.ran === "ran" && ro.ended,
    "hr7 a handover record left at (iii) over a team file that already names the new lead is finished by the resume, and the record "
    + "is gone: " + JSON.stringify(ro));
}

if (runs("hr8")) {
  const ro = await resumedOverNewLead(Date.now() - 3600000);
  check(ro.ended && JSON.stringify(ro.dates) === "[[true,0],[true,60000]]",
    "hr8 a handover finished at a later start names the new lead in the team's catalogs and dates them by when it was pressed, one changed since keeping its date: " + JSON.stringify(ro));
}

if (!ONLY) {
  copyPlants({ root: ROOT, self: SELF, label: "handover-resign", onlyVar: "HANDOVER_RESIGN_ONLY", timeout: 240000,
    check: (ok, line) => check(ok, line), skip: (line) => { asserted++; process.stdout.write("  SKIP " + line + NL); }, plants: [
      { mark: "handover-resume", leg: "hr6", rel: "src/studio.mjs", line: "    const handed = null;" },
      { mark: "m9-handover-own", leg: "hr6", rel: "src/studio.mjs", line: "      void own;" },
      { mark: "handover-pressed", leg: "hr8", rel: "src/studio.mjs", line: "  const led = {};" },
    ] });
}

dropScratch(SCRATCH, "handover-resign");

process.stdout.write(NL + "handover-resign: " + (asserted - failed) + " of " + asserted + " passed" + NL);
process.exitCode = failed ? 1 : 0;
