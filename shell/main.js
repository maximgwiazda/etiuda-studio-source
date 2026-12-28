"use strict";
/* STUDIO'S SHELL. One frameless window, the band as its top bar, the material behind it.
 *
 * THE PATTERN IS THE ENGINE'S AND IT IS REIMPLEMENTED, NOT COPIED. Studio may not carry a copy
 * of the engine's source (CLAUDE.md), so what is shared here is the construction and not the
 * file: frame:false rather than titleBarStyle "hidden" with an overlay, because the overlay is
 * drawn by the system on top of the page and a backdrop shows only where the window leaves
 * pixels unpainted, so an overlay is an opaque rectangle in the band's right corner whatever
 * colour it is given; backgroundColor "#00000000" so the band's strip really is unpainted;
 * backgroundMaterial "acrylic" asked for only above Windows build 22621, because below it
 * DwmSetWindowAttribute ignores the request silently and the page would leave a hole in the
 * band for nothing to fill. Acrylic and not Mica: Mica is a desktop-wallpaper material for a
 * window that fills the screen and never moves, and the band is a strip.
 *
 * WHAT THE CUSTOMER WRITES STAYS IN THE COMPANY (CLAUDE.md): every handler below is a file on this
 * disk, and the only folders it will touch are the ones the person at the desk chose. Any
 * connection goes through src/wire.cjs, and none carries customer content.
 */
const { app, BrowserWindow, Menu, Notification, Tray, clipboard, dialog, nativeImage, nativeTheme, safeStorage, screen, session, shell } = require("electron");

/* AN INSTALLED STUDIO is one loaded from inside app.asar, as src/licence.mjs decides it. It opens no
 * debugging endpoint, and every variable read through testOnly() below is ignored there. The three
 * read directly (STUDIO_GATE, STUDIO_TEST_OFFSCREEN, STUDIO_LANG) change how the
 * window shows, never where it reads or writes; STUDIO_GATE=keyring alone, and on
 * Linux alone, makes a signing key in the profile it runs with, as Make a signing key does.
 * tests/shell-guards.mjs 6 holds both halves. src/wire.cjs repeats this test, the app.asar pattern, for
 * ETIUDA_LICENCE_ORIGIN and for ETIUDA_RELAY_ORIGIN (it cannot require this file); a change to one is made
 * to the other, and tests/licence-studio.mjs ls13c holds wire.cjs's copy of the licence override. */
const PACKAGED = /[\\/]app\.asar([\\/]|$)/i.test(__dirname);
const testOnly = name => (PACKAGED ? "" : String(process.env[name] || ""));
/* A harness with no relay to reach counts a relay team's catch-up as run, and the move a Remove writes as held by the relay, so a
   Remove there goes ahead in step, and stands (the service is told of it), rather than waiting (the sign-in legs of Remove on a
   relay team, written before removals waited). The value "race" counts the catch-up as run and leaves the move not held, as a
   removal refused as a fork is, for the leg that reads what a waiting removal does not tell the service (si128). Read at the shell's
   start; never in a packaged Studio. */
const RELAY_TEST = testOnly("STUDIO_TEST_RELAY_CAUGHT_UP");
/* Where a harness stops Replace the keys as Studio closing there would (replaceRun): "<step>", "<step>.before" or "teams.<n>". Read at the start too. */
const REPLACE_CUT_TEST = testOnly("STUDIO_TEST_REPLACE_CUT");
const RELAY_CAUGHT_UP_TEST = RELAY_TEST === "1" || RELAY_TEST === "race", RELAY_HELD_TEST = RELAY_TEST === "1";
/* THE SIGN-IN PREVIEW, read here once and never from the page; an installed Studio takes it too, since tools/signin-preview.cmd
   starts the installed one. It changes only what is drawn while no provider has a client id (signInOffer). */
const SIGNIN_PREVIEW_ASKED = process.env.ETIUDA_SIGNIN_PREVIEW === "1";
/* THE SIGN-IN TRACE, read here once and never from the page, an installed Studio included: under ETIUDA_SIGNIN_TRACE=1 each sign-in
   and renewal step writes one line to this process's standard error (src/licence-client.mjs traceLine), and nowhere else. */
const SIGNIN_TRACE_ASKED = process.env.ETIUDA_SIGNIN_TRACE === "1"; /* plant:st-trace-asked */
if (PACKAGED) for (const s of ["remote-debugging-port", "remote-debugging-pipe"]) {
  if (!app.commandLine.hasSwitch(s)) continue;
  app.commandLine.removeSwitch(s);
  process.stderr.write("studio  --" + s + " is not taken by an installed Studio\n");
}

if (testOnly("STUDIO_NET_LOG")) {
  app.commandLine.appendSwitch("log-net-log", testOnly("STUDIO_NET_LOG"));
}

const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const crypto = require("node:crypto");
const { pathToFileURL } = require("node:url");
const { AsyncLocalStorage } = require("node:async_hooks");

const ROOT = path.resolve(__dirname, "..");

/* Google's client secret, where the package step put one beside the asar: read here once, at start, installed only. */
const SIGNIN_SECRET_FILE = "signin-secret.json";
const SIGNIN_SECRET_SHAPE = /^[\x21-\x7e]{8,200}$/;
let signinPacked = Object.freeze({});
function signinSecretRead(text) {
  let d = null;
  try { d = JSON.parse(String(text)); } catch { d = null; }
  const v = d && typeof d === "object" && !Array.isArray(d) && d.format === 1 ? d.google : undefined;
  return Object.freeze(typeof v === "string" && SIGNIN_SECRET_SHAPE.test(v) ? { google: v } : {});
}
if (PACKAGED) { try { signinPacked = signinSecretRead(fs.readFileSync(path.join(String(process.resourcesPath || ""), SIGNIN_SECRET_FILE), "utf8")); } catch { /* none packaged: every byte as before */ } }
/* A development Studio takes it from ETIUDA_GOOGLE_CLIENT_SECRET at start instead (src/signin-lab.cjs devGoogleSecret), so Google can
   be signed in with from a tree; an installed one never reads the variable. */
else { const lab = require(path.join(ROOT, "src", "signin-lab.cjs")); const g = lab.devGoogleSecret(process.env, lab.PACKAGED, SIGNIN_SECRET_SHAPE); if (g) signinPacked = g; }
const { writeWhole, renamePatiently, OWNER_ONLY, refusedRead, unreadAs, unreadOf, mayWrite, patiently, readOwn, readSound, setAside, heldRead } = require(path.join(ROOT, "src", "whole-write.cjs"));
const RootHold = require(path.join(ROOT, "src", "root-hold.cjs"));
const Saved = require(path.join(ROOT, "src", "saved-format.cjs"));
const Kept = require(path.join(ROOT, "src", "kept-work.cjs"));
const PeoplePictures = require(path.join(ROOT, "src", "people-pictures.cjs"));
const Typing = require(path.join(ROOT, "src", "typing-kept.cjs"));
const leadStoreLib = require(path.join(ROOT, "src", "lead-store.cjs"));
/* The signing key's file name (src/studio.mjs defaultKeyFile), here and in an account's folder of work set aside. */
const KEY_NAME = "signing-key.json";
const thread = require(path.join(ROOT, "src", "studio-thread.cjs"));
const { roomFor, leastWidth, widened } = require(path.join(ROOT, "src", "window-size.cjs"));
const { windowFile, readWindowPlace, saveWindowPlace, maximizedArea } = require(path.join(ROOT, "src", "window-place.cjs"));
const { ownFrame } = require(path.join(ROOT, "src", "own-frame.cjs"));
const { setLinuxAutostart, linuxAutostartOn } = require(path.join(ROOT, "src", "linux-autostart.cjs"));
const { watchPage } = require("../engine/pinned/shell/page-watch.cjs");
const { wordsFor, LOOK: RECOVERY_LOOK } = require(path.join(ROOT, "src", "recovery.cjs"));
const { editWordsFor, editMenuFor } = require(path.join(ROOT, "src", "edit-menu.cjs"));
const { chooser, folderAt } = require(path.join(ROOT, "src", "chosen.cjs"));
const CatalogTravel = require(path.join(ROOT, "src", "catalog-travel.cjs"));
const Replace = require(path.join(ROOT, "src", "replace-keys.cjs"));
const OnTeams = require(path.join(ROOT, "src", "on-teams.cjs"));
const { windowsProxySwitches: readPinnedProxySwitches } = require("../engine/pinned/shell/win-proxy.cjs");
const { startupProxySwitches } = require(path.join(ROOT, "src", "win-proxy-plant.cjs"));
const {
  decideClose,
  notifyFirstClose,
  setLoginItemSettings,
  loginItemOn,
  createTray,
  buildTrayMenuTemplate,
  APP_IDS,
  buildJumpList,
  setJumpList,
  pickBadge,
} = require("../engine/pinned/shell/tray.cjs");
const { bubblePlace } = require(path.join(ROOT, "src", "tray-bubble.cjs"));
const { checkWaiting, formatWaitingWord } = require("../src/waiting.mjs");
const { personName: fullName } = require("../src/full-name.mjs");
const { readWithin, TEAM_READ_MAX } = require("../src/share-read.cjs");
const { listSeparator } = require("../src/list-separator.cjs");

/* CHROMIUM SWITCHES: the proxy is chosen here, before ready; a setProxy after it would not stop the first
 * lookup (the pinned engine's win-proxy.cjs). STUDIO_NO_PROXY_SERVER=off, read only in an unpackaged tree, is the harness's
 * control: no proxy switch at all; STUDIO_PROXY_PLANT, only in an unpackaged harness launch, answers from a planted JSON file. */
const windowsProxySwitches = () => startupProxySwitches({
  plantFile: testOnly("STUDIO_PROXY_PLANT"),
  harness: harnessLaunch(),
  packaged: PACKAGED,
  fallback: readPinnedProxySwitches,
});
if (testOnly("STUDIO_NO_PROXY_SERVER") !== "off") {
  for (const s of windowsProxySwitches()) app.commandLine.appendSwitch(...s);
}

/* ON LINUX THE KEYRING IS ASKED FOR BY NAME WHERE CHROMIUM WOULD NOT ASK FOR ONE. Before ready Chromium names the desktop
 * (base/nix/xdg_util.cc, which chromiumDesktop follows line for line) and picks a store (SelectBackend, in Electron's
 * revert_oscrypt_remove_sync_backend.patch): KDE 3, LXQt and an unnamed desktop get "basic_text", which the vault below
 * refuses, so nothing sealed can be orphaned there. On those alone, and only where a keyring answers unlocked
 * (src/keyring-bus.cjs), libsecret is asked for; a recognised desktop's store, or one the command line names, is never
 * changed, since a key sealed under it would be orphaned. The engine's shell does the same; tests/shell-guards.mjs 14. */
const { keyringAnswers, trayHostAnswers } = require(path.join(ROOT, "src", "keyring-bus.cjs"));
function chromiumDesktop(env) {
  const session = env.DESKTOP_SESSION || "", has = n => Object.prototype.hasOwnProperty.call(env, n);
  if (env.XDG_CURRENT_DESKTOP !== undefined) for (const v of String(env.XDG_CURRENT_DESKTOP).split(":").map(s => s.trim()).filter(Boolean)) {
    if (v === "Unity") return session.indexOf("gnome-fallback") > -1 ? "GNOME" : "UNITY";
    if (v === "Deepin") return "DEEPIN";
    if (v === "GNOME") return "GNOME";
    if (v === "X-Cinnamon") return "CINNAMON";
    if (v === "KDE") return env.KDE_SESSION_VERSION === "5" ? "KDE5" : env.KDE_SESSION_VERSION === "6" ? "KDE6" : "KDE4";
    if (v === "Pantheon") return "PANTHEON";
    if (v === "XFCE") return "XFCE";
    if (v === "UKUI") return "UKUI";
    if (v === "LXQt") return "LXQT";
    if (v === "COSMIC") return "COSMIC";
  }
  if (session === "deepin") return "DEEPIN";
  if (session === "gnome" || session === "mate") return "GNOME";
  if (session === "kde4" || session === "kde-plasma") return "KDE4";
  if (session === "kde") return has("KDE_SESSION_VERSION") ? "KDE4" : "KDE3";
  if (session.indexOf("xfce") > -1 || session === "xubuntu") return "XFCE";
  if (session === "ukui") return "UKUI";
  if (has("GNOME_DESKTOP_SESSION_ID")) return "GNOME";
  if (has("KDE_FULL_SESSION")) return has("KDE_SESSION_VERSION") ? "KDE4" : "KDE3";
  return "OTHER";
}
function keyringSwitch(platform, env, line) {
  if (platform !== "linux" || !/^(KDE3|LXQT|OTHER)$/.test(chromiumDesktop(env))) return null;
  if (line.hasSwitch("password-store") || line.hasSwitch("enable-encryption-selection")) return null;
  return keyringAnswers() ? ["password-store", "gnome-libsecret"] : false;
}
const KEYRING_SWITCH = keyringSwitch(process.platform, process.env, app.commandLine);
if (KEYRING_SWITCH === false) process.stderr.write("studio  this desktop names no keyring Chromium knows, and none answers unlocked on the session bus, so none is asked for\n");
if (KEYRING_SWITCH) {
  app.commandLine.appendSwitch(...KEYRING_SWITCH);
  process.stderr.write("studio  this desktop names no keyring Chromium knows, so Studio asks for one by name: --password-store=gnome-libsecret\n");
}
const UI = path.join(ROOT, "ui", "index.html");

/* The node half of Studio is ESM and this file is CommonJS, so every call into it goes through
   one lazy dynamic import. `import()` of a bare Windows path throws ERR_UNSUPPORTED_ESM_URL_SCHEME
   on protocol c:, which is why the URL is built rather than the path passed. A VERB THAT READS A
   PROJECT OR A SHARE GOES TO `thread` INSTEAD (src/studio-thread.cjs); what this process still
   asks of the module itself is a name or a file in its own settings folder. Each module is
   imported on its first ask and kept. */
function lazy(file) {
  let mod = null;
  return async () => {
    if (mod) return mod;
    mod = await import(pathToFileURL(path.join(ROOT, "src", file)).href);
    if (file === "licence-client.mjs" && typeof mod.setSigninPacked === "function") {
      mod.setSigninPacked(signinPacked);
    }
    /* A managed installation's pins (decision 49), read where the providers are read, so a pushed change is taken without a restart. */
    if (file === "licence-client.mjs" && typeof mod.setSigninPolicy === "function") mod.setSigninPolicy(managedNow);
    return mod;
  };
}
/** src/refusal.mjs, the one builder of a refusal. */
const refusal = lazy("refusal.mjs");
const studio = lazy("studio.mjs");

/* THE TEAM KEYS THIS STUDIO LEADS WITH (src/team-store.mjs), each sealed by safeStorage for this account. They are opened
   here and handed to the thread for one call; the page never sees one. */
const teamStore = lazy("team-store.mjs");
/* The catalog each joined desk has loaded (board 890). The page is handed the saying, never the key or the cards. */
const catalogUse = lazy("catalog-use.mjs");
/* The folder's team as this Studio's key judges it, for the one question an answer's landing asks: who the lead is and who
   is on the roster now (src/team.mjs heldTeam). */
const teamLib = lazy("team.mjs");
/* The lead's book sealed into the team file (src/lead-book.mjs). The page never names it. */
const leadBook = lazy("lead-book.mjs");
const removedLib = lazy("removed.mjs");
/* ON LINUX A SEAL NEEDS A KEYRING. safeStorage there asks the desktop's secret service (GNOME's keyring, KWallet) for its
   key, and where none answers it falls back to "basic_text", a password written into Chromium itself (on Ubuntu with
   Electron 44.4.5, as measured, it then also says encryption is unavailable; this test does not rely on that). A team key sealed that
   way is readable by anyone who copies teams.json, so that backend, and
   "unknown", count as no vault at all and the team screen says why (noKeyring), as it does wherever encryption is
   unavailable on Linux, a keyring asked for by name above that did not answer included. The backend is asked on Linux
   alone, so on Windows the answer is isEncryptionAvailable's, as it always was. tests/shell-guards.mjs 10 holds both. */
const ASK_BACKEND = process.platform === "linux";
function vaultBackend() {
  if (!ASK_BACKEND) return null;
  try { return safeStorage && typeof safeStorage.getSelectedStorageBackend === "function"
    ? String(safeStorage.getSelectedStorageBackend()) : null; } catch { return "unknown"; }
}
let keyringSaid = false;
const noKeyring = () => {
  if (!ASK_BACKEND) return false;
  const b = vaultBackend();
  let on = false;
  try { on = !!safeStorage && safeStorage.isEncryptionAvailable(); } catch { on = false; }
  if (!keyringSaid) { keyringSaid = true; process.stderr.write("studio  keyring backend " + b + ", encryption available " + on + "\n"); }
  return b === "basic_text" || b === "unknown" || !on;
};
const vault = {
  available: () => { try { return !!safeStorage && safeStorage.isEncryptionAvailable() && !noKeyring(); } catch { return false; } },
  seal: (text) => safeStorage.encryptString(String(text)),
  open: (bytes) => safeStorage.decryptString(Buffer.from(bytes)),
};
async function teamsAt() { return (await teamStore()).teamsFile(app.getPath("userData")); }
/** The keys, the epochs kept ahead of a team file, and the lead's Plain, as a publish and the review queue take them. */
async function teamsNow() {
  const K = await teamStore(), at = await teamsAt();
  const teamKeys = K.teamKeysOf(at, vault);
  return { teamKeys, pendingKeys: K.pendingEpochsOf(at), unsealed: K.unsealedOf(at) };
}

/* THE INVITATIONS THIS STUDIO MADE (board 885, S2), each secret sealed by safeStorage in teams.json beside the team keys
   (src/team-store.mjs) and opened here into the book a thread verb checks a request's proof against, for one call, as a
   team key is handed over. The page is never handed a secret or a blob: the blob goes to the clipboard from here. */

/* ---- the store -----------------------------------------------------------------------------
 *
 * <userData>/studio.json, a flat map, written whole. It holds where the projects live, which
 * theme was chosen, which language the interface was asked for, and nothing a person typed
 * into a card: a catalog is on the customer's own disk in the project folder, never in Studio's
 * own settings. NO KEY OF ANY KIND GOES IN IT: nothing in this program reads, stores or sends
 * a key for a model (board 465, and the ruling). The signing key of
 * board 605 is not an exception to that: it is a FILE beside this store, its private half sealed by
 * safeStorage, at a fixed name this shell computes; the store holds no part of it.
 * Nor are the team keys: they are in teams.json beside it, each sealed by safeStorage (src/team-store.mjs).
 */
function storeAt() { return path.join(app.getPath("userData"), "studio.json"); }
/* A STORE A NEWER STUDIO WROTE (updates 2) reads as nothing and is never written over: src/saved-format.cjs readSaved and
   writeSaved, which stamp `format` and `writtenBy` on every write. The page is told at boot (studio:host savedNewer). */
function readStore() {
  return Saved.readSaved(storeAt()).doc;
}
let storeFault = null; /* why the last write of studio.json was refused */
function writeStore(next) {
  storeFault = null;
  try {
    fs.mkdirSync(path.dirname(storeAt()), { recursive: true });
    return Saved.writeSaved(storeAt(), next, writeWhole, app.getVersion() || Saved.studioVersion());
  } catch (e) { storeFault = e; return false; }
}
/* A CHOICE THE STORE WOULD NOT TAKE IS REFUSED IN WORDS, so the page puts its control back: a newer Studio's saved data in their own
   sentence, else the cause the write gave (src/refusal.mjs, settingFault). */
async function notKept() {
  const fault = storeFault;
  await newerHold();
  throw (await refusal()).settingFault(fault);
}
async function keepStore(s) { if (writeStore(s) === false) await notKept(); }
/** The saved data a newer Studio wrote, studio.json first and then teams.json, as the page says it; null where neither is. */
async function savedNewerNow() {
  let newer = Saved.readSaved(storeAt()).newer;
  if (!newer) { try { newer = (await teamStore()).teamsNewer(await teamsAt()); } catch { newer = null; } }
  return newer ? Object.assign({}, newer, { said: Saved.newerSaid(newer) }) : null;
}

/* WHERE THE PROJECTS ARE. The store wins, then the environment (which is how a gate points this
   at a folder it made), then Documents. The engine reads Documents/Etiuda; Studio's own folder
   sits beside it rather than inside it, because a project folder is not a catalog a desk should
   ever be offered. */
function projectsRoot() {
  const s = readStore();
  if (typeof s.root === "string" && s.root) return s.root;
  if (testOnly("STUDIO_PROJECTS")) return testOnly("STUDIO_PROJECTS");
  try { return path.join(app.getPath("documents"), "Etiuda Studio"); }
  catch { return path.join(os.homedir(), "Etiuda Studio"); }
}

/* A CATALOG WHOSE FOLDER MOVED OUT OF THE CATALOGS FOLDER. The store's `placed` is a flat map from a catalog's id to the one folder the lead
   pointed Studio at ("Point to this catalog's folder", studio:point-catalog), kept only for a folder that is not directly under the catalogs
   folder; one that is needs nothing, the listing finds it. It is the single record a catalog outside the folder has, so everything that lists
   or confines catalogs asks it: projectDir takes exactly these folders and no other outside the root, the list and the teams' reader read them
   beside the folder's own, and a tab kept for one opens at the next launch. The page never writes it: only the verb does, from a folder a
   picker answered and the id that folder itself holds. */
function placedMap() {
  const p = readStore().placed;
  return p && typeof p === "object" && !Array.isArray(p) ? p : {};
}
function placedDirs() {
  return Object.values(placedMap()).filter((d) => typeof d === "string" && path.isAbsolute(d)).map((d) => path.resolve(d));
}
/** Takes out of the store's `placed` every record whose folder `gone` names; one read, one write. A store a newer Studio wrote stays as it is. */
function placedDrop(gone) {
  const was = placedMap(), kept = {};
  for (const id of Object.keys(was)) if (!(typeof was[id] === "string" && gone(path.resolve(was[id])))) kept[id] = was[id];
  if (Object.keys(kept).length === Object.keys(was).length) return;
  const s = readStore();
  if (Object.keys(kept).length) s.placed = kept; else delete s.placed;
  writeStore(s);
}
/** A record whose folder is `from` now names `to`, for a catalog renamed where it lies; one read, one write, and nothing where no record names it. */
function placedMove(from, to) {
  const was = placedMap(), kept = Object.assign({}, was);
  for (const id of Object.keys(was)) if (typeof was[id] === "string" && pathsSame(path.resolve(was[id]), from)) kept[id] = path.resolve(to);
  if (JSON.stringify(kept) === JSON.stringify(was)) return;
  const s = readStore();
  s.placed = kept;
  writeStore(s);
}
/** What a listing is given beside the folder: where the user data is and the catalogs pointed at. */
function listOpts() {
  return { userData: app.getPath("userData"), placed: placedDirs(), account: catalogMark(), theirs: Array.from(othersCatalogs()) };
}
/* THE ACCOUNT A CATALOG IS LISTED FOR (src/catalog-travel.cjs accountMark): the mark of the account signed in here, from the hash the
   sign-in keeps for it, "" where nobody is. The same rule wherever the catalogs folder lies: on the system disk, a second disk, a synced
   folder or a share. A catalog directly under the catalogs folder marked to another account is neither listed
   nor reached by any verb (projectDir), and stays as it is; one marked to none is listed, and takes the mark of the first account that
   opens it (studio:open). A catalog pointed at outside the catalogs folder is the lead's own folder, often shared, and is never marked. */
function catalogMark() {
  const st = readServiceState();
  return (st.by === "signin" || st.by === "admin") && /^[0-9a-f]{32}$/.test(String(st.signinPerson || "")) ? CatalogTravel.accountMark(st.signinPerson) : "";
}
function catalogTheirs(home) {
  const st = readServiceState();
  if (unreadOf(st)) throw unreadOf(st); /* who is signed in is not known, so nor is whose the catalog is */
  const mine = catalogMark();
  let p = null;
  try { p = JSON.parse(readOwn(path.join(home, "project.json"), "utf8")); } catch (e) { if (refusedRead(e)) throw e; return false; }
  const a = p && typeof p.account === "string" ? p.account : "";
  return a ? a !== mine : !!mine && !!p && othersCatalogs(true).has(String(p.id));
}
/** The ids of the catalogs another account's synced copy is known to hold, by the record set aside with that account's work here
 *  (src/kept-work.cjs, src/lead-store.cjs st.cat); one the account signed in holds too is not another's. A catalog marked to nobody
 *  whose id is among them is that account's: neither listed, opened nor sent for this one. `strict`, for opening and sending: throws
 *  where a record cannot be read, rather than answer without what it holds. */
function othersCatalogs(strict) {
  const ud = app.getPath("userData"), who = String(readServiceState().signinPerson || ""), base = path.join(ud, Kept.KEPT_DIR), out = new Set();
  const idsAt = (dir) => {
    try { return CatalogTravel.idsHeld(JSON.parse(readOwn(path.join(dir, leadStoreLib.STATE_NAME), "utf8")).cat); }
    catch (e) { if (strict && refusedRead(e)) throw e; return []; }
  };
  let names = [];
  try { names = patiently(base, () => fs.readdirSync(base)).filter((n) => /^[0-9a-f]{32}$/.test(n) && n !== who); }
  catch (e) { if (strict && refusedRead(e)) throw e; return out; }
  for (const n of names) for (const id of idsAt(path.join(base, n))) out.add(id);
  if (out.size) for (const id of idsAt(ud)) out.delete(id);
  return out;
}

/* ONE STUDIO HOLDS THE PROJECTS FOLDER AT A TIME (src/root-hold.cjs: two Studios working in
   one shared projects folder is retired). The hold is taken the first time anything asks for the folder, kept fresh while this
   Studio runs and let go at quit. Where another live Studio has it, this one opens nothing from the folder: the list, a new
   catalog, an import and every project verb answer one sentence. A hold left by a Studio that died is taken over by the next
   look; one that cannot be read or replaced says so, naming the file, and is not "another Studio". The words are the engineer's,
   placeholders for the copywriter. */
const HOLD_AT = "Etiuda Studio on {COMPUTER} already has {ROOT} open. Close it there, or choose another catalogs folder, then try again.";
const HOLD_SAME = "Another Etiuda Studio window on this computer already has {ROOT} open. Close it, or choose another catalogs folder, then try again.";
const HOLD_TROUBLE = "Studio cannot tell whether another copy has {ROOT} open, as it cannot read or replace {FILE}. Delete that file, then try again.";
/* The same, of a catalog pointed at outside the catalogs folder; closing its tab there lets it go (holdTabs). */
const HOLD_CATALOG = "Etiuda Studio on {COMPUTER} already has the catalog in {DIR} open. Close the catalog there, then try again.";
const HOLD_CATALOG_SAME = "Another Etiuda Studio window on this computer already has the catalog in {DIR} open. Close the catalog there, then try again.";
/* An act refused because the hold was taken anew and the page has not read its catalog again yet. */
const HOLD_READ_AGAIN = "Studio is reading this catalog again, because another Etiuda Studio may have changed it. Typed text is kept. Any other change made just now, such as a delete, was not saved and has to be made again.";
let rootHold = null;
/* A CATALOG POINTED AT OUTSIDE THE CATALOGS FOLDER (placedMap) IS HELD BY ITSELF, the same file in its own folder, while its tab is open:
   each page sends whole blocks (the variables, the facts) from what it read, so two with one catalog open put each other's work out. By
   folder, lower case on Windows. So is each open catalog of a catalogs folder that takes no hold of its own (rootClosed). */
const placedHolds = new Map();
const holdMe = RootHold.holder();
/* QUIT SETS THIS BEFORE IT LETS THE HOLD GO, AND NO HOLD IS TAKEN AFTER IT (fold 100; the public runner's relay-studio b984c, "left interval
   10000 running"). Electron does not wait for will-quit's promise, and a check already in flight (the waiting check, a look of the page)
   runs holdCheck after the hold is let go: it took the hold again, rewrote the hold file and armed the beat, so the file outlived the quit
   and a Studio on another computer was refused the folder for up to 45 s. Letting go only after those checks settle would hold the hold
   past the quit; a flag costs nothing and leaves the hold dropped at once. A quit takes no more refusals either: nothing is working in the
   folder any more. */
let holdQuitting = false;
function holdError(frame, vars) {
  const e = new Error(frame.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m)));
  e.said = { frame, vars };
  /* A REFUSAL BY THE HOLD KEEPS WHAT WAS TYPED, as a fault of the disk does (the test architect's re-read, D1): a laptop asleep past 45 s whose
     hold a colleague's Studio took over is refused on waking, and what is typed then is sent again once the folder is free, not dropped. The
     edit itself was sound; the folder is what is closed to it. */
  e.disk = true; /* plant:hold-disk */
  return e;
}
/** Whether the other Studio is on this computer. A hold written without a host (none is) reads as this computer's. */
const holdHere = (by) => !(by && by.host) || String(by.host).toLowerCase() === os.hostname().toLowerCase();
/** Where the other Studio is: its computer's name, or this computer's. */
function holdOtherError(where, by) {
  return holdHere(by) ? holdError(HOLD_SAME, { ROOT: where }) : holdError(HOLD_AT, { ROOT: where, COMPUTER: String(by.host) });
}
/** Take the hold on `root` (this Studio's own projects folder, or one it is about to choose), or throw the sentence. `fresh` asks the
 *  disk again; otherwise a refused look is not repeated inside two seconds, and a folder that holds nothing (not there, or nobody may
 *  write to it) is looked at again after half a minute. */
function holdCheck(root, fresh) {
  if (holdQuitting) return; /* plant:hold-quit */
  const where = path.resolve(root);
  /* Only a folder that can be shared has a hold (a synced folder, a share, a disk that may be a mapped share): a local one is this computer's alone. */
  if (!RootHold.needed(where)) { rootHold = holdEnd(rootHold); return; }
  /* A STUDIO OUT OF SIGHT TAKES NO HOLD AND REFUSES NOTHING: nobody is editing in it. What its page asks is a read, or the last of what was typed
     (sent before it let go, goAway); what it would write on its own waits (holdBlocks). It takes the hold again when its window is shown. */
  if (awayNow()) return; /* plant:hold-quiet */
  if (rootHold && rootHold.root !== where) rootHold = holdEnd(rootHold);
  if (!rootHold) rootHold = holdOwed(where, holdOtherError);
  holdLook(rootHold, fresh);
  if (rootHold.state === "other") throw holdOtherError(where, rootHold.r.by);
  if (rootHold.state === "trouble") throw holdError(HOLD_TROUBLE, { ROOT: where, FILE: rootHold.r.file });
}
/** A hold to take at the next look: one object for as long as the hold lives, changed by every look and every beat and never replaced.
 *  `said` makes the sentence that names its holder; `had` is whether it was ever this Studio's. */
const holdOwed = (root, said) => ({ root, said, state: "", r: null, at: 0, timer: null, had: false });
/** Whether nobody else can have taken the hold since it was last renewed here: a computer that slept has missed its beats. */
const holdFresh = (h) => h.state === "mine" && Date.now() - h.at < RootHold.STALE_MS;
/** One folder's hold, looked at where it is due and taken where it can be. */
function holdLook(h, fresh) {
  if (holdFresh(h) || !(fresh || h.state === "mine" || Date.now() - h.at > (h.state === "free" ? 30000 : 2000))) return;
  holdMet(h, RootHold.take(h.root, holdMe));
  /* THE BEAT GOES ON WHATEVER THE LAST LOOK MET (the test architect's re-read, D2): a folder not there yet, a hold that could not be read, a
     share that dropped for a moment. Only a hold found in another Studio's hands is left to the next verb; it is that Studio's to keep. */
  if (h.state !== "other" && !h.timer) { /* plant:hold-beat */
    h.timer = setInterval(() => {
      if (h.state === "other" || holdQuitting) return;
      holdMet(h, RootHold.take(h.root, holdMe));
    }, Number(testOnly("STUDIO_HOLD_BEAT_MS")) || RootHold.BEAT_MS);
    if (h.timer.unref) h.timer.unref();
  }
}
/** What a look or a beat met. A hold lost is told to the page at once; one taken anew, not renewed, has the page read its catalog again. */
function holdMet(h, r) {
  const was = h.state, had = h.had;
  h.state = r.state; h.r = r; h.at = Date.now(); h.had = had || r.state === "mine";
  if (!had) return;
  if (r.state === "other" && was !== "other" && holdFront(h)) pageHold(bad(h.said(h.root, r.by)));
  else if (r.state === "mine" && r.anew) pageHold(null);
}
/** Whether the catalog in front is under this hold: the catalogs folder's always, a pointed-at catalog's where it is the one in front. */
const holdFront = (h) => h === rootHold || pathsSame(h.root, (readStore().tabs || {}).on);
/* WHAT THE PAGE STILL HAS TO READ AGAIN, by folder: the catalogs of its tabs, from the moment a hold was taken anew. Every verb on one is
   refused (projectDir), and what was typed kept, until its open has answered or the page says it has read all it needs. */
let holdOwes = new Set();
/** The page told of the hold (window.STUDIO_HOLD.shown): `refused` where another Studio has it, else that it must read again. It answers
 *  false where a catalog holding unsent work could not be read, which then stays owed. */
function pageHold(refused) {
  const w = theWindow;
  if (!w || (typeof w.isDestroyed === "function" && w.isDestroyed())) return;
  const owes = holdOwes = new Set(((readStore().tabs || {}).open || []).map((t) => holdKey(path.resolve(String((t && t.dir) || "")))));
  askPage(w, "shown", 600000, refused || { again: true }).then((r) => { if (r === true) owes.clear(); }).catch(() => {}); /* plant:hold-shown-arg */
}
/** Stops one folder's beat and lets it go where it is this Studio's. */
function holdEnd(h) {
  if (h) { clearInterval(h.timer); if (h.state === "mine") RootHold.drop(h.root, holdMe); }
  return null;
}
/** Every hold let go; the pointed-at catalogs still open stay named, so the next look takes them again. */
function holdLetGo() {
  rootHold = holdEnd(rootHold);
  placedHolds.forEach((h, k) => { holdEnd(h); placedHolds.set(k, holdOwed(h.root, holdCatalogError)); });
}
/** Whether the catalogs folder takes no new file, its hold among them: its catalogs' own folders may, so each is held as one pointed at is. */
const rootClosed = () => !!rootHold && rootHold.state === "free" && !!rootHold.r && rootHold.r.closed === true && pathsSame(rootHold.root, projectsRoot());
const holdKey = (home) => (process.platform === "win32" ? home.toLowerCase() : home);
const holdCatalogError = (home, by) => (holdHere(by) ? holdError(HOLD_CATALOG_SAME, { DIR: home }) : holdError(HOLD_CATALOG, { COMPUTER: String(by.host), DIR: home }));
/** Throws where another Studio holds `at`, the catalog's own folder or the one above it; takes nothing. One above it is that Studio's
 *  catalogs folder, which closing a tab does not let go, so the sentence is that folder's. */
function holdCatalogFree(home, at) {
  if (holdQuitting || !RootHold.needed(home) || awayNow()) return;
  const by = RootHold.heldBy(at, holdMe);
  if (by) throw at === home ? holdCatalogError(home, by) : holdOtherError(at, by);
}
/** A pointed-at catalog's own hold: taken where `open` (its tab is opening) or already ours to keep, else only asked after. One whose
 *  parent folder is another Studio's catalogs folder is that Studio's. */
function holdPlaced(home, open, fresh) {
  if (holdQuitting || !RootHold.needed(home)) return;
  const key = holdKey(home), was = placedHolds.get(key) || null;
  if (awayNow()) { if (open && !was) placedHolds.set(key, holdOwed(home, holdCatalogError)); return; } /* taken when the window is shown */
  if (was && holdFresh(was)) return;
  holdCatalogFree(home, path.dirname(home));
  if (!open && !was) { holdCatalogFree(home, home); return; }
  const h = was || holdOwed(home, holdCatalogError);
  placedHolds.set(key, h);
  holdLook(h, fresh);
  if (h.state === "other") throw holdCatalogError(home, h.r.by);
  if (h.state === "trouble") throw holdError(HOLD_TROUBLE, { ROOT: home, FILE: h.r.file });
}
/** The band's tabs as just sent, beside those kept before: a pointed-at catalog whose tab closed is let go, one whose tab is new is held. */
function holdTabs(was, now) {
  const dirs = (t) => (t && Array.isArray(t.open) ? t.open : []).map((x) => path.resolve(String((x && x.dir) || "")));
  const on = dirs(now).map(holdKey);
  dirs(was).map(holdKey).filter((k) => on.indexOf(k) < 0).forEach((k) => { holdEnd(placedHolds.get(k)); placedHolds.delete(k); holdOwes.delete(k); });
  dirs(now).filter((d) => placedDirs().some((p) => pathsSame(p, d)) || (rootClosed() && pathsSame(path.dirname(d), projectsRoot()))).forEach((d) => { try { holdPlaced(d, true); } catch { /* its next verb says so */ } });
}

/* THE HOLD BELONGS TO A STUDIO SOMEONE IS EDITING IN, never to one merely running (the test architect's
   re-read, B1: a lead who closed Studio with its X, which hides it to the tray, kept a colleague's Studio refused all afternoon). So the
   hold is let go when the window hides to the tray, after the page has sent what waits and no verb is still writing, and taken again when
   the window is shown; a Studio started hidden (a start with Windows) takes none until its window is shown. `etiudaAway` is that state on
   the window; `etiudaGoing` is the hide that has not finished yet, which a person who brings the window back cancels. A quitting Studio is
   never away: the saves its page sends as it closes go out under the hold. */
function awayNow() {
  if (quitting) return false;
  const w = theWindow;
  return !!(w && !(typeof w.isDestroyed === "function" && w.isDestroyed()) && w.etiudaAway);
}
/** Run one of the page's own hooks (ui/app.js window.STUDIO_HOLD) and wait for its answer, at most `ms`. A page that is gone or does not answer
 *  is not waited for: the folder is not held for it. One gone answers null, one that gave no answer in time undefined. */
async function askPage(win, what, ms, arg) {
  const src = "window.STUDIO_HOLD && window.STUDIO_HOLD." + what + " ? window.STUDIO_HOLD." + what + "(" + (arg == null ? "" : JSON.stringify(arg)) + ") : true";
  let timer = null;
  try {
    return await Promise.race([win.webContents.executeJavaScript(src), new Promise((r) => { timer = setTimeout(r, ms); if (timer.unref) timer.unref(); })]);
  } catch { return null; }
  finally { clearTimeout(timer); }
}
const HIDE_WAIT_MS = 15000;
/* The page's waiting edits saved (window.STUDIO_HOLD.flush, the close's own sendAll), at most HIDE_WAIT_MS; no window, nothing to wait for.
   True is the page's word that all of it is saved, null that there is no page; anything else leaves text that may be only in the page. */
async function pageFlushed() {
  const w = theWindow;
  if (!w || (typeof w.isDestroyed === "function" && w.isDestroyed())) return null;
  return askPage(w, "flush", HIDE_WAIT_MS);
}
function goAway(win) {
  win.etiudaGoing = true;
  (async () => {
    try { await askPage(win, "flush", HIDE_WAIT_MS); } catch { /* the page is gone: nothing more to wait for */ } /* plant:hold-flush */
    for (let i = 0; i < HIDE_WAIT_MS / 100 && verbsRunning > 0; i++) await new Promise((r) => setTimeout(r, 100)); /* plant:hold-inflight */
    if (!win.etiudaGoing || (typeof win.isDestroyed === "function" && win.isDestroyed())) return; /* plant:hold-kept */
    win.etiudaGoing = false;
    win.etiudaAway = true;
    holdLetGo(); /* plant:hold-away */
  })();
}
/** An interrupted key handover is resumed once the folder is held: asked when the window is shown and at each look of the watch. "none" where
 *  no handover waits, "waiting" where the hold is not this Studio's to use now, "ran" where the resume was started. */
let resumeLast = "", resumeOwed = false;
function resumeWhenHeld(look) {
  const s = readStore();
  if (!s || !s.handover) { resumeOwed = false; return (resumeLast = "none"); }
  if (look && !resumeOwed) return resumeLast; /* the watch asks only for a resume that was held back, not at every look */
  if (holdBlocks(projectsRoot())) { resumeOwed = true; return (resumeLast = "waiting"); }
  resumeOwed = false;
  resumeLast = "ran";
  Promise.resolve().then(() => resumeHandover()).catch(() => { /* the next look asks again */ });
  return resumeLast;
}
function windowShown(win) {
  win.etiudaGoing = false; /* a hide not finished is cancelled: the hold stays where it is */
  if (!win.etiudaAway) { switchGoes(); return; }
  win.etiudaAway = false;
  let refused = null;
  try { holdCheck(projectsRoot(), true); } catch (e) { refused = bad(e); } /* plant:hold-shown */
  const front = (readStore().tabs || {}).on;
  placedHolds.forEach((h) => { try { holdPlaced(h.root, true, true); } catch (e) { if (!refused && pathsSame(h.root, front)) refused = bad(e); } });
  /* Another Studio has it: every verb says so, and the page is told at once, whatever screen it is on, so an open catalog is put out of reach
     with the sentence and is not left editable until its first save is refused (the test architect's re-read, D-b). */
  [rootHold, ...placedHolds.values()].forEach((h) => { if (h) h.had = true; });
  /* Taken again, the hold was anyone's while the window was hidden, so the page reads its catalog again before it saves anything of it. */
  if (refused || RootHold.needed(path.resolve(projectsRoot())) || placedHolds.size) pageHold(refused);
  else askPage(win, "shown", HIDE_WAIT_MS).catch(() => {});
  resumeWhenHeld(); /* plant:hold-resume-shown */
  switchGoes(); /* one that waited for the window to be opened */
}
/** Whether a write this Studio would make into the projects folder on its own, with nobody having asked, must wait: it is out of sight, or
 *  another Studio holds the folder. A folder only this computer can reach has no hold, and nothing waits. */
function holdBlocks(root) {
  const where = path.resolve(String(root));
  if (!RootHold.needed(where)) return false;
  if (awayNow()) return true;
  try { holdCheck(where); return false; } catch { return true; }
}

function pathsSame(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || !a || !b) return false;
  const x = path.resolve(a), y = path.resolve(b);
  return process.platform === "win32" ? x.toLowerCase() === y.toLowerCase() : x === y;
}
/* A DIRECTORY THE PAGE NAMES IS A CATALOG THIS STUDIO LISTS, or it is refused before anything is
   read or written there. That is a direct child of the projects root. A link
   is not, and neither is a path whose real parent is some other folder, so a junction cannot make
   a folder outside the root count as a child. An empty name and a NUL are refused before the path
   is resolved, and so is a UNC name unless the projects root is itself a UNC path. The parent is
   compared as strings before anything is stat'd. The sentence names no path. A name that is not
   absolute is resolved under the projects root, and the absolute path is what the rest of the shell
   is given. */
const OUTSIDE_CATALOG = "That catalog is not one Studio lists.";
function outsideCatalog() {
  const e = new Error(OUTSIDE_CATALOG);
  e.said = { frame: OUTSIDE_CATALOG, vars: {} };
  return e;
}
function isUnc(p) {
  const s = String(p);
  return s.startsWith("\\\\") || s.startsWith("//");
}
/* A UNC name is barred only when the projects root is not itself a UNC path, so a catalog kept
   on a share is still a catalog this Studio lists. */
function uncBarred(named, root) {
  return isUnc(named) && !isUnc(root);
}
/** `nameOnly` asks whether the catalog is one Studio lists, and not whether another Studio has it open: a tab is kept either way. `opening`
 *  is the one read let through while the page still has to read the catalog again (holdOwes). */
function projectDir(dir, nameOnly, opening) {
  const named = String(dir == null ? "" : dir);
  if (!named || !named.trim() || named.includes("\u0000")) throw outsideCatalog();
  const root = path.resolve(projectsRoot());
  holdCheck(root);
  if (uncBarred(named, root)) throw outsideCatalog();
  const home = path.isAbsolute(named) ? path.resolve(named) : path.resolve(root, named);
  /* A CATALOG THE LEAD POINTED AT, outside the catalogs folder: exactly the folders the store's `placed` names, and the same refusal of a link. */
  if (!pathsSame(path.dirname(home), root) && placedDirs().some((d) => pathsSame(d, home))) {
    let pst = null;
    try { pst = fs.lstatSync(home); } catch { pst = null; }
    if (pst && pst.isSymbolicLink()) throw outsideCatalog();
    if (!nameOnly) { holdPlaced(home); holdReadAgain(home, opening); }
    return home; /* plant:point-confined */
  }
  if (uncBarred(home, root) || !pathsSame(path.dirname(home), root)) throw outsideCatalog(); /* plant:txic-uncroot */
  let st = null;
  try { st = fs.lstatSync(home); } catch { st = null; }
  if (st && st.isSymbolicLink()) throw outsideCatalog();
  if (st) {
    const real = realOf(home);
    if (!pathsSame(path.dirname(real), realOf(root))) throw outsideCatalog();
  }
  if (st && catalogTheirs(home)) throw outsideCatalog(); /* plant:ct-theirs-refused */
  if (!nameOnly) { if (rootClosed()) holdPlaced(home); else holdCatalogFree(home, home); holdReadAgain(home, opening); } /* another Studio may have it open by pointing at it */ /* plant:hold-closed */
  return home;
}
function holdReadAgain(home, opening) {
  if (!opening && holdOwes.has(holdKey(home))) {
    const e = holdError(HOLD_READ_AGAIN, {});
    e.said.stays = true; /* what was refused may be no text, so a save that lands after does not take the sentence away */
    throw e;
  }
}
/* A TEAM WITH NO CATALOG IS NAMED BY ITS OWN ID, where a catalog is named by its folder (the ruling: an invitation belongs
   to the team, not to a catalog). A page's string is NEVER a path here until projectDir has confined it: the id is read from what projectDir
   answered (a name directly under the projects root), and the mirror is looked up in this Studio's teams file by that id, never taken from the
   page. `home` is that answer. A folder holding a catalog stays a catalog; an id that is no relay team of this Studio's names nothing, and the
   catalog path then refuses it as it always did. */
const TEAM_PLACE = /^t-[0-9a-f]{16}$/;
async function teamPlaceOf(home) {
  const id = path.basename(String(home == null ? "" : home));
  if (!TEAM_PLACE.test(id)) return null; /* plant:tib-place-shape */
  try { if (fs.existsSync(path.join(String(home), "project.json"))) return null; } catch { /* unreadable: a catalog's place is not this */ }
  const row = (await teamStore()).relayTeams(await teamsAt()).find((w) => w.team === id);
  return row && row.folder ? { team: id, folder: row.folder } : null;
}
/** What a handler of the invitation verbs works from, given `home`, the answer of projectDir: `place` (that answer), `thread` (what the
 *  thread is handed, the mirror for a team and the folder for a catalog) and `here(o)`, withHere that names the mirror for a team. */
async function placeFor(home) {
  const tp = await teamPlaceOf(home);
  return { place: home, thread: tp ? tp.folder : home, here: (o) => withHere(Object.assign(tp ? { atFolder: tp.folder } : {}, o || {})) };
}
/* The same rule, for a handler that answers quietly when the directory is not one it may read. */
function projectPlace(dir, nameOnly) {
  try { return projectDir(dir, nameOnly); } catch { return null; }
}
/* A CATALOG SOMEBODY ELSE WRITES ON A TEAM LED HERE (src/authored-home.mjs) has a folder of its own in Studio's data, and Review and Statistics
   read it as they read any catalog. Only their verbs take it; every other asks projectDir, which refuses it as a folder Studio does not list,
   so nothing in it is edited, published, renamed or exported. */
const { authoredAt } = require(path.join(ROOT, "src", "authored-place.cjs"));
const authoredPlace = (dir) => authoredAt(path.join(app.getPath("userData"), "teams.json"), dir);
function reviewDir(dir, nameOnly, opening) {
  const other = authoredPlace(dir);
  return other ? other.dir : projectDir(dir, nameOnly, opening); /* plant:ah-shell-place */
}
/* AN IMPORT'S TARGET IS EMPTY, OR A CATALOG THIS STUDIO LISTS. Empty is the importer's own
   choice. Anything the page names is confined the same way as a directory, and the absolute
   path is what the importer is given. */
function importInto(into) {
  if (into == null || into === "") return "";
  return projectDir(into); /* plant:txic-import */
}
/* A PATH THE PAGE ASKS TO SEE is a listed catalog, a folder a pick answered, a file inside one of
   those, or a file in that catalog's stored team folder. A link whose real place is somewhere else
   does not count. The refusal names no path, so a path that is not one of these is the same answer
   whether or not it is there. */
const NOT_SHOWN = "That path is not one Studio can show.";
function notShown() {
  const e = new Error(NOT_SHOWN);
  e.said = { frame: NOT_SHOWN, vars: {} };
  return e;
}
function underPath(parent, child) {
  const fold = (s) => (process.platform === "win32" ? s.toLowerCase() : s);
  const rel = path.relative(fold(path.resolve(parent)), fold(path.resolve(child)));
  return rel === "" || (rel !== ".." && !rel.startsWith(".." + path.sep) && !path.isAbsolute(rel));
}
/* THE PROJECTS FOLDER IS NAMED IN ONE SPELLING AND LIVES AT ANOTHER whenever its path runs through a junction, a
   mapped or subst drive, a short name or a link, and the page is handed paths in the folder's own spelling (a listing
   joins the root as the setting names it). The places listed are real paths, so the two are put on one form before they
   are compared: a path under the root as named is rewritten under the root's real path, by text alone. Nothing the page
   named is stat'd for that, so a path that is under no listed place still touches nothing. What is left to the filesystem
   is the check below, which is by real path and refuses a link whose target lies outside. */
function rootRealSpelling() {
  const root = path.resolve(projectsRoot());
  const real = realOf(root);
  return (p) => {
    const abs = path.resolve(p);
    return underPath(root, abs) ? path.join(real, path.relative(root, abs)) : abs;
  };
}
function staysIn(parent, child, spelled = (p) => p) {
  if (!underPath(spelled(parent), spelled(child))) return false; /* plant:lps-spelling */
  try { fs.lstatSync(child); } catch { return true; }
  return within(child, parent); /* plant:lps-link */
}
/* The folders a catalog's own record names: the one it publishes to on no team, and each of its teams' on this computer. */
function storedTeamFolders(dir) {
  try {
    const parsed = JSON.parse(fs.readFileSync(path.join(dir, "project.json"), "utf8"));
    return [parsed].concat(OnTeams.teamsOf(parsed)).map((x) => (x && typeof x.folder === "string" && x.folder ? path.resolve(dir, x.folder) : "")).filter(Boolean);
  } catch { return []; }
}
function listedPlaces() {
  const root = path.resolve(projectsRoot());
  let names = [];
  try { names = fs.readdirSync(root); } catch { return []; }
  const places = [];
  for (const name of names) {
    const child = path.join(root, name);
    let st = null;
    try { st = fs.lstatSync(child); } catch { continue; }
    if (!st.isDirectory() || st.isSymbolicLink()) continue;
    const real = realOf(child);
    if (!pathsSame(path.dirname(real), realOf(root))) continue;
    places.push(real);
    places.push(...storedTeamFolders(child));
  }
  /* A CATALOG THE LEAD POINTED AT is listed too (placedMap), its team folder with it; a link is not followed, as in the folder's own. */
  for (const dir of placedDirs()) { /* plant:point-show */
    let st = null;
    try { st = fs.lstatSync(dir); } catch { continue; }
    if (!st.isDirectory() || st.isSymbolicLink()) continue;
    places.push(realOf(dir));
    /* AND AS THE PICK ANSWERED IT: staysIn compares the places by text first, and a catalog reached through a junction or a link is not at its real path
       (the folder's own catalogs are put on one form by rootRealSpelling, which a catalog elsewhere does not fall under). */
    places.push(path.resolve(dir)); /* plant:point-show-spelling */
    places.push(...storedTeamFolders(dir));
  }
  return places;
}
function mayShow(at) {
  const spelled = rootRealSpelling();
  if (chosen.covers(at)) {
    for (const place of chosen.places()) {
      if (staysIn(place, at, spelled)) return true;
    }
  }
  for (const place of listedPlaces()) {
    if (staysIn(place, at, spelled)) return true;
  }
  return false;
}
function shownPath(p) {
  const named = String(p == null ? "" : p);
  if (!named || named.includes("\u0000") || !path.isAbsolute(named)) throw notShown();
  const root = path.resolve(projectsRoot());
  if (uncBarred(named, root)) throw notShown();
  const at = path.resolve(named);
  /* A UNC root refuses, before any stat, a path that is not under it and was not a pick. */
  if (uncBarred(at, root) || (isUnc(root) && !underPath(root, at) && !chosen.covers(at))) throw notShown();
  if (!mayShow(at)) throw notShown(); /* plant:txic-show */
  return at;
}
/* A PROPOSAL FILE IS IN THAT CATALOG'S INBOX, or, for opening and deciding, in one desk folder of a team the
   catalog is on (desks/k- and 16 hex digits, the listing's own shape). The check is the directory, before the
   file is read. A link whose real place is somewhere else does not count. The sentence names no path. */
const NOT_PROPOSAL = "That file is not one of this catalog's proposals.";
function notProposal() {
  const e = new Error(NOT_PROPOSAL);
  e.said = { frame: NOT_PROPOSAL, vars: {} };
  return e;
}
function proposalShape(home, at, teams) {
  const base = path.basename(at);
  if (!base || base === "." || base === "..") return false;
  if (pathsSame(path.dirname(at), path.join(home, "inbox"))) return true;
  const parent = path.dirname(at);
  return /^k-[0-9a-f]{16}$/.test(path.basename(parent)) && teams.some((t) => pathsSame(path.dirname(parent), path.join(t, "desks"))); /* plant:ct-proposal-teams */
}
function proposalKept(home, at, teams) {
  if (!proposalShape(home, at, teams)) return false;
  let st = null;
  try { st = fs.lstatSync(at); } catch { return true; }
  if (!st) return true;
  return proposalShape(realOf(home), realOf(at), teams.map(realOf));
}
async function proposalFile(home, file, desks) {
  const named = String(file == null ? "" : file);
  const root = path.resolve(projectsRoot());
  if (!named || named.includes("\u0000") || uncBarred(named, root)) throw notProposal();
  const at = path.isAbsolute(named) ? path.resolve(named) : path.resolve(home, named);
  if (uncBarred(at, root) || !proposalKept(home, at, desks ? [home].concat(await teamFoldersOf(home)) : [])) throw notProposal(); /* plant:txic-proposal */
  return at;
}

/* ---- the material and the theme ------------------------------------------------------------ */

function hostBackdrop() {
  if (process.platform !== "win32") return null;
  const build = Number(os.release().split(".")[2] || 0);
  return build >= 22621 ? "acrylic" : null;
}

/* THE MATERIAL AND THE BAND MOVE TOGETHER. Acrylic takes its light or dark tint from Windows,
   while every pixel the page paints follows the theme picked in Studio, so a dark Studio on a
   light Windows would leave the material and the band disagreeing down one edge. */
function applyTheme(v) {
  const t = (v === "light" || v === "dark") ? v : "system";
  nativeTheme.themeSource = t;
  return t;
}
function themeNow() {
  const t = readStore().theme;
  return (t === "light" || t === "dark") ? t : "system";
}

/* THE INTERFACE LANGUAGE THE PERSON ASKED FOR, or null where nobody has asked: the page then
   follows the desk's own locale, which is what it did before Settings had this row. Only the
   two languages Studio has a table for are kept, so a stray value in the store cannot put the
   interface into a language that does not exist. */
function uiLangNow() {
  const l = readStore().lang;
  return (l === "en" || l === "pl") ? l : null;
}

/* WHAT THE DESK REMEMBERS ABOUT THE TOUR (board 720). Four values and each answers a different
   question: `offered` stops anybody being asked twice, `taken` stops the Settings row saying
   Continue to somebody who finished, `at` is the step it resumes on, and `on` says a tour was
   running when Studio closed, which then runs again at the next start; `change` is the journal number of the change its Save made in
   the practice catalog and `reply` the reply it was made on, so the step that takes it out finds it after a restart. They live in the store beside the theme because a tour
   half-taken has to survive the program closing - that is the whole point of resuming.
   READ THROUGH A FLOOR AND A CEILING rather than trusted: a stray `at` in a hand-edited store
   would otherwise open the tour on a step that does not exist. */
const TOUR_STEPS = 30; /* plant:f10-count */
function tourNow() {
  return require("../src/tour-state.cjs").tourOf(readStore().tour, TOUR_STEPS);
}

/* THE LANGUAGE OF THE RECOVERY WINDOW IS THE PAGE'S, by the page's rule (chooseLang in ui/app.js):
   STUDIO_LANG, then the stored choice, then the desk's locale, which is what navigator.language is. */
function recoveryLang() {
  if (process.env.STUDIO_LANG) return String(process.env.STUDIO_LANG).slice(0, 2);
  return uiLangNow() || (String(app.getLocale() || "").slice(0, 2) === "pl" ? "pl" : "en");
}

/* PREFERENCES (board 965, run S3). Stored in studio.json, with defaults when absent. */
const PREF_DEFAULTS = {
  animations: true,
  density: "comfortable",
};
const PREFS_WHITELIST = ["theme", "lang", "animations", "density"];
const RESET_WHITELIST = ["theme", "lang", "tour", "tabs", "keyNudge", "recentCleared", "animations", "density", "openCatalog", "openIn", "prefs", "shortcuts", "quitOnClose", "trayNotes", "trayBubble", "notifyProposals", "notifyRequests", "size"];

function shortcutsNow() {
  const s = readStore();
  return (s.shortcuts && typeof s.shortcuts === "object") ? s.shortcuts : {};
}

function prefsNow() {
  const s = readStore();
  const p = (s.prefs && typeof s.prefs === "object") ? s.prefs : {};
  const anim = typeof s.animations === "boolean" ? s.animations : (typeof p.animations === "boolean" ? p.animations : true);
  const dens = (s.density === "compact" || p.density === "compact") ? "compact" : "comfortable";
  return {
    animations: anim,
    density: dens,
  };
}

/* ---- the harness's own window ---------------------------------------------------------------
 *
 * STUDIO_TEST_OFFSCREEN=1 puts the window past the far corner of every display and never focuses
 * it, so a gate that launches this twenty times does not take the screen twenty times from
 * whoever is at the desk. IT IS STILL SHOWN, with showInactive: an unshown window produces no
 * frames at all and every capture against it times out, which would leave the paint half of the
 * launch gate unprovable. A customer sets no such variable and an installed copy is unchanged.
 */
const OFFSCREEN = process.env.STUDIO_TEST_OFFSCREEN === "1";
function offscreenAt() {
  let x = 6000, y = 6000;
  try {
    for (const d of screen.getAllDisplays()) {
      x = Math.max(x, d.bounds.x + d.bounds.width + 200);
      y = Math.max(y, d.bounds.y + d.bounds.height + 200);
    }
  } catch { /* the fallback above is already off any ordinary desktop */ }
  return { x: x, y: y };
}

/* AND NO NATIVE DIALOG EITHER, board item 535. The flag above governs the BrowserWindow, which
 * is this program's own; a file or folder dialog is the SYSTEM's window, and Windows centres it
 * on the primary display whatever its owner is doing beyond the far corner. Measured 2026-09-18
 * over a whole `npm test`: fifteen Electron windows, every one of them 1298x890 at 5993,6000 and
 * on no monitor, and TWO dialogs of window class #32770, 1024x576 at 1024,528, up for about two
 * and a half seconds each during tests/polish.mjs - the two launches of that gate which walk
 * every screen without a STUDIO_TEST_FILE to answer the pick with. That is what a person at the
 * desk sees.
 *
 * NOTHING IS TAKEN FROM A LEG BY THIS. The three pickers below already say at length that a
 * native dialog cannot be driven and blocks the main process while it is up, so a gate that
 * presses one gets a hang rather than a file; refusing under the harness's own flag turns that
 * hang into the same answer the person gets when they press Cancel. A customer sets no such
 * variable. The shape is showOpenDialog's and showSaveDialog's both, so one refusal serves the
 * five sites and no caller can tell it from a cancellation - which is the point. */
async function pick(kind, win, opts) {
  if (OFFSCREEN) return { canceled: true, filePaths: [], filePath: "" };
  /* A SAVE DIALOG ASKS BEFORE IT OVERWRITES: Windows' own does by default and Electron's does not on Linux, where a file the person
     picked was written over without a word (N14, the test architect's read). One funnel, so every Studio save dialog has it;
     tests/shell-guards.mjs 5b holds it. */
  return kind === "save" ? dialog.showSaveDialog(win, Object.assign({ showOverwriteConfirmation: true }, opts)) : dialog.showOpenDialog(win, opts);
}

/* A CATALOG'S NAME IN A DIALOG'S FILE-TYPE LIST IS THE PAGE'S, in the interface's language, as
   the import picker's two are (survey finding 26): this process has no table, and the name it
   used to write here stayed English on a Polish screen. The English is only the floor for a page
   that sent nothing, and the length is the engine's own shell's ceiling for the same field.
   tests/shell-guards.mjs 5 holds every dialog this file opens to the page's words. */
function catalogKind(kind) { return String(kind || "Etiuda catalog file").slice(0, 60); }

/* What the importer reads: CSV and its tab and text cousins, a workbook, a JSON export. */
const PICKER_EXTENSIONS = ["docx", "doc", "csv", "tsv", "txt", "xlsx", "json"];

/* SPELLING ON LINUX, FROM THE PACKAGE AND NEVER FROM THE WEB. Windows checks spelling with its own checker, Electron
   fetches nothing for it, and none of this runs there. On Linux Electron uses Hunspell and, for each language the
   session has, reads <userData>/Dictionaries/<name> or else downloads <name> from Google's servers at the first window
   (redirector.gvt1.com, measured with a net log on the Ubuntu build, 2026-10-04). Until 2026-10-06 the checker was
   turned off here, so the card editor underlined nothing; now the package carries the English and Polish files
   (electron-builder.js, the linux block) and they are copied into the profile before the session is given those two
   languages, under Chromium's own casing.
   THE TRAP, measured 2026-10-06 on Electron 44: the download address cannot be the package. The loader refuses
   file:// (net error -302), and a custom scheme or a file handler fails the same way, so the address set below is a
   stopper, not a source: a language without a file asks nothing of the network. The name Chromium asks the server for
   is lowercased, and a copy under that name is never read.
   tests/shell-guards.mjs 11 holds both platforms; tests/linux-studio.mjs the installed package. */
const SPELLING = process.platform === "linux"
  ? { langs: ["en-US", "pl"], files: ["en-US-10-1.bdic", "pl-PL-3-0.bdic"] } : null;
function spellingFromPackage(s) {
  const from = path.join(process.resourcesPath || "", "dictionaries");
  s.setSpellCheckerDictionaryDownloadURL(pathToFileURL(from).href + "/");
  const to = path.join(app.getPath("userData"), "Dictionaries"), placed = [];
  for (const name of SPELLING.files) {
    const at = path.join(to, name), tmp = at + "." + process.pid + ".tmp";
    try {
      const bytes = fs.readFileSync(path.join(from, name));
      let had = null;
      try { had = fs.readFileSync(at); } catch { /* not there yet */ }
      if (had && had.equals(bytes)) continue;
      fs.mkdirSync(to, { recursive: true });
      fs.writeFileSync(tmp, bytes);
      renamePatiently(tmp, at);
      placed.push(name);
    } catch (e) {
      try { fs.unlinkSync(tmp); } catch { /* never made */ }
      process.stderr.write("studio  the spelling dictionary " + name + " was not placed: " + ((e && e.code) || e) + "\n");
    }
  }
  s.setSpellCheckerLanguages(SPELLING.langs);
  return placed;
}

let theWindow = null;

/* The least size of the window for the person's size and the screen it is on; with `widen`, a narrower window is taken out to it,
   unless it is maximised, full screen or minimised. A window a test keeps off every screen is widened where it is. */
function windowFit(win, widen) {
  try {
    if (!win || win.isDestroyed()) return;
    const r = roomFor(screen.getAllDisplays(), screen.getPrimaryDisplay());
    const b = typeof win.getBounds === "function" ? win.getBounds() : null;
    const on = b && typeof screen.getDisplayMatching === "function" ? screen.getDisplayMatching(b) : screen.getPrimaryDisplay();
    const area = on && on.workArea;
    const least = leastWidth(sizeNow() / 100, area); /* plant:wp-least */
    win.setMinimumSize(least, r.minHeight);
    const held = (win.isMaximized && win.isMaximized()) || (win.isFullScreen && win.isFullScreen()) || (win.isMinimized && win.isMinimized());
    const to = widen && b && !held && typeof win.setBounds === "function" ? widened(b, least, OFFSCREEN ? null : area) : null;
    if (to) win.setBounds(to);
  } catch { /* the window has gone */ }
}

function createWindow() {
  const backdrop = hostBackdrop();
  const room = roomFor(screen.getAllDisplays(), screen.getPrimaryDisplay());
  const placeFile = windowFile(app.getPath("userData"));
  const place = OFFSCREEN ? null : readWindowPlace(placeFile, screen); /* plant:wp-read */
  const full = place && place.maximized ? maximizedArea(place, screen) : null;
  let restoreTo = full ? { x: place.x, y: place.y, width: place.width, height: place.height } : null;
  const at = full || (place ? { x: place.x, y: place.y, width: place.width, height: place.height } : null);
  const win = new BrowserWindow({
    ...(at || { width: room.width, height: room.height }),
    minWidth: room.minWidth,
    minHeight: room.minHeight,
    show: false,
    frame: false,
    backgroundColor: "#00000000",
    ...(OFFSCREEN ? Object.assign({ focusable: false }, offscreenAt()) : {}),
    ...(backdrop === "acrylic" ? { backgroundMaterial: "acrylic" } : {}),
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false,
      webviewTag: false,
      webSecurity: true,
    },
  });
  if (at && typeof win.setBounds === "function" && typeof win.getBounds === "function") {
    const want = at;
    win.setBounds(want);
    const got = win.getBounds();
    if (got && (got.width !== want.width || got.height !== want.height)) {
      win.setBounds(Object.assign({}, want, { width: 2 * want.width - got.width, height: 2 * want.height - got.height }));
    }
  }
  windowFit(win, true);
  const built = full && typeof win.getBounds === "function" ? win.getBounds() : null;

  win.studioHiddenPending = !OFFSCREEN && launchHidden();
  win.etiudaAway = win.studioHiddenPending; /* a start with Windows shows no window and holds no folder (the hold, goAway) */
  win.on("show", () => { windowShown(win); });
  win.studioMaximizeOnShow = !!(place && place.maximized && win.studioHiddenPending);

  win.once("ready-to-show", () => {
    if (OFFSCREEN) win.showInactive();
    else if (launchHidden()) return;
    else if (place && place.maximized && typeof win.maximize === "function") { win.maximize(); win.focus(); }
    else win.show();
  });

  let maximized = !!(place && place.maximized), placeSave = null;
  const canSavePlace = () => !OFFSCREEN && !win.studioHiddenPending && !win.isDestroyed(); /* plant:wp-can-save */
  const syncMaximized = () => {
    if (typeof win.isMinimized !== "function" || !win.isMinimized()) {
      maximized = typeof win.isMaximized === "function" && win.isMaximized();
    }
  };
  const savePlaceNow = () => {
    if (!canSavePlace()) return;
    clearTimeout(placeSave);
    placeSave = null;
    syncMaximized();
    saveWindowPlace(placeFile, win, { maximized, normal: restoreTo, skip: !canSavePlace() });
  };
  const keepPlace = () => {
    if (!canSavePlace()) return;
    syncMaximized();
    clearTimeout(placeSave);
    placeSave = setTimeout(() => {
      if (canSavePlace()) saveWindowPlace(placeFile, win, { maximized, normal: restoreTo, skip: !canSavePlace() });
    }, 500);
    if (placeSave && typeof placeSave.unref === "function") placeSave.unref();
  };
  const restoreHeld = () => {
    if (!restoreTo || win.isDestroyed()) return;
    const to = restoreTo, b = typeof win.getBounds === "function" ? win.getBounds() : null;
    restoreTo = null;
    if (b && built && b.x === built.x && b.y === built.y && b.width === built.width && b.height === built.height && typeof win.setBounds === "function") {
      win.setBounds(to);
    }
  };

  win.on("close", (e) => {
    if (updateHolds(win)) { e.preventDefault(); return; }
    /* The setup's second way of closing, while an update is made ready: the keeping close, never a hide to the tray. */
    if (!quitting && !win.etiudaSessionEnd && updatePreparing()) { e.preventDefault(); setImmediate(updateCloses); return; } /* plant:update-quits */
    if (closeHeld(win, e)) return;
    savePlaceNow();
  });
  /* A QUIT THE PAGE HOLDS BACK (a close it holds once for what the disk refused) is cancelled with the window still hidden to the tray: the
     window is shown, so the sentence is on screen, and the quit is forgotten, so this Studio is not left half quitting, no longer "away", taking
     the hold again for what it lands on its own (the test architect's re-read, D-c). A second Quit goes through, as before. The close is not
     forced: the page's own hold stands. */
  win.webContents.on("will-prevent-unload", () => {
    if (!quitting) return;
    quitting = false; /* plant:hold-quit-reset */
    try { showStudio(win); } catch { /* the window is gone */ }
  });
  win.on("session-end", () => {
    win.etiudaSessionEnd = true;
    win.etiudaCloseOk = true;
    typingKept.quitting();
  });

  /* The maximise glyph is a picture of the window's state, and the window can reach that state
     without the button: a double-click on the drag band, Windows key and an arrow, a snap. */
  const tellMaximized = () => {
    if (!win.isDestroyed()) win.webContents.send("studio:maximized", win.isMaximized());
    keepPlace();
  };
  win.on("maximize", tellMaximized);
  win.on("unmaximize", restoreHeld);
  win.on("unmaximize", () => { windowFit(win, true); });
  win.on("unmaximize", tellMaximized);
  win.on("leave-full-screen", () => { windowFit(win, true); });
  win.on("moved", () => { windowFit(win, false); });
  win.on("moved", keepPlace);
  win.on("resized", keepPlace);
  win.on("closed", () => { clearTimeout(placeSave); placeSave = null; });
  /* The team watch looks on focus, stat first (board 885, S2). */
  win.on("focus", () => { teamWatch(""); });

  /* Nothing in Studio links out, and a navigation that got through would replace the app with a
     web page and leave no way back to it. Both routes are refused. */
  win.webContents.setWindowOpenHandler(() => ({ action: "deny" }));
  /* The remembered size, put on before the first paint where it can be and again once loaded. */
  win.webContents.on("dom-ready", () => { sizeApply(win.webContents); }); /* plant:size-desk */
  win.webContents.on("did-finish-load", () => { sizeApply(win.webContents); });
  win.webContents.on("will-navigate", (e, url) => {
    if (url !== win.webContents.getURL()) e.preventDefault();
  });

  /* THE EDIT MENU (src/edit-menu.cjs): a field's Cut, Copy, Paste and Select all, a misspelt word's suggestions, Copy
     over selected text, in the page's language. Not while a gate drives the window: the spelling step right-clicks
     to read the same event, and an open menu would stand over the words it types next. */
  win.webContents.on("context-menu", (e, p) => {
    if (GATE_ASKED) return;
    const items = editMenuFor(win.webContents, p, editWordsFor(recoveryLang()));
    if (items.length) Menu.buildFromTemplate(items).popup({ window: win });
  });

  watchPage(win, { ...RECOVERY_LOOK, BrowserWindow, dark: () => !!nativeTheme.shouldUseDarkColors, aside: OFFSCREEN,
                   asideAt: offscreenAt, tmpdir: os.tmpdir, words: () => wordsFor(recoveryLang()),
                   log: (line) => process.stderr.write("studio  " + line + "\n"), now: Date.now });

  /* A screen plugged in, taken away or scaled moves the floor with it. */
  const refit = () => { windowFit(win, false); };
  screen.on("display-metrics-changed", refit);
  screen.on("display-added", refit);
  screen.on("display-removed", refit);
  win.on("closed", () => {
    screen.removeListener("display-metrics-changed", refit);
    screen.removeListener("display-added", refit);
    screen.removeListener("display-removed", refit);
  });

  theWindow = win;
  win.on("closed", () => { if (theWindow === win) theWindow = null; });
  win.loadFile(UI);
  return win;
}

/* No File / Edit / View / Window bar: the band is the top bar and the window has no other
   chrome. Called before the first window, because Electron builds the default menu lazily. */
Menu.setApplicationMenu(null);

/* ---- what the page may ask for --------------------------------------------------------------
 *
 * Every handler is async and every one of them answers plain JSON. An object handed across the
 * context bridge arrives as a proxy the page cannot copy or extend, so nothing but data crosses.
 * A handler that throws answers { error } rather than rejecting: a renderer that has to guard
 * every call with a try block ends up guarding none of them.
 */
function ok(v) { return Object.assign({ error: null }, v); }

/* EVERY CHANNEL IS OPENED THROUGH ONE OF THESE TWO, and answers only Studio's own page
   (src/own-frame.cjs): anything else holding the preload's bridge is answered null or not at
   all. ipcMain is named nowhere else in this file, so no channel can be opened round them. */
const IPC = require("electron").ipcMain;
function answer(channel, fn) {
  const go = HELD_BY_NEWER.has(channel) ? heldByNewer(fn) : fn;
  IPC.handle(channel, async (e, ...a) => {
    if (!ownFrame(e.senderFrame, UI)) return null; /* plant:ipc-frame */
    if (!OPEN_STOPPED.has(channel) && !(await worksNow())) return stoppedAnswer(); /* plant:s1b-answer */
    verbsRunning++;
    try { return await asTeamLead(AS_KEY_HERE.has(channel) ? "" : teamNamedBy(a), () => go(e, ...a)); } finally { verbsRunning--; }
  });
}
/* Acts made under the key in place whatever team they name: each hands a team to it. */
const AS_KEY_HERE = new Set(["studio:team-handover"]);
/* The teams an act's arguments name: the one they name by its id, else every team of the catalog whose folder they name; read only while a
   former key is kept. */
function teamNamedBy(args) {
  if (!Replace.formersOf(readStore()).length) return "";
  const said = args.filter((a) => typeof a === "string" && a && a.length <= 1024), id = said.find((a) => Replace.TEAM_RE.test(a));
  if (id) return id; /* plant:ct-named-first */
  for (const a of said) {
    if (/[\u0000-\u001f]/.test(a)) continue;
    try { const p = JSON.parse(fs.readFileSync(path.join(path.resolve(projectsRoot(), a), "project.json"), "utf8")); const on = OnTeams.teamsOf(p).map((t) => t.team); if (on.length) return on; } catch { /* no catalog's folder */ }
  }
  return "";
}
/* How many verbs the page has asked that have not answered yet: a Studio hiding to the tray lets go of the projects folder only once none is
   still writing into it (a publish in flight, a rename), as goAway waits. */
let verbsRunning = 0;
/* WHILE SAVED DATA A NEWER STUDIO WROTE STAND, NOTHING HERE MAKES OR REPLACES AN IDENTITY (updates 2; the test architect's E1,
   2026-11-01): a signing key, a team or the place it meets, or this Studio's licence records. This version reads none of what
   the newer one wrote, so a key or a team made here would stand beside the lead's own and strand the desks; and a key file is a
   file of its own, which the store's refused write does not catch. Each act below is refused in the copywriter's saved-data
   sentence, the one the page shows (savedNewerNow). */
const HELD_BY_NEWER = new Set(["studio:team-new", "studio:team-choose", "studio:team-handover",
  "studio:team-leave", "studio:team-let-go", "studio:offer-answer", "studio:author-stop",
  "studio:licence-signin", "studio:licence-signout", "studio:licence-key-end", "studio:account-switch", "studio:keys-replace",
  /* Each mints a new epoch key kept in teams.json: under a newer teams.json that write throws, and if the team file with the new
     epoch had already landed, nobody would hold the key (the test architect's E2). */
  "studio:member-remove"]);
async function newerHold() {
  const newer = await savedNewerNow();
  if (newer) throw (await refusal()).refuse(newer.said.frame, newer.said.vars);
}
function heldByNewer(fn) {
  return async (e, ...a) => {
    const no = await guard(newerHold);
    if (no.error) return no; /* plant:u2-hold-shell */
    return fn(e, ...a);
  };
}
function hear(channel, fn) {
  IPC.on(channel, (e, ...a) => {
    if (!ownFrame(e.senderFrame, UI)) return;
    if (OPEN_STOPPED.has(channel)) { fn(e, ...a); return; }
    worksNow().then((works) => { if (works) fn(e, ...a); });
  });
}
/* WHAT STAYS OPEN WHILE THIS STUDIO DOES NOT WORK (worksNow, beside licenceNow; sign in
   first, one 14-day trial, nothing before it). Every channel answer() or hear() opens is named in exactly one of these two sets,
   by one test: a channel stays open only if it neither shows nor changes a project, and three kinds yield to the criterion: the way
   out (every export, so a person can always save what is theirs), an act that only takes away and gives no one anything, and the
   sign-in's own. answer() refuses every channel not in OPEN_STOPPED while Studio does not work (worksNow); CLOSED_STOPPED names
   what that refuses, so a channel cannot go unplaced. tests/shell-guards.mjs 21 holds the table whole, 22 the gate. */
const OPEN_STOPPED = new Set([
  /* The page's start and its settings: no project in them, for host's tabs are empty while Studio does not work (tabsNow). */
  "studio:host", "studio:ui-lang", "studio:theme", "studio:prefs", "studio:shortcuts", "studio:tour", "studio:reset-defaults",
  "studio:agreement", "studio:maker", "studio:window", "studio:zoom", "studio:size",
  /* The network is back: the account's copy is looked at, as each answered licence check does, Studio working or not. */
  "studio:online",
  /* The person's own typing, not yet in any project, kept for them on this computer. */
  "studio:editors-kept",
  /* THE WAY OUT: whatever a person made is theirs to save, so every export stays open and a Studio that does not work still hands
     each project's cards out as a sheet, an edition out as a file, the audit pack and the statistics workbook, each with its
     picker, the archive's list the editions are named from, and the library's list the projects are named from (a way out that
     cannot name what it saves is none; the list is the library's, row by row, and the page of a Studio that does not work draws
     none of it). They read a project and write elsewhere; none changes one. */
  "studio:projects", "studio:csv-pick", "studio:csv-export", "studio:drafts-save", "studio:archive", "studio:export-pick", "studio:export-edition", "studio:export-catalog-file",
  "studio:audit-pack-pick", "studio:audit-pack", "studio:stats-export-pick", "studio:stats-export",
  "studio:login-item-set", "studio:login-item-state", "studio:close-policy-set", "studio:close-policy-state",
  "studio:notifications-set", "studio:tray-bubble-set", "studio:notify-proposals-set", "studio:notify-requests-set",
  "studio:notifications-state", "studio:reset-defaults-undo",
  "studio:reset", "studio:reset-again", "studio:reset-stop", "studio:maintenance",
  /* The signing key's facts. */
  "studio:signing",
  /* The licence, the sign-in and its door, the check, and the owner's seats and teams; and a co-administrator taking the ownership of a
     licence whose owner was erased, an act on the licence beside the transfer that shows and changes no project. */
  "studio:licence", "studio:licence-signin", "studio:licence-signin-stop", "studio:licence-signin-again", "studio:licence-signout", "studio:account-switch",
  "studio:licence-check", "studio:licence-team",
  "studio:licence-switch", "studio:licence-stats-people", "studio:licence-seats", "studio:licence-choose", "studio:licence-invite-domains",
  "studio:licence-transfer-cancel", "studio:licence-lapse-dismiss", "studio:licence-coadmin-withdraw",
  "studio:licence-coadmin-add", "studio:licence-coadmin-remove", "studio:licence-transfer", "studio:licence-take", "studio:licence-owner-request", "studio:licence-told-close",
  "studio:licence-org", "studio:licence-people", "studio:licence-people-act",
  /* The pictures beside the people those lists and the team's page show. */
  "studio:people-pictures",
  /* The Administration page's workbook of the people it lists: the way out for what the page shows, changing no project. */
  "studio:org-export",
  "studio:licence-lead-make", "studio:licence-lead-stop", "studio:licence-org-leader", "studio:licence-team-dismiss",
  "studio:licence-team-people",
  /* The catalogs offered to teams of other leaders, for an administrator, who may hold no seat: listed, offered to one more team, stopped on all. */
  "studio:offers", "studio:offer-also", "studio:offer-stop-all",
  /* An invitation to another team turned down, or its bubble closed. */
  "studio:invite-decline", "studio:invite-seen",
  /* The computers this account is signed in on, and one of them signed out. */
  "studio:licence-keys", "studio:licence-key-end",
  /* Updates, the company proxy's question, and the clipboard the door's Copy writes through. */
  "studio:update-state", "studio:update-act", "studio:update-open", "studio:buy-open", "studio:proxy-asks", "studio:proxy-answer", "studio:copy",
  /* Acts that only take away and give no one anything: a person off a team. It still answers to its own refusals where there is
     nothing to do. */
  "studio:member-remove",
  /* The page has painted a refused removal's line: only forgotten here. */
  "studio:admin-refused-seen"]);
const CLOSED_STOPPED = new Set([
  /* The library's folder and its tabs. */
  "studio:tabs", "studio:editors-aside", "studio:teams", "studio:team-end", "studio:pick-root", "studio:point-catalog",
  "studio:open", "studio:lost-read", "studio:new", "studio:new-folder", "studio:practice-add", "studio:discard-untouched", "studio:row-facts", "studio:project-remove", "studio:reveal", "studio:show",
  /* Importing. */
  "studio:import-pick", "studio:bring-pick", "studio:import-dropped", "studio:import-paste",
  "studio:import-read", "studio:import-send", "studio:import-unsend",
  "studio:v1-pick", "studio:v1-plan", "studio:v1-land",
  /* A move's newer hand-up, kept: landed as a separate catalog by the road above, or its line dismissed from the team's row. */
  "studio:move-copy", "studio:move-dismiss",
  /* Editing a draft. */
  "studio:save-card", "studio:links-save", "studio:tag-add", "studio:tag-rename", "studio:tag-save", "studio:tag-move", "studio:tags-delete",
  "studio:lang-add", "studio:lang-move", "studio:lang-remove", "studio:comment-lang", "studio:facts",
  "studio:variable-put", "studio:variable-delete", "studio:variable-mend", "studio:tag-link",
  "studio:card-add", "studio:card-duplicate", "studio:card-delete", "studio:card-retire", "studio:card-restore", "studio:card-undo",
  "studio:card-not-promise", "studio:pair-not-path", "studio:pair-back", "studio:finding-left", "studio:number-dismiss",
  "studio:card-history", "studio:card-restore-text", "studio:find-places", "studio:replace-places",
  "studio:cards-retire", "studio:cards-move", "studio:cards-delete", "studio:cards-undo", "studio:cards-commit", "studio:changes", "studio:changed-since",
  "studio:change-undo", "studio:cards-not-promise", "studio:rename", "studio:file-name",
  "studio:base-take",
  /* The archive's diff and rollback, the audit, publishing and statistics. */
  "studio:archive-story", "studio:diff", "studio:edition-restore", "studio:audit", "studio:publish-plan", "studio:publish", "studio:stats-span", "studio:stats",
  /* Proposals and flags. */
  "studio:proposals", "studio:review-count", "studio:proposal-open", "studio:proposal-decide", "studio:proposal-revert", "studio:flag-keep", "studio:answer-undo", "studio:pass-on", "studio:pass-back",
  /* A project's team, its desks, people and seats, and the relay licence's lapse notice, which names projects. */
  "studio:desks",
  "studio:policy-save", "studio:policy-copy", "studio:catalog-import", "studio:copy-import",
  "studio:catalog-withdraw", "studio:team-exports", "studio:team-sharing", "studio:team-name", "studio:team-choose",
  "studio:offer-make", "studio:offer-answer", "studio:offer-stop", "studio:author-stop",
  "studio:team-leave", "studio:team-let-go", "studio:team-new", "studio:team-handover",
  "studio:relay-lapse", "studio:relay-lapse-seen", "studio:people-orders", "studio:people-orders-seen",
  /* A new signing key and new keys for every copy, which hands over each team this account leads. */
  "studio:keys-replace", "studio:keys-replace-about",
  "studio:seat-stay", "studio:people-list", "studio:person-admit",
  /* Board 1017's member invitation: a lead invites an address, withdraws it, and confirms or declines an unvouched Join. */
  "studio:person-invite", "studio:person-invite-withdraw", "studio:person-confirm", "studio:person-decline",
  /* The customer's own AI: its settings serve only project work, and its jobs are project work. */
  "studio:ai-settings", "studio:ai-save", "studio:ai-test", "studio:ai-job-line", "studio:ai-job-send", "studio:ai-drafts",
  "studio:ai-draft-accept", "studio:ai-draft-discard", "studio:ai-job-cancel"]);

/* AN ACT ON A PATH TAKES ONLY THE ONE ITS PICKER ANSWERED (src/chosen.cjs), and any other is
   answered null, as a stranger is. The page is still told the path, to show it and hand it back. */
const chosen = chooser();
function unchosen(channel, p) {
  const shown = typeof p === "string" ? JSON.stringify(p) : typeof p;
  process.stderr.write("studio  " + channel + " named " + shown + ", which no picker answered\n");
  return null;
}

/* THE REFUSAL TRAVELS AS WHAT IT WAS BUILT FROM, beside the English. `said` is the frame and
   its variables (src/refusal.mjs), and the page says it at paint time, because the English
   sentence has already lost the id and the count that would have to be put back. A throw that
   is not one of the class has no `said` and the page shows its message as it stands. */
function bad(e) {
  return { error: e && e.message ? e.message : String(e), said: (e && e.said) || null,
           disk: !!(e && e.disk) };
}
/* A FAULT OF THE DISK IS SAID HERE, ONCE, FOR EVERY VERB (src/refusal.mjs, diskRefusal). */
async function guard(fn) {
  try { return ok(await fn()); }
  catch (e) { return bad((await refusal()).diskRefusal(e)); }
}

/* STUDIO_LANG opens the interface in a language whatever the desk's locale says and whatever the
   translation table still lacks. It exists for two readers: whoever is judging the Polish before
   the last pair of words has landed, and tests/polish.mjs, which drives the window exactly as a
   person would rather than reaching into the page to set a variable. An untranslated string falls
   back to English visibly, which is the point of looking. Nothing about an installed copy changes
   when the variable is unset, which it is everywhere but here. */
/* WHICH KEY THIS COPY OF STUDIO WOULD SIGN WITH. The file lives beside Studio's own settings,
   which is what the ruling means by "beside Studio" on a desk: the same
   userData folder studio.json sits in, and NOT in the store itself - no key of any kind goes in
   there. STUDIO_SIGNING_KEY points a gate at a scratch key file and is set nowhere else. The
   answer carries the keyId and the public half only; keySecret() alone opens the private one, for one signature. */
/** WHERE THIS COPY'S KEY FILE IS, which signingNow() answers ABOUT and the audit pack needs the
 *  path of. One statement of the rule, so a pack cannot name a different key from the one the
 *  Settings row shows. Nothing here opens it. */
function keyFileNow() {
  const former = asLead.getStore();
  if (former) return former.file;
  return testOnly("STUDIO_SIGNING_KEY")
    ? testOnly("STUDIO_SIGNING_KEY")
    : studio().then((S) => S.defaultKeyFile(app.getPath("userData")));
}

/* A TEAM A FORMER KEY STILL LEADS (REPLACE THE KEYS, below) is led from here as any other: every act on it, and every look at it, runs under that
   key and its own grant and seat, which keyFileNow and leadSeatNow answer inside asTeamLead. What Studio asks of the licence service, and what
   it keeps with the account, is always under the key in place (asKeyHere). */
const asLead = new AsyncLocalStorage();
const asKeyHere = (fn) => asLead.run(null, fn);
const formersNow = () => Replace.formersOf(readStore()).map((f) => Object.assign(f, Replace.formerAt(app.getPath("userData"), f.pub)));
/* Whether a kept relay team is gone for good. One under a former key that the relay refused only as another key's place may stand under the key in place
   already, handed over from another computer, so it is not gone until the relay was asked under that key (handOver). */
const teamGone = (Rl, w) => w.serviceEnded === true || (Rl.goneFromRelay(w, Date.now()) !== null && !(w.taken && !(w.lapse && w.lapse.state === "ended") && formersNow().some((f) => f.pub === w.lead)));
/* One key signs what goes to a catalog's teams, so a former one signs only where it leads them all. */
async function formerOfTeam(team) {
  if (Array.isArray(team)) {
    const each = [];
    for (const t of team) each.push(await formerOfTeam(t));
    return each.length && each.every((f) => f && f.pub === each[0].pub) ? each[0] : null; /* plant:ct-former-all */
  }
  const list = team ? formersNow() : [];
  const row = list.length ? (await teamStore()).relayTeams(await teamsAt()).find((w) => w.team === team) : null;
  return row && row.lead ? list.find((f) => f.pub === row.lead) || null : null;
}
async function asTeamLead(team, fn) { return asLead.run(await formerOfTeam(team), fn); }
function formerSeat(f, which) {
  let s = null;
  try { s = JSON.parse(fs.readFileSync(f.seat, "utf8")); } catch { s = null; }
  const c = s && (which ? s[which] : s.lead || s.studio);
  return c && typeof c === "object" ? c : null;
}

/* THE KEY'S FACTS FOR THE PAGE: the key as src/studio.mjs reads it, and how many desks it has admitted. The key travels with the
   person's account (THE COPIES KEPT WITH THE ACCOUNT), so there is no backup copy to speak of. */
async function signingNow() {
  const S = await studio(), K = await teamStore();
  const sign = S.signingKey(await keyFileNow());
  return Object.assign(sign, { admitted: K.admittedOf(await teamsAt()), leads: K.watchedTeams(await teamsAt()).length > 0, canKeep: vault.available(),
    ...(noKeyring() ? { noKeyring: true } : {}) });
}

/* THE SIGNING KEY IS KEPT BY THE OPERATING SYSTEM: its private half is opened here by the vault and
   handed to the thread for one signature, as a team key is, and the page types no passphrase. A passphrase-wrapped key file
   (the command line's, a backup copy put in its place, or a gate's under STUDIO_SIGNING_KEY) opens with STUDIO_KEY_PASSPHRASE
   under the harness and with nothing on a desk, where it is restored once to be kept here. */
const signLib = lazy("sign.mjs");
/* `use` says what the secret is for. Handed out for anything but these, it is handed out to sign, and a key this Studio made at
   activation is from then on one that has signed (keySpent, item 10): "probe" only tries whether it opens, "open" opens a box or a
   recovery copy and signs nothing, and "licence" signs the licence service's own requests, which a restore brings to the restored
   key. The mark is written before the secret leaves, with no await between, so a signature always follows its mark. */
const KEY_QUIET = new Set(["probe", "open", "licence"]);
async function keySecret(use) {
  const S = await signLib();
  let read = null;
  try { read = S.readKeyFile(await keyFileNow()); } catch { return ""; }
  if (!read) return "";
  let secret = "";
  if (read.kept !== S.OS_WRAP) secret = testOnly("STUDIO_KEY_PASSPHRASE");
  else { try { secret = String(vault.open(Buffer.from(String(read.doc.private), "base64"))); } catch { secret = ""; } }
  if (secret && !KEY_QUIET.has(use)) keySpent(read.public); /* plant:k10-spend */
  return secret;
}
/* A KEY MADE AT ACTIVATION, OR BY MAKE A SIGNING KEY, AND WHETHER IT HAS SIGNED (the test architect's triage, item 10, and
   hold 2). On a new computer a lead who activates first gets a key made by the activation itself (leadReady), and a lead who
   presses Make a signing key first gets one the same way (studio:key-make). The team key's backup copy, restored after, used to
   be refused for either. The store's `keyMade` remembers that key ({pub, relay}: its public half and the relay teams whose space
   was already made when it was made) and `used` once the key is handed out to sign. A restore may replace it only while all of
   these hold, each a fact this process reads: the key in place is that key, kept by the operating system; it was never handed out
   to sign (an edition, a team file, a ring, an admission, a removal, a desk's ask, anything keySecret gives out but a probe, an
   opened box or the licence's own requests); and no relay team's space was made since it was made, which is the relay accepting
   a grant posted under it (one the relay refused leaves nothing there). The key replaced is copied aside first, never lost. */
/* Every key handed out to sign in this run, held here as well as in the store, so one whose mark the store refused or could not
   be read for (a newer Studio's saved data, a disc that will not take it) is never taken as unused. */
const keySpentHere = new Set();
function keySpent(pub) {
  keySpentHere.add(pub);
  const s = readStore(), m = s.keyMade;
  if (!m || typeof m !== "object" || m.pub !== pub || m.used === true) return;
  writeStore(Object.assign({}, s, { keyMade: Object.assign({}, m, { used: true }) }));
}
function keyUnspent(have, K, teamsFile) {
  if (!have || !have.public) return false;
  const kept = readStore().keyMade, m = kept && typeof kept === "object" ? kept : {};
  /* A key standing in for one that no longer opens gives way to it though it has signed since: a look may sign before the copy is read. */
  if (m.stands === true && m.pub === have.public) return noTeamSince(m, K, teamsFile);
  if (keySpentHere.has(have.public)) return false; /* plant:k27-spent-here */
  if (m.pub !== have.public) return false; /* plant:k10-made */
  if (m.used === true) return false; /* plant:k10-used */
  return noTeamSince(m, K, teamsFile);
}
/* Whether no relay team was made since the key `m` records was. */
function noTeamSince(m, K, teamsFile) {
  const before = Array.isArray(m.relay) ? m.relay : [];
  let made = null;
  try { made = K.relayTeams(teamsFile).filter((t) => t.created).map((t) => t.rt); } catch { return false; }
  return made.every((rt) => before.includes(rt)); /* plant:k10-relay */
}
function todayStamp() {
  const d = new Date();
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}
/* Refuses where this computer cannot keep a signing key sealed. `probe`, before a key is judged: a short text is sealed and opened again,
   so while the system cannot do that, no key is taken for one that does not open. */
function keySeals(R, probe) {
  let seals = vault.available();
  if (seals && probe) try { seals = String(vault.open(vault.seal("seal"))) === "seal"; } catch { seals = false; }
  if (!seals) throw R.refuse(noKeyring()
    ? "A signing key needs a keyring to be kept, and none is open on this computer. Installing or unlocking GNOME Keyring or KDE Wallet, then reopening Etiuda Studio, makes it available."
    : "This computer cannot keep a signing key for this Windows account. Signing out of Windows and back in, then reopening Etiuda Studio, may clear this.");
}
/* NO KEY IS WRITTEN OVER ANOTHER IT DID NOT MEAN TO REPLACE. `fits`, the caller's test of what sits in the key's place, runs
   with no await between it and the write, so whatever wrote there during the caller's own awaits is seen: a key made
   (makeKey) writes only where there is no key file, so a Make press and a first publish or seal racing each other leave
   the key written first and the other refuses (the test architect's read of first-key, condition 1); a restore replaces a
   passphrase-wrapped key in the key's place and refuses an operating-system key of another public half, one a first
   publish made while the copy was being opened among them (his note 357 on 2ee8bfe). */
async function keepHere(pair, fits) {
  const R = await refusal(), S = await signLib();
  keySeals(R);
  const at = await keyFileNow();
  if (fits) fits(at, R, S);
  fs.mkdirSync(path.dirname(at), { recursive: true });
  writeWhole(at, JSON.stringify(S.osFile(pair, vault.seal(pair.der)), null, 1) + "\n", { mode: OWNER_ONLY });
}
/* A team key this Studio does not hold, brought back out of the team's recovery copy under the signing key (P2), so a key
   restored on a new computer seals and admits as before. Nothing is asked and nothing is said where it does not open. */
/* This computer's teams file, named on every read of a project's folder. */
function withHere(o) {
  return Object.assign({ userData: app.getPath("userData") }, o || {});
}

const activeTeamActs = new AsyncLocalStorage();
const teamLocks = new Map();
/* Who holds each team's lock now (a token per act), and the locks an act has lent to the relay sync it awaits (board 962 stage 5, T3,
   the test architect's read of T1 r2). The sync runs outside every act (relaySync's exit), so a runner write reached from it would
   wait on a lock whose holder waits on the sync: lent, it runs at once instead, while that holder still holds the lock and nothing of
   the holder's runs. A lend ends with the sync it was made for, and counts for nothing once its holder has let the lock go. */
const teamHolders = new Map(), teamLent = new Map(), lendWaiters = new Map();

async function teamAct(key, fn) {
  const k = String(key || "new");
  const active = activeTeamActs.getStore();
  if (active && active.has(k)) { throw new Error("teamAct nested call for " + k); } /* plant:team-act-nested */
  const prev = teamLocks.get(k) || Promise.resolve();
  let release;
  const current = new Promise((resolve) => { release = resolve; });
  teamLocks.set(k, current);
  await prev.catch(() => {}); /* plant:team-act */
  const nextSet = new Set(active || []);
  nextSet.add(k);
  let ended;
  const holder = { done: new Promise((resolve) => { ended = resolve; }), closed: false, inline: new Set() };
  teamHolders.set(k, holder);
  try {
    return await activeTeamActs.run(nextSet, fn);
  } finally {
    /* THE LOCK IS NOT LET GO WITH A LENT WRITE STILL RUNNING (the test architect's read of 973f615f, 1): a sync the act asked and did
       not await keeps its lend past the act's last line, and a runner write it let in may be inside its first await. So the holder
       closes (no new lent write starts), its lend goes, the writes waiting outside look again, and the lent writes already entered
       are waited out before the next act on this team may start. A write still waiting outside is not waited on: it waits on us. */
    holder.closed = true;
    const lentNow = teamLent.get(k);
    if (lentNow && lentNow.holder === holder) teamLent.delete(k);
    const waiting = lendWaiters.get(k);
    if (waiting) for (const wake of Array.from(waiting)) wake();
    if (holder.inline.size) await Promise.allSettled(Array.from(holder.inline)); /* plant:team-act-inline */
    if (teamHolders.get(k) === holder) teamHolders.delete(k);
    if (teamLocks.get(k) === current) teamLocks.delete(k);
    ended();
    release();
    gatherMoved(k);
  }
}
/* The runner's way into a team's lock (its d.teamAct): inside the act that holds it, reached through that act's own awaits, the write
   runs as part of the act; where the holder has lent the lock to the sync it awaits, the write runs at once. Otherwise it waits, not
   queued behind the acts, until the lock is free or its holder lends it, since an act that starts while it waits may yet await this
   very sync: queued, the write would wait on that act and the act on the write. */
async function runnerTeamAct(key, fn) {
  const k = String(key || "new"), active = activeTeamActs.getStore();
  if (active && active.has(k)) return fn();
  for (;;) {
    const holder = teamHolders.get(k), lent = teamLent.get(k);
    if (holder && !holder.closed && lent && lent.holder === holder && lent.n > 0) { /* plant:team-lend */
      const entered = Promise.resolve().then(fn);
      holder.inline.add(entered);
      entered.then(() => holder.inline.delete(entered), () => holder.inline.delete(entered));
      return entered;
    }
    if (!holder && !teamLocks.has(k)) return teamAct(k, fn);
    const until = holder ? holder.done : teamLocks.get(k);
    let wake = null;
    await new Promise((resolve) => {
      wake = resolve;
      const w = lendWaiters.get(k) || new Set();
      w.add(wake);
      lendWaiters.set(k, w);
      Promise.resolve(until).then(resolve, resolve);
    });
    const w = lendWaiters.get(k);
    if (w) { w.delete(wake); if (!w.size) lendWaiters.delete(k); }
  }
}
/* A sync run once from inside an act, lent as relaySync is (the test architect's read of 973f615f, 2): relayOnce runs the runner
   outside every act, so unlent its team write would wait on the act that waits on it. `job` stands in for relayOnce in a gate. */
function relayOnceLent(job) { return lendingTo(job || (() => relayOnce())); } /* plant:relay-once-lent */
/* `fn` run outside every act, as relayOnce runs the runner; for a gate. */
function outsideActs(fn) { return activeTeamActs.exit(fn); }
/* `job` (a sync) run with every lock the calling act holds lent to it until it settles. */
function lendingTo(job) {
  const active = activeTeamActs.getStore();
  const lends = [];
  for (const k of active || []) {
    const holder = teamHolders.get(k);
    if (!holder || holder.closed) continue;
    let l = teamLent.get(k);
    if (!l || l.holder !== holder) { l = { holder, n: 0 }; teamLent.set(k, l); }
    l.n++;
    lends.push([k, l]);
    const w = lendWaiters.get(k);
    if (w) for (const wake of Array.from(w)) wake();
  }
  const p = job();
  if (!lends.length) return p;
  const end = () => { for (const [k, l] of lends) { l.n--; if (l.n <= 0 && teamLent.get(k) === l) teamLent.delete(k); } };
  return Promise.resolve(p).finally(end);
}

async function teamKeyFor(dir, namedTeam) {
  if (namedTeam && typeof namedTeam === "string" && namedTeam !== "new") return namedTeam;
  if (dir == null || dir === "") return "new";
  const project = projectDir(dir);
  let p = null;
  if (project) {
    try { p = JSON.parse(fs.readFileSync(path.join(project, "project.json"), "utf8")); } catch { p = null; }
  }
  const tp = p ? null : await teamPlaceOf(project);
  if (tp) return tp.team;
  if (OnTeams.teamsOf(p).length) return OnTeams.teamsOf(p)[0].team;
  const K = await teamStore(), at = await teamsAt();
  const here = p ? K.folderHere(p, withHere()) : null;
  const f = here ? (project ? path.resolve(project, here) : path.resolve(here)) : null;
  const forFolder = f ? K.teamForFolder(at, f) : null;
  if (forFolder) return forFolder;
  return "new";
}
/* `fn` inside the lock of each of `teams`, taken one after another in the order of their ids, so two acts on some of the same teams cannot
   wait on each other. */
function underTeams(teams, fn) {
  const order = [...new Set((teams || []).map(String))].sort(); /* plant:ct-locks-sorted */
  const step = (i) => (i >= order.length ? fn() : teamAct(order[i], () => step(i + 1)));
  return step(0);
}
/* Seal this computer's book into the team file and keep that write where a sealed choice already exists. A relay team
   is uploaded by the sync that follows. A failure is said and the act that asked stands; true only where the file was written. */
async function publishLead(teamId, folder) {
  try {
    const secret = await keySecret();
    if (!secret || !teamId || !folder) return false;
    const T = await teamLib(), K = await teamStore(), keyFile = await keyFileNow();
    const at = await teamsAt(), work = folder;
    /* A stale refusal (the file moved on since it was read: board 962 stage 5) reads the team once more and writes the book onto it. */
    let wrote = null, kept = null;
    for (let round = 0; ; round++) {
      const held = await T.heldTeam(work, { key: keyFile });
      if (!held || !held.team || held.team.id !== teamId) return false;
      const keys = K.teamKeysOf(at, vault), epochKey = keys[teamId] && keys[teamId][held.team.epoch];
      kept = K.keptTeam(at, teamId);
      const ledger = readLanded(folder);
      if (unreadOf(ledger)) return false; /* a book sealed without the record would stand over one that has it */
      try {
        wrote = await (await leadBook()).publishLeadBook({
          folder: work, team: held.team, keyFile, secret, teamsFile: at, vault,
          teamKey: epochKey ? Buffer.from(epochKey) : null, ledger,
          keptFile: kept && kept.file, now: Date.now(),
        });
        break;
      } catch (e) { if (e && e.stale && round === 0) continue; throw e; }
    }
    if (wrote && wrote.team && kept && typeof kept.sealed === "boolean")
      K.chooseSealed(at, teamId, kept.sealed, kept.folder || folder, wrote.team);
    if (K.relayTeams(at).some((w) => w.team === teamId)) relaySync();
    return !!(wrote && wrote.team);
  } catch (err) {
    process.stderr.write("studio  the lead's book could not be written: " + String(err && err.message || err) + "\n");
    return false;
  }
}
/** Whether the leader's book in the mirror's team file holds this computer's own record of each of `ids` taken off team `t`, with all it knows of whom and when (offMore). */
async function bookHolds(t, ids) {
  const keyFile = await keyFileNow(), secret = await keySecret("open"), T = await teamLib();
  const held = secret ? (await T.heldTeam(t.folder, { key: keyFile }).catch(() => ({ team: null }))).team : null;
  const book = held && (await leadBook()).openLeadBook(held, T.recoveryOf(keyFile, secret)), K = await teamStore(), mine = K.removedOf(await teamsAt(), t.team);
  return !!book && !!book.removed && ids.every((id) => mine[id] && book.removed[id] && book.removed[id].at === mine[id].at
    && Object.entries(K.offMore(mine[id])).every(([k, v]) => JSON.stringify(book.removed[id][k]) === JSON.stringify(v))); /* plant:book-holds-who */
}
/* The team file's rev and lead last absorbed per folder: a watch pass where only a desk's file changed reads the
   file and returns before keySecret and absorbLeadBook, avoiding scrypt opens on the main thread. */
const absorbMemo = new Map();
/* Read the book off the team file into this computer's profile. An older file, or one this key does not lead, is left
   by heldTeam. Where the switch moved and a sealed choice already exists, an older kept copy learns the file. */
async function absorbLeadFolder(folder) {
  try {
    if (!folder) return;
    const T = await teamLib(), keyFile = await keyFileNow();
    const held = await T.heldTeam(folder, { key: keyFile });
    if (!held || !held.team) return;
    const rev = Number(held.team.rev) || 0;
    const lead = held.team.lead && held.team.lead.public ? held.team.lead.public : String(held.team.lead || "");
    const memo = absorbMemo.get(path.resolve(folder));
    if (memo && memo.rev === rev && memo.lead === lead) return; /* plant:f8-absorb-memo */
    const secret = await keySecret("open");
    if (!secret) return;
    const K = await teamStore(), at = await teamsAt();
    const kept = K.keptTeam(at, held.team.id), ledger = readLanded(folder);
    if (unreadOf(ledger)) return; /* read again at the next look */
    const applied = await (await leadBook()).absorbLeadBook({
      team: held.team, keyFile, secret, teamsFile: at, vault, folder,
      keptFile: kept && kept.file, ledger, now: Date.now(),
    });
    if (applied && applied.ledger) writeLanded(folder, ledger); /* plant:f8-absorb-after-land */
    if (applied && applied.auto && kept && typeof kept.sealed === "boolean" && kept.file) {
      const fileRev = Number(held.team.rev) || 0, keptRev = Number(kept.file.rev) || 0;
      if (keptRev <= fileRev) K.chooseSealed(at, held.team.id, kept.sealed, kept.folder || folder, held.team);
    }
    /* Last, and only where the recovery copy opened: a throw above, or a copy that did not open, is read again at the
       next run and not left until the team file's rev moves. */
    if (applied && applied.opened) absorbMemo.set(path.resolve(folder), { rev, lead }); /* plant:f8-absorb-opened */
  } catch (err) {
    process.stderr.write("studio  the lead's book could not be read: " + String(err && err.message || err) + "\n");
  }
}
/* The keys of the teams a catalog is on, each brought back from that team's own recovery copy where this computer does not hold it. */
async function bringBack(dir) {
  const secret = await keySecret("open");
  if (!secret) return;
  const home = projectDir(dir, false, true); /* read on the way into an open, which the page may owe (holdOwes) */
  for (const row of OnTeams.teamsOf(projectRecord(home))) await asTeamLead(row.team, () => bringBackTeam(home, row, secret));
}
async function bringBackTeam(home, row, secret) {
  const K = await teamStore(), at = await teamsAt();
  const rt = row.relay && /^[0-9a-f]{32}$/.test(String(row.relay.rt || "")) ? String(row.relay.rt) : "", isRelay = !!rt && !K.keptTeam(at, row.team);
  /* The mirror is empty until this key opens what the relay sends, and the recovery copy is in the team file. This one
     read uses the folder the row stores, which on the computer that joined the team is the mirror. */
  const back = async (folder) => (folder ? thread.call("teamKeyBack", home, await keyFileNow(), secret,
    withHere({ onTeam: row.team, teamKeys: (await teamsNow()).teamKeys, folder })).catch(() => null) : null);
  const r = await back(typeof row.folder === "string" ? row.folder : "");
  if (r) {
    try { K.keepTeamKey(at, vault, r.id, r.epoch, Buffer.from(r.key)); } catch {}
  }
  if (isRelay) {
    const mirror = K.keepRelay(at, row.team, rt, String(row.relay.url || ""));
    /* Before the mirror has the team file, the shared project is this computer's record of the lead key the team was
       made with. The row keeps it, so a refused create under another key is said as that and not as a place taken. */
    const namedLead = /^[0-9a-f]{64}$/.test(String(row.relay.lead || "")) ? String(row.relay.lead) : "";
    if (namedLead) {
      const kept = K.relayTeams(at).find((w) => w.team === row.team);
      if (kept && !kept.lead && !fs.existsSync((await teamLib()).teamPath(mirror))) K.markRelay(at, row.team, { lead: namedLead });
    }
    await relaySync();
    if (relayRunner) await relayRunner.idle();
  }
  const here = rt ? K.relayMirror(at, rt) : (typeof row.folder === "string" ? row.folder : ""), r2 = r || await back(here);
  /* The key may already be held, and teamKeyBack then answers nothing. The book is still read, from this computer's
     own folder for the team. */
  if (here) await absorbLeadFolder(here);
  if (!r2) return;
  try {
    K.keepTeamKey(at, vault, r2.id, r2.epoch, Buffer.from(r2.key));
    K.chooseSealed(at, r2.id, r2.sealed, here, r2.written);
  }
  catch { /* a key this computer cannot seal stays where it was, in the mirror's recovery copy */ }
}

/* K4 and K5: one press makes the key, kept here; a key already there, or a file that will not read, is never replaced. */
async function keyNone() {
  const S = await signLib();
  try { return !S.readKeyFile(await keyFileNow()); } catch { return false; }
}
const makeKey = async (o) => {
  await keepHere(await (await signLib()).makePair(), (at, R) => {
    if (fs.existsSync(at)) throw R.refuse("This Studio has a signing key already, so no other was made.");
  });
  if (o && o.mark === false) return;
  const keptTeams = await teamStore();
  let relay = [];
  try { relay = keptTeams.relayTeams(await teamsAt()).filter((t) => t.created).map((t) => t.rt); } catch { relay = []; }
  writeStore(Object.assign({}, readStore(), { keyMade: { pub: await leadPub(), relay } })); /* plant:h2-keymade */
};
/* K5: setting current key aside to make a new one, recorded in store so findOldKey reads that record. No screen asks for it on its
   own: Forget my other computers makes the fresh key here and hands this person's teams to it (forgetOthers). */
async function setKeyAsideAndMakeNew(o) {
  const R = await refusal(), S = await signLib(), at = await keyFileNow();
  let held = null;
  try { held = S.readKeyFile(at); }
  catch {
    throw R.refuse("{FILE} in {FOLDER} is not a signing key this Studio can read, so no new key was made over it. Once it is moved out of that folder, Studio can make a new key.",
      { FILE: path.basename(at), FOLDER: path.dirname(at) });
  }
  if (!held || !held.public) {
    await makeKey();
  } else {
    const keyId = String(held.keyId || "").replace(/[^0-9a-z-]/gi, "") || "prev";
    const dir = path.dirname(at);
    let asidePath = path.join(dir, "signing-key.old-" + keyId + ".json");
    let idx = 1;
    while (fs.existsSync(asidePath)) {
      asidePath = path.join(dir, "signing-key.old-" + keyId + "-" + idx + ".json");
      idx++;
    }
    /* THE SLOT IS NEVER EMPTY: the aside copy is written whole first, then the new key replaces the old in one rename
       (keepHere's writeWhole), so a seal or a write that fails, or a stop between any two steps, leaves the old key in place. */
    const bytes = fs.readFileSync(at, "utf8");
    writeWhole(asidePath, bytes, { mode: OWNER_ONLY }); /* plant:k27-aside-copy */
    const pair = await S.makePair();
    await keepHere(pair, (where, R2) => {
      let now = null;
      try { now = fs.readFileSync(where, "utf8"); } catch { now = null; }
      if (now !== bytes) throw R2.refuse("This Studio has a signing key already, so no other was made.");
    });

    const cur = readStore();
    const oldSigningKeys = Array.isArray(cur.oldSigningKeys) ? cur.oldSigningKeys.slice() : [];
    oldSigningKeys.push({ file: asidePath, keyId: held.keyId, public: held.public, when: todayStamp() });
    writeStore(Object.assign({}, cur, { oldSigningKeys }));
  }

  const keptTeams = await teamStore();
  let relay = [];
  try { relay = keptTeams.relayTeams(await teamsAt()).filter((t) => t.created).map((t) => t.rt); } catch { relay = []; }
  writeStore(Object.assign({}, readStore(), { keyMade: { pub: await leadPub(), relay } }));
  /* The fresh key goes to the person's store over the old one, so their other Studios take it (src/lead-store.cjs freshKey); Forget
     my other computers sends it only once the account has taken it (`o.later`). */
  if (leadStoreMade && !(o && o.later)) leadStoreMade.freshKey().catch(() => {});
  return signingNow();
}
/* The signing key is made silently by leadReady; no IPC creates it. */
/* THE KEY THE FOLDER'S TEAM TRUSTS WHEN THIS COMPUTER HAS NONE (K8). Studio no longer makes a key of its own accord at a first publish or a first
   seal (the pass over the retired folder mechanics, 2026-11-26; it did so where no team file stood at the folder, which only a plain folder was):
   a team is made on the relay, which asks for a licence held over a key, so the key, made in Settings, is there before any team, and a catalog on no
   team publishes nowhere. What is left is the other half: a Studio with no key whose team's file names one, where nothing is made and the page is
   given that key's print, so that Restore comes first. An unreadable key file is never made over. `facts` is the thread's teamFacts for the project.
   plant:u2-hold-first stood on the hold a newer Studio's data put on the making; the mark stays until the plant guard has a way to retire one. */
async function keyToRestore(facts) {
  const f = facts && typeof facts === "object" ? facts : {};
  if (!f.folder || !(await keyNone())) return "";
  return f.file === "theirs" && /^[0-9a-f]{16}$/.test(String(f.lead || "")) ? String(f.lead) : "";
}
/* THE RELAY TEAMS CARRIED ON THE KEY'S BACKUP COPY (board 932). A row is the team's place as this computer holds it and
   the recovery copy from its team file. The thread seals the rows under the signing key. An address that is not https is
   left out, and a restore then uses the built-in relay address. */
const RELAY_ROWS_MAX = 64;
async function relayRows() {
  const K = await teamStore(), T = await teamLib(), Rl = await relayLib(), at = await teamsAt();
  const rows = [];
  let list = [];
  try { list = K.relayTeams(at); } catch { list = []; }
  for (const w of list) {
    if (rows.length >= RELAY_ROWS_MAX) break;
    if (!w || !/^[0-9a-f]{32}$/.test(String(w.rt || "")) || !/^t-[0-9a-f]{16}$/.test(String(w.team || ""))) continue;
    /* Midway through a handover the file and the row name different keys: it is read with whichever key of this person's signed it, or a copy written
       then would leave the team out. */
    const former = await formerOfTeam(w.team), here = await keyFileNow(), files = [former ? former.file : here].concat(here, formersNow().map((f) => Replace.formerAt(app.getPath("userData"), f.pub).file));
    let team = null;
    for (const key of new Set(files)) {
      try { const held = await T.heldTeam(w.folder, { key }); team = held && held.team; } catch { team = null; }
      if (team && team.id === w.team && team.recovery) break; /* plant:rk-row-midway */
      team = null;
    }
    if (!team) continue;
    const ch = team.channel;
    if (!ch || ch.kind !== "relay" || ch.rt !== w.rt) continue;
    const kept = K.keptTeam(at, w.team) || {};
    const row = { team: w.team, rt: w.rt, epoch: team.epoch, recovery: JSON.parse(JSON.stringify(team.recovery)) };
    if (typeof w.url === "string" && /^https:\/\//.test(w.url)) row.url = w.url;
    if (kept.sealed === true || kept.sealed === false) row.sealed = kept.sealed;
    if (kept.made) row.made = kept.made;
    if (former || w.handedBy) row.lead = former ? former.pub : w.handedBy; /* plant:rk-row-unsent */
    const before = row.lead ? handedOwed(w, row.lead) : [];
    if (before.length) row.before = before; /* plant:rk-row-before */
    if (row.lead && handedFull(T, Rl, w, row.lead)) row.full = true; /* plant:rk-row-full */
    if (row.lead) {
      const now = Rl.relayHolds(w.folder, team, K.teamKeysOf(at, vault)[w.team] || {}), had = w.onRelay || { catalogs: [], head: false };
      row.onRelay = { catalogs: Array.from(new Set(now.catalogs.concat(had.catalogs))).sort(), head: now.head || had.head };
    }
    rows.push(row);
  }
  return rows;
}
function relayRowUrl(row, builtin) {
  const u = row && typeof row.url === "string" ? row.url : "";
  return /^https:\/\//.test(u) ? u : builtin;
}
/* A restore adds a relay team this computer does not hold, and leaves one it holds as it is. The same relay address may
   gain an epoch it does not have yet. A different address is not touched, and a missing one is added. A new team is
   written whole or not at all, and the relay is asked to keep the mirror only where a team was added. */
async function relaysBack(rows) {
  const K = await teamStore(), at = await teamsAt(), Rl = await relayLib();
  let applied = false;
  for (const r of Array.isArray(rows) ? rows : []) {
    if (!r || typeof r !== "object") continue;
    let key;
    try { key = Buffer.from(r.key); } catch { continue; }
    if (key.length !== 32) continue;
    const team = String(r.team || ""), rt = String(r.rt || ""), epoch = r.epoch;
    if (!/^t-[0-9a-f]{16}$/.test(team) || !/^[0-9a-f]{32}$/.test(rt) || !Number.isInteger(epoch) || epoch < 1) continue;
    const held = K.keptTeam(at, team);
    /* A team held here by its keys alone, in no folder, taken from a computer that had not fetched its file yet, is given its place on the
       relay below. */
    if (held && (held.relay || held.folder)) { /* plant:lk-place-added */
      const same = !!(held.relay && held.relay.rt === rt);
      if (!same) continue; /* plant:s932-keep */
      try { K.keepTeamKey(at, vault, team, epoch, key); } catch { /* a different key under the same number stands */ }
      if (r.made) { try { K.keepMade(at, team, r.made); } catch { /* the record is not needed to work the team */ } }
      continue;
    }
    const url = relayRowUrl(r, Rl.RELAY_URL); /* plant:s932-url */
    let made = false;
    try {
      K.keepTeamKey(at, vault, team, epoch, key);
      made = !held;
      K.keepRelay(at, team, rt, url);
      if (typeof r.sealed === "boolean") K.chooseSealed(at, team, r.sealed);
      if (r.made) K.keepMade(at, team, r.made);
      if (r.lead) K.markRelay(at, team, { lead: r.lead, handedBefore: r.before || [], handedFull: r.full === true, onRelay: r.onRelay || null }); /* plant:rk-row-lead */
      applied = true;
    } catch {
      if (made) { try { K.forgetTeam(at, team); } catch { /* already gone */ } }
    }
  }
  if (applied) relaySync(); /* plant:s932-sync */
}
/* Every team key the vault opens, one row an epoch. A pending epoch is marked, so a restore keeps it ahead of the
   team file rather than as the current key. */
async function epochRows() {
  const K = await teamStore(), at = await teamsAt();
  /* A read that fails refuses the backup through guard(): a copy without its team keys would be found out on the day of
     the restore. The pending marks may stay soft: without them a key is restored as current. */
  const keys = K.teamKeysOf(at, vault);
  let pending = {};
  try { pending = K.pendingEpochsOf(at); } catch { pending = {}; }
  /* Live keys, and the keys of a team this Studio has ended, which stay in the key backup after the slot is freed. A key the relay has not
     been seen to take goes to no other computer: another may stand under its number. */
  return K.epochRowsOf(at, vault, { keys, pending }).filter((r) => K.unsentOf(at, r.team).indexOf(Number(r.epoch)) < 0);
}
/* Keeps each epoch the vault can seal. One this computer already holds a different key for stays as it is. A pending
   epoch is marked pending after the key is kept. */
async function epochsBack(rows) {
  const K = await teamStore(), at = await teamsAt(), aside = K.asideTeamKeysOf(at, vault);
  for (const r of Array.isArray(rows) ? rows : []) {
    if (!r || typeof r !== "object") continue;
    let key;
    try { key = Buffer.from(r.key); } catch { continue; }
    if (key.length !== 32) continue;
    const team = String(r.team || ""), epoch = Number(r.epoch);
    if (!/^t-[0-9a-f]{16}$/.test(team) || !Number.isInteger(epoch) || epoch < 1) continue;
    /* A key set aside here does not come back from a place written before it was. */
    if (((aside[team] || {})[epoch] || []).some((k) => Buffer.from(k).equals(key))) continue;
    try { K.keepTeamKey(at, vault, team, epoch, key); }
    catch { continue; }
    if (r.pending === true) { try { K.markKeyPending(at, team, epoch); } catch { /* the key is kept */ } }
  }
}
/* The lead's books of people and seats the copy carries (src/studio.mjs peopleRowForBackup; finding 4 (b)). */
function peopleRows() { return { people: readTeamPeople(), seats: readSeatBooks() }; }

async function langsNow() {
  const S = await studio();
  return S.builtLangs();
}

answer("studio:host", async () => ({
  version: app.getVersion() || require("../package.json").version || "",
  /* True only in a test service build (src/signin-lab.cjs testService); the page then draws its band. */
  ...(require(path.join(ROOT, "src", "signin-lab.cjs")).testService === true ? { testService: true } : {}), /* plant:ts-host */
  /* The page reads this to hide Start with Windows on every platform but Windows. */
  platform: process.platform,
  backdrop: hostBackdrop(),
  maximized: !!(theWindow && theWindow.isMaximized()),
  theme: themeNow(),
  size: sizeNow(),
  sizeSteps: SIZE_STEPS,
  uiLang: uiLangNow(),
  tour: tourNow(),
  tabs: await tabsNow(),
  editorsAside: await editorsAsideTaken(),
  prefs: prefsNow(),
  shortcuts: shortcutsNow(),
  signing: await signingNow(),
  lang: process.env.STUDIO_LANG ? String(process.env.STUDIO_LANG).slice(0, 2) : null,
  /* WHAT A DESK BUILT FROM THIS PIN CAN READ, and what each language is called in itself, both
     sliced out of the engine rather than kept here (board 579). The New project cover opens on
     the first of them, so a project with no declaration is born speaking what the thing that
     reads it speaks; the second is what the settings screen offers instead of a bare code. */
  langs: await langsNow(),
  /* THE ABOUT'S TWO FACTS THAT ARE NOT THE VERSION, each read where it is decided: the day this build
     was released, which electron-builder.js stamps into the packaged package.json (absent in a tree,
     and then the About leaves the line out rather than filling it from the clock), and the oldest desk
     a catalog written here asks for, src/studio.mjs's own stamp. */
  released: String(require("../package.json").released || ""),
  minEngine: (await studio()).MIN_ENGINE,
  /* SAVED DATA A NEWER STUDIO WROTE (updates 2): said once at boot, and nothing is written over it. */
  savedNewer: await savedNewerNow(),
  /* An unfinished reset, said at this start. Null when nothing is waiting on the person. */
  resetUnfinished: resetNotice,
  /* A change of account a held file stopped at this start, said with Try again. */
  switchUnmade: switchWaiting(),
  /* With nobody signed in here, what was not made is a sign-in and no change of account. */
  switchUnmadeNobody: switchWaiting() && nobodySignedIn(),
  recentCleared: readStore().recentCleared || null,
  loginItem: loginItemStateNow(),
  quitOnClose: readQuitOnClose(),
  notifications: notificationStateNow(),
  /* Sign-in (board 980): the providers offered, by name alone, none until a client id is configured, so with none the page
     draws no door, no Account section and no sign-in control, or both under the preview (signInOffer). */
  ...(await signInOffer()),
}));

/* THE ONE DOOR TO THE WINDOWS LOGIN ITEMS (a write to the HKCU Run key): only a packaged Studio writes, and only when the
   state differs, so a reset, a clear or a lab run of an unpackaged Studio never touches the installed app's entry (the
   test architect). The Start with Windows switch, Reset defaults and Clear local memory all come through here.
   Off Windows and Linux there is no login item to write, and the act is refused. On Linux the item is Studio's own XDG
   autostart file, written and removed here and nowhere else.
   STUDIO'S OWN NAME, app.etiuda.studio, the one its uninstaller deletes: the pinned tray.cjs names the desk's value when
   given no name, so until 2026-11-12 Studio's switch replaced a desk's own start entry with Studio, and its read through
   openAtLogin, which compares the arguments and so never matches the --hidden written, said off: an Off, a Reset or a Clear
   then wrote nothing. Electron lists in launchItems only the values that start this executable, so the state is read there by
   name, and a value under any other name that starts Studio (an earlier build's) is cleared by its own name. */
function loginItemsNow() {
  if (typeof app.getLoginItemSettings !== "function") return null;
  const got = app.getLoginItemSettings();
  const items = got && Array.isArray(got.launchItems) ? got.launchItems : [];
  const strays = items.filter((i) => i && i.name && i.name !== APP_IDS.studio).map((i) => String(i.name));
  return { own: loginItemOn(got, APP_IDS.studio), strays, any: items.some((i) => i && i.enabled !== false) };
}
function loginItemTo(on) {
  if (process.platform === "linux") {
    if (!app.isPackaged) return false; /* plant:login-packaged-linux */
    setLinuxAutostart(!!on);
    return true;
  }
  if (process.platform !== "win32") return false;
  if (!app.isPackaged) return false; /* plant:login-packaged */
  let now = null;
  try { now = loginItemsNow(); } catch { now = null; }
  let wrote = false;
  if (now) for (const name of now.strays) { setLoginItemSettings(app, false, { name }); wrote = true; } /* plant:login-strays */
  if (now && now.own === !!on) return wrote;
  setLoginItemSettings(app, !!on, { name: APP_IDS.studio }); /* plant:login-own-name */
  return true;
}

answer("studio:login-item-set", async (e, on) => {
  if (process.platform !== "win32" && process.platform !== "linux") return { ok: false };
  try { loginItemTo(!!on); return { ok: true }; }
  catch {
    /* the choice is the system's own record, so no sentence about the settings file fits */
    const R = await refusal();
    return bad(process.platform === "linux" ? R.refuse("The system did not accept the change.") : R.refuse("Windows did not accept the change."));
  }
});
answer("studio:login-item-state", async () => {
  return loginItemStateNow();
});
answer("studio:close-policy-set", async (e, quit) => guard(async () => {
  if (!storeQuitOnClose(!!quit)) await notKept();
  return { ok: true, quitOnClose: readQuitOnClose() };
}));
answer("studio:close-policy-state", async () => {
  return { quitOnClose: readQuitOnClose() };
});

function notificationStateNow() {
  const s = readStore() || {};
  return {
    trayNotes: s.trayNotes !== false,
    trayBubble: s.trayBubble !== false,
    notifyProposals: s.notifyProposals !== false,
    notifyRequests: s.notifyRequests !== false,
  };
}

answer("studio:notifications-set", async (e, on) => guard(async () => {
  if (!setTrayNotes(on)) await notKept();
  checkWaitingSafe();
  return { ok: true, trayNotes: !!on };
}));
answer("studio:tray-bubble-set", async (e, on) => guard(async () => {
  if (!setTrayBubble(on)) await notKept();
  return { ok: true, trayBubble: !!on };
}));
answer("studio:notify-proposals-set", async (e, on) => guard(async () => {
  const s = readStore() || {};
  s.notifyProposals = !!on;
  await keepStore(s);
  return { ok: true, notifyProposals: !!on };
}));
answer("studio:notify-requests-set", async (e, on) => guard(async () => {
  const s = readStore() || {};
  s.notifyRequests = !!on;
  await keepStore(s);
  return { ok: true, notifyRequests: !!on };
}));
answer("studio:notifications-state", async () => {
  return notificationStateNow();
});

/* THE AGREEMENT, READ OFF THE PROGRAM'S OWN DISK for the About's "Read the licence" (src/studio.mjs
   agreementText). The language is one of two words and nothing else: the page names no path. */
answer("studio:agreement", async (e, lang) => {
  try { return { text: (await studio()).agreementText(lang === "pl" ? "pl" : "en") }; }
  catch (err) { return { error: String((err && err.message) || err) }; }
});

/* THE MAKER'S LINK OPENS IN THE BROWSER, as the desk's does, and the address is this constant: the
   page asks for the one link by name and hands over no address, so nothing it holds can open another
   (the window itself still opens no window and navigates nowhere, below). */
const STARDUST_URL = "https://stardustcore.com";
hear("studio:maker", () => { shell.openExternal(STARDUST_URL); });

/* The network is back, as the page's own event says: the account's copy is looked at then, one look at a time. */
let onlineLook = null;
hear("studio:online", () => {
  if (!onlineLook) onlineLook = leadStoreLook(false).finally(() => { onlineLook = null; }); /* plant:ls-online-look */
});

hear("studio:window", (e, act) => {
  const win = BrowserWindow.fromWebContents(e.sender);
  if (!win || win.isDestroyed()) return;
  if (act === "minimize") win.minimize();
  else if (act === "maximize") { if (win.isMaximized()) win.unmaximize(); else win.maximize(); }
  else if (act === "close") win.close();
  /* The page's editors holding changes or not (ui/app.js edReportUnsaved): where they do, a switch of account waits for their typing
     (editorsAsideKept); once none does, a switch held meanwhile is tried again. */
  else if (act === "unsaved" || act === "saved") {
    win.etiudaEditorsUnsaved = act === "unsaved";
    if (act === "saved") switchGoes(); /* plant:sw-saved */
  }
  /* The page's close question confirmed: the app quits, whatever reset `quitting` while it asked. */
  else if (act === "close-quit") { typingKept.closing(); win.etiudaCloseOk = true; quitting = true; try { app.quit(); } catch { /* already leaving */ } } /* plant:es-close-quit */
});

/* THE SIZE OF EVERYTHING, which the application menu's zoom roles carried and this window has no menu for (sense pass 3, item
   33): fixed steps named in percent, kept in the store so it is this program's on this computer, and put on every window. The
   page hears Ctrl with plus, minus or 0 or the wheel and asks (studio:zoom, studio:size); Settings' Appearance shows it. */
const SIZE_STEPS = [75, 80, 90, 100, 110, 125, 150];
function sizeSnap(pct) {
  if (typeof pct !== "number" || !Number.isFinite(pct)) return 100;
  return SIZE_STEPS.reduce((best, s) => (Math.abs(s - pct) < Math.abs(best - pct) ? s : best), 100);
}
/* One step up (dir > 0), one down (dir < 0), or back to 100 (dir 0), never past either end. */
function sizeMove(from, dir) {
  if (!dir) return 100;
  const i = SIZE_STEPS.indexOf(sizeSnap(from)) + (dir > 0 ? 1 : -1);
  return SIZE_STEPS[Math.max(0, Math.min(SIZE_STEPS.length - 1, i))];
}
function sizeNow() { return sizeSnap(readStore().size); }
function sizeApply(wc) {
  try { if (wc && !wc.isDestroyed() && typeof wc.setZoomFactor === "function") wc.setZoomFactor(sizeNow() / 100); } catch { /* the window has gone */ }
}
/* The kept size put on the asking window and on every window there is. */
function sizeApplyAll(from) {
  sizeApply(from);
  try { for (const w of BrowserWindow.getAllWindows()) sizeApply(w.webContents); } catch { /* no window list */ }
  windowFit(theWindow, true);
}
function sizePx(n) { return Math.round(n * sizeNow() / 100); }
function sizeSet(pct, from) {
  const to = sizeSnap(pct);
  if (to !== sizeNow()) { const s = readStore(); s.size = to; if (writeStore(s) === false) return null; } /* plant:size-keep */
  sizeApplyAll(from);
  return to;
}
const SIZE_HOW = { in: 1, out: -1, reset: 0 };
hear("studio:zoom", (e, how) => {
  if (typeof how === "string" && Object.prototype.hasOwnProperty.call(SIZE_HOW, how)) sizeSet(sizeMove(sizeNow(), SIZE_HOW[how]), e.sender); /* plant:size-key */
});
/* The size as the page asks it: "state" or nothing reads it, a step's percent sets it, in, out and reset move it. */
answer("studio:size", async (e, how) => guard(async () => {
  let kept = 0;
  if (typeof how === "number") kept = sizeSet(how, e.sender);
  else if (typeof how === "string" && Object.prototype.hasOwnProperty.call(SIZE_HOW, how)) kept = sizeSet(sizeMove(sizeNow(), SIZE_HOW[how]), e.sender);
  if (kept === null) await notKept();
  return { steps: SIZE_STEPS, percent: sizeNow() };
}));

answer("studio:theme", async (e, v) => guard(async () => {
  const t = applyTheme(v);
  const s = readStore(); s.theme = t;
  if (writeStore(s) === false) { applyTheme(themeNow()); await notKept(); }
  return { theme: t };
}));

answer("studio:ui-lang", async (e, v) => guard(async () => {
  const l = (v === "en" || v === "pl") ? v : "en";
  const s = readStore(); s.lang = l; await keepStore(s);
  rebuildTrayMenu();
  updateJumpList();
  return { lang: l };
}));

/* THE TOUR'S THREE VALUES, WRITTEN WHOLE RATHER THAN MERGED HERE. The renderer holds the state
   it is showing and sends all three, so a merge in this process could only disagree with what
   is on the screen. The floor and the ceiling are tourNow()'s, applied on the way back out, so
   what the page is told is what a fresh launch would be told. */
/* ASKED AGAIN EACH TIME THE SETTINGS COVER OPENS: a key written at the command line while Studio
   was open was not seen until a restart, because studio:host reads it once (polish 04, item 21). */
answer("studio:signing", async () => guard(async () => ({ signing: await signingNow() })));

answer("studio:tour", async (e, v) => {
  const o = (v && typeof v === "object") ? v : {};
  const s = readStore();
  s.tour = require("../src/tour-state.cjs").tourOf(o, TOUR_STEPS);
  writeStore(s);
  return ok({ tour: tourNow() });
});

/* THE PROJECTS OPEN IN THE BAND, written whole as the tour's values are; read back at a launch by
   openTabs in src/studio.mjs, on the thread, because each is a folder on what may be a share.
   Only a directory this Studio lists is kept, the same rule as every other handler that takes a
   project directory. Anything else is dropped, and the tab on screen with it. */
function confinedTabs(kept) {
  const raw = kept && typeof kept === "object" ? kept : null;
  if (!raw || !Array.isArray(raw.open)) return raw;
  const open = [];
  for (const t of raw.open) {
    const other = t && typeof t.dir === "string" ? authoredPlace(t.dir) : null, home = other ? other.dir : t && typeof t.dir === "string" ? projectPlace(t.dir, true) : null;
    if (!home) continue;
    open.push(Object.assign({ dir: home, name: t.name, rev: t.rev }, typeof t.id === "string" && t.id ? { id: t.id } : {}));
  }
  const onHome = typeof raw.on === "string" ? (authoredPlace(raw.on) || {}).dir || projectPlace(raw.on, true) : null;
  const on = onHome && open.some((t) => pathsSame(t.dir, onHome)) ? onHome : "";
  return { open, on };
}
answer("studio:tabs", async (e, v) => {
  const tabs = confinedTabs((await studio()).keptTabs(v));
  const s = readStore();
  holdTabs(s.tabs, tabs);
  s.tabs = tabs;
  /* THE STORE'S `placed` IS NEVER TOUCHED HERE. A tab closed, or a folder that is not there (a drive only away included), keeps the pointing: with the
     record gone the catalog would leave the Library and no tab would be left to point from, which strands it again, the very thing pointing
     exists to prevent. A record goes only by an explicit act that forgets the catalog: Remove to Recycle Bin (placedDrop). "Close catalog" only closes
     the tab and forgets nothing, so a stale record stays, harmless. */
  writeStore(s);
  return ok({ tabs });
});

/* RESET STUDIO: BACK TO A FRESH INSTALL (board 960/reset, the rulings 2026-11-09).
   Studio's user-data folder emptied of everything but the sign-in's records, the signing key with its backups (signing-key*.json,
   and a backup saved here under the save dialog's name, etiuda-studio-key-*.json), the teams
   with their keys (teams.json) and revision floor (team-revs.json): nothing a reset forgets may
   strand a team. "Local State" stays too: it holds the key safeStorage seals the team keys and an OS-kept signing key
   with, so without it the kept files would no longer open. Symmetrically, relay/ stays so the relay runners' pending writes
   remain intact, and a move's kept catalog with its book (src/move.mjs). studio.json is reduced to root and keyBackup.
   The uninstaller's "Remove my data" keeps none of these (packaging/installer-pages.nsh studioDataClear), on purpose.
   Never touches a project folder, a catalog file or relay data outside app data.
   Refuses, changing nothing, if any path falls outside Studio's user-data folder. */
const RESET_KEEP_NAMES = [
  "licence-service.json",
  "etiuda-studio-revoked.json",
  "etiuda-studio-revoked-kept.json",
  "relay-grant.json",
  "signing-key.json",
  "teams.json",
  "team-revs.json",
  "Local State",
  "relay",
  "handup-kept",
  "moves.json",
  "studio.json",
  Kept.KEPT_DIR,
  Kept.OWNER_NAME,
  Kept.MOVE_MARK,
];

function isResetStudioKept(name) {
  if (name === "licence-service.json") return true;
  if (name === "etiuda-studio-revoked.json") return true;
  if (name === "etiuda-studio-revoked-kept.json") return true;
  if (name === "relay-grant.json") return true;
  if (name === "signing-key.json") return true;
  if (name === "teams.json") return true; /* plant:reset-keep-teams */
  if (name === "team-revs.json") return true; /* plant:reset-keep-team-revs */
  if (name === "computer-key.json") return true; /* the sign-in stays, and it is known at the service by this key */
  if (name === leadStoreLib.LEAD_STATE_NAME) return true; /* the keys of the leader's copy, which only a sign-in in the browser brings again */
  if (name === "Local State") return true; /* plant:reset-keep-seal */
  if (name === "relay") return true;
  if (name === "handup-kept" || name === "moves.json") return true; /* a catalog kept from a move, perhaps its only copy, and the book whose line offers it: plant:reset-keep-handup */
  if (name === "studio.json") return true;
  /* Every account's work set aside here, whose account it is, and a move of it asked for (src/kept-work.cjs). */
  if (name === Kept.KEPT_DIR || name === Kept.OWNER_NAME || name === Kept.MOVE_MARK) return true; /* plant:reset-keep-aside */
  if (/^signing-key.*\.json$/i.test(name)) return true;
  /* A backup copy saved here under the save dialog's own name (studio:key-backup's defaultPath). */
  if (/^etiuda-studio-key-.*\.json$/i.test(name)) return true; /* plant:k27-keep-backup */
  return false;
}

/* CUSTOMER TEXT ON ITS WAY THROUGH A JOB (a paste for the import, a desk's catalog brought in) is written under <userData>/work,
   never the system's temporary folder, and each job deletes its own (src/studio.mjs importSend, landCatalog). What a job left,
   by a crash or a quit midway, goes at the next start, with the copies an earlier Studio left in the temporary folder. Its paste
   there is not swept: etiuda-studio-paste in the temporary folder is still the command line's own (tools/import.mjs). */
const WORK_NAME = "work";
function workDir() { return path.join(app.getPath("userData"), WORK_NAME); }
const LEFT_IN_TEMP = /^(?:studio-brought-[A-Za-z0-9._-]+|studio-copy-[A-Za-z0-9._-]+)$/;
/* A temporary entry goes only once a day old by its mtime: the folder is the account's, shared by every run on the computer, and an
   older branch's leg may be landing a copy under one of those names now. <userData>/work is this profile's alone and has no bound. */
const LEFT_IN_TEMP_AGE_MS = 86400000;
/** At a start: <ud>/work and those names directly in `temp` removed, a link among them unlinked and never followed. The names gone. */
function sweepWork(ud, temp) {
  const gone = [];
  const drop = (at, aged) => {
    let st = null;
    try { st = fs.lstatSync(at); } catch { return; }
    if (aged && Date.now() - st.mtimeMs < LEFT_IN_TEMP_AGE_MS) return; /* plant:temp-aged */
    try {
      if (st.isSymbolicLink()) fs.unlinkSync(at);
      else fs.rmSync(at, { recursive: true, force: true });
      gone.push(at);
    } catch { /* held open: the next start tries again */ }
  };
  drop(path.join(path.resolve(ud), WORK_NAME)); /* plant:work-swept */
  let names = [];
  try { names = fs.readdirSync(path.resolve(temp)); } catch { names = []; }
  for (const name of names) if (LEFT_IN_TEMP.test(name)) drop(path.join(path.resolve(temp), name), true); /* plant:temp-swept */
  return gone;
}

function resetStudioUserData(userDataDir) {
  const ud = path.resolve(userDataDir || app.getPath("userData"));
  const parsed = path.parse(ud);
  if (!ud || ud === parsed.root || ud.length <= parsed.root.length) {
    throw new Error("refused: invalid userData path");
  }
  if (!fs.existsSync(ud)) return true;
  const entries = fs.readdirSync(ud);
  for (const name of entries) {
    const full = path.resolve(ud, name);
    const rel = path.relative(ud, full);
    if (!rel || rel.startsWith("..") || path.isAbsolute(rel)) {
      throw new Error("refused: path outside userData: " + full);
    }
  }

  let failedAny = false;
  let storeToRewrite = null;
  const blocked = [];

  for (const name of entries) {
    if (name === ".reset-pending") continue;
    if (name === "studio.json") {
      try {
        const raw = fs.readFileSync(path.join(ud, "studio.json"), "utf8");
        storeToRewrite = JSON.parse(raw);
      } catch (e) {
        /* one the system will not let be read stays, and the reset stays unfinished */
        if (e && e.code && e.code !== "ENOENT") { failedAny = true; blocked.push(name); }
        else storeToRewrite = {};
      }
      continue;
    }
    if (isResetStudioKept(name)) continue;
    const full = path.join(ud, name);
    try {
      const st = fs.lstatSync(full);
      if (st.isDirectory()) {
        fs.rmSync(full, { recursive: true, force: true });
      } else {
        fs.unlinkSync(full);
      }
    } catch (e) {
      failedAny = true;
      if (blocked.indexOf(name) < 0) blocked.push(name);
    }
  }

  if (storeToRewrite !== null) {
    try {
      const kept = {};
      if (typeof storeToRewrite.root === "string" && storeToRewrite.root) {
        kept.root = storeToRewrite.root;
      }
      /* The catalogs pointed at outside the catalogs folder stay reachable, as the folder itself does. */
      const pl = storeToRewrite.placed;
      if (pl && typeof pl === "object" && !Array.isArray(pl)) kept.placed = pl;
      /* Where the signing key's backup copy is, a date and a folder and no key, so the row and the disc still find it. */
      const kb = storeToRewrite.keyBackup;
      if (kb && typeof kb === "object" && !Array.isArray(kb) && typeof kb.keyId === "string") kept.keyBackup = kb;
      if (storeToRewrite.folderFound === true) kept.folderFound = true; /* so a catalogs folder gone since is still said to be missing */
      const storeFile = path.join(ud, "studio.json");
      Saved.writeSaved(storeFile, kept, writeWhole, app.getVersion() || Saved.studioVersion());
    } catch {
      failedAny = true;
      if (blocked.indexOf("studio.json") < 0) blocked.push("studio.json");
    }
  }

  return { ok: !failedAny, blocked };
}

/* A failed pass rewrites the marker as held. A later start that finds it held removes nothing,
   so a file the lead made after the failure stays until they try again or stop the reset. */
let resetNotice = null;

/* Only a mark that reads as the ask's own "1" starts a pass. Any other, held, damaged or not understood, stands as held, so nothing is
   removed until the person says. */
function readResetMarker(marker) {
  const stands = { held: true, blocked: [path.basename(marker)] };
  let text = "";
  try { text = readOwn(marker, "utf8"); }
  catch { return stands; }
  if (text.trim() === "1") return { held: false, blocked: [] };
  try {
    const doc = JSON.parse(text);
    if (doc && doc.v === 1 && doc.held === true) {
      const names = Array.isArray(doc.blocked) ? doc.blocked.filter((x) => typeof x === "string" && x) : [];
      return { held: true, blocked: names };
    }
  } catch { /* stands */ }
  return stands;
}

/* A mark the person has answered that will not be removed, as a folder in its place, is moved aside so it does not stand for ever. */
function dropResetMark(marker) {
  try { fs.unlinkSync(marker); } catch (e) {
    if (e && e.code !== "ENOENT") { try { setAside(marker); } catch { /* it stands, and the notice with it */ } }
  }
}

function writeResetHeld(marker, blocked) {
  fs.writeFileSync(marker, JSON.stringify({ v: 1, held: true, blocked: blocked || [] }), "utf8");
}

/* The downloaded setup goes with a Reset where it lies outside this folder. A running helper's copy is swept at a later start. */
function dropUpdates(ud) {
  if (ud !== path.resolve(app.getPath("userData"))) return;
  try { fs.rmSync(updateFolder(), { recursive: true, force: true }); } catch { /* what stays is swept */ } /* plant:update-reset */
}

function performPendingReset(userDataDir) {
  const ud = path.resolve(userDataDir || app.getPath("userData"));
  const marker = path.join(ud, ".reset-pending");
  if (!fs.existsSync(marker)) { resetNotice = null; return false; }
  const doc = readResetMarker(marker);
  if (doc.held) {
    resetNotice = { blocked: doc.blocked.slice() };
    return false;
  }
  let result = { ok: false, blocked: [] };
  try {
    const ran = resetStudioUserData(ud);
    if (ran && typeof ran.ok === "boolean") result = ran;
  } catch {
    result = { ok: false, blocked: [] };
  }
  dropUpdates(ud);
  const ok = result.ok === true;
  let canUnlink = ok; /* plant:reset-marker-kept-on-fail */
  if (canUnlink) {
    try { fs.unlinkSync(marker); } catch {}
    resetNotice = null;
    return true;
  }
  try { writeResetHeld(marker, result.blocked); } catch { /* the marker stays, so the next start still holds */ }
  resetNotice = { blocked: result.blocked.slice() };
  return false;
}

function retryPendingReset(userDataDir) {
  const ud = path.resolve(userDataDir || app.getPath("userData"));
  const marker = path.join(ud, ".reset-pending");
  try { fs.writeFileSync(marker, "1", "utf8"); } catch {
    dropResetMark(marker);
    try { fs.writeFileSync(marker, "1", "utf8"); } catch {}
  }
  resetNotice = null;
  clearArmed(licenceFirst, clearTimeout); licenceFirst = null;
  clearArmed(licenceTick, clearInterval); licenceTick = null;
  clearArmed(noteFirst, clearTimeout); noteFirst = null;
  clearArmed(noteTick, clearInterval); noteTick = null;
  if (watchTimer) { clearTimeout(watchTimer); watchTimer = null; }
  relaunchAfterReset();
  return { ok: true };
}

function stopPendingReset(userDataDir) {
  const ud = path.resolve(userDataDir || app.getPath("userData"));
  dropResetMark(path.join(ud, ".reset-pending"));
  resetNotice = null;
  return { stopped: true };
}

async function resetStudioNow(opts = {}) {
  const ud = path.resolve(app.getPath("userData"));
  if (opts && opts.customPath) {
    const custom = path.resolve(opts.customPath);
    const rel = path.relative(ud, custom);
    if (!rel || rel.startsWith("..") || path.isAbsolute(rel)) {
      throw (await refusal()).refuse("The reset was pointed at a folder outside Studio's own data, so nothing was reset.");
    }
  }
  try { loginItemTo(false); } catch {}
  try {
    fs.writeFileSync(path.join(ud, ".reset-pending"), "1", "utf8");
  } catch {}
  clearArmed(licenceFirst, clearTimeout); licenceFirst = null;
  clearArmed(licenceTick, clearInterval); licenceTick = null;
  clearArmed(noteFirst, clearTimeout); noteFirst = null;
  clearArmed(noteTick, clearInterval); noteTick = null;
  if (watchTimer) { clearTimeout(watchTimer); watchTimer = null; }
  relaunchAfterReset();
  return { reset: true };
}

/* An offscreen Studio is a window leg. Relaunching it would start a second Studio that no test
   holds by its PID. The guard stays, and rs12a's stub sets STUDIO_TEST_RESET_RELAUNCH so it can
   see the calls without that launch. */
function relaunchAfterReset() {
  if (testOnly("STUDIO_TEST_OFFSCREEN") && !testOnly("STUDIO_TEST_RESET_RELAUNCH")) return;
  /* The lock goes first, as the desk's does: a relaunched Studio that finds it still held loses the race and quits,
     and Reset would close Studio for good (the first-and-last-minutes triage, item 5). */
  if (typeof app.releaseSingleInstanceLock === "function") app.releaseSingleInstanceLock();
  if (typeof app.relaunch === "function") app.relaunch();
  if (typeof app.exit === "function") app.exit(0);
  else if (typeof app.quit === "function") app.quit();
}

answer("studio:reset", async () => guard(async () => resetStudioNow()));
answer("studio:reset-again", async () => guard(async () => retryPendingReset()));
answer("studio:reset-stop", async () => guard(async () => stopPendingReset()));

answer("studio:maintenance", async () => guard(async () => {
  const root = projectsRoot();
  let libPresent = false, catCount = 0;
  try {
    libPresent = fs.existsSync(root);
    if (libPresent) {
      const p = await thread.call("listProjects", root, listOpts());
      catCount = (p && Array.isArray(p.projects) ? p.projects.length : 0);
    }
  } catch {}

  let signPresent = false, keyPrint = "";
  try {
    const sign = await signingNow();
    if (sign && sign.keyId && !sign.problem) {
      signPresent = true;
      keyPrint = sign.print || "";
    }
  } catch {}

  let teamsCount = 0, teammatesCount = 0;
  try {
    const K = await teamStore();
    const tm = K.studioTeammates(await teamsAt());
    if (tm && tm.ok) {
      teamsCount = tm.teamsCount || 0;
      teammatesCount = tm.count || 0;
    }
  } catch {}

  let engPin = "";
  try {
    engPin = (await studio()).Engine.pin().commit;
  } catch {}

  let openCats = 0;
  try {
    const tn = await tabsNow();
    openCats = (tn && Array.isArray(tn.open) ? tn.open.length : 0);
  } catch {}

  let memUsed = "0 KB";
  try {
    const st = fs.statSync(storeAt());
    const kb = Math.round(st.size / 1024);
    memUsed = (kb > 0 ? kb : 1) + " KB";
  } catch {}

  let spellingLangs = SPELLING ? SPELLING.langs.join(", ") : "en-US, pl";
  try {
    const s = session && session.defaultSession;
    if (s && typeof s.getSpellCheckerLanguages === "function") {
      const l = s.getSpellCheckerLanguages();
      if (l && l.length) spellingLangs = l.join(", ");
    }
  } catch {}

  let winDesc = "1280 x 880";
  try {
    if (theWindow && !theWindow.isDestroyed()) {
      const b = theWindow.getBounds();
      winDesc = b.width + " x " + b.height + (theWindow.isMaximized() ? " (maximised)" : "");
    }
  } catch {}

  let notifDesc = "supported";
  try {
    const { Notification } = require("electron");
    notifDesc = Notification && Notification.isSupported() ? "supported" : "unsupported";
  } catch {}

  let bgAlive = true;
  try {
    await thread.call("builtLangs");
  } catch {
    bgAlive = false;
  }

  return {
    version: app.getVersion() || require("../package.json").version || "",
    electron: process.versions.electron || "",
    windows: process.platform === "win32" ? "Windows " + os.release() : os.type() + " " + os.release(),
    libraryFolder: root,
    dataFolder: path.dirname(storeAt()),
    openCatalogs: openCats,
    teamsCount,
    teammatesCount,
    keyPrint,
    enginePin: engPin,
    spelling: spellingLangs,
    window: winDesc,
    notifications: notifDesc,
    localMemory: memUsed,
    lastStart: "not recorded",
    lastCrash: "not recorded",
    health: {
      library: libPresent ? "present" : "missing",
      catCount,
      signingKey: !signPresent ? "none" : "present",
      relay: serversAnswered === null ? "" : serversAnswered ? "reachable" : "out-of-reach",
      background: bgAlive ? "running" : "stopped",
      lastStart: "not recorded",
      lastCrash: "not recorded",
    },
  };
}));

/* RESET DEFAULTS (folded with Clear local memory, with Undo): puts every setting back as it ships and clears tabs,
   tour, key nudge and Opened recently. Catalogs, the signing key, the licence and AI service stay. */
let lastResetStore = null;
let lastResetLogin = false;
async function resetDefaults() {
  const cur = readStore();
  const was = {};
  RESET_WHITELIST.forEach((k) => { if (k in cur) was[k] = JSON.parse(JSON.stringify(cur[k])); });
  const next = Object.assign({}, cur);
  RESET_WHITELIST.forEach((k) => { delete next[k]; });
  const recentCleared = new Date().toISOString();
  next.recentCleared = recentCleared;
  if (writeStore(next) === false) await notKept();
  /* The tabs closed, so the pointed-at catalogs they held are let go, as closing each tab would. */
  holdTabs(cur.tabs, null);
  lastResetStore = was;
  nativeTheme.themeSource = "system";
  setQuitOnClose(false);
  /* Starting with the system is the system's own record, not the settings file's: Undo puts it back as it was. */
  lastResetLogin = !!loginItemStateNow().openAtLogin;
  try { loginItemTo(false); } catch {}
  rebuildTrayMenu();
  updateJumpList();
  sizeApplyAll(null); /* plant:size-reset */
  return {
    reset: true,
    recentCleared,
    size: sizeNow(),
    theme: "system",
    lang: recoveryLang(),
    prefs: prefsNow(),
    quitOnClose: false,
    loginItem: loginItemStateNow(),
    notifications: notificationStateNow(),
  };
}

async function undoResetDefaults() {
  if (!lastResetStore) return { undone: false };
  const restored = readStore();
  RESET_WHITELIST.forEach((k) => { delete restored[k]; });
  Object.assign(restored, lastResetStore);
  if (writeStore(restored) === false) throw (await refusal()).refuse("Studio's settings file could not be written, so nothing was restored.");
  holdTabs(null, restored.tabs);
  lastResetStore = null;
  if (restored.theme) {
    nativeTheme.themeSource = (restored.theme === "light" || restored.theme === "dark") ? restored.theme : "system";
  } else {
    nativeTheme.themeSource = "system";
  }
  setQuitOnClose(!!restored.quitOnClose);
  if (lastResetLogin) try { loginItemTo(true); } catch {} /* plant:reset-undo-login */
  lastResetLogin = false;
  rebuildTrayMenu();
  updateJumpList();
  sizeApplyAll(null);
  return { undone: true, store: restored, loginItem: loginItemStateNow() };
}

answer("studio:reset-defaults", async () => guard(async () => resetDefaults()));
answer("studio:reset-defaults-undo", async () => guard(async () => undoResetDefaults()));

/* PREFERENCES (board 965, run S3). Updates preferences in the store and returns current state. */
answer("studio:prefs", async (e, patch) => guard(async () => {
  if (patch && typeof patch === "object") {
    const s = readStore();
    if (typeof patch.animations === "boolean") { s.animations = patch.animations; }
    if (patch.density === "comfortable" || patch.density === "compact") { s.density = patch.density; }
    s.prefs = prefsNow();
    await keepStore(s);
  }
  return ok({ prefs: prefsNow() });
}));

/* KEYBOARD SHORTCUTS (board 965, run S4b). Stored chord overrides in studio.json. */
/* THE PAGE'S STORED SHORTCUTS, REBUILT FROM THEIR SHAPE ALONE (board 965, S4b): an own key naming a shortcut (its id) holding a chord of two short strings and four flags, as ui/keys.js keeps them. Anything else, an array
   or a value with its own toString among them, is dropped, so nothing the page sends reaches the store as sent (ipc-coerce). */
function shortcutsFrom(raw) {
  const out = {};
  if (!raw || typeof raw !== "object" || Array.isArray(raw) || Object.getPrototypeOf(raw) !== Object.prototype) return out;
  const str = (v) => (typeof v === "string" && v.length <= 40 ? v : "");
  for (const k of Object.keys(raw)) {
    if (!/^[A-Za-z][A-Za-z0-9-]{0,40}$/.test(k)) continue;
    const c = raw[k];
    if (!c || typeof c !== "object" || Array.isArray(c) || Object.getPrototypeOf(c) !== Object.prototype) continue;
    out[k] = { code: str(c.code), key: str(c.key), ctrl: c.ctrl ? 1 : 0, alt: c.alt ? 1 : 0, shift: c.shift ? 1 : 0, meta: c.meta ? 1 : 0 };
  }
  return out;
}
answer("studio:shortcuts", async (e, raw) => guard(async () => {
  const s = readStore();
  const kept = raw && typeof raw === "object" && !Array.isArray(raw) ? shortcutsFrom(raw) : {};
  if (Object.keys(kept).length) {
    s.shortcuts = kept;
  } else {
    delete s.shortcuts;
  }
  await keepStore(s);
  return ok({ shortcuts: shortcutsNow() });
}));

/* THE EDITORS' TYPING, KEPT IN A FILE OF ITS OWN beside studio.json (src/typing-kept.cjs), an account's work as every name in WORK_NAMES is.
   The page sends what its editors hold after each pause in the typing and as each one closes (studio:editors-kept), so Windows ending, or
   Studio ended, loses none of it. It is sealed by the vault. A write asks the rename few times: it runs while a person types, and the next
   pause tries again. */
const typingKept = Typing.typingKept({ dir: () => app.getPath("userData"), write: (at, text) => writeWhole(at, text, { mode: OWNER_ONLY, tries: 3 }), vault });
/* A WAITING IMPORT OF A TABLE NAMES ITS FILE: written only where a pick of this run answered it, and picked again when it is
   handed back, so the page can never name a file of its own to be read. */
const keptPicks = (list) => list.map((x) => (x && x.im && x.im.file && !chosen.every("import", x.im.file)
  ? Object.assign({}, x, { im: Object.assign({}, x.im, { file: "" }) }) : x)); /* plant:kept-pick */
const pickedAgain = (list) => {
  (list || []).forEach((x) => { if (x.im && typeof x.im.file === "string" && x.im.file) chosen.keep("import", x.im.file); });
  return list;
};
answer("studio:editors-kept", async (e, open) => ok({ kept: Array.isArray(open) && typingKept.put(keptPicks(open)) }));
/* What is kept for the person whose work this is, handed to their page at each start and kept until the page says what it gave back
   (studio:editors-aside), so a reload or a quit before then loses none of it. While the work here is nobody's to use, it is not handed. */
async function editorsAsideTaken() {
  typingKept.pageStarts();
  return (await worksNow()) ? pickedAgain(typingKept.handed()) : null;
}
/* What the page could not give back of the typing it was handed (ui/app.js editorsBack), by its places in the list handed, kept for a later
   start; and what its editors hold now, those given back among it, in the same write. */
answer("studio:editors-aside", async (e, due, open) => ok({ kept: Array.isArray(due) ? typingKept.given(due, Array.isArray(open) ? keptPicks(open) : []) : null }));
async function tabsNow() {
  if (!(await worksNow())) return { open: [], away: [], on: "" }; /* plant:s1b-host */
  try { return await thread.call("openTabs", confinedTabs(readStore().tabs || null)); }
  catch { return { open: [], away: [], on: "" }; }
}

/* THE CATALOGS FOLDER, ONCE FOUND, IS MISSED WHEN IT GOES: before that, Studio's own is only not made yet. Noted by a list that finds
   it and by each act that makes it. */
function noteFolder() {
  if (readStore().folderFound || !fs.existsSync(projectsRoot())) return;
  const s = readStore(); s.folderFound = true; writeStore(s); /* plant:folder-found */
}
answer("studio:projects", async () => guard(async () => {
  holdCheck(projectsRoot(), true);
  const listed = await thread.call("listProjects", projectsRoot(), listOpts());
  noteFolder();
  /* Studio's own folder, never yet found, has not gone missing: the first catalog makes it. */
  const s = readStore();
  if (listed && listed.made === false && !s.root && !s.folderFound && !testOnly("STUDIO_PROJECTS")) delete listed.made;
  /* What others write on the teams led here stands beside the leader's own catalogs, never among them; unread, it is left out of this answer alone. */
  let authored = [];
  try { authored = await authoredList(); }
  catch (err) { process.stderr.write("studio  the catalogs others write here could not be read: " + String(err && err.message || err) + "\n"); }
  return Object.assign(listed, { authored });
}));
async function authoredList() {
  if (!(await worksNow())) return [];
  return thread.call("authoredCatalogs", projectsRoot(), Object.assign(listOpts(), { teamKeys: (await teamsNow()).teamKeys, offers: offersNow ? offersNow.got : null }));
}

answer("studio:teams", async () => guard(async () => {
  const readNow = async () => thread.call("readAllTeams", withHere({
    projectsRoot: projectsRoot(), placed: placedDirs(),
    keyFile: await keyFileNow(),
    passphrase: await keySecret("open"),
    teamKeys: (await teamsNow()).teamKeys
  }));
  const read = await readNow();
  /* A team a former key leads is read under that key, so its row is as it was. */
  for (const f of formersNow()) {
    const led = new Set((await teamStore()).relayTeams(await teamsAt()).filter((w) => w.lead === f.pub).map((w) => w.team));
    const own = led.size && read && Array.isArray(read.teams) ? await asLead.run(f, readNow) : null;
    if (own && Array.isArray(own.teams)) read.teams = read.teams.map((t) => (t && led.has(t.id) ? own.teams.find((x) => x && x.id === t.id) || t : t));
  }
  /* People are counted, not computers: each teammate carries the pseudonym its desk's certificate names (personOfDesk), so the page counts
     a person's computers once in a team's count, as the Team page's rows do. A desk whose person the seat book does not know is its own. */
  const books = readSeatBooks();
  if (read && Array.isArray(read.teams)) for (const t of read.teams) {
    if (!t || !Array.isArray(t.teammates)) continue;
    for (const m of t.teammates) { const who = m && m.id ? personOfDesk(t.id, m.id, books) : ""; if (who) m.person = who; /* plant:tp-teams-person */
      const kept = who && ((readTeamPeople()[t.id] || {})[who] || {}).at; if (Number.isFinite(kept)) m.joined = kept; }
  }
  /* A stored name that is only a default for this Studio's leader is none given, so the page draws the default of today. */
  if (read && Array.isArray(read.teams)) {
    const plain = (n) => require("../src/team-default.mjs").isDefaultTeamName(n, accountFullName(), require("../src/engine.mjs").polishRules().plGenitive);
    for (const t of read.teams) if (t && t.led === true && t.name && plain(t.name)) t.name = "";
  }
  /* Each team's row says how far a move of members has come, and the leader a team left that it has moved (src/move.mjs teamView). */
  if (read && Array.isArray(read.teams)) {
    const M = await moveLib(), moves = await readMoveBook();
    for (const t of read.teams) { const v = t && t.id ? M.teamView(moves, t.id, Date.now()) : null; if (v) t.move = v; } /* plant:mv-shell-view */
  }
  return read;
}));
/* A TEAM ON THE RELAY ENDS ONLY IN STEP WITH IT: its end reaches the service and the relay deletes its files, so what another computer of
   the leader's added is read first, and nothing is owed before that. True where the team is gone at the relay, with nothing to be in step
   with; false where this computer holds the relay's file, or the relay never had the team. Anything else is refused. */
const END_OFFLINE = "The team was not ended. This computer could not connect, so Studio cannot tell whether the team still has members or a catalog. Try again once it is connected.";
const END_LAPSED = "The team was not ended. Its licence has ended, so Studio cannot check whether the team still has members or a catalog. Renew the licence and end the team then, or leave it: a team is removed 90 days after its licence ends, or 30 days after a trial ends.";
async function endGone(id) {
  const K = await teamStore(), at = await teamsAt(), Rl = await relayLib();
  const row = () => K.relayTeams(at).find((w) => w.team === id) || null, gone = () => { const w = row(); return !!w && Rl.goneFromRelay(w, Date.now()) !== null; };
  if (!row() || !row().created) return gone();
  await relaySync(false, true);
  if (gone()) return true;
  const up = await Rl.catchUpBeforeMove(relayRunner, id);
  if (up.gone === true || gone()) return true; /* plant:te-gone */
  if (RELAY_CAUGHT_UP_TEST || (up.ok === true && teamInStepNow(id))) return false; /* plant:te-in-step */
  throw (await refusal()).refuse(up.lapsed === true ? END_LAPSED : END_OFFLINE); /* plant:te-lapsed */
}
answer("studio:team-end", async (e, teamId) => guard(async () => {
  const id = String(teamId || "");
  const r = await teamAct(id, async () => thread.call("endLedTeam", id, await keyFileNow(), withHere({ refuseHeld: !(await endGone(id)) })));
  endsTell(); /* plant:te-shell */
  return r;
}));

/* THE FOLDERS AN UNINSTALL TAKES, which no catalog may stand in: the program's own, which every uninstall deletes, and Studio's data
   folder, which Remove my data deletes. "program", "data" or "". Judged as named and as the disk resolves it, so a link hides neither. */
function takenByUninstall(dir) {
  const forms = (p) => {
    let real = path.resolve(p);
    try { real = fs.realpathSync.native(p); } catch { /* not there, or not readable: judged by its name alone */ }
    return [path.resolve(p), real].map((x) => (process.platform === "win32" ? x.toLowerCase() : x));
  };
  const within = (root) => forms(root).some((r) => forms(dir).some((d) => d === r || d.startsWith(r.endsWith(path.sep) ? r : r + path.sep)));
  if (within(path.dirname(process.execPath))) return "program"; /* plant:taken-program */
  return within(app.getPath("userData")) ? "data" : ""; /* plant:taken-data */
}
const TAKEN_PROGRAM = "That folder is inside Etiuda Studio's program folder, which an uninstall deletes, so nothing was changed.";
const TAKEN_DATA = "That folder is inside Etiuda Studio's data folder, which an uninstall can delete, so nothing was changed.";
async function refuseTaken(dir) {
  const taken = takenByUninstall(dir);
  if (taken) throw (await refusal()).refuse(taken === "program" ? TAKEN_PROGRAM : TAKEN_DATA);
}

/* STUDIO_TEST_ROOT answers the pick with a folder, as STUDIO_TEST_SAVE answers the export's. A
   project's own folder lands on its parent with the project open (src/studio.mjs, rootFor). */
answer("studio:pick-root", async (e, title) => guard(async () => {
  let chosen = testOnly("STUDIO_TEST_ROOT");
  if (!chosen) {
    const win = BrowserWindow.fromWebContents(e.sender);
    const r = await pick("open", win, {
      title: String(title || ""), properties: ["openDirectory"],
    });
    if (r.canceled || !r.filePaths.length) return { root: projectsRoot(), projects: null };
    chosen = r.filePaths[0];
  }
  await refuseTaken(chosen);
  const S = await studio();
  const to = S.rootFor(chosen);
  holdCheck(to.root, true); /* a folder another Studio has is not chosen: the old one stays */
  const s = readStore(); s.root = to.root;
  if (writeStore(s) === false) { holdCheck(projectsRoot()); await notKept(); } /* the old folder stays, and its hold */
  return Object.assign(await thread.call("listProjects", to.root, listOpts()), { open: to.open });
}));

/* POINT TO THIS CATALOG'S FOLDER (the unopened tab's second act, beside the one above). The page names the catalog by what its tab remembers, the
   id and the name, and never a path; the folder is the picker's (STUDIO_TEST_POINT answers it for a gate), and it is taken only if it holds
   a catalog with that id (src/studio.mjs pointCheck, which refuses in the copywriter's words and changes nothing). A folder directly under
   the catalogs folder needs no record, the listing finds it, and drops a record an earlier pointing left; any other is written under the
   store's `placed`, the id its key, in one read and one write with nothing between, so another write to the store is never put back. A store a
   newer Studio wrote is not written over: writeStore says so and nothing is changed. Other tabs already at that folder are the page's to
   refuse (it names them in `others`, and a catalog open twice would be two tabs on one folder). */
const POINT_OPEN_TWICE = "That catalog is already open in another tab.";
const POINT_NOT_WRITTEN = "Studio's settings file comes from a newer Studio, which this one cannot write over, so nothing was changed.";
const POINT_NETWORK = "That folder is on a network share, which Studio does not open catalogs from, so nothing was changed.";
answer("studio:point-catalog", async (e, title, want) => guard(async () => {
  const w = want && typeof want === "object" ? want : {};
  const id = String(w.id == null ? "" : w.id), name = String(w.name == null ? "" : w.name);
  const others = Array.isArray(w.others) ? w.others.map((d) => String(d == null ? "" : d)) : [];
  let picked = testOnly("STUDIO_TEST_POINT");
  if (!picked) {
    const win = BrowserWindow.fromWebContents(e.sender);
    const r = await pick("open", win, { title: String(title || ""), properties: ["openDirectory"] });
    if (r.canceled || !r.filePaths.length) return { dir: null };
    picked = r.filePaths[0];
  }
  /* A SHARE IS REFUSED HERE, BEFORE ANYTHING IS READ OR WRITTEN: projectDir bars a network name while the catalogs folder is a local one, so a
     folder recorded in `placed` would be a row that never opens and a tab dropped at the next launch. */
  if (uncBarred(String(picked), path.resolve(projectsRoot()))) throw (await refusal()).refuse(POINT_NETWORK); /* plant:point-unc */
  await refuseTaken(String(picked));
  const found = await thread.call("pointCheck", picked, { id, name });
  const home = path.resolve(found.dir);
  if (others.some((d) => d && pathsSame(path.resolve(d), home))) throw (await refusal()).refuse(POINT_OPEN_TWICE);
  const s = readStore();
  const kept = Object.assign({}, placedMap());
  const inside = pathsSame(path.dirname(home), path.resolve(projectsRoot()));
  if (inside) delete kept[found.id]; else kept[found.id] = home;
  if (JSON.stringify(kept) !== JSON.stringify(placedMap())) {
    if (Object.keys(kept).length) s.placed = kept; else delete s.placed;
    if (writeStore(s) === false) throw (await refusal()).refuse(POINT_NOT_WRITTEN); /* plant:point-store */
  }
  chosen.keep("point", home); /* the folder is a pick like any other, so "Show in folder" reaches its files (mayShow) */
  return { dir: home, id: found.id, name: found.name, rev: found.rev, placed: !inside };
}));

answer("studio:open", async (e, dir) => guard(async () => {
  const other = authoredPlace(dir);
  if (other) { await authoredList(); return thread.call("openProject", other.dir, withHere({ noStamp: true })); }
  const home = projectDir(dir, false, true), owes = holdOwes; /* plant:txic-open */
  if (!pathsSame(path.dirname(home), path.resolve(projectsRoot()))) holdPlaced(home, true);
  await bringBack(home);
  /* The first open of a catalog marked to no account marks it to the one signed in (catalogMark), in the open's own write. */
  const mark = pathsSame(path.dirname(home), path.resolve(projectsRoot())) ? catalogMark() : ""; /* plant:ct-mark-open */
  const read = await thread.call("openProject", home, withHere({ noStamp: awayNow() && RootHold.needed(path.resolve(projectsRoot())), account: mark })); /* plant:hold-nostamp-shell */
  owes.delete(holdKey(home));
  return read;
}));

/* The page's Close on the line naming a replaced draft's kept file (src/studio.mjs lostRead). */
answer("studio:lost-read", async (e, dir) => guard(async () => thread.call("lostRead", projectDir(dir))));

/* THE DECLARED SET TRAVELS WITH THE NAME (board 579): a project is born in the languages the
   cover was left holding, and an absent list is the pin's own built-in pair rather than a
   literal here. The list is rebuilt from strings on this side, because what crosses the wire is
   a plain object from a page and nothing else may be trusted about it. */
answer("studio:new", async (e, name, langs, opts) => guard(async () => {
  const want = Array.isArray(langs)
    ? langs.map(l => ({ code: String((l && l.code) || ""), label: String((l && l.label) || "") }))
    : null;
  holdCheck(projectsRoot());
  const made = await thread.call("newProject", projectsRoot(), String(name || ""), want,
    { numbered: !!(opts && opts.numbered === true) });
  noteFolder();
  return made;
}));

/* THE FOLDER A NEW CATALOG WOULD BE MADE IN, asked of the verb the making itself uses and nothing written: the New catalog page
   shows it as the name is typed. */
answer("studio:new-folder", async (e, name) => guard(async () => {
  return thread.call("catalogFolder", projectsRoot(), String(name == null ? "" : name));
}));

/* THE PRACTICE CATALOG, ADDED ON ASKING (src/studio.mjs addSample): the pinned sample lands in the catalogs folder only where no
   catalog with its id stands in it, and never over a folder that does. */
answer("studio:practice-add", async () => guard(async () => {
  holdCheck(projectsRoot());
  const added = await thread.call("addSample", projectsRoot(), recoveryLang(), { list: listOpts() });
  noteFolder();
  return added;
}));

/* A FOLDER IS REMOVED ONLY DIRECTLY UNDER THE PROJECTS ROOT, where "+" makes one, and only by the verb's exact test.
   A directory that is not one Studio lists is left where it is, and the answer stays the quiet one this verb had. */
answer("studio:discard-untouched", async (e, dir) => guard(async () => {
  const home = projectPlace(dir);
  if (!home) return { removed: false };
  const id = leadStoreMade ? workStoreMade.catalogCounted(home) : "";
  const r = await thread.call("discardUntouched", home);
  if (r && r.removed && id && leadStoreMade) workStoreMade.catalogRemoved(id);
  return r;
}));

/* Draft and Checks for one Library row, after the table is on screen, and the same read for the Overview's cards. Only a catalog
   Studio lists is read. A row that names anything else is answered with nothing to fill, as a stray row was, and the path is not
   read. The answer is src/studio.mjs rowFacts: `changes`, the changes to publish; `checks`, what the Library's Findings counts, the
   findings the Review holds, never a language still awaited; `damaged`, a file Studio cannot take for the catalog. */
answer("studio:row-facts", async (e, dir) => guard(async () => {
  const home = projectPlace(dir);
  if (!home) return { changes: null, checks: null, findings: null, damaged: false };
  /* `ends`: its removal ends the offers of it to other leaders' teams. */
  return Object.assign(await thread.call("rowFacts", home), { ends: !!endsWith(home) }); /* plant:pa-removal-ends */
}));

/* THE IMPORT WIZARD'S THREE VERBS. Pick a file, plan what would happen, land it. The plan is a
   read and writes nothing at all, which is what lets the first two covers be walked back and
   forth over a changed mapping without leaving anything on the customer's disk. */
answer("studio:import-pick", async (e, title, kinds) => guard(async () => {
  /* A NATIVE FILE DIALOG CANNOT BE DRIVEN. It is the system's own window rather than the page's,
     it blocks the main process while it is up, and every read against the page hangs behind it -
     so the pick is the one step of the wizard a leg could not otherwise reach. STUDIO_TEST_FILE
     answers it with a path instead of opening it; everything after the pick is the real code,
     the real planner and the real writer. Unset on any desk but a harness's. */
  if (testOnly("STUDIO_TEST_FILE"))
    return { file: chosen.keep("import", testOnly("STUDIO_TEST_FILE")) };
  const win = BrowserWindow.fromWebContents(e.sender);
  /* EVERY FILE THE IMPORTER READS, AND THEN ALL FILES (sense pass 2026-09-22, item 20). The
     filter said CSV and listed csv, tsv and txt, so the workbook reader and the JSON exports
     were out of reach of anybody pointing and clicking, and no gate could see it because every
     gate answers this dialog with STUDIO_TEST_FILE. The reader decides a file by its bytes, not
     its name, so "All files" is safe and is the way out for an export saved under any name.
     The two names arrive from the page in the interface's language. PICKER_EXTENSIONS is read
     by tests/import-sense.mjs, which is the only way a leg reaches this dialog at all. */
  const k = kinds || {};
  const r = await pick("open", win, {
    title: String(title || ""), properties: ["openFile"],
    filters: [{ name: String(k.files || "Word, spreadsheets, text and exports"),
                extensions: PICKER_EXTENSIONS },
              { name: String(k.all || "All files"), extensions: ["*"] }],
  });
  return { file: chosen.keep("import", (r.canceled || !r.filePaths.length) ? null : r.filePaths[0]) };
}));

/* ONE DOOR FOR ANY FILE (import-no-spreadsheet-door, the Studio batch of 2026-10-12): the Projects screen's "Bring in your
   replies" opens one dialog over every file, and src/studio.mjs's bringKind says whether the file is a catalog, which the
   upgrade opens, or a pile the import wizard reads; it is kept for that door alone. STUDIO_TEST_FILE answers the dialog,
   as it does the import's. */
answer("studio:bring-pick", async (e, title, all) => guard(async () => {
  let file = testOnly("STUDIO_TEST_FILE") || null;
  if (!file) {
    const win = BrowserWindow.fromWebContents(e.sender);
    const r = await pick("open", win, { title: String(title || ""), properties: ["openFile"],
      filters: [{ name: String(all || "All files"), extensions: ["*"] }] });
    file = (r.canceled || !r.filePaths.length) ? null : r.filePaths[0];
  }
  if (!file) return { file: null, kind: "" };
  const { kind } = await thread.call("bringKind", file);
  return { file: chosen.keep(kind === "catalog" ? "v1" : "import", file), kind };
}));

/* A FILE DROPPED ON THE WINDOW COUNTS AS THE IMPORT'S PICK (board 862): the preload read its path off
   the File the drop carried, so it is a file the person chose; anything but an existing file is none. With `sort`, a catalog file is
   kept for the upgrade's door instead, and the answer says which, as studio:bring-pick's does. */
answer("studio:import-dropped", async (e, file, sort) => guard(async () => {
  const at = String(file || "");
  let isFile = false;
  try { isFile = path.isAbsolute(at) && fs.statSync(at).isFile(); } catch { isFile = false; }
  const kind = isFile && sort === true ? (await thread.call("bringKind", at)).kind : "";
  return Object.assign({ file: isFile ? chosen.keep(kind === "catalog" ? "v1" : "import", at) : null }, kind ? { kind } : {});
}));

/* A PASTE IS THE IMPORT'S PICK (board 956). The page hands its text and where the replies begin in it, with the name of the text file
   it came from. The shell writes them as one file of its own and keeps that file as the choice, the same way a picked file is kept. */
answer("studio:import-paste", async (e, text, cut, name, old) => guard(async () => {
  const wrote = await thread.call("writeCut", String(text || ""), cut && typeof cut === "object" ? cut : {}, String(name || ""), workDir(),
    chosen.every("import", old) ? String(old) : "");
  return { file: chosen.keep("import", wrote.file) };
}));

/* THE IMPORT PAGE'S CALLS: the reading of a chosen file or written paste, the replies sent, and a send taken back. A file is one
   the person chose in this run (chosen.every), since an import is kept while another file is chosen. Nothing is written by a read.
   The target `into` is empty, for a new catalog, or a catalog this Studio lists, given to the importer as its absolute path. */
answer("studio:import-read", async (e, file, choices, into) => !chosen.every("import", file)
  ? unchosen("studio:import-read", file) : guard(async () => {
  holdCheck(projectsRoot());
  return thread.call("importRead", projectsRoot(), String(file || ""), choices && typeof choices === "object" ? choices : {}, importInto(into));
}));
answer("studio:import-send", async (e, file, choices, into, fingerprint, ids, name) => !chosen.every("import", file)
  ? unchosen("studio:import-send", file) : guard(async () => {
  holdCheck(projectsRoot());
  const sent = await thread.call("importSend", projectsRoot(), String(file || ""), choices && typeof choices === "object" ? choices : {},
    importInto(into), String(fingerprint || ""), Array.isArray(ids) ? ids.map(String) : null, String(name || ""));
  noteFolder();
  return sent;
}));
answer("studio:import-unsend", async (e, dir, file) => guard(async () => {
  const home = projectDir(dir);
  return thread.call("importUnsend", home, await proposalFile(home, file, false));
}));

answer("studio:save-card", async (e, dir, id, patch, from) => guard(async () => {
  return thread.call("saveCard", projectDir(dir), String(id || ""), patch || {}, from || null);
}));

/* THE REVIEW QUEUE. Three reads and one decision, and the decision is the same call the command
   line makes with the same rules. */
const PROPOSALS_WAIT = "Taking proposals waits for sign-in.";
const FLAGS_WAIT = "Reported issues can be answered after signing in.";
answer("studio:proposals", async (e, dir) => guard(async () => {
  await signInWaits(PROPOSALS_WAIT); /* plant:f5-proposals */
  const home = reviewDir(dir);
  return thread.call("listProposals", home, withHere({ teamKeys: (await teamsNow()).teamKeys, removed: await removedFor(home), key: await keyFileNow() }));
}));

/* What waits in a catalog's Review, in parts, for the Overview's cards: the same listing the Review reads and the same wait for sign-in, and
   no stamp of opened (studio:open is not used for it). The page adds the parts up by its own rule (reviewCount). */
answer("studio:review-count", async (e, dir) => guard(async () => {
  await signInWaits(PROPOSALS_WAIT);
  const home = reviewDir(dir), removed = await removedFor(home); /* plant:txic-review */
  return thread.call("reviewCounts", home, withHere({ teamKeys: (await teamsNow()).teamKeys, removed }));
}));

answer("studio:proposal-open", async (e, dir, file, lang) => guard(async () => {
  await signInWaits(PROPOSALS_WAIT);
  const home = reviewDir(dir);
  return thread.call("openProposal", home, await proposalFile(home, file, true),
    withHere({ lang: String(lang || ""), teamKeys: (await teamsNow()).teamKeys, key: await keyFileNow() }));
}));

/* Each decided row's fingerprint as the page showed it: a plain object of strings; anything else is passed as an empty list, which
   decideProposal refuses, so no decision lands unchecked. None sent stays none. An import has no row limit, so the cap is a memory
   bound: a proposal is read only up to 64 MB (INBOX_MAX) and every row costs it more than 16 bytes, so no file holds more rows. */
const SEEN_ROWS_MAX = 4 * 1024 * 1024, SEEN_KEY_MAX = 4096, SEEN_PRINT_MAX = 128;
function shownFingerprints(seen) {
  if (seen == null) return undefined;
  if (typeof seen !== "object" || Array.isArray(seen)) return [];
  return Object.fromEntries(Object.keys(seen).slice(0, SEEN_ROWS_MAX).filter((k) => k.length <= SEEN_KEY_MAX)
    .map((k) => [k, String(seen[k]).slice(0, SEEN_PRINT_MAX)]));
}
answer("studio:proposal-decide", async (e, dir, file, decisions, from, note, seen) =>
  guard(async () => {
    await signInWaits(PROPOSALS_WAIT);
    const home = reviewDir(dir);
    return thread.call("decideProposal", home, await proposalFile(home, file, true), decisions || {},
      String(from || ""), note == null ? null : String(note), { teamKeys: (await teamsNow()).teamKeys, key: await keyFileNow(), by: accountFullName(), seen: shownFingerprints(seen) }); /* plant:decide-seen-wall */
  }));

/* One answer of Review taken back, named by what its write answered (src/studio.mjs undoAnswer). */
answer("studio:answer-undo", async (e, dir, id) => guard(async () => {
  await signInWaits(PROPOSALS_WAIT);
  return thread.call("undoAnswer", reviewDir(dir), String(id || ""), { by: accountFullName() });
}));

/* AN AGENT'S CHANGE OR FLAG PASSED ON TO THE AUTHOR OF THE CATALOG, and taken back while they have not answered: only of a catalog somebody else writes on a team
   led from here. A row is with the author only once the team's server said so; without its answer everything stays where it was. */
const PASS_SAID = {
  key: "The signing key does not open on this computer, so nothing was changed.",
  record: "The record of what was passed on could not be read, so nothing was changed.",
  unreached: "Etiuda's servers did not answer, so nothing was passed on. Try again in a moment.",
  "back-unreached": "Etiuda's servers did not answer, so this is still with the author. Try again in a moment.",
  answered: "The author has already answered, so this cannot be taken back.",
  gone: "The author no longer sends this catalog to the team, so nothing was passed on.",
  "author-ended": "The author no longer sends this catalog to the team, so nothing was passed on.",
  base: "The revision this belongs to is not on this computer, so it cannot be passed on from here.",
  changed: "This has changed since it was shown, so nothing was passed on. The current text is shown now.",
  size: "This is too large to pass on.",
  "blob-size": "This is too large to pass on.",
  not: "This cannot be passed on.",
  refused: "Etiuda's servers refused this, so nothing was passed on.",
  "back-refused": "Etiuda's servers refused this, so it is still with the author.",
  part: "Reports passed on: {N} of {M}. The others still wait here and can be passed on later.",
  "passed-full": "Etiuda's servers hold as much from this team as they can at one time, so nothing was passed on. Try again in a few days.",
  "recipient-full": "Too much already waits for this author. This can be passed on once they have answered some of it.",
};
async function passAsked(dir, act) {
  await signInWaits(PROPOSALS_WAIT);
  const at = authoredPlace(reviewDir(dir));
  if (!at || !relayRunner || typeof relayRunner.passOn !== "function") throw (await refusal()).refuse(PASS_SAID.not);
  /* Looked at again whatever came of it: a press whose answer was lost may have reached the server. */
  const r = await asTeamLead(at.team, () => act(at)).finally(() => { relaySync(); }); /* plant:pa-look-again */
  if (r && r.ok === true) return r;
  if (r && r.went) throw (await refusal()).refuse(PASS_SAID.part, { N: r.went, M: r.of }); /* plant:pa-part-went */
  throw (await refusal()).refuse((r && r.said) || PASS_SAID[r && r.reason] || PASS_SAID.refused);
}
answer("studio:pass-on", async (e, dir, pick) => guard(async () => {
  const p = pick && typeof pick === "object" ? pick : {}, home = reviewDir(dir);
  const file = p.file ? await proposalFile(home, String(p.file), true) : "";
  return passAsked(dir, (at) => relayRunner.passOn(at.team, at.catalog, file ? { file, seen: shownFingerprints(p.seen) || {} } : { card: String(p.card == null ? "" : p.card), f: (Array.isArray(p.f) ? p.f : []).slice(0, 4096).map(String) }));
}));
answer("studio:pass-back", async (e, dir, ids) => guard(async () => passAsked(dir, async (at) => {
  const r = await relayRunner.passBack(at.team, at.catalog, (Array.isArray(ids) ? ids : []).map(String).filter(offerIdOf).slice(0, 64));
  return r && !r.ok && !["answered", "key", "record"].includes(r.reason) ? { ok: false, reason: r.reason === "unreached" ? "back-unreached" : "back-refused", said: r.said } : r;
})));

answer("studio:flag-keep", async (e, dir, id) => guard(async () => {
  await signInWaits(FLAGS_WAIT);
  const home = reviewDir(dir);
  /* The page names the card and the digests of the flags it showed; a bare id is the card's alone. */
  const pick = id && typeof id === "object"
    ? { card: String(id.card == null ? "" : id.card), f: (Array.isArray(id.f) ? id.f : []).slice(0, 4096).map(String) }
    : String(id == null ? "" : id);
  return thread.call("flagKeep", home, pick,
    withHere({ teamKeys: (await teamsNow()).teamKeys, removed: await removedFor(home), by: accountFullName() }));
}));

/* AN OLD SIGNING KEY SET ASIDE (board 931 (7)): checks whether Studio holds the old key
   that signed a team file, so the handover act can be offered and signed. */
async function openOldKey(oldKeyFile) {
  const S = await signLib();
  let read = null;
  try { read = S.readKeyFile(oldKeyFile); } catch { return null; }
  if (!read) return null;
  let secret = "";
  if (read.kept !== S.OS_WRAP) secret = testOnly("STUDIO_KEY_PASSPHRASE") || "";
  else {
    try { secret = String(vault.open(Buffer.from(String(read.doc.private), "base64"))); }
    catch { secret = ""; }
  }
  try {
    const opened = S.unlockKey(read, secret);
    return opened && opened.privateKey ? { file: oldKeyFile, read, opened, secret } : null;
  } catch {
    return null;
  }
}

async function findOldKey(targetPub) {
  if (!targetPub) return null;
  const S = await signLib();
  const currentKeyPath = await keyFileNow();
  const dir = path.dirname(currentKeyPath);
  const candidates = [];
  const testOld = testOnly("STUDIO_OLD_KEY");
  if (testOld) candidates.push(testOld);

  /* plant:find-old-key-record */
  if (true) {
    try {
      const store = readStore();
      const recorded = Array.isArray(store.oldSigningKeys) ? store.oldSigningKeys : [];
      for (const entry of recorded) {
        const f = typeof entry === "string" ? entry : (entry && entry.file);
        if (f && !candidates.includes(f)) candidates.push(f);
      }
    } catch {}
  }

  const defaultOld = path.join(dir, "signing-key.old.json");
  if (!candidates.includes(defaultOld)) candidates.push(defaultOld);
  try {
    if (fs.existsSync(dir)) {
      const files = fs.readdirSync(dir);
      for (const f of files) {
        if (f.endsWith(".json") && f !== path.basename(currentKeyPath) && f !== "studio.json" && f !== "teams.json") {
          const full = path.join(dir, f);
          if (!candidates.includes(full)) candidates.push(full);
        }
      }
    }
  } catch {}

  for (const c of candidates) {
    if (path.resolve(c) === path.resolve(currentKeyPath)) continue;
    if (!fs.existsSync(c)) continue;
    try {
      const read = S.readKeyFile(c);
      if (read && read.public === targetPub) {
        const opened = await openOldKey(c);
        if (opened) return opened;
      }
    } catch {}
  }
  return null;
}

/* THE DESKS SCREEN (board 834, the sealed team). What the folder's team file says as this Studio's key judges it, with what
   this process keeps beside it: whether it holds the key for the team's epoch, and a kept copy to put back where the file has
   gone. The signing key's secret crosses once, for the one signature, and is kept nowhere. A new team's key is kept BEFORE
   the file naming the team is written, and taken out again if that write fails. */
async function withKept(facts) {
  if (!facts) return facts;
  const K = await teamStore(), at = await teamsAt();
  const kept = facts.team ? K.keptTeam(at, facts.team.id) : null;
  const relayRow = K.relayTeams(at).find((w) => (facts.folder && path.resolve(w.folder) === path.resolve(facts.folder)) || (facts.mark && w.team === facts.mark) || (facts.id && w.team === facts.id));
  if (relayRow) facts.relay = true;
  /* The team file the mirror holds, not yet on the relay: a change in it has not reached the desks (board 1013, piece 6). */
  if (relayRow && facts.team && !(await relayTeamSent(facts.team.id).catch(() => false))) facts.teamUnsent = true;
  /* plant:handover-offer */
  if (facts.file === "theirs" && facts.leadPub) {
    const oldKey = await findOldKey(facts.leadPub);
    facts.canHandover = !!oldKey;
  } else {
    facts.canHandover = false;
  }
  /* The signed-in person's own name stands beside the address only where the record was made under it. */
  if (kept && kept.made) {
    const mine = kept.made.by && kept.made.by.toLowerCase() === signInAddress().toLowerCase() ? accountFullName() : "";
    facts.made = Object.assign({}, kept.made, mine ? { name: mine } : {});
  }
  return Object.assign(facts, { keyHeld: !!kept && !!facts.team && kept.epochs.indexOf(facts.team.epoch) >= 0,
    canKeep: vault.available(), ...(noKeyring() ? { noKeyring: true } : {}), restorable: !facts.team && facts.folder ? K.teamForFolder(at, facts.folder) : null });
}
/* The Desks screen as the page reads it: the folder's team as this Studio's key judges it, with the desks asking. */
async function desksNow(dir) {
  const project = projectDir(dir);
  const tp = await teamPlaceOf(project);
  if (tp) return desksAtTeam(tp);
  /* The secret opens the lead's box for one read, so each desk's version is read from its own statistics answer (point 5). */
  const facts = await withKept(await thread.call("teamFacts", project, withHere({ key: await keyFileNow(),
    passphrase: await keySecret("open") }))); /* plant:p5-desks-secret */
  if (facts && facts.folder && facts.file === "ours" && facts.team) await armUseWatch(facts.folder);
  return withUses(project, facts);
}
/* A TEAM WITH NO CATALOG, as the Desks screen reads it: the team file at the mirror under this Studio's key, with the desks asking. No
   catalog is read, so none is in use. */
async function desksAtTeam(tp) {
  const facts = await withKept(await thread.call("teamFacts", tp.folder, withHere({ atFolder: tp.folder, key: await keyFileNow(), /* plant:tib-desks-folder */
    passphrase: await keySecret("open") })));
  if (facts && facts.folder && facts.file === "ours" && facts.team) await armUseWatch(facts.folder);
  return (await catalogUse()).attachUses(facts || {}, []);
}
/* Whether this computer holds a grant the relay will take for the key it has now: "holds", or the reason it does not
   (src/relay.mjs grantRefusal, the same judge studio:team-new uses). */
async function relayLicenceNow() {
  const Rl = await relayLib(), S = await signLib(), key = await keyFileNow();
  let lead = null;
  try { lead = S.readKeyFile(key); } catch { lead = null; }
  const no = Rl.grantRefusal(lead ? Rl.readGrant(key) : null, lead ? lead.public : null, Date.now(), relayRootsNow(), await revokedKeysNow());
  return no ? String(no.why || "") : "holds";
}
/* Where the relay team a Desks screen shows stands, from relayLapses, or null for one working inside its grant.
   relayLicence is this computer's own grant, so the page can say when the team cannot be worked from here. */
async function withLapse(facts) {
  const withLicence = Object.assign({}, facts || {}, { relayLicence: await relayLicenceNow() }); /* plant:h2-grant */
  const shownTeam = withLicence.team && typeof withLicence.team.id === "string" ? withLicence.team.id : "";
  if (!withLicence.team || typeof withLicence.team.id !== "string") {
    const cur = readStore();
    const withEnd = Object.assign(withLicence, { handoverEnded: cur.handoverEnded || "", handoverDone: cur.handoverDone || "" });
    if (cur.handoverEnded || cur.handoverDone) { delete cur.handoverEnded; delete cur.handoverDone; writeStore(cur); }
    return withEnd;
  }
  withLicence.seats = await seatsShown(withLicence.team.id); /* plant:s3-desks-seats */
  withLicence.orders = (await ordersLib()).rowsOf(await readOrders(), withLicence.team.id, readTeamPeople()[withLicence.team.id], Date.now());
  /* Withdrawals the service refused as a co-administrator's (MU5), said once on this screen and then forgotten. */
  const refusedNames = adminRefusedShown();
  if (refusedNames.length) withLicence.adminRefused = refusedNames; /* plant:admin-refused-shown */
  /* What Remove of each member will do, for the confirmation to say (decision 27): only where the lead signed in, as the seats. */
  if (withLicence.seats.signedIn) withLicence.seats.removal = await removalShown(withLicence.team.id, withLicence.team.roster);
  const hit = (await relayLapses()).teams.find((t) => t.team === withLicence.team.id) || null;
  const withHit = Object.assign(withLicence, { lapse: hit }); /* plant:g2s-desks */
  const noted = (await teamStore()).relayTeams(await teamsAt()).find((t) => t.team === withLicence.team.id);
  withHit.syncNote = noted && noted.syncNote ? noted.syncNote : ""; /* plant:rs932-desks */
  withHit.licenceHeld = !!noted && noted.licenceHeld === true; /* plant:trial-held-desks */
  if (noted) {
    const K = await teamStore(), at = await teamsAt(), team = withLicence.team.id;
    withHit.removalsWaiting = K.removalsOf(at, team).map((w) => ({ desk: w.desk, name: w.name || w.desk, key: w.key })); /* plant:rmo-shown */
    withHit.team = waitingShown(withHit.team, withHit.removalsWaiting); /* plant:rmo-row-shown */
    withHit.behind = teamBehindNow(team);
    const edits = K.editRows(at, team), here = (withHit.team.roster || []).map((m) => m && m.id);
    withHit.addedElsewhere = addedElsewhereOnce(team, K.removedOf(at, team), withHit.removalsWaiting.map((w) => w.desk).concat(here), edits.seen);
    withHit.addedNames = fullNamesOf(team);
    /* What two computers changed differently at once (src/relay.mjs editAgain), said once. */
    if (edits.told) { withHit.changedTwice = edits.told; K.keepEditRows(at, team, { told: null }); } /* plant:edit-told */
  }
  /* Desks an erasure took off this team (erasedStep), said once with how many. */
  const told = (await erasedLib()).leftTaken(readStore().erasedLeft, withLicence.team.id);
  if (told.count) { const was = readStore(); was.erasedLeft = told.rest; writeStore(was); withHit.erasedLeft = told.count; } /* plant:erased-told */
  /* The catalogs a handover could not sign again, by name, until each is published again. */
  withHit.unsigned = (await teamStore()).unsignedOf(await teamsAt(), withLicence.team.id).map((u) => u.name);
  const cur = readStore();
  withHit.handoverEnded = cur.handoverEnded || "";
  /* The ending of a handover a restore set going that ended after the restore replied (board 984), said once. */
  withHit.handoverDone = cur.handoverDone || "";
  if (cur.handoverEnded || cur.handoverDone) {
    delete cur.handoverEnded;
    delete cur.handoverDone;
    writeStore(cur);
  }
  return withReinvite(withHit);
}
/* THE MEMBERS ADDED ON THE LEAD'S OTHER COMPUTER that the team file standing lacks (the channel's clash record, `dropped`), said once:
   each desk the passed-over file named that the standing one does not, less those this Studio removed or is removing and those let in
   again since (`waiting`). */
function addedElsewhereOnce(team, gone, waiting, seen) {
  const ch = relayRunner && typeof relayRunner.channel === "function" ? relayRunner.channel(team) : null;
  const prog = ch && ch.program;
  if (!prog || typeof prog.rootClash !== "function") return [];
  const clash = prog.rootClash().find((c) => c && c.path === "etiuda-team.json");
  /* Only those the passed-over side added since the file both computers held (`added`): a member the standing side took off is no
     one waiting to be admitted again (the test architect's finding 1). A record without it says nothing. */
  if (!clash || !Array.isArray(clash.added) || clash.at !== seen) return []; /* not before the change is made again (editAgain) */
  const out = clash.added.filter((d) => !Object.prototype.hasOwnProperty.call(gone || {}, d) && (waiting || []).indexOf(d) < 0); /* plant:rmo-added-only */
  if (typeof prog.rootClashSeen === "function") prog.rootClashSeen("etiuda-team.json");
  return out;
}

/* THE DESKS A HANDOVER FOR A KEY IN OTHER HANDS LEFT BEHIND (the ruling), named on the Desks screen once
   the team's keys have changed since that handover: those admitted at the handover, still on the roster, whose own in-use file
   is not sealed under a key from that change on (src/catalog-use.mjs notTaken). Where every one has taken it, the screen says
   so once and the row is let go. */
async function withReinvite(facts) {
  const team = facts && facts.team, cur = readStore();
  const rows = cur.freshBox && typeof cur.freshBox === "object" && !Array.isArray(cur.freshBox) ? cur.freshBox : {};
  const row = team && typeof team.id === "string" && Object.prototype.hasOwnProperty.call(rows, team.id) ? rows[team.id] : null;
  if (!row || facts.file !== "ours" || !facts.folder || !(Number(team.epoch) > Number(row.epoch))) return facts; /* plant:lb-moved */
  const Use = await catalogUse();
  let names = null;
  try {
    names = Use.notTaken({ folder: facts.folder, desks: row.desks, roster: team.roster, epoch: Number(row.epoch) + 1,
      teamKeys: (await teamsNow()).teamKeys });
  } catch (err) {
    process.stderr.write("studio  the desks behind a key change could not be read: " + String(err && err.message || err) + "\n");
    return facts;
  }
  if (names.length) return Object.assign(facts, { reinvite: { names } });
  const rest = Object.assign({}, rows);
  delete rest[team.id];
  writeStore(Object.assign({}, readStore(), { freshBox: rest }));
  return Object.assign(facts, { reinvite: { none: true } });
}
answer("studio:desks", async (e, dir) => guard(async () => withLapse(await desksFor(projectDir(dir)))));
async function desksFor(project) {
  const ofTeam = !!(await teamPlaceOf(projectDir(project)));
  if (!ofTeam) await bringBack(project); /* a team with no catalog has no project to bring back */
  const facts = await desksNow(project);
  /* THE SIGNING KEY TO BE RESTORED HERE (the ruling, the restore route): a project sealed to a
     relay team, on a computer whose signing key does not open (its backup copy put in the key's place, not restored), follows the
     team only once the key is restored; the restore asks the backup's passphrase that one time, and the catch-up then runs by itself.
     The Desks screen says so. */
  if (facts && !ofTeam && await keyToRestoreFor(project)) facts.keyToRestore = true; /* plant:rmo-key-restore */
  return facts;
}

/* THE DESKS ASKING TO JOIN (board 834, step 12, S5). An admission is handed the team key from this process's teams.json and
   the signing key's secret for one call, none kept, and asks the page for nothing but the codes; the team file it writes
   becomes the kept copy only for a team whose Sealed or Plain was chosen here, since recording a choice nobody made would
   read as Plain. */
async function keepWritten(r) {
  if (!r || !r.written || !r.team) return;
  const K = await teamStore(), at = await teamsAt(), kept = K.keptTeam(at, r.team.id);
  if (kept && typeof kept.sealed === "boolean") K.chooseSealed(at, r.team.id, kept.sealed, kept.folder || r.folder, r.written);
}
/* A MEMBER LEAVES THE TEAM, FORWARD ONLY. The page names the team and the member, and confirms. The new key is kept
   here before the thread is asked to move the mirror, and handed in as nextKey, so a stop after the mirror moves still
   leaves this Studio holding the key the mirror uses. The key the thread returns is kept again, which changes nothing
   when it is that same key, and is the only keep where the thread was not given one. Without the confirm the thread
   is not asked. A computer that cannot keep the new key is refused before the epoch moves. An invitation on the
   removed entry is marked spent before this write is treated as kept, so taking that entry off the roster cannot
   open the invitation again. A write the thread refuses, or a reply that never comes back, leaves that key kept:
   the mirror may already be using it, and a retry uses the same one. */
/* Decision 29 (b), said where a lead who is not the owner presses Remove on another lead's desk; the page's removalSaid draws the
   same frame in place of the confirmation; the copywriter's words. */
const LEAD_STAYS = "This team member is a team leader. Only the licence owner can remove a team leader from the team.";
answer("studio:member-remove", async (e, dir, team, member, confirm) => guard(async () => {
  const teamKey = String(team || "") || (await teamKeyFor(dir));
  return teamAct(teamKey, async () => {
    if (confirm !== true) return { removed: false, refused: "not confirmed" };
    if (!vault.available()) {
      const R = await refusal();
      throw R.refuse(noKeyring()
        ? "A team key needs a keyring to be kept, and none is open on this computer. Installing or unlocking GNOME Keyring or KDE Wallet, then reopening Etiuda Studio, makes it available."
        : "This computer cannot keep a team key for this Windows account. Signing out of Windows and back in, then reopening Etiuda Studio, may clear this.");
    }
    /* REMOVE TAKES THE PERSON OFF THE TEAM, ON ALL THEIR COMPUTERS (decision 27 (a) and (b): "removing a signed-in desk removes its
       person, on all their computers"; the chief of staff's test, "Remove does what a lead would expect of the word, and nothing happens
       unseen"). The seat book names the pressed desk's person; every other desk on this team it names for that person is taken
       off after it, each by the removal below, and the confirmation counted them (removalShown). A desk whose person the book does
       not know goes alone. The pressed desk's removal refused leaves every desk as it was, and the refusal is the reply. After it,
       nothing that fails stops the rest (tau 2 of the review of 2026-11-22, verified A: a removal that landed with a reseal owed
       stopped the loop, and the person's next computer kept the new key): a removal whose team file landed is a removal, the roster
       read again where its reply carries none; a desk whose own removal is refused is counted and the next still taken off; and
       where any is left the reply says how many are still on the team (REMOVAL_PARTIAL), never that the person is off. Otherwise the
       reply is the last removal's, whose reseal also covers a file an earlier one left owed. */
    const project = projectDir(dir), named = String(team || "");
    /* SOMEONE ON THE TEAM WITH NO COMPUTER ON IT is named by their pseudonym, alone or among several (removeAway). */
    const rowsNamed = [].concat(member).map((m) => String(m || ""));
    if (rowsNamed.some((m) => PERSON_ID.test(m))) {
      if (await leadStays(named, rowsNamed)) throw (await refusal()).refuse(LEAD_STAYS);
      if (await adminStays(named, rowsNamed)) throw (await refusal()).refuse(licenceSaid("administrator-unnamed"));
      return await removeAway(project, named, rowsNamed);
    }
    /* SEVERAL ROWS SELECTED arrive as a list: one removal of all their computers, under one new key, together or not at all. A leader or
       an administrator among them who stays refuses the whole before anything is written. */
    if (Array.isArray(member)) {
      const pressed = Array.from(new Set(member.map((m) => String(m || "")))).filter(Boolean);
      if (!pressed.length) return { removed: false, refused: "nobody named" };
      if (await leadStays(named, pressed)) throw (await refusal()).refuse(LEAD_STAYS);
      if (await adminStays(named, pressed)) throw (await refusal()).refuse(licenceSaid("administrator-unnamed"));
      return await removeDeskNow(project, named, Array.from(new Set(pressed.concat(...pressed.map((d) => desksOfPerson(named, d))))));
    }
    const first = String(member || "");
    /* A LEAD STAYS (decision 29 (b)): a Studio that is not the licence's owner takes no other lead off the team, and sends nothing;
       the page says so in place of the confirmation, and this refusal holds where the page's facts were older. */
    if (await leadStays(named, first)) throw (await refusal()).refuse(LEAD_STAYS);
    /* AN ADMINISTRATOR STAYS (MU5): a Studio that is not the owner takes no co-administrator off the team, and sends nothing; the page says
       so in place of the confirmation, and this refusal holds where the page's facts were older. */
    if (await adminStays(named, first)) { /* plant:admin-stays-shell */
      const NAME = await deskNameOf(dir, first);
      throw (await refusal()).refuse(licenceSaid(NAME ? "administrator" : "administrator-unnamed"), NAME ? { NAME } : {});
    }
    const others = desksOfPerson(named, first);
    let reply = await removeDeskNow(project, named, first);
    /* The pressed desk's removal waits (removals that survive): each of the person's other desks is put to wait with it, by the
       same removal, and the reply stays the waiting one. One that the relay lets through meanwhile is simply made. */
    if (reply && reply.pending) {
      for (const other of others) {
        try { await removeDeskNow(project, named, other); } catch { /* the waiting removal is kept; the pass applies it later */ }
      }
      return others.length ? await removalWaits(project, named, first) : reply; /* plant:rmo-person-waits */
    }
    if (!reply || !reply.removed) return reply;
    const gone = [first], stillOn = [];
    let refused = null;
    for (const other of others) {
      if (!(await deskStillOn(project, named, other, reply))) continue;
      let r = null;
      try { r = await removeDeskNow(project, named, other); }
      catch (err) { refused = refused || err; }
      if (r && r.removed) { reply = r; gone.push(other); continue; }
      stillOn.push(other); /* plant:si57r-next */
    }
    if (gone.length > 1 || stillOn.length) reply.gone = gone;
    if (stillOn.length) {
      const told = (await refusal()).refusalOf(REMOVAL_PARTIAL, { N: stillOn.length });
      Object.assign(reply, { error: String((refused && refused.message) || told.message), said: told.said, stillOn }); /* plant:si57r-said */
    }
    return reply;
  });
}));
/** Takes `rows` off team `named`: desks, and people by pseudonym who have no computer on it. The team's file and its seats are read first, so a computer that
 *  joined since the page was drawn goes with its person as any other does; where they cannot be read nothing is changed. A person with none is marked off here
 *  and in the record the leader's computers share, under an id made of the pseudonym, and the licence service is told, so nothing lets them back in by itself.
 *  The answer's `removed` is who was taken off, `pending` whose removal waits, and `unnamed` the computers left on the team whose person is not known, which may be
 *  theirs. */
async function removeAway(project, named, rows) {
  const at = await teamsAt(), K = await teamStore(), t = K.relayTeams(at).find((w) => w.team === named), secret = await keySecret();
  const file = async () => (await (await teamLib()).heldTeam(t.folder, { key: await keyFileNow() })).team;
  let held = null;
  if (t && secret && await teamCaughtUp(named)) { await seatPass(t, secret); held = await file(); }
  const books = readSeatBooks(), on = held ? held.roster.map((e) => e.desk.id) : [], known = (books[named] && books[named].desks) || {};
  if (!held || on.some((d) => !known[d])) throw (await refusal()).refuse(licenceSaid("unreached")); /* plant:away-read-first */
  const who = new Set(rows.map((m) => personNamed(named, m, books)).filter(Boolean)), here = on.filter((d) => rows.includes(d) || who.has(personOfDesk(named, d, books)));
  const away = [...who].filter((p) => rows.includes(p) && !here.some((d) => personOfDesk(named, d, books) === p));
  let reply = here.length ? await removeDeskNow(project, named, here) : null, stands = true;
  if (away.length) {
    removingNow += 1;
    try { stands = await awayOff(named, t, away); } finally { removingNow -= 1; }
    if (!stands) relaySync();
  }
  if (!reply) reply = await withLapse(await desksNow(project)) || {};
  else if (!stands) { const facts = await withLapse(await desksNow(project)) || {}; Object.assign(reply, { team: facts.team, removalsWaiting: facts.removalsWaiting }); }
  const off = [].concat(reply.removed || [], stands ? away : []), pending = [].concat(reply.pending || [], stands ? [] : away);
  Object.assign(reply, { away, removed: pending.length && !off.length ? null : off }, pending.length ? { pending } : {});
  const unnamed = away.length ? held.roster.filter((e) => !here.includes(e.desk.id) && !personOfDesk(named, e.desk.id, books)).map((e) => ({ id: e.desk.id, name: String(e.desk.name || "") })) : [];
  return unnamed.length ? Object.assign(reply, { unnamed }) : reply; /* plant:away-unnamed */
}
/** The id a person with no computer on the team is recorded and waits under. */
const awayId = (person) => "k-" + person.slice(0, 16);
/** Takes the people `away` off relay team `t`. The removal waits, and is recorded, before anything else says they are off, so one that cannot be written leaves their
 *  row and a second press. True, and it waits no more, only where the relay holds the leader's record of it; else keysAndRemovals makes it stand. */
async function awayOff(named, t, away) {
  const at = await teamsAt(), K = await teamStore(), now = Date.now(), service = wire.serviceTime(now), names = new Map((joinList.people || []).map((p) => [p.person, p.name || ""]));
  const epoch = (await rosterAsked(K, at, named)).epoch;
  K.addRemovals(at, named, away.map((p) => ({ desk: awayId(p), name: names.get(p) || "", key: p, person: p })), now, service);
  for (const p of away) K.markRemoved(at, named, { id: awayId(p), key: p }, now, epoch, {}, { service, person: p }); /* plant:away-record */
  await forgetAdmitted(named, away.map((p) => ({ id: "", name: names.get(p) || "", person: p, service })));
  const up = await publishLead(named, t.folder) && await teamWriteSettled(named).catch(() => false); /* plant:away-up-or-waiting */
  if (up) K.dropRemoval(at, named, away.map(awayId));
  let stop;
  await Promise.race([withdrawOwed(), new Promise((res) => { stop = setTimeout(res, UNPLACE_WAIT_MS); })]);
  clearTimeout(stop);
  return up;
}
/* A Remove that took some of the person's computers off the team and not all; the engineer's words, placeholder: the copywriter. */
const REMOVAL_PARTIAL = "This team member is still on the team: some of their computers could not be taken off. Still on the team: {N}. Remove tries them again.";
/** Whether desk `desk` is still on team `named`: by the last removal's roster, or where that reply carries none (a removal whose
 *  team file landed and whose reseal failed answers `team` as {id, epoch}), by the team file read again. A read that fails, or
 *  that finds another team, answers yes, so the removal is tried and its refusal counted rather than the desk passed over. */
async function deskStillOn(project, named, desk, reply) {
  const roster = reply && reply.team && Array.isArray(reply.team.roster) ? reply.team.roster : null;
  if (roster) return roster.some((m) => m && m.id === desk);
  try {
    const at = await placeFor(project), facts = await thread.call("teamFacts", at.thread, at.here({ key: await keyFileNow() }));
    if (!facts || !facts.team || facts.team.id !== named || !Array.isArray(facts.team.roster)) return true; /* plant:si57r-reread-bare */
    return facts.team.roster.some((m) => m && m.id === desk); /* plant:si57r-roster */
  } catch { return true; } /* plant:si57r-reread-fails */
}
/* A removal being made: the pass after each sync does not apply removals meanwhile (keysAndRemovals), so it never makes this one
   underneath it. */
let removingNow = 0;
async function removeDeskNow(dir, named, who, ordered, offAt) {
  removingNow += 1;
  try { return await removeDeskOnce(dir, named, who, false, ordered, offAt); }
  finally { removingNow -= 1; }
}
/** The name the team's roster gives desk `who` of the team at `dir`, or "". */
async function deskNameOf(dir, who) {
  let facts = null;
  try { const at = await placeFor(projectDir(dir)); facts = await thread.call("teamFacts", at.thread, at.here({ key: await keyFileNow() })); } catch { facts = null; }
  const row = facts && facts.team && Array.isArray(facts.team.roster) ? facts.team.roster.find((m) => m && m.id === who) : null;
  return row && typeof row.name === "string" ? row.name : "";
}
/** Takes desk `who` off team `named`, or every desk of `who` where it is a list: one key, one team file, all or none. `again` is a
 *  removal kept earlier and applied by keysAndRemovals. `ordered` is the team's own folder, where an administrator's order asks it (ordersPass): no
 *  catalog's place is read, and no intent is kept, since the order itself is read again and may have been withdrawn by then. `offAt` is then when each
 *  person was ordered off, by the service's clock: put on the team again since, they are not shut out by a removal carried out later.
 *  A team with no catalog, named by its own id, is worked on in its own folder too, and is otherwise removed from as any other. */
async function removeDeskOnce(dir, named, who, again, ordered, offAt) {
    const own = ordered || ((await teamPlaceOf(projectDir(dir))) || {}).folder || ""; /* plant:rm-bare-folder */
    const home = () => own || projectDir(dir), here = (o) => withHere(own ? Object.assign({ atFolder: own }, o) : o);
    const waits = () => (ordered ? { removed: null, pending: who } : removalWaits(dir, named, who));
    const many = Array.isArray(who), ids = many ? who : [who];
    const at = await teamsAt(), K = await teamStore(), keyFile = await keyFileNow();
    K.teamsReadable(at); /* unread, the team would be taken as one not on the relay */
    const onRelay = K.relayTeams(at).some((w) => w.team === named);
    /* The desk's row before it goes: its name is kept with a withdrawal owed, so a refusal the service answers later names the person. */
    let before = null;
    try { before = await thread.call("teamFacts", home(), here({ key: keyFile })); } catch { before = null; }
    /* The person each desk is: as the press that waits found it, or as the seat book names it now. */
    const books = readSeatBooks(), waited = again ? K.removalsOf(at, named) : [], kept = new Map(waited.map((w) => [w.desk, w.person]));
    const rows = ids.map((id) => {
      const row = before && before.team && Array.isArray(before.team.roster) ? before.team.roster.find((m) => m && m.id === id) : null;
      return { id, name: row && typeof row.name === "string" ? row.name : "", key: row && typeof row.key === "string" ? row.key : "",
        person: kept.get(id) || personOfDesk(named, id, books) };
    });
    /* A REMOVAL THAT WAITS (the ruling). On the relay the lead's intent is kept at once, and the
       epoch moves only where this Studio then holds the relay's current team file: offline, or behind, no key is made, and the
       removal waits, said on the Desks screen, until keysAndRemovals applies it on top of the newest file by itself. */
    if (onRelay && !again && !ordered) {
      const stood = await rosterAsked(K, at, named), pressed = Date.now();
      K.addRemovals(at, named, rows.map((d) => ({ desk: d.id, name: d.name, key: d.key, pub: stood.keys.get(d.id) || "", person: d.person, epoch: stood.epoch, asked: stood.asked.get(d.id) || "" })), pressed, wire.serviceTime(pressed)); /* plant:rmo-intent */
    }
    let catchUpSaid = "";
    if (onRelay) {
      try { await relayOnceLent(); }
      catch (err) { process.stderr.write("studio  the server could not be caught up before the removal: " + String(err && err.message || err) + "\n"); }
      const up = await (await relayLib()).catchUpBeforeMove(relayRunner, named); /* plant:rs-catch-shell */
      if (up && up.offline && up.said) catchUpSaid = up.said;
      let inStep = true;
      inStep = RELAY_CAUGHT_UP_TEST || (!!up && up.ok === true && teamInStepNow(named)); /* plant:rmo-in-step */
      if (!inStep) return !ordered && await removalsElsewhere(named) ? withLapse(await desksNow(dir)) : await waits();
    }
    const facts = await thread.call("teamFacts", home(), here({ key: keyFile }));
    /* Of several, one who left since the press is let go of here, and the rest are removed together. */
    const read = !!facts && !!facts.team && facts.team.id === named && Array.isArray(facts.team.roster);
    const onNow = read ? ids.filter((id) => (facts.team.roster || []).some((m) => m && m.id === id)) : [];
    const going = many && onNow.length ? onNow : ids;
    const cur = onNow.length && Number.isInteger(facts.team.epoch) ? facts.team.epoch : 0;
    /* A file that was not read says nothing of who is on it: the removal goes on waiting. */
    if (onRelay && !read) {
      if (again) throw new Error("the team's file could not be read");
      return await waits();
    }
    /* Not on the file the relay holds: nothing to remove, and nothing waits. */
    const off = cur ? ids.filter((id) => going.indexOf(id) < 0) : ids;
    if (onRelay && off.length) await removalsLetGo(named, off, facts.team.roster.map((m) => m && m.id));
    if (onRelay && !cur) return ordered ? { removed: null } : withLapse(await desksNow(dir));
    let nextKey = null;
    if (cur >= 1) {
      const held = (K.teamKeysOf(at, vault)[named] || {})[cur + 1];
      if (held) nextKey = Buffer.from(held);
      else {
        nextKey = require("node:crypto").randomBytes(32);
        K.keepTeamKey(at, vault, named, cur + 1, nextKey);
        K.markKeyPending(at, named, cur + 1); /* plant:rs920-mark */
        if (onRelay) K.markUnsent(at, named, cur + 1, true);
      }
    }
    const ask = here({ confirm: true, teamKeys: (await teamsNow()).teamKeys, teamsFile: at });
    if (nextKey) { ask.nextKey = nextKey; ask.nextEpoch = cur + 1; }
    /* The catch-up before the epoch moves (board 911) ran above, for a relay team: a file the desk stored while trusted is taken
       first. */
    /* THE SERVICE IS TOLD ONLY OF A REMOVAL THAT LANDED (the test architect's read of the relay door, D). It was told before the removal
       (their read of ff35a9e5, finding 2), so that a computer that lost the service after the removal had still told it; but a removal
       that then did not land (a team file that cannot be written, or a desk a stale page names that is no longer on the roster) had already
       taken a person who is still on the team off it at the service, unmarked, and only a Join of theirs puts them back. Now the owed mark
       is written first (forgetAdmitted, below) and the pass that sends it started at once, waited out UNPLACE_WAIT_MS at most before Remove
       answers; a computer that goes in between has the mark, and the pass at the next look sends it. On a relay team the first press is
       also a removal that may wait (the race, below): its mark is written, and the pass started, only once the relay holds the move, and a
       removal that waits is applied again by keysAndRemovals, which writes the mark when it lands. */
    let r;
    try {
      r = await thread.call("removeMember", home(), keyFile, named, many ? going : who, await keySecret(), ask);
    } catch (err) {
      /* The team file landed and a reseal is still owed (board 978). The removal is recorded below, as a removal
         that returned, and the page is told the teammate is removed. The disk's own message stays in error, so a
         reader still sees which file was locked; the sentence in said is what the cover shows. */
      /* Another computer moved the team to this removal's key number as it was written (removeMember's againIfStaleSameKey): kept as
         intent above, it waits, and keysAndRemovals makes it on top of that file. */
      if (onRelay && err && err.stale) return await waits(); /* plant:rmo-stale-waits */
      if (!(err && err.landed && err.resealOwed)) throw err;
      r = {
        error: err.message, said: err.said || null, resealOwed: err.resealOwed, removed: err.removed,
        removedDesk: err.removedDesk, removedDesks: err.removedDesks, removedFiles: err.removedFiles, removedAt: err.removedAt,
        written: err.written, teamKey: err.teamKey,
        team: err.team, folder: err.folder, epoch: err.epoch,
      };
    }
    if (r && r.written && r.team) K.clearKeyPending(at, r.team.id, Number(r.team.epoch)); /* plant:rs920-clear */
    /* When each was taken off, by the service's clock, which says when their person was put on the team: when an administrator ordered it, when
       it was pressed, as kept with one that waited, or else now that it landed. And who stays on the team by another computer, whom this removal does not take off it. */
    for (const d of rows) {
      const orderedAt = offAt && offAt.get(d.person), pressed = (waited.find((w) => w.desk === d.id) || {}).service;
      d.service = Number.isFinite(orderedAt) ? orderedAt : Number.isFinite(pressed) ? pressed : wire.serviceTime(r && r.removedAt); /* plant:off-pressed */
    }
    const stay = new Set((read ? facts.team.roster : []).map((m) => m && m.id).filter((id) => going.indexOf(id) < 0).map((id) => personOfDesk(named, id, books)).filter(Boolean));
    /* Remove undoes an admission by code (the handoff's section 6): the removed desk's person is let in by the watch no more, and
       the service's admission by name is withdrawn, not awaited (decision 22). */
    let told = null;
    /* The first press on a relay team stands only once the relay holds it (the race, below): the service is told then, not before. A
       removal applied again by keysAndRemovals, a team not on the relay, and one that landed with a reseal owed are told here. */
    const racing = onRelay && !!r && !!r.removed && !r.error && !again;
    if (r && r.removed && !racing) { /* plant:jd-shell-race */
      await forgetAdmitted(named, rows.filter((d) => going.indexOf(d.id) >= 0));
      told = withdrawOwed();
    }
    let fresh = null;
    if (r && r.teamKey) { fresh = Buffer.from(r.teamKey); delete r.teamKey; }
    if (fresh && r && r.team) (await teamStore()).keepTeamKey(at, vault, r.team.id, r.team.epoch, fresh);
    /* WHAT THE DESK SAID WHILE IT WAS TRUSTED stays its record (board 900, F2; the ruling):
       its key, the time, the new key number and the files its folder held, kept beside the team; nothing it sends after
       counts (src/removed.mjs). */
    for (const d of r && r.team ? r.removedDesks || (r.removedDesk ? [Object.assign({ files: r.removedFiles }, r.removedDesk)] : []) : []) {
      const row = rows.find((x) => x.id === d.id) || {};
      try { (await teamStore()).markRemoved(at, r.team.id, d, r.removedAt, r.team.epoch, d.files, { service: row.service, person: stay.has(row.person) ? "" : row.person, stays: stay.has(row.person) }); } /* plant:off-person-shell */
      catch (err) { process.stderr.write("studio  the removal of " + String(d.id) + " could not be recorded: " + err.message + "\n"); }
    }
    if (r) { delete r.removedDesk; delete r.removedDesks; delete r.removedFiles; delete r.removedAt; }
    await keepWritten(r);
    /* The epoch write above is signed before the removal is marked here, so the snapshot rides the next rev. */
    if (r && r.team && r.folder) await publishLead(r.team.id, r.folder);
    if (r) delete r.written;
    if (r && catchUpSaid) r.catchUpSaid = catchUpSaid; /* plant:rs-catch-hand */
    /* THE RACE (the ruling on pZeta run 7): written here, the move is done only once the relay holds it. Refused, as a fork
       is, the removal is shown waiting, never done, and keysAndRemovals applies it again at the next sync by itself. */
    if (racing) {
      let up = true;
      up = await teamWriteSettled(named).catch(() => false); /* plant:rmo-up-or-waiting */
      if (up) {
        /* What the service is owed is kept before the intent is let go of, so a stop between the two loses neither. */
        await forgetAdmitted(named, rows.filter((d) => going.indexOf(d.id) >= 0));
        K.dropRemoval(at, named, ids); /* plant:rmo-stands-drop */
        K.markUnsent(at, named, Number(r.team && r.team.epoch), false);
        told = withdrawOwed();
      }
      if (!up) {
        const waiting = K.removalsOf(at, named).map((w) => ({ desk: w.desk, name: w.name || w.desk, key: w.key }));
        Object.assign(r, { removed: null, pending: who, removalsWaiting: waiting, team: waitingShown(r.team, waiting) }); /* plant:rmo-race-null */
      }
    } else relaySync();
    /* The unplace's pass, started above, is waited on a bounded time last, once the record, the key and the publish are kept. */
    if (told && onRelay) {
      let stop;
      await Promise.race([told, new Promise((res) => { stop = setTimeout(res, UNPLACE_WAIT_MS); })]); /* plant:jd-shell-first */
      clearTimeout(stop); /* no timer is left running behind a pass that answered (tests/relay-studio.mjs reads leftovers after each leg) */
    }
    return ordered ? r : withKept(r);
}

/* WHOSE A COMPUTER WAS, SAID BY ITS OWN KNOCK: one taken off relay team `t` while nobody here knew its person, asking again and refused at the list
   read now (`knocks`, src/studio.mjs watchAdmit). The licence service is asked to take that person off this team, and the record names them from then on, so
   no other computer of theirs is let in. Not where they are on the team by another computer, nor while one on it is nobody's known: it may be theirs. */
async function knockedOff(t, knocks, secret) {
  const K = await teamStore(), at = await teamsAt();
  await seatPass(t, secret);
  const books = readSeatBooks(), on = Array.from((await rosterAsked(K, at, t.team)).asked.keys()).map((d) => personOfDesk(t.team, d, books)), off = K.removedOf(at, t.team);
  const when = (d) => (Number.isFinite(off[d].service) ? off[d].service : wire.serviceTime(off[d].at));
  const due = on.every(Boolean) ? knocks.filter((k) => off[k.desk] && when(k.desk) !== null && !off[k.desk].person && !off[k.desk].stays && on.indexOf(k.person) < 0) : []; /* plant:knock-stays */
  if (!due.length) return;
  await forgetAdmitted(t.team, due.map((k) => ({ id: "", name: "", person: k.person, service: when(k.desk) })), true);
  for (const k of due) K.markRemoved(at, t.team, { id: k.desk, key: off[k.desk].key }, off[k.desk].at, off[k.desk].epoch, {}, { person: k.person });
  await publishLead(t.team, t.folder);
  withdrawOwed();
}

/* A REMOVAL LET GO OF BECAUSE ITS DESK IS OFF THE FILE ALREADY: taken off by the lead's other computer, or by this one, which stopped, or never
   heard from the relay, before what the licence service is owed and the removal's record were written. Those are written first, the record in the
   team's file for the leader's other computers too, and only then is the removal let go of.
   `on` is every desk the file names. Not owed for a person who is on it, on this desk or another, nor for one written since the press, nor for one
   admitted here since it; a Join read since is no proof of one, as the service goes on naming a person it was never told of. With `elsewhere` the team is
   another's now (removalsElsewhere), whose file this leader writes no more, so the record is kept here alone. */
async function removalsLetGo(teamId, desks, on, elsewhere) {
  const K = await teamStore(), at = await teamsAt();
  const left = K.removalsOf(at, teamId).filter((w) => desks.indexOf(w.desk) >= 0);
  if (left.some((w) => on.indexOf(w.desk) < 0)) {
    /* The certificates read again first, so a person let in meanwhile on a computer this one has not yet seen is known. */
    const t = K.relayTeams(at).find((x) => x.team === teamId), secret = t ? await keySecret("open") : "";
    try { if (secret) await seatPass(t, secret); } catch { /* the book stands as it was */ }
    const books = readSeatBooks(), people = readTeamPeople()[teamId] || {};
    const here = new Set(on.map((d) => personOfDesk(teamId, d, books)).filter(Boolean));
    const each = left.map((w) => ({ id: w.desk, name: w.name, person: w.person || personOfDesk(teamId, w.desk, books), pressed: w.pressed, service: w.service === null ? wire.serviceTime(Date.now()) : w.service, pub: w.pub, epoch: w.epoch }));
    const owed = each.filter((d) => {
      const e = d.person && people[d.person];
      if (!d.person || on.indexOf(d.id) >= 0 || here.has(d.person)) return false;
      return !e || (Number.isFinite(e.removed) ? e.removed < d.pressed : e.via === "join" || !(e.at > d.pressed));
    });
    if (owed.length) await forgetAdmitted(teamId, owed); /* plant:rt-owed-first */
    const off = K.removedOf(at, teamId), epoch = t ? (await rosterAsked(K, at, teamId)).epoch : 0, noted = [];
    for (const d of t ? each.filter((x) => on.indexOf(x.id) < 0) : []) {
      /* One made since the press, here or on another computer, is this removal's; it is told only what it did not know. */
      const had = off[d.id] && off[d.id].epoch > d.epoch ? off[d.id] : null;
      if (!had && !d.pub) continue;
      const files = had ? {} : (await removedLib()).deskSnapshot(t.folder, d.id), stays = !!d.person && here.has(d.person);
      K.markRemoved(at, teamId, { id: d.id, key: had ? had.key : d.pub }, had ? had.at : d.pressed, had ? had.epoch : epoch, files, { service: d.service, person: stays ? "" : d.person, stays }); /* plant:let-go-record */
      noted.push(d.id);
    }
    /* Not in the team's file and not to be put there now: they wait on. */
    if (!elsewhere && noted.length && !(await bookHolds(t, noted)) && !(await publishLead(teamId, t.folder))) return; /* plant:let-go-shared */
  }
  K.dropRemoval(at, teamId, desks);
  withdrawOwed();
}

/* Whether the desk the waiting removal `w` names is on the team's file `now` (askedOn) as it was at the press: one that left and was admitted again since
   (another request, under a later key number) is not the one the press named. */
const pressStands = (now, w) => now.asked.has(w.desk) && !(w.epoch > 0 && now.epoch > w.epoch && now.asked.get(w.desk) !== w.asked); /* plant:rmo-rejoined */
/* REMOVALS WAITING ON A TEAM THAT IS ANOTHER'S NOW, or has ended: no key of this leader's moves it any more, so the licence service is told by the press's
   own time and they are let go of. Only on a settled answer (teamGone), never where the server was not reached; who is on the team still is read off the
   file read last, and where that does not read they wait. True where none waits any more. */
async function removalsElsewhere(team) {
  const K = await teamStore(), at = await teamsAt(), Rl = await relayLib(), t = K.relayTeams(at).find((x) => x.team === team);
  if (!t || !teamGone(Rl, t)) return false; /* plant:elsewhere-settled */
  const left = K.removalsOf(at, team), now = left.length ? await rosterAsked(K, at, team) : null;
  if (!now) return true;
  if (!now.epoch) return false;
  await removalsLetGo(team, left.map((w) => w.desk), Array.from(now.asked.keys()).filter((d) => !left.some((w) => w.desk === d && pressStands(now, w))), true); /* plant:elsewhere-roster */
  return true;
}
/* The same for every such team, after a sync has read how each stands. */
async function removalsOfGone() {
  const K = await teamStore(), at = await teamsAt();
  for (const t of K.relayTeams(at)) if (removingNow === 0 && K.removalsOf(at, t.team).length) await asTeamLead(t.team, () => removalsElsewhere(t.team));
}
/* Whether the project at `project` is sealed to a relay team and the signing key here does not open: a key file that is there and is
   not kept by the operating system, which this Studio cannot sign with until it is restored. */
async function keyToRestoreFor(project) {
  let p = null;
  try { p = JSON.parse(fs.readFileSync(path.join(projectDir(project), "project.json"), "utf8")); } catch { p = null; }
  if (!OnTeams.teamsOf(p).some((t) => t.relay && /^[0-9a-f]{32}$/.test(String(t.relay.rt || "")))) return false;
  const S = await signLib();
  let read = null;
  try { read = S.readKeyFile(await keyFileNow()); } catch { read = null; }
  if (!read || read.kept === S.OS_WRAP) return false;
  return !(await keySecret("probe"));
}
/* Whether the team's relay channel holds the relay's current team file (the pinned channel's teamInStep). A channel pinned before
   it has no such word, and a removal goes ahead there as before. */
function teamInStepNow(team) {
  const ch = relayRunner && typeof relayRunner.channel === "function" ? relayRunner.channel(team) : null;
  const prog = ch && ch.program;
  if (prog && typeof prog.teamInStep !== "function") return true;
  return !!prog && prog.teamInStep() === true;
}
/* Whether the team's mirror holds a team file this computer cannot yet use: a newer epoch's, through its own line, or one
   the relay holds that it cannot open (the pinned channel's teamBehind). */
function teamBehindNow(team) {
  const ch = relayRunner && typeof relayRunner.channel === "function" ? relayRunner.channel(team) : null;
  const prog = ch && ch.program;
  return !!prog && typeof prog.teamBehind === "function" && prog.teamBehind() === true;
}
/* A PERSON WHOSE REMOVAL WAITS STAYS IN THE MEMBER LIST SHOWN, MARKED WAITING (the word, relayed by the lead engineer
   at 13:51), on every look and in the reply, until the removal stands at the relay: until then they can still read. A row the list
   holds is marked; a desk the list written here no longer names (the race: this computer's own file, refused) is shown again from
   what the waiting removal kept. */
function waitingShown(team, waiting) {
  if (!team || !Array.isArray(team.roster) || !Array.isArray(waiting) || !waiting.length) return team;
  const by = new Map(waiting.map((w) => [w.desk, w]));
  const roster = team.roster.map((m) => (m && by.has(m.id) ? Object.assign({}, m, { waiting: true }) : m));
  for (const w of waiting) {
    if (roster.some((m) => m && m.id === w.desk)) continue;
    roster.push({ id: w.desk, name: w.name || w.desk, own: "", rosterName: null, said: "", invite: "", key: w.key || "", admitted: true,
      kind: "desk", door: "", version: "", waiting: true });
  }
  return Object.assign({}, team, { roster });
}
/* The reply to a Remove that waits: the Desks screen as it stands, with the removal among those waiting. */
async function removalWaits(dir, named, who) {
  const facts = await withLapse(await desksNow(dir));
  return Object.assign(facts || {}, { removed: null, pending: who });
}
/* The key number of relay team `team`'s file here, each desk's key, and its own request to join as that file names it: an admission afterwards
   names another. {epoch 0} where the file does not open. */
async function rosterAsked(K, at, team) {
  const t = K.relayTeams(at).find((x) => x.team === team);
  const held = t ? (await (await teamLib()).heldTeam(t.folder, { key: await keyFileNow() }).catch(() => ({ team: null }))).team : null;
  return askedOn(held);
}
function askedOn(held) {
  const on = held && Array.isArray(held.roster) ? held.roster.filter((e) => e && e.desk && e.desk.id) : [];
  return { epoch: held ? Number(held.epoch) || 0 : 0, keys: new Map(on.map((e) => [e.desk.id, String(e.desk.key || "")])), asked: new Map(on.map((e) => [e.desk.id, e.asked && e.asked.id ? String(e.asked.id) : ""])) };
}
/* THE LEAD'S OTHER COMPUTER, AND THE REMOVALS THAT WAIT (the ruling), after each sync. A team whose
   mirror holds a team file this computer has no key for, which its own line opened, takes the key from that file's
   recovery copy under the signing key, setting aside one this Studio made under the same number; the channel then opens the
   relay's own file and is in step. A team in step applies, on top of the file the relay holds, every removal still waiting, together
   as the next epoch, and lets go of each the file no longer names and each desk admitted again since its press. One pass at a time. */
let removalsBusy = false, removalFollow = 0, resealRetry = 0;
const REMOVAL_FOLLOW = 4;
async function keysAndRemovals() {
  if (removalsBusy || !relayRunner || typeof relayRunner.channel !== "function") return;
  removalsBusy = true;
  try {
    const K = await teamStore(), at = await teamsAt();
    let made = false, resealFailed = false;
    for (const t of K.relayTeams(at)) await asTeamLead(t.team, async () => {
      const ch = relayRunner.channel(t.team);
      if (!ch || !ch.program || typeof ch.program.teamInStep !== "function") return;
      if (!ch.program.teamInStep()) {
        const secret = await keySecret("open");
        if (!secret) return;
        let r = null;
        /* A fork the channel recorded (the relay's file standing over this computer's): its floor may come down to it. */
        const clash = typeof ch.program.rootClash === "function" ? ch.program.rootClash().find((c) => c && c.path === "etiuda-team.json") : null;
        const fork = !!clash && clash.kept === "team" && typeof ch.program.teamBehind === "function" && ch.program.teamBehind() === true;
        try { r = await thread.call("teamKeyFromFile", t.folder, await keyFileNow(), secret, { teamKeys: (await teamsNow()).teamKeys, fork }); } catch { r = null; }
        if (r && r.key && r.id === t.team) {
          const aside = [];
          try {
            /* A key this Studio made apart under that number is set aside. */
            if (r.aside) aside.push(r.epoch);
            for (const e of aside) K.setAsideTeamKey(at, r.id, e); /* plant:rmo-aside */
            K.keepTeamKey(at, vault, r.id, r.epoch, Buffer.from(r.key)); /* plant:rmo-key-back */
          } catch (err) { process.stderr.write("studio  the key of team " + t.team + "'s newest file could not be kept: " + String(err && err.message || err) + "\n"); return; }
          /* What went under the key set aside goes again, under the key that stands (the ruling). */
          if (typeof ch.program.resendEpoch === "function") for (const e of aside) ch.program.resendEpoch(e); /* plant:rmo-resend */
          ch.kick(); await ch.idle();
        }
      }
      /* A KEY MADE HERE AND NEVER TAKEN, MET ONCE THE TEAM IS PAST ITS NUMBER: in step, at a higher number, the relay's file there was another
         computer's, so the key here is set aside and the one that stands is looked for in the other computers' places. At its own number the
         file that stands is already settled above. */
      const unsent = K.unsentOf(at, t.team);
      const numberNow = async () => { const h = await (await teamLib()).heldTeam(t.folder, { key: await keyFileNow() }).catch(() => null); return h && h.team ? h.team.epoch : 0; };
      if (unsent.length && removingNow === 0 && ch.program.teamInStep()) {
        const top = await numberNow();
        for (const e of unsent.filter((n) => n <= top)) {
          if (e < top && K.setAsideTeamKey(at, t.team, e)) { /* plant:rmo-unsent-aside */
            if (typeof ch.program.resendEpoch === "function") ch.program.resendEpoch(e);
            Promise.resolve(leadStoreOf().retake()).catch(() => {});
          }
          K.markUnsent(at, t.team, e, false);
        }
      }
      /* WHAT A KEY SET ASIDE SEALED IS SEALED AGAIN, from the keys the store keeps aside, on every pass and not only the one that set
         the key aside (the test architect's re-read, upheld): a catalog this computer sealed under such a key is
         sealed again under the key that stands at that number, so a member holding only that key reads it and a removal's reseal
         opens it. A reseal that failed (a quit, a write refused, a folder away) is done at the next pass. It does nothing to a file
         that already opens with the standing key, so it is idempotent; it waits while a Remove is being made here. */
      if (removingNow === 0) {
        const kept = (typeof K.asideTeamKeysOf === "function" ? K.asideTeamKeysOf(at, vault) : {})[t.team] || {};
        const standing = (K.teamKeysOf(at, vault) || {})[t.team] || {};
        let resealed = 0;
        for (const e of Object.keys(kept)) { /* plant:rmo-aside-reseal */
          /* No key stands here at that number yet: it is sealed under the team file's own, which every member holds. */
          const to = standing[e] ? Number(e) : await numberNow();
          if (!standing[to]) continue;
          for (const was of kept[e]) {
            try {
              const done = await thread.call("resealAside", t.folder, t.team, Number(e), Buffer.from(was), Buffer.from(standing[to]), to);
              resealed += done && Array.isArray(done.resealed) ? done.resealed.length : 0;
            } catch (err) {
              resealFailed = true;
              process.stderr.write("studio  the catalogs sealed under team " + t.team + "'s key set aside could not be sealed again: " + String(err && err.message || err) + "\n");
            }
          }
        }
        if (resealed) { ch.kick(); await ch.idle(); }
      }
      if (removingNow === 0 && typeof relayRunner.editAgain === "function") {
        try { await relayRunner.editAgain(t.team); }
        catch (err) { process.stderr.write("studio  a change of team " + t.team + " could not be made again: " + String(err && err.message || err) + "\n"); }
      }
      if (!ch.program.teamInStep() || removingNow > 0) return;
      if (await keyMadeAgain(t, ch)) made = true;
      const every = K.removalsOf(at, t.team), noDesk = every.filter((w) => w.key && w.key === w.person).map((w) => w.desk), waiting = every.filter((w) => noDesk.indexOf(w.desk) < 0);
      if (!every.length) return;
      const held = (await (await teamLib()).heldTeam(t.folder, { key: await keyFileNow() }).catch(() => ({ team: null }))).team;
      if (!held || !Array.isArray(held.roster)) return;
      const now = askedOn(held);
      /* Of people with no computer on the team (awayOff): done once the relay holds the leader's record of them, which is written again until it is in the file. */
      if (noDesk.length) {
        try {
          if (!(await bookHolds(t, noDesk))) await publishLead(t.team, t.folder); /* plant:away-again */
          else if (await relayTeamSent(t.team)) await removalsLetGo(t.team, noDesk, Array.from(now.asked.keys()));
        } catch (err) { process.stderr.write("studio  a removal of team " + t.team + " is kept until the server holds it: " + String(err && err.message || err) + "\n"); }
      }
      if (!waiting.length) return;
      const stands = (w) => pressStands(now, w);
      const gone = waiting.filter((w) => !stands(w)).map((w) => w.desk), due = waiting.filter(stands).map((w) => w.desk);
      if (gone.length) {
        try { await removalsLetGo(t.team, gone, Array.from(now.asked.keys())); }
        catch (err) { process.stderr.write("studio  a removal of team " + t.team + " is kept until the licence service can be told of it: " + String(err && err.message || err) + "\n"); }
      }
      if (!due.length) return;
      /* Made inside this sync, from the team's own folder, whether or not a catalog is on it: no reply waits on it, and the sync's next turn
         sends it and lets the removals go. */
      try { await removeDeskOnce("", t.team, due.length > 1 ? due : due[0], true, t.folder); made = true; } /* plant:rmo-again */
      catch (err) { process.stderr.write("studio  a removal waiting for team " + t.team + " could not be made: " + String(err && err.message || err) + "\n"); }
    });
    /* SEVERAL REMOVALS WAITING (a person on several computers, several rows, or presses while offline) are applied together, in one move of
       the epoch, which the sync after it sends. A pass that made one asks for a sync more at once, and a few
       follow while any still waits, so they all stand without waiting for the team watch; never more than REMOVAL_FOLLOW in a row that
       made none, so a computer that cannot get in step stops asking. */
    if (made) removalFollow = REMOVAL_FOLLOW;
    else if (removalFollow > 0) removalFollow -= 1;
    /* A reseal refused asks for a sync more at once too, so it is tried again within seconds; never more than REMOVAL_FOLLOW in a
       row, after which the passes that come (the team watch's among them) still try it. */
    resealRetry = resealFailed ? resealRetry + 1 : 0;
    const retryNow = resealFailed && resealRetry <= REMOVAL_FOLLOW; /* plant:rmo-reseal-retry */
    if (retryNow || (removalFollow > 0 && K.relayTeams(at).some((t) => K.removalsOf(at, t.team).length))) relaySync(); /* plant:rmo-follow */
  } finally { removalsBusy = false; }
}

/* ---- auto-admit -------------------------------------------------------------------------------------------------------- */
async function tookAdmission(r) {
  if (!r || !r.team) return;
  await keepWritten(r);
  delete r.written;
}
/* FOR THE IT DEPARTMENT (sense pass finding 17): the desk's Group Policy template, filled in with the lead's key,
   saved into a folder the person picks (STUDIO_TEST_POLICY answers it), as a PolicyDefinitions folder holds it; or
   the value put on the clipboard. Studio sends nothing: the person hands either over. */
answer("studio:policy-save", async (e, dir, title) => guard(async () => {
  let folder = testOnly("STUDIO_TEST_POLICY");
  if (!folder) {
    const r = await pick("open", BrowserWindow.fromWebContents(e.sender), { title: String(title || ""),
      properties: ["openDirectory", "createDirectory"] });
    if (r.canceled || !r.filePaths.length) return { canceled: true };
    folder = r.filePaths[0];
  }
  return thread.call("savePolicy", projectDir(dir), String(folder), await keyFileNow(), withHere());
}));
answer("studio:policy-copy", async (e, dir) => guard(async () => {
  const r = await thread.call("policyValues", projectDir(dir), await keyFileNow(), withHere());
  clipboard.writeText(String(r.text));
  return { copied: true };
}));

/* THE WATCH (board 885, S2): every team this Studio leads with a folder, on the window's focus and every five minutes
   (src/team-watch.mjs WATCH_MS), and at once when the live desks watch reports a join.json, so a request is seen, and let
   in where it may be, while no screen is open. A folder whose
   stamp of stats has not moved since it was last acted on is not read. Where this Studio is signed in, the thread lets in,
   nobody present, every request at the door whose certificate names a person the team knows, and signs the team; where the
   signing key does not open (a key that needs its passphrase), nothing is let in, the screen says so, and the next run
   tries the key again before it reads anything. Otherwise the folder is only stat'ed. A folder that moved is told to the page, which reads it again if it is the one on
   the screen. One run at a time: a trigger during a run asks for one more after it, and its promise is that one's. */

const teamWatchLib = lazy("team-watch.mjs");
const watchMemo = new Map(), watchActed = new Map(), watchHeld = new Set(), watchEditions = new Map(), watchLooked = new Map();
let watchRun = null, watchMore = null;
function teamWatch(force) {
  if (relayClosed) return Promise.resolve();
  if (watchRun) { watchMore = force || watchMore || ""; return watchRun.then(() => watchRun || undefined); }
  /* The watch, and the re-arm in finally, start outside any act. A store kept here would make the
     watch's own teamAct read as nested. */
  let begin = (fn) => fn();
  begin = (fn) => activeTeamActs.exit(fn); /* plant:team-watch-exit */
  watchRun = begin(() => watchOnce(force || "")
    .catch((err) => { process.stderr.write("studio  the team watch stopped: " + String(err && err.message || err) + "\n"); })
    .finally(() => { watchRun = null; if (watchMore !== null) { const f = watchMore; watchMore = null; teamWatch(f); } else { checkWaitingSafe(); } }));
  return watchRun;
}
/* THE RESEAL A REMOVAL OR A KEY MOVE LEFT UNFINISHED (board 974, C2) is completed by the watch, never by asking the lead to
   publish: the thread's resealBehind seals each newest edition still at an older key number again at the team file's. Asked at
   start, at each look that finds the folder changed (a removal's team file lands there), and at every look while a team is in
   resealOwed, which a pass that left something keeps it in. Inside the team's act, so it never runs beside a removal or a move
   of that team. */
const resealOwed = new Set();
/* ARRIVALS GO TOGETHER in a team of GATHER_FROM computers or more, where each sending of the team's file costs every one of them a fetch.
   Whoever asks within GATHER_MS of the last letting in waits for the end of it and is let in with the others then. Any other writing of the
   team's file goes at once, and those waiting are let in behind it. Kept in memory alone: their requests stand in the mirror, so a Studio
   started again lets them in at its first look. */
const GATHER_FROM = 50, GATHER_MS = 2 * 60 * 1000, gathers = new Map();
function gatherMark(folder) {
  try { const at = fs.statSync(path.join(folder, "etiuda-team.json")); return at.mtimeMs + " " + at.size; } catch { return ""; }
}
function gatherEnd(team) {
  const g = gathers.get(team);
  if (g) clearTimeout(g.timer);
  gathers.delete(team);
}
function gatherFrom(t, computers) {
  gatherEnd(t.team);
  const ms = Number(testOnly("STUDIO_TEST_GATHER")) || GATHER_MS;
  if (computers >= GATHER_FROM) gathers.set(t.team, { folder: t.folder, until: Date.now() + ms, ms, mark: gatherMark(t.folder), timer: null }); /* plant:gather-from */
}
/* The watch's own writing of the team's file, the names of those it let in, is part of the letting in. */
function gatherWrote(team) { const g = gathers.get(team); if (g) g.mark = gatherMark(g.folder); }
/* Whether a look at team `team` leaves its door for later, a look then set for the end. */
function gatherHolds(team) {
  const g = gathers.get(team), left = g ? g.until - Date.now() : 0;
  if (!g || left <= 0 || left > g.ms || g.mark !== gatherMark(g.folder)) { gatherEnd(team); return false; }
  if (!g.timer && !relayClosed) g.timer = setTimeout(() => { teamWatch(""); }, left + 50);
  return true;
}
/* After each act on a team: where it wrote the team's file and somebody waits, they wait no longer. */
function gatherMoved(team) {
  const g = gathers.get(team);
  if (g && g.timer && g.mark !== gatherMark(g.folder)) { gatherEnd(team); void teamWatch(""); } /* plant:gather-moved */
}
/* WHOM THE LEADER IS TOLD OF in such a team: a request the last look at its door left standing, never one a look is still to let in. By team,
   the computers that asked when that look began, less those it let in; a team no look has reached since Studio started has none. */
const doorLeft = new Map();
function doorAsking(folder) {
  const at = path.join(folder, "desks");
  try { return fs.readdirSync(at).filter((id) => fs.existsSync(path.join(at, id, "join.json"))); } catch { return []; }
}
function requestHidden(team, desk) {
  /* Counted with the one asking, as gatherFrom counts the team with those let in. */
  return (Array.isArray(team.roster) ? team.roster.length : 0) + 1 >= GATHER_FROM && !(doorLeft.get(team.id) || new Set()).has(desk); /* plant:gather-quiet */
}
async function resealLed(t) {
  try {
    await teamAct(t.team, async () => {
      const r = await thread.call("resealBehind", t.folder, await keyFileNow(),
        withHere({ teamKeys: (await teamsNow()).teamKeys, skip: [] }));
      if (r && r.owed) resealOwed.add(t.team); else resealOwed.delete(t.team);
    });
  } catch (err) {
    resealOwed.add(t.team);
    process.stderr.write("studio  the team's newest editions could not be sealed again at " + t.folder + ": " + String(err && err.message || err) + "\n");
  }
}
async function watchOnce(force) { /* plant:txjl-8jlc-5 */
  await rearmUseWatches();
  /* An admission a Remove left owed at the service is withdrawn now, beside the look and not awaited by it; it only takes away, so
     it goes whether or not Studio works. Nothing else here does: a Studio that does not work admits no one and changes no team (the
     rearm above arms nothing then, for armCatalogWatches asks worksNow itself). */
  withdrawOwed();
  endsTell();
  if (!(await worksNow())) return; /* plant:s1b-watch */
  resumeWhenHeld(true); /* plant:hold-resume-look */
  /* The moves of a team's members: read for their own sake where no read of the lead's list has been, and a team made where one goes into none. */
  try { await moveRead(); await moveMakeTeams(); await movePeopleKept(await readMoveBook()); void teamsGivenKept(); } /* plant:mv-shell-read */ catch (err) { process.stderr.write("studio  the moves of team members could not be read: " + String(err && err.message || err) + "\n"); }
  /* Before any team's door is looked at. */
  try { await ordersPass(); } catch (err) { process.stderr.write("studio  an administrator's change of a team's people could not be made: " + String(err && err.message || err) + "\n"); }
  try { await moveKeptPrune(); } catch (err) { process.stderr.write("studio  the catalogs kept from a move could not be looked at: " + String(err && err.message || err) + "\n"); }
  const K = await teamStore(), W = await teamWatchLib(), at = await teamsAt();
  let secret = null;
  const moved = [];
  let under = null;
  /* The teams that waited for a read of the lead's list, now that the look set for it has come (joinRelookFor). */
  const readBack = new Set(joinRelook ? [] : joinOwed);
  /* Those teams first, the longest waiting before the others, so a busy team does not take every read that comes back. */
  const owed = Array.from(joinOwed), place = (t) => (owed.includes(t.team) ? owed.indexOf(t.team) : owed.length);
  for (const t of K.watchedTeams(at).sort((a, b) => place(a) - place(b))) await asTeamLead(t.team, async () => {
    /* The key opened for one leader's teams is not another's. */
    if (asLead.getStore() && under !== asLead.getStore().pub) { under = asLead.getStore().pub; secret = null; }
    else if (!asLead.getStore() && under) { under = null; secret = null; }
    const forced = !!force && path.resolve(String(force)) === path.resolve(t.folder);
    const key = t.team + "|" + t.folder, was = watchActed.get(key);
    const work = t.folder;
    let stamp = W.folderStamp(work, watchMemo);
    const changed = stamp !== was;
    /* A sealed team's root editions are looked at as well (W.editionStamp): a stray edition sealed at the old key number by this
       lead's other Studio is sealed again at this look. A team the lead turned to Plain here has none to seal. */
    const keptHere = K.keptTeam(at, t.team), sealedHere = !keptHere || keptHere.sealed !== false;
    const editionsNow = sealedHere ? W.editionStamp(work, watchMemo) : "";
    const editionsMoved = editionsNow !== watchEditions.get(key);
    const owedReseal = resealOwed.has(t.team), newNames = namesDue(t.team);
    if (!W.watchDue({ changed, forced, held: watchHeld.has(key), owed: owedReseal || newNames || readBack.has(t.team), editions: editionsMoved, lastAt: watchLooked.get(key), now: Date.now() })) return; /* plant:watch-idle-gate */
    watchLooked.set(key, Date.now());
    await absorbLeadFolder(t.folder);
    /* After the lead's book, so a key number this Studio has only just taken from the recovery copy is held. */
    if (changed || forced || owedReseal || editionsMoved) await resealLed(t);
    /* Read again after the reseal, so its own writes do not count as a change at the next look. */
    watchEditions.set(key, sealedHere ? W.editionStamp(work, watchMemo) : "");
    let told = (changed && was !== undefined) || forced;
    let watchDeferred = false, gathering = false, noRead = false;
    const asking = new Set(doorAsking(work));
    /* A signed-in lead's watch asks: a known person's other desk, one the lead admitted by code, or the lead's own, is let in at the door
       (watchAdmit's `known`). */
    if (offWaits(t.team)) watchDeferred = true; /* the door is held, and looked at again at the next look */
    else if (!forced && !readBack.has(t.team) && gatherHolds(t.team)) watchDeferred = gathering = true; /* plant:gather-hold */
    else if (unreadOf(readServiceState())) watchDeferred = true; /* who is signed in is not known yet */
    else if (seatRefNow()) {
      if (secret === null) secret = await keySecret();
      if (!secret) {
        if (!watchHeld.has(key)) told = true;
        watchHeld.add(key);
      } else {
        await teamAct(t.team, async () => {
          /* One folder that fails (a share gone away mid-read) is said and left until its stamp moves again; the others
             are still looked at. */
          try {
            const atNow = await teamsAt();
            /* ONE LOOK AT THE DOOR (board 1017's B; src/desk-seat.mjs doorLook): the first pass admits by the people kept without their Joins;
               only where it refuses a request is the lead's list read, its Joins kept, and a second pass made; what that still refuses is
               dropped at the relay. Each pass is the watch's own admission, with what follows a desk let in. */
            const admitOnce = async (people, named) => {
              if (offWaits(t.team)) { watchDeferred = true; return {}; } /* an "off" the read between the two passes brought */
              if (unreadOf(people)) throw unreadOf(people);
              const r = await thread.call("watchAdmit", t.folder, await keyFileNow(), secret,
                withHere({ revoked: await revokedKeysNow(), teamKeys: (await teamsNow()).teamKeys, teamsFile: atNow, people, named, self: await ownPersonNow() }));
              if (r && r.needKey) watchHeld.add(key); else watchHeld.delete(key);
              if (r && r.admitted && r.admitted.length) {
                const doors = (r.doors || []).slice(), computers = r.written && Array.isArray(r.written.roster) ? r.written.roster.length : 0;
                await tookAdmission(r);
                gatherFrom(t, computers);
                r.admitted.forEach((desk) => asking.delete(desk));
                await answerJoined(t.team, doors);
                stamp = W.folderStamp(work, watchMemo);
                told = true;
              }
              return r;
            };
            const gone = K.removedOf(atNow, t.team);
            const look = await (await deskSeatLib()).doorLook({ team: t.team, lookAt: Date.now(), people: readTeamPeople, admit: admitOnce, /* plant:jd-shell-look */
              fresh: (since) => joinedFresh(t.team, since), keep: (people, at) => joinedKept(t.team, people, at),
              drop: (refused) => dropDoorsRefused(t.team, refused), /* plant:a4-shell-drop */
              relook: () => joinRelookFor(t), asked: knocksAsked.get(t.team) || knocksAsked.set(t.team, new Map()).get(t.team),
              newer: (at) => (joinList.people && joinList.at > at ? joinList : null), stampOf: (x) => JSON.stringify([x.door, gone[x.desk] || null]), /* plant:waits-once-shell */
              knew: async (knocks) => { await knockedOff(t, knocks, secret); stamp = W.folderStamp(work, watchMemo); } });
            noRead = look.read === "wait";
            gatherWrote(t.team);
          } catch (err) {
            if (refusedRead(err)) watchDeferred = true; /* a book held for a moment: looked at again at the next look */
            process.stderr.write("studio  the team watch could not let desks in at " + t.folder + ": " + String(err && err.message || err) + "\n");
          }
        });
      }
    } else watchHeld.delete(key);   /* nothing left here that could join with nobody present */
    /* A team keeps its place among those that wait for a read only where this look found none: whoever is at its door may yet be let in. */
    if (!gathering && !noRead) joinOwed.delete(t.team);
    if (!gathering && !joinOwed.has(t.team)) doorLeft.set(t.team, asking);
    /* The desks' proofs of their persons (board 980, stage 3), at a look whose folder moved or with a name to write: one team that fails is said and left. */
    if (changed || forced || newNames) {
      if (secret === null) secret = await keySecret();
      if (secret) {
        try {
          if ((await teamAct(t.team, async () => { const r = await seatPass(t, secret); gatherWrote(t.team); return r; })) === false) watchDeferred = true;
        } catch (err) {
          process.stderr.write("studio  the desks' sign-ins could not be read at " + t.folder + ": " + String(err && err.message || err) + "\n");
        }
      }
    }
    if (!watchDeferred) watchActed.set(key, stamp);
    if (changed || forced) {
      if (secret) { try { await teamAct(t.team, () => moveTakeUp(t, secret)); } catch (err) { process.stderr.write("studio  a hand-up could not be taken up at " + t.folder + ": " + String(err && err.message || err) + "\n"); } } /* plant:mv-shell-take-call */
      try { if ((await landDue(t.folder)) === false) watchActed.delete(key); /* an answer left due is looked at again at the next look */ } catch (err) {
        process.stderr.write("studio  a catalog answer could not be landed at " + t.folder + ": " + String(err && err.message || err) + "\n");
      }
    }
    if (told) moved.push(t.folder);
  });
  const win = theWindow;
  if (win && !win.isDestroyed()) moved.forEach((f) => win.webContents.send("studio:team-moved", f));
  relaySync();
  return moved;
}

/* THE RELAY (board 900, relay slice 1, step 5). Every team this Studio leads on the relay has its mirror kept in step by the
   pinned engine's channel layer while Studio runs (src/relay.mjs relayRunner); its folder is that mirror (src/team-store.mjs
   keepRelay), where the watch above, the Desks screen and every read find it. A sync makes the lead's calls each team owes (its space, the enrolled desks, the invitations, the
   head) and keeps its channel running: with the window, after each pass of the watch (on focus, every five minutes and on
   a desk's request), and after an invitation or a removal. The signing key opens from the vault at each call of the layer
   and is kept nowhere; every call goes through src/wire.cjs alone. One sync at a time: one asked during a run runs once
   after it. */
const relayLib = lazy("relay.mjs");
const computerLib = lazy("computer-key.mjs");
async function signingPublicNow() {
  try { const k = (await signLib()).readKeyFile(await keyFileNow()); return k ? k.public : ""; } catch { return ""; }
}
/* THE PAGE IS TOLD WHEN A RENEWAL ASKS FOR THE SIGN-IN (seatRenewStep, licenceStep): it reads studio:licence again, so Account says it with no
   visit elsewhere. Nothing crosses but the signal. */
function licenceSignal() {
  const win = theWindow;
  try { if (win && !win.isDestroyed()) win.webContents.send("studio:licence-changed"); } catch { /* the page has gone */ }
}
/* THE SERVERS' READING: what the last exchange with the relay or the licence service did, true for an answer of any status, false for
   none, null before any. The door is the module's own, asked at the call, with every other member its own. */
const door = require(path.join(ROOT, "src", "wire.cjs"));
let serversAnswered = null;
const heard = (asked) => asked.then((got) => { serversAnswered = true; return got; }, (err) => { serversAnswered = false; throw err; }); /* plant:servers-heard */
const wire = Object.assign(Object.create(door), {
  relayRequest: (...a) => heard(door.relayRequest(...a)),
  licenceRequest: (...a) => heard(door.licenceRequest(...a)),
});
/* A COMPANY PROXY THAT ASKS FOR A SIGN-IN (src/wire.cjs, A COMPANY PROXY): where Chromium cannot answer a proxy with the Windows
   account, the door asks here, once per proxy, and the question goes to the page; the answer goes back to the door and is kept
   nowhere in this file, never written and never logged. The door's lines name the proxy's host and port alone. */
const proxyAsks = new Map();
let proxyAskSeq = 0;
/** The questions still open, as the page takes them: {id, host, port, again}. */
function proxyAsksOpen() {
  return [...proxyAsks].map(([id, a]) => ({ id, host: String(a.info.host || ""), port: Number(a.info.port) || 0, again: a.info.again === true }));
}
function proxyAskShow() {
  const win = theWindow;
  if (!win || win.isDestroyed()) return;
  for (const q of proxyAsksOpen()) { try { win.webContents.send("studio:proxy-ask", q); } catch { /* the page has gone */ } }
}
wire.proxyAsking((info) => new Promise((resolve) => { proxyAsks.set(++proxyAskSeq, { info: info || {}, resolve }); proxyAskShow(); }), /* plant:proxy-ask-shell */
  (line) => process.stderr.write("studio  " + line + "\n"));
/* Every question still open, asked for by the page as it loads, so one asked before the window opened, or before a reload, waits for it. */
answer("studio:proxy-asks", async () => proxyAsksOpen());
/* The page's answer by id: an empty or absent user name is "Not now", and the password goes on only with a name. */
answer("studio:proxy-answer", async (e, id, username, password) => {
  const at = typeof id === "number" && Number.isInteger(id) ? id : 0;
  const a = at ? proxyAsks.get(at) : undefined;
  if (!a) return false;
  proxyAsks.delete(at);
  const name = typeof username === "string" ? String(username) : "";
  a.resolve(name !== "" ? { username: name, password: typeof password === "string" ? String(password) : "" } : null); /* plant:proxy-answer-shell */
  return true;
});
let relayRunner = null, relayBusy = null, relayMore = false, relaySign = null, relayKeyAt = "", relayKeyPub = "";
/* Once quit has started, nothing may arm the runner again (endRelay). */
let relayClosed = false, relayEnding = null, watchTimer = null, licenceFirst = null, licenceTick = null;
/* THE ROOTS A RELAY GRANT MAY TRACE TO (board 935, slice G3): none named, so the pinned relay's own constant, the vendor's root, stands.
   A gate points the relay legs at an invented root with STUDIO_RELAY_ROOT, its public half in 64 hex; an installed Studio ignores it
   (testOnly), as it does every variable that moves a place or a trust. A development Studio started with ETIUDA_SIGNIN_LAB judges
   a grant under the lab's root, as src/licence.mjs judges a licence (src/signin-lab.cjs; null installed, read once as the door
   above loaded it). */
const SIGNIN_LAB = require(path.join(ROOT, "src", "signin-lab.cjs")).lab;
/* THE SITE'S ORIGIN THE TEAM'S ORDER PAGE SITS UNDER (board 1020): unset in every build until the site goes live, so Buy offers no order
   page there (src/buy-path.cjs buyAddress answers nowhere); a development Studio takes it from the lab file's "order", the origin the desk
   reads under the same name, and Buy adds the team page's path in Studio's language. */
let ORDER_ORIGIN = "";
if (SIGNIN_LAB && SIGNIN_LAB.order) ORDER_ORIGIN = SIGNIN_LAB.order;
const BUY = require(path.join(ROOT, "src", "buy-path.cjs"));
function relayRootsNow() {
  if (SIGNIN_LAB && SIGNIN_LAB.root) return [SIGNIN_LAB.root];
  const r = testOnly("STUDIO_RELAY_ROOT"); /* plant:g3-testonly */
  return /^[0-9a-f]{64}$/.test(r) ? [r] : undefined;
}
/* The signing key's secret as keySecret answers it, for the layer, which asks at each call and cannot wait. */
function relaySecret(file) {
  const S = relaySign;
  if (!S) return "";
  let read = null;
  try { read = S.readKeyFile(file || relayKeyAt); } catch { return ""; }
  if (!read) return "";
  if (read.kept !== S.OS_WRAP) return testOnly("STUDIO_KEY_PASSPHRASE");
  try { return String(vault.open(Buffer.from(String(read.doc.private), "base64"))); } catch { return ""; }
}

/* `askTaken`: the next sync asks again for a team marked taken (Check now). */
let relayAskTaken = false;
/* `through`: the one sync a sign-out asks for to close its doors at the relay, which only takes away, so it goes even where Studio
   no longer works. */
let relayThrough = false;
function relaySync(askTaken, through) { return lendingTo(() => relaySyncNow(askTaken, through)); }
function relaySyncNow(askTaken, through) {
  if (askTaken === true) relayAskTaken = true;
  if (through === true) relayThrough = true;
  if (relayClosed) return Promise.resolve();
  const testSync = testOnly("STUDIO_TEST_RELAY_SYNC");
  if (testSync === "empty") return Promise.resolve([]);
  if (testSync === "omit") return Promise.resolve([{ team: "t-other", ok: true }]);
  if (testSync === "none") return Promise.resolve();
  if (relayBusy) { relayMore = true; return relayBusy; }
  /* The runner and its watches start outside any act, the same way a team watch does. */
  relayBusy = activeTeamActs.exit(() => (async () => {
    let out;
    do {
      relayMore = false;
      if (relayClosed) break;
      try { out = await relayOnce(); }
      catch (err) { process.stderr.write("studio  the server could not be kept in step: " + String(err && err.message || err) + "\n"); }
    } while (relayMore && !relayClosed);
    return out;
  })().finally(() => { relayBusy = null; checkWaitingSafe(); }));
  return relayBusy;
}
function relayOnce() { return asKeyHere(relayOnceNow); }
async function relayOnceNow() {
  if (relayClosed) return;
  const through = relayThrough;
  relayThrough = false;
  if (!through && !(await worksNow())) return; /* plant:s1b-relay */
  const K = await teamStore(), at = await teamsAt();
  if (!relayRunner && !K.relayTeams(at).length) return;
  const keyAt = await keyFileNow(), keyPub = await leadPub();
  /* A key made fresh in the same place (Forget my other computers), or one taken from the person's store, starts the runner again
     under it, so no session of this run speaks for a key that is no longer here. */
  if (!relayRunner || keyAt !== relayKeyAt || keyPub !== relayKeyPub) { /* plant:runner-key-pub */
    if (relayRunner) await relayRunner.stop();
    relaySign = await signLib();
    relayKeyAt = keyAt; relayKeyPub = keyPub;
    const Rl = await relayLib();
    const both = { teamsFile: at, vault, roots: relayRootsNow(), /* plant:g3-roots */
      request: wire.relayRequest, connect: wire.relayConnect, say: (line) => { process.stderr.write("studio  " + line + "\n"); },
      onLapse: () => { lapseNudge(); },
      onSyncNote: () => { syncNoteNudge(); },
      revokedKeys: () => revokedKeysNow(),
      leadRole: () => leadRoleNow(), onSeat: (team, s) => relaySeatTold(team, s),
      /* The standing door is open to this Studio's own licence while it is signed in, and to none otherwise (board 980, A4). */
      doorRefs: () => { const ref = seatRefNow(); return ref ? [ref] : []; }, /* plant:a4-shell-door */
      offers: () => (offersNow ? offersNow.got : null), stopOffer: (id) => offerOver(id), /* plant:au-shell-offers */
      teamAct: runnerTeamAct };
    /* One runner for the key in place, and one for each former key that still leads a team, under its own grant and seat. A former key asks nothing of
       the licence service: a request under it would turn this computer back to it there. */
    relayRunner = Rl.runnersJoined(Rl.relayRunner(Object.assign({}, both, { keyFile: keyAt, secret: relaySecret,
      fetchGrant: () => licenceOnce(true),
      seat: () => leadSeatNow(), seatRenew: () => seatRenewNow(), /* plant:c1-shell-lead */
      /* The open doors, set at the licence service so a desk its licence certifies finds its team (board 980, the door-finding). */
      serviceDoors: (doors, closed) => serviceDoorsSet(doors, closed), /* plant:sd-shell */
      serves: (t) => !t.lead || !formersNow().some((f) => f.pub === t.lead) })),
    (f) => Rl.relayRunner(Object.assign({}, both, { keyFile: f.file, secret: () => relaySecret(f.file), seat: () => formerSeat(f), serves: (t) => t.lead === f.pub && t.team !== handedFetch })),
    (team) => { const w = K.relayTeams(at).find((x) => x.team === team); return w ? w.lead : ""; });
  }
  relayRunner.formers(formersNow().filter((f) => K.relayTeams(at).some((w) => w.lead === f.pub)));
  const askTaken = relayAskTaken;
  relayAskTaken = false;
  const out = await activeTeamActs.exit(async () => {
    const synced = await relayRunner.sync({ askTaken });
    if (relayRunner && typeof relayRunner.idle === "function") {
      try { await relayRunner.idle(); } catch {}
    }
    return synced;
  });
  try { await keysAndRemovals(); } /* plant:rmo-after-sync */
  catch (err) { process.stderr.write("studio  the removals waiting could not be looked at: " + String(err && err.message || err) + "\n"); }
  try { await goneAsk(); }
  catch (err) { process.stderr.write("studio  whether a team was ended could not be read: " + String(err && err.message || err) + "\n"); }
  try { await removalsOfGone(); }
  catch (err) { process.stderr.write("studio  the removals waiting on a team that is no longer this leader's are kept: " + String(err && err.message || err) + "\n"); }
  try { await handoversSent(); await replaceWaitsTell(); }
  catch (err) { process.stderr.write("studio  whether a team handed over is all sent could not be read: " + String(err && err.message || err) + "\n"); }
  if (!replacingNow()) { try { await formersLetGo(false); await formersCurrent(); } catch (err) { process.stderr.write("studio  a former key could not be let go: " + String(err && err.message || err) + "\n"); } }
  else setImmediate(() => { replaceGoes(true); });
  await owedSettled();
  teamKeysTell();
  /* What was offered and answered is asked once the sync is done and never waited for: the runner keeps each team's permissions by the last
     answer, and a new one brings a sync of its own. */
  offersBeside(false).catch((err) => { process.stderr.write("studio  the catalogs offered to other teams could not be followed: " + String(err && err.message || err) + "\n"); });
  await lapseNudge();
  return out;
}
/* Of a team gone from the relay the licence service is asked whether it ended there (team/mine), so the page says which it was. Asked
   until it answers, and then once in a run. */
const goneAsked = new Set();
async function goneAsk() {
  const K = await teamStore(), at = await teamsAt(), Rl = await relayLib();
  const rows = K.relayTeams(at).filter((w) => !w.serviceEnded && !goneAsked.has(w.team) && Rl.goneFromRelay(w, Date.now()) !== null);
  const open = rows.length && readServiceState().by === "signin" ? await leadOpen() : null;
  if (!open) return;
  const a = await (await licenceClient()).myTeams(wire.licenceRequest, open, Date.now());
  if (!a || a.ok !== true) return;
  for (const w of rows) {
    goneAsked.add(w.team);
    if (a.ended.includes(w.team)) K.markRelay(at, w.team, { serviceEnded: true }); /* plant:te-service-ended */
  }
}
/* A REVISION A TEAM HAS NOT GOT, published with no connection, not sent inside the publish's wait or kept from the team by anything else, IS OWED
   TO THAT TEAM UNTIL A SYNC HAS SENT IT: written to it where it could not be before, noted as sent once the server has it, and the page told, team
   by team (studio:publish-sent; with sent false where the sync that outran the publish's wait ended without it, or where what keeps the team
   back has changed, `why` then its row's word). Looked for after a sync only while one may be owed, from the start on. One team's fault is
   said in its row and in the log, and keeps no other from its turn. */
let owedLook = true;
async function owedSettled() {
  if (!owedLook || !relayRunner) return;
  owedLook = false;
  let wrote = false;
  try {
    const rows = (await teamStore()).relayTeams(await teamsAt()), l = await thread.call("listProjects", projectsRoot(), listOpts());
    for (const p of l && Array.isArray(l.projects) ? l.projects : []) for (const t of (p.owed && p.teams) || []) {
      if (!t.owed) continue;
      let did = { sent: "", wrote: false };
      try { did = await asTeamLead(t.team, () => owedToTeam(p, t, rows.find((x) => x.team === t.team))); }
      catch (err) {
        process.stderr.write("studio  a revision a team is owed could not be tried again: " + String(err && err.message || err) + "\n");
        if (await thread.call("publishKept", p.dir, t.team, "team")) owedTold(p.dir, t.team, "", "team"); /* plant:ct-owed-fault */
      }
      if (did.wrote) wrote = true;
      if (!did.sent) owedLook = true;
      else if (theWindow && !theWindow.isDestroyed()) theWindow.webContents.send("studio:publish-sent", { dir: p.dir, team: t.team, edition: did.sent });
    }
  } catch (err) { owedLook = true; process.stderr.write("studio  the revisions still to be sent could not be looked at: " + String(err && err.message || err) + "\n"); }
  /* What was written just now goes up with a sync of its own. */
  if (wrote) relaySync();
}
/* The page is told that a team has still not got a revision, and what its row now says of it. */
function owedTold(dir, team, edition, why) {
  if (theWindow && !theWindow.isDestroyed()) theWindow.webContents.send("studio:publish-sent", { dir, team, edition, sent: false, why });
}
/* One team's turn: {sent: the edition it is now known to have, or "", wrote}. `relay` is its row in this computer's teams, none for a team in a folder. */
async function owedToTeam(p, t, relay) {
  const at = async () => ({ onTeam: t.team, leadKey: await keyFileNow(), teamKeys: (await teamsNow()).teamKeys });
  const held = () => !!relay && !!p.fileName && relayHoldsEdition(relayRunner, relay, { ec: path.join(relay.folder, p.fileName) });
  if (held()) {
    const sent = await thread.call("owedSent", p.dir, t.team, withHere(await at()));
    if (sent) return { sent, wrote: false };
  }
  /* A Studio that has let go of the catalogs folder writes nothing into it (holdBlocks); the team waits until the folder is held again. */
  if (holdBlocks(projectsRoot())) return { sent: "", wrote: false };
  const tried = await runnerTeamAct(t.team, async () => thread.call("sendOwedTo", p.dir, withHere(await at()))); /* plant:ct-owed-again */
  const got = (tried || []).find((x) => x.team === t.team);
  if (got && got.written && !relay) return { sent: got.edition, wrote: false };
  /* Written here, and the sync that has just ended did not take it up: the server is what it waits for. */
  if (relay && got && got.there && await thread.call("publishKept", p.dir, t.team, "server")) owedTold(p.dir, t.team, "", "server");
  else if (got && got.told) owedTold(p.dir, t.team, got.edition, got.why);
  return { sent: "", wrote: !!(got && got.written) };
}
/* ---- CATALOGS ON TEAMS LED BY SOMEBODY ELSE (src/authored.mjs) ----
   The licence service keeps who offered what to which team, and what was answered. As an author, this Studio sends each such team its revisions
   itself and reads nothing of the team; as a team's leader, it signs the permission, keeps what an author sent and puts the earlier one back. */
const authoredLib = () => import("../src/authored.mjs");
const OFFERS_MS = 5 * 60 * 1000, OFFERS_LEAST_MS = 20 * 1000;
let offersNow = null, offersAt = 0, offersFresh = false, offersAsk = null, othersLook = true, othersBusy = null, madeSeen = "";
/* What came of the last try for each offer, {edition, ok, why}, for the publish that waits on it. */
const othersDid = new Map(), { OTHERS_STAY } = require("../src/on-teams.cjs");
function offersTell() { if (theWindow && !theWindow.isDestroyed()) theWindow.webContents.send("studio:offers-heard"); }
/* The offers as the service has them, asked at a sync at most each few seconds, and at once where `now`. Without an answer the last stand.
   Answers whether the last request was answered. */
function offersHeard(now) {
  if (offersAsk) return now ? offersAsk.then(() => offersHeard(false)) : offersAsk;
  if (!now && Date.now() - offersAt < OFFERS_LEAST_MS) return Promise.resolve(offersFresh);
  offersFresh = false;
  offersAsk = (async () => {
    /* Not while a sign-in runs or the keys are being replaced: a request under the key that is going would turn this computer back to it there. */
    const turning = () => relayClosed || !!signInRun || !!replacingNow(); /* plant:au-shell-turning */
    const open = !turning() && ["signin", "admin"].includes(readServiceState().by) ? await leadOpen() : null;
    if (!open || turning()) return false;
    offersAt = Date.now();
    const a = await (await licenceClient()).catalogOffers(wire.licenceRequest, open, Date.now());
    if (a && a.reason === "no-seat") invitesNone(); /* plant:invites-none */
    if (!a || a.ok !== true) return false;
    offersFresh = true;
    const was = JSON.stringify(offersNow);
    offersNow = { made: a.made, got: a.got, teams: a.teams, waiting: a.waiting, ...(a.all ? { all: a.all } : {}) };
    /* Each catalog's own list follows, read again while an offer stands, since another computer's catalog may have come in since. */
    const made = JSON.stringify(a.made);
    if ((a.made.length || made !== madeSeen) && !holdBlocks(projectsRoot())) {
      if ((await thread.call("othersHeard", projectsRoot(), a.made, listOpts())).length) othersLook = true;
      madeSeen = made;
    }
    if (JSON.stringify(offersNow) !== was) offersTell();
    return true;
  })().catch((err) => { process.stderr.write("studio  the catalogs offered to other teams could not be read: " + String(err && err.message || err) + "\n"); return offersFresh; })
    .finally(() => { offersAsk = null; });
  return offersAsk;
}
/* Asked, and what changed acted on: what teams led from here were offered by a sync, what this Studio's own catalogs are owed by a send. */
async function offersBeside(now) {
  const got = () => JSON.stringify(offersNow && offersNow.got), was = got();
  await offersHeard(now);
  if (got() !== was && (was || offersNow.got.length || await authoredHere())) relaySync(); /* plant:au-shell-again */
  if (endsOwed().length) await offersEnd();
  await othersGo();
  await passedGo();
}
/* Whether somebody else writes, or wrote, a catalog on a team led from here. */
async function authoredHere() {
  const A = await authoredLib(), K = await teamStore(), at = await teamsAt();
  return K.relayTeams(at).some((t) => A.booksOf(at, t.team).length > 0);
}
/* The same on the team watch's own beat: an author may lead no team, and one who does is asked rarely. */
async function offersTick() {
  if (relayClosed || relayBusy || Date.now() - offersAt < OFFERS_MS || !(await worksNow())) return;
  await offersBeside(true);
}
/* Every revision a team of another leader is owed, sent, each team by itself; what keeps one back is said in its row, and it is tried again. */
function othersGo() {
  if (othersBusy) return othersBusy.then(() => (othersLook ? othersGo() : undefined));
  if (!othersLook || relayClosed || !(offersNow && offersNow.made.length)) return Promise.resolve();
  othersBusy = (async () => {
    othersLook = false;
    if (holdBlocks(projectsRoot())) { othersLook = true; return; }
    const owed = await thread.call("othersOwed", projectsRoot(), listOpts());
    if (!owed.length) return;
    const A = await authoredLib(), Rl = await relayLib(), { relayKnown } = await import("../src/relay-known.mjs"), x = Rl.leadOpened(await keyFileNow(), await relaySecret());
    for (const w of owed) {
      const at = offersNow && offersNow.made.find((o) => o.offer === w.offer);
      let r = { ok: false, why: !x || !x.box ? "key" : !at || !at.rt ? "leader" : "refused" };
      if (x && x.box && at && at.rt && relayKnown(at.url)) /* plant:au-relay-known */
        r = await A.sendAuthored({ url: at.url, rt: at.rt, leads: at.leads, team: w.team, catalog: w.catalog, name: at.name, offer: w.offer, text: w.text, open: x.open, box: x.box, agree: Rl.agreeFrom(x.box),
          seat: () => leadSeatNow(), request: wire.relayRequest, clock: Date.now });
      othersDid.set(w.offer, { edition: w.edition, ok: r.ok, why: r.why || "" });
      if (!r.ok && !OTHERS_STAY.includes(r.why)) othersLook = true;
      if (await thread.call("othersSent", w.dir, w.offer, w.edition, r.ok ? "" : r.why) && theWindow && !theWindow.isDestroyed())
        theWindow.webContents.send("studio:publish-sent", { dir: w.dir, team: w.team, other: true, edition: w.edition, ...(r.ok ? {} : { sent: false, why: r.why }) });
    }
  })().catch((err) => { othersLook = true; process.stderr.write("studio  a revision could not be sent to a team of another leader: " + String(err && err.message || err) + "\n"); })
    .finally(() => { othersBusy = null; });
  return othersBusy;
}
/* WHAT THE LEADERS OF THOSE TEAMS PASSED ON TO THIS AUTHOR, asked at each such team's server at the same look, with the answers given here (src/authored-passed.mjs).
   A server that does not answer says nothing of any, so what waits here goes on waiting. */
let passedBusy = null;
/* One offer at a time, whoever asks: its answers readied, its server asked, and what came of it kept, before the next begins. So the look and an ending never
   work on one offer together, and one team's silent server holds up no other's. The records themselves are written by the thread, one call after another. */
const passedRounds = new Map(), passedEnding = new Set();
function passedRound(offer, act) {
  const mine = (passedRounds.get(offer) || Promise.resolve()).then(act);
  passedRounds.set(offer, mine.catch(() => {}));
  return mine;
}
/* One such server asked under `w` (src/studio.mjs passedDue); whether anything here changed. One that fails keeps nothing of another's back. */
async function passedAsk(w) {
  const A = await authoredLib(), Rl = await relayLib(), { relayKnown } = await import("../src/relay-known.mjs"), x = Rl.leadOpened(await keyFileNow(), await relaySecret());
  const o = offersNow.made.find((y) => y.offer === w.offer);
  if (!x || !x.box || !o || !relayKnown(o.url)) return false;
  const r = await A.passedLook({ url: o.url, rt: o.rt, leads: o.leads, team: o.team, catalog: o.catalog, offer: o.offer, open: x.open, box: x.box, seat: () => leadSeatNow(), request: wire.relayRequest, known: w.known, answers: w.answers })
    .catch((err) => { process.stderr.write("studio  what waits at team " + o.team + " for this author could not be read: " + String(err && err.message || err) + "\n"); return { ok: false }; });
  return r.ok && !holdBlocks(projectsRoot()) ? await thread.call("passedTook", w.dir, w.offer, r, { team: o.team, label: o.label, leader: o.leader }) === true : false; /* plant:pa-held */
}
/* One offer's round, as things stand now: what is decided when its turn comes, never what was read before it. `last` where the offer ends. */
async function passedOne(id, last) {
  let moved = false;
  for (const w of await thread.call("passedDue", projectsRoot(), offersNow.made, Object.assign(listOpts(), { only: [id], last }))) moved = await passedAsk(w) || w.moved || moved;
  return moved;
}
const passedCan = () => !relayClosed && !!offersNow && offersNow.made.length > 0 && !holdBlocks(projectsRoot());
const offersOf = (is) => ((offersNow && offersNow.made) || []).filter((x) => !x.ended && is(x)).map((x) => x.offer);
/* `end` ends `offers`, and what this author has decided and not sent goes before it, since nothing goes under them after: each asked by itself, and the ending
   held up five seconds at most. Where the ending fails, what was readied early and never told is dropped, so its Undo works on. */
async function passedEnds(offers, end) {
  if (!offers.length || !passedCan()) return end();
  passedEnding.add(offers);
  const each = (act) => Promise.all(offers.map((id) => passedRound(id, () => act(id)).catch((err) => { process.stderr.write("studio  what was decided under an offer that ends could not be sent: " + String(err && err.message || err) + "\n"); return false; })));
  let timer = null, over = false;
  const last = each((id) => passedOne(id, true))
    .then((l) => { over = true; if (l.some(Boolean)) offersTell(); });
  await Promise.race([last, new Promise((r) => { timer = setTimeout(r, 5000); })]);
  clearTimeout(timer);
  try { const r = await end(); passedEnding.delete(offers); return r; }
  catch (err) {
    const kept = each((id) => thread.call("passedKept", projectsRoot(), [id], listOpts())).then(() => { passedEnding.delete(offers); }); /* plant:pa-end-failed */
    if (over) await kept;
    throw err;
  }
}
function passedGo() {
  if (passedBusy) return passedBusy;
  if (!offersFresh || !passedCan()) return Promise.resolve();
  passedBusy = (async () => {
    const due = await thread.call("passedDue", projectsRoot(), offersNow.made, listOpts());
    let moved = due.some((w) => w.moved);
    /* One that ends meanwhile is asked by its ending alone. */
    for (const w of due) moved = await passedRound(w.offer, () => ([...passedEnding].some((l) => l.includes(w.offer)) ? false : passedOne(w.offer, false))) || moved; /* plant:pa-ending-own */
    if (moved) offersTell();
  })().catch((err) => { process.stderr.write("studio  what was passed on to this author could not be read: " + String(err && err.message || err) + "\n"); })
    .finally(() => { passedBusy = null; });
  return passedBusy;
}
/* An offer said to be over at the licence service, which tells the team's server; true once it has taken it. */
async function offerOver(id) {
  const open = await leadOpen(), a = open ? await (await licenceClient()).catalogStop(wire.licenceRequest, open, id, false, Date.now()) : null;
  return !!a && (a.ok === true || a.reason === "offer");
}
const OFFER_SAID = {
  unreached: "Etiuda's servers did not answer, so Studio does not know whether this was done. This page shows it once they answer again.",
  "no-seat": "This account can no longer do this on the licence. Nothing was changed.",
  team: "That team cannot be offered a catalog just now: it has no leader, or it is changing leaders. Nothing was changed.",
  "offers-full": "The limit on catalogs with teams is reached. Stop one that is no longer needed, then offer this one again.",
  offered: "This catalog is already on that team, or offered to it, from another author. Nothing was changed.",
  offer: "That offer is no longer open. Nothing was changed.",
  invite: "This invitation is no longer open. The leader who sent it can send a new one.",
  own: "This Studio already publishes that catalog to the team, so there is nothing to accept. Nothing was changed.",
  gone: "The revision to go back to does not open on this computer, so nothing was changed. Stop the catalog on the computer where it was accepted.",
  below: "This team has had a later revision under your signature, so this one cannot take its place. Put the later one back instead.",
  key: "The signing key does not open on this computer, so nothing was changed.",
};
async function offerRefused(a) {
  const why = (a && a.reason) || "unreached";
  throw Object.assign((await refusal()).refuse(OFFER_SAID[why] || (why === "fault" ? LICENCE_SAID.unavailable : LICENCE_SAID[why]) || LICENCE_SAID.refused), { offer: why }); /* plant:au-offer-refused */
}
async function offerCall(act, waits) {
  await signInWaits(waits || "Sign in to offer a catalog to a team.");
  const open = await leadOpen();
  if (!open) await offerRefused({ reason: "key" });
  const a = await act(await licenceClient(), open);
  if (!a || a.ok !== true) await offerRefused(a);
  await offersHeard(true);
  return a;
}
const offerIdOf = (v) => (/^[0-9a-f]{32}$/.test(String(v)) ? String(v) : "");
/* What the page is given: nothing of a key or a server's address. `led` is each catalog somebody else writes on a team led from here, with what it has
   now, what would go back, and how it ended where it has. */
async function offersShown() {
  const n = offersNow || { made: [], got: [], teams: [] }, A = await authoredLib(), K = await teamStore(), at = await teamsAt(), keys = (await teamsNow()).teamKeys || {}, led = [];
  for (const t of (await worksNow()) ? K.relayTeams(at) : []) for (const b of A.booksOf(at, t.team, true)) {
    const said = n.got.find((o) => o.offer === b.offer);
    if (b.done) { /* Stopped here, and the servers not told yet. */
      const h = A.standing(t.folder, b.catalog, keys[t.team]);
      led.push({ team: t.team, catalog: b.catalog, offer: b.offer, name: b.name, author: b.author, rev: h ? Number(h.doc.rev) || null : null, back: null, keep: true, ended: null, stopping: true }); /* plant:au-stopping */
      continue;
    }
    if (said ? !said.accepted && !said.ended : b.ask && !b.kept.length) continue; /* plant:au-led-accepted */
    const c = A.choices(b, A.standing(t.folder, b.catalog, keys[t.team]));
    led.push({ team: t.team, catalog: b.catalog, offer: b.offer, name: b.name, author: b.author, rev: c.now ? c.now.rev : null, back: c.back ? c.back.rev : null, keep: c.keep, ended: b.ended || null });
  }
  /* An offer of a catalog the team already has takes its place: named as the team has it, before this leader says yes. */
  const wouldReplace = (o) => {
    const t = !o.accepted && !o.ended && K.relayTeams(at).find((x) => x.team === o.team), here = t ? A.standing(t.folder, o.catalog, keys[t.team]) : null;
    return here ? { replaces: String(here.doc.name || "").trim() || o.name } : {}; /* plant:au-replaces */
  };
  const bare = (o) => { const x = Object.assign({}, o); for (const k of ["key", "box", "rt", "url", "leads"]) delete x[k]; return x; };
  return { heard: !!offersNow, made: n.made.map(bare), got: n.got.map((o) => Object.assign(bare(o), wouldReplace(o))), teams: n.teams, led, waiting: invitesShown(), ...(n.all ? { all: n.all } : {}) };
}
/* AN INVITATION TO ANOTHER TEAM that this account cannot take while it leads one: shown until it ends or is turned down, and by a bubble until its
   Close (`invitesClosed`, by the invitation's own mark, so one made again is said again). `same`: from the licence this Studio is on. */
const inviteIdOf = (w) => crypto.createHash("sha256").update(JSON.stringify([w.licence, w.from, w.team, w.until])).digest("hex").slice(0, 32);
/* The ones the service has as declined: gone at once, whatever a read begun before the Decline still brings. */
const invitesDone = new Set();
const invitesNow = () => ((offersNow && offersNow.waiting) || []).filter((w) => w.until > Date.now() && !invitesDone.has(inviteIdOf(w))); /* plant:invites-done */
/* The service says this account leads nothing here any more: none is left to show. */
function invitesNone() {
  if (!invitesNow().length) return;
  offersNow = Object.assign({}, offersNow, { waiting: [] });
  offersTell();
}
const invitesClosed = () => { const v = readStore().invitesClosed; return Array.isArray(v) ? v : []; };
function invitesShown() {
  const closed = invitesClosed(), ref = readServiceState().licenceRef;
  return invitesNow().map((w) => ({ id: inviteIdOf(w), name: w.name, label: w.label, until: w.until, owner: w.owner === true, same: w.licence === ref, closed: closed.includes(inviteIdOf(w)) }));
}
answer("studio:invite-decline", async (e, id) => guard(async () => {
  const w = invitesNow().find((x) => inviteIdOf(x) === String(id));
  if (!w) await offerRefused({ reason: "invite" });
  try {
    await offerCall(async (C, open) => {
      const a = await C.inviteDecline(wire.licenceRequest, open, w, Date.now());
      if (a && a.ok === true) invitesDone.add(inviteIdOf(w));
      return a;
    }, "Declining an invitation waits for sign-in.");
  } catch (err) {
    if (err.offer === "invite") await offersHeard(true);
    if (err.offer === "no-seat") invitesNone();
    throw err;
  }
  return offersShown();
}));
answer("studio:invite-seen", async (e, id) => guard(async () => {
  const here = invitesNow().map(inviteIdOf), kept = invitesClosed().concat(String(id)).filter((x, i, l) => here.includes(x) && l.indexOf(x) === i);
  writeStore(Object.assign({}, readStore(), { invitesClosed: kept }));
  return {};
}));
answer("studio:offers", async (e, now) => guard(async () => { if (now === true || !offersNow) await offersHeard(true); return offersShown(); }));
answer("studio:offer-make", async (e, dir, team) => guard(async () => {
  const home = projectDir(dir), p = (await thread.call("listProjects", projectsRoot(), listOpts())).projects.find((x) => path.resolve(x.dir) === path.resolve(home));
  if (!p || !p.id || !/^t-[0-9a-f]{16}$/.test(String(team))) await offerRefused({ reason: "team" });
  /* An ending still owed for this catalog is said before a new offer of it is made, so it never ends the new one. */
  if (endsOwed().some((x) => x.catalog === p.id)) { await offersEnd(); if (endsOwed().some((x) => x.catalog === p.id && x.who === endWho())) await offerRefused({ reason: "unreached" }); }
  await offerCall(async (C, open) => {
    const S = await signLib(), box = S.ensureLeadBox(S.readKeyFile(await keyFileNow()), open);
    return C.catalogOffer(wire.licenceRequest, open, { catalog: p.id, name: p.name, team: String(team), box: box.public }, Date.now());
  });
  return offersShown();
}));
answer("studio:offer-also", async (e, offer, team) => guard(async () => { await offerCall((C, open) => C.catalogOfferAlso(wire.licenceRequest, open, offerIdOf(String(offer)), String(team), Date.now())); return offersShown(); }));
answer("studio:offer-answer", async (e, offer, say) => guard(async () => {
  const id = offerIdOf(String(offer)), o = offersNow && offersNow.got.find((x) => x.offer === id), yes = say === "accept", A = await authoredLib(), at = await teamsAt();
  if (!o || o.ended) await offerRefused({ reason: "offer" });
  if (yes && (await thread.call("listProjects", projectsRoot(), listOpts())).projects.some((p) => p.id === o.catalog && (p.teams || []).some((t) => t.team === o.team))) await offerRefused({ reason: "own" }); /* plant:au-own */
  /* What this leader said yes to is kept before it is said: the permission is signed for this very key and no other the service may name later. */
  const had = A.readBook(at, o.team, o.catalog);
  if (yes) A.writeBook(at, o.team, { catalog: o.catalog, offer: id, name: o.name, author: o.author, kept: had ? had.kept : [], ask: { offer: id, catalog: o.catalog, name: o.name, key: o.key, box: o.box } }); /* plant:au-ask-kept */
  try { await offerCall((C, open) => C.catalogAnswer(wire.licenceRequest, open, id, yes ? "accept" : "decline", Date.now())); }
  catch (err) {
    /* Without an answer the yes may have been taken: it stays kept, and signs nothing until the service says the offer is accepted. */
    if (yes && !["unreached", "fault", "unavailable"].includes(err.offer)) { if (had) A.writeBook(at, o.team, had); else A.dropBook(at, o.team, o.catalog); } /* plant:au-yes-unanswered */
    throw err;
  }
  if (!yes && had && had.offer === id) A.dropBook(at, o.team, o.catalog);
  if (yes) await relaySync();
  return offersShown();
}));
/* The author stops sending to one team; the team keeps what it has until its leader says otherwise. */
answer("studio:offer-stop", async (e, offer) => guard(async () => {
  const id = offerIdOf(String(offer));
  await passedEnds(offersOf((x) => x.offer === id), () => offerCall((C, open) => C.catalogStop(wire.licenceRequest, open, id, false, Date.now()))); /* plant:pa-last-stop */
  return offersShown();
}));
/* A CATALOG REMOVED BY ITS AUTHOR IS OFFERED NO MORE: every team of another leader hears that its author has stopped, and what was passed on and waits comes
   back to its leader. What is owed is kept until the service has taken it, so a removal with no network is told at a later look: {catalog, who}. */
const endsOwed = () => (readStore().offersEnding || []).filter((x) => x && x.catalog);
const endWho = () => String(readServiceState().signinPerson || "");
/* The catalog in `home` whose offers its removal will end: "" where it is not the folder this account's catalog travels as, or nobody is signed in to end them. */
const endsWith = (home) => (leadStoreMade && endWho() ? workStoreMade.catalogCounted(home) : "");
let endingBusy = null;
function offersEnd() {
  if (endingBusy) return endingBusy;
  endingBusy = (async () => {
    for (const owed of endsOwed().filter((x) => x.who === endWho())) {
      if (!(await offersHeard(true)) || !offersNow) return;
      for (const o of offersNow.made.filter((x) => x.catalog === owed.catalog && !x.ended)) if (!(await offerOver(o.offer))) return;
      writeStore(Object.assign({}, readStore(), { offersEnding: endsOwed().filter((x) => x.catalog !== owed.catalog || x.who !== owed.who) })); /* plant:pa-ends-owed */
      await offersHeard(true);
    }
  })().catch((err) => { process.stderr.write("studio  the offer of a removed catalog could not be stopped: " + String(err && err.message || err) + "\n"); })
    .finally(() => { endingBusy = null; });
  return endingBusy;
}
/* An administrator stops that catalog on every team it was offered to. */
answer("studio:offer-stop-all", async (e, offer) => guard(async () => {
  const id = offerIdOf(String(offer)), own = ((offersNow && offersNow.made) || []).find((x) => x.offer === id);
  await passedEnds(own ? offersOf((x) => x.catalog === own.catalog) : [], () => offerCall((C, open) => C.catalogStop(wire.licenceRequest, open, id, true, Date.now())));
  return offersShown();
}));
/* The team's leader stops an author, or says what stands once one is over: `how` "back" or "keep". */
answer("studio:author-stop", async (e, team, catalog, how) => guard(async () => {
  const id = String(team);
  if (!relayRunner) await relaySync();
  if (!relayRunner || typeof relayRunner.stopAuthor !== "function") await offerRefused({ reason: "unreached" });
  const r = await asTeamLead(id, () => relayRunner.stopAuthor(id, String(catalog), how === "back" ? "back" : "keep"));
  if (!r.ok) await offerRefused(r);
  await relaySync();
  await offersHeard(true);
  offersTell();
  return Object.assign(await offersShown(), { stood: r.rev });
}));

/* A step of a team's lapse the lead has not been given yet, as the relay tells it or as its dates pass: the page is told to ask for
   it (studio:relay-lapse), and is given it there once. */
async function lapseNudge() {
  try {
    const win = theWindow;
    if (win && !win.isDestroyed() && (await relayLapses()).due.length) win.webContents.send("studio:relay-lapse-due"); /* plant:g2s-nudge */
  } catch (err) { process.stderr.write("studio  where the server's teams stand could not be read: " + String(err && err.message || err) + "\n"); }
}
/* The Desks screen is showing a team's relay: a refusal of its background sync, or that line clearing, is there to read again. */
function syncNoteNudge() {
  try {
    const win = theWindow;
    if (win && !win.isDestroyed()) win.webContents.send("studio:relay-sync-note");
  } catch (err) { process.stderr.write("studio  a server refusal could not be handed to the page: " + String(err && err.message || err) + "\n"); }
}
/* WHERE EACH TEAM ON THE RELAY STANDS (board 935, G2 on Studio's side; the relay design note's section 9: a notice at each step,
   and a lapse never removes anything from a desk or Studio). From the lapse the relay last told the runner (src/relay.mjs
   lapseStep), every team past working inside its grant: {team, name, names, step, until, readOnly, swept}, `name` the team's own name ("" where it
   has none), `names` those of the projects that publish through it, each instant a day (YYYY-MM-DD) or null, and `key`, the step with its dates. `due` are those whose step
   the lead has not yet dismissed as a notice (studio:relay-lapse-seen, below): fetching one tells nothing, so a step fetched behind
   another cover, or as Studio closed, is due again until the lead has closed it. A team working inside its grant is in neither. */
/* THIS COMPUTER'S REVISIONS THAT LOST THEIR NUMBER TO ANOTHER COMPUTER'S on the relay team `t`, one row a catalog (src/studio.mjs unsentRevision),
   looked for only where the channel has set a file of that catalog's name aside. */
async function unsentRows(t, projects) {
  const ch = relayRunner && typeof relayRunner.channel === "function" ? relayRunner.channel(t.team) : null, prog = ch && ch.program;
  const aside = prog && typeof prog.keptApart === "function" ? prog.keptApart() : [];
  const out = [];
  if (!aside.length) return out;
  for (const p of await projects()) {
    const stem = String((p && p.fileName) || "").replace(/\.ec$/i, "");
    if (!stem || !(p.teams || []).some((x) => x.team === t.team) || !aside.some((f) => f.startsWith(stem + " ("))) continue;
    let u = null;
    try { u = await thread.call("unsentRevision", p.dir, withHere({ leadKey: await keyFileNow(), teamKeys: (await teamsNow()).teamKeys })); } catch { u = null; }
    if (u && u.rev) out.push({ team: t.team, step: "unsent", key: ["unsent", u.id, u.rev].join("|"), names: [u.name], dir: p.dir, rev: u.rev, next: u.next, theirs: u.theirs, opens: u.opens, sent: u.sent });
  }
  return out;
}
/* And with them, in `due` alone, each revision never sent that the lead has not been told of (unsentRows). */
async function relayLapses() {
  const K = await teamStore(), at = await teamsAt(), rows = K.relayTeams(at);
  if (!rows.length) return { teams: [], due: [] };
  const Rl = await relayLib(), now = Date.now(), teams = [], due = [];
  let projects = null;
  const listed = async () => {
    if (!projects) { try { const l = await thread.call("listProjects", projectsRoot(), listOpts()); projects = l && Array.isArray(l.projects) ? l.projects : []; } catch { projects = []; } }
    return projects;
  };
  for (const t of rows) {
    due.push(...(await unsentRows(t, listed)).filter((u) => !t.unsentShown.includes(u.key)));
    let s = Rl.lapseStep(t.lapse, now); /* plant:g2s-shell-step */
    /* A team gone from the relay for good stands there, whatever its lapse said. */
    const gone = Rl.goneFromRelay(t, now);
    if (gone) s = { step: "taken", until: null, readOnly: null, swept: null, first: gone.first, why: gone.why }; /* plant:rr-shell-taken */
    /* The relay refused the key that signed the grant. Said until a grant it accepts is in place. A taken place stays taken. */
    else if (t.revoked) s = { step: t.revokedNone ? "revoked-none" : "revoked", until: null, readOnly: null, swept: null }; /* plant:rr-shell-revoked */
    if (!s) continue;
    const names = (await listed()).filter((p) => p && (p.teams || []).some((x) => x.team === t.team)).map((p) => String(p.name || ""));
    /* The team's own name, as its lead signed it into the team file in the mirror, as the Teams screen reads it; "" where it has none or
       the file is not there. */
    let name = "";
    try { const Tm = await teamLib(), r = await Tm.readTeam(t.folder); name = Tm.teamNameOf(r && r.team); } catch { name = ""; }
    const row = { team: t.team, name, names, step: s.step, until: dayOf(s.until), readOnly: dayOf(s.readOnly), swept: dayOf(s.swept) };
    if (s.first === true) row.first = true;
    if (s.why) row.why = s.why;
    row.key = [row.step, row.until, row.readOnly, row.swept].concat(row.why || []).join("|");
    teams.push(row);
    if (row.key !== t.lapseShown) due.push(row); /* plant:g2s-once */
  }
  return { teams, due };
}
/* The page asks after a nudge and as it starts: the steps not yet dismissed, and every team past working. */
answer("studio:relay-lapse", async () => guard(async () => relayLapses()));
/* The lead dismissed the notice: each step it showed, by team and key, is recorded as told, and only while it is still that team's
   step, so a step that moved on since is told in its turn. The dismissal is the signal, not the drawing: a cover drawn and then lost
   with Studio's close was never read, and is shown again at the next launch. */
answer("studio:relay-lapse-seen", async (e, seen) => guard(async () => {
  const list = Array.isArray(seen) ? seen.slice(0, 64) : [];
  const K = await teamStore(), at = await teamsAt(), { teams: now, due } = await relayLapses();
  for (const s of list) {
    const team = String(s && s.team != null ? s.team : ""), key = String(s && s.key != null ? s.key : "");
    if (now.some((t) => t.team === team && t.key === key)) K.markRelay(at, team, { lapseShown: key }); /* plant:g2s-seen */
    if (due.some((t) => t.step === "unsent" && t.team === team && t.key === key)) K.markRelay(at, team, { unsentShown: key });
  }
  return { ok: true };
}));
/* THE LEAD'S ANSWER TO A DESK LET IN AT THE STANDING DOOR. src/relay.mjs answerDoors writes "joined" on the team's own channel;
   an admission stands whatever the relay says. Nobody is present, so a failure is only logged. */
async function answerJoined(team, doors) {
  try {
    const atDoor = Array.isArray(doors) ? doors : [];
    if (!atDoor.length) return;
    const K = await teamStore(), at = await teamsAt();
    if (!K.relayTeams(at).some((w) => w.team === team)) return;
    if (!relayRunner) await relayOnceLent();
    if (!relayRunner) return;
    const Rl = await relayLib();
    const unsent = await Rl.answerDoors(relayRunner, { team: team, doors: atDoor });
    for (const u of unsent) process.stderr.write("studio  a desk was let in, but the server did not take the answer joined (" + u.reason + ")\n");
  } catch (err) {
    process.stderr.write("studio  the answer joined could not be written: " + String(err && err.message || err) + "\n");
  }
}
/* The requests at a relay team's standing door the watch refused (a stranger's, a removed person's, a certificate that does not
   stand), dropped at the relay by the lead's signed call (src/relay.mjs dropDoors). Nobody is present, so a failure is only said
   here, and the next look asks again. */
async function dropDoorsRefused(team, refused) {
  try {
    const K = await teamStore(), at = await teamsAt();
    if (!K.relayTeams(at).some((w) => w.team === team)) return;
    if (!relayRunner) await relayOnceLent();
    if (!relayRunner || typeof relayRunner.dropDoors !== "function") return;
    const r = await relayRunner.dropDoors(team, refused.map((x) => x && x.desk));
    if (!r || r.ok !== true) process.stderr.write("studio  a request at the team's door was refused, but the server did not take the drop (" + String(r && r.reason) + ")\n");
    else if (Array.isArray(r.unserved) && r.unserved.length) process.stderr.write("studio  a request at the team's door was refused, but this computer holds no id from the server for desk " + r.unserved.join(", ") + ", so it was not dropped\n");
  } catch (err) {
    process.stderr.write("studio  a refused request at the team's door could not be dropped: " + String(err && err.message || err) + "\n");
  }
}
/* The desks taken off each team of the catalog at `dir`, {byTeam: {team: by desk id}} (src/team-store.mjs removedOf), less any the team file this
   Studio last wrote names again; empty where it is on no team this Studio leads. */
async function removedFor(dir) {
  const K = await teamStore(), at = await teamsAt(), byTeam = {};
  for (const { team } of OnTeams.teamsOf(projectRecord(reviewDir(dir)))) {
    if (!K.watchedTeams(at).some((w) => w.team === team)) continue;
    const kept = K.keptTeam(at, team), all = K.removedOf(at, team), out = {};
    const on = new Set(((kept && kept.file && kept.file.roster) || []).filter((e) => e && e.desk).map((e) => String(e.desk.id)));
    Object.keys(all).forEach((id) => { if (!on.has(id)) out[id] = all[id]; });
    byTeam[team] = out;
  }
  return { byTeam };
}

/* THE CATALOG EACH JOINED DESK HAS LOADED (board 890). A live watch on desks/ reports a file whose
   stamp moved, and lands an answer, without waiting for focus or the five-minute pass above. That
   pass stays the fallback: its stamp now includes the same two files, and a folder it sees moved
   is landed here too. The record of what was landed sits in this Studio's own userData, and holds
   no key. */
const useWatchers = new Map();
const useArming = new Set();
const useBusy = new Set();
function landedFile() { return path.join(app.getPath("userData"), "catalog-landed.json"); }
function readLandedAll() {
  try {
    const got = JSON.parse(readOwn(landedFile(), "utf8"));
    return got && typeof got === "object" && got.folders ? got : { folders: {} };
  } catch (e) { return unreadAs({ folders: {} }, e); }
}
function ledgerKey(folder) { return path.resolve(String(folder || "")); }
function readLanded(folder) {
  const all = readLandedAll(), row = all.folders[ledgerKey(folder)];
  const ledger = row && typeof row === "object" ? { desks: row.desks || {}, done: row.done || {}, unopened: row.unopened || {} }
    : { desks: {}, done: {}, unopened: {} };
  return unreadAs(ledger, unreadOf(all));
}
function writeLanded(folder, ledger) {
  const all = readLandedAll();
  all.folders[ledgerKey(folder)] = { desks: ledger.desks || {}, done: ledger.done || {}, unopened: ledger.unopened || {} }; /* plant:txau-ledger */
  try {
    mayWrite(landedFile(), ledger);
    mayWrite(landedFile(), all);
    fs.mkdirSync(path.dirname(landedFile()), { recursive: true });
    writeWhole(landedFile(), JSON.stringify(all) + "\n");
  } catch (err) {
    process.stderr.write("studio  the catalog landing record could not be written: " + String(err && err.message || err) + "\n");
  }
}
/* THIS STUDIO'S LEAD KEY, its public half and id from the key file, nothing opened: what lets a desk's row say that a copy
   which came back was held back (src/catalog-use.mjs refusedAnswer). Null where there is no key file. */
async function leadNow() {
  try {
    const k = (await signLib()).readKeyFile(await keyFileNow());
    return k ? { keyId: k.keyId, public: k.public } : null;
  } catch { return null; }
}
/* WHAT A BOX ANSWER IS JUDGED BY at the team folder `named`, read where the verbs read (`folder`) (board 962, stage 0): the team
   this Studio leads there, its roster's keys, its removal record, and the lead's box as a function answering its private key,
   asked of the vault only where a desk has answered an ask with a box envelope, and then opened once (a passphrase-wrapped key
   derives on this thread). Null where this Studio leads no team there. */
async function boxContext(named, folder, strict) {
  let held = null;
  /* `strict`, for landing: a file that cannot be read is thrown, not taken as no team or no removal record. */
  try { held = await (await teamLib()).heldTeam(folder, { key: await keyFileNow() }); } catch (e) { if (strict && refusedRead(e)) throw e; held = null; }
  if (!held || !held.team) return null;
  /* The removal record, so an answer this Studio took before the desk left the roster still lands (board 900, F2). */
  let removed = {};
  try {
    const K = await teamStore(), at = await teamsAt();
    const t = K.watchedTeams(at).find((w) => pathsSame(w.folder, path.resolve(String(named || ""))));
    if (t) removed = K.removedOf(at, t.team);
  } catch (e) { if (strict && refusedRead(e)) throw e; removed = {}; }
  let box = null;
  const roster = (held.team.roster || []).filter((e) => e && e.desk);
  /* The box is asked for where a box answer waits, or a teammate's box copy does (board 962, stage 3). */
  const Use = await catalogUse();
  if (Use.boxAnswerWaits(folder) || Use.boxCopyWaits(folder, roster.map((e) => String(e.desk.id)))) {
    const Sg = await signLib(), keyFile = await keyFileNow(), secret = await keySecret("open");
    let opened;
    box = () => {
      if (opened === undefined) {
        try {
          const read = Sg.readKeyFile(keyFile);
          const got = read && secret ? Sg.openLeadBox(read, Sg.unlockKey(read, secret)) : null;
          opened = got && got.secretKey ? got.secretKey : null;
        } catch { opened = null; }
      }
      return opened;
    };
  }
  return { held, removed, box, team: String(held.team.id || ""),
    deskKeys: Object.fromEntries(roster.map((e) => [String(e.desk.id), String(e.desk.key || "")])),
    /* What an answer is judged by since stage 0b: the team's current key and its catalogs. */
    epoch: held.team.epoch, catalogs: (held.team.catalogs || []).map(String) };
}
/* What an answer is judged by, for listUses and answersDue. */
const boxJudged = (ctx) => (ctx ? { box: ctx.box, team: ctx.team, deskKeys: ctx.deskKeys, removed: ctx.removed,
  epoch: ctx.epoch, catalogs: ctx.catalogs } : {});
/* The team's other catalogs, as the team file at `folder` lists them, each with this library's project of it (board 962 stage 5, T3),
   so a teammate on catalog B shows on A's screens as the team's catalog B and is never offered for import there; and this library's
   catalogs the team does not list (board 962 stage 6, U1), so a teammate still on a catalog moved to another team, or taken off, shows
   as this Studio's own and not as a foreign catalog to import. */
async function teamCatalogsOf(folder, ownId) {
  let ids = [];
  try { const r = await (await teamLib()).readTeam(folder); ids = r.team && Array.isArray(r.team.catalogs) ? r.team.catalogs.map(String) : []; } catch { ids = []; }
  ids = ids.filter((id) => id && id !== String(ownId || ""));
  let rows = [];
  try { const l = await thread.call("listProjects", projectsRoot(), listOpts()); rows = l && Array.isArray(l.projects) ? l.projects : []; } catch { rows = []; }
  const team = ids.map((id) => { const p = rows.find((r) => r && r.id === id); return p ? { id, title: String(p.name || ""), rev: p.rev, dir: p.dir } : { id }; });
  const library = rows.filter((r) => r && r.id && String(r.id) !== String(ownId || "") && ids.indexOf(String(r.id)) < 0)
    .map((r) => ({ id: String(r.id), title: String(r.name || ""), dir: r.dir }));
  return { team, library };
}
async function withUses(project, facts) {
  const Use = await catalogUse();
  if (!facts || facts.file !== "ours" || !facts.folder || !facts.team) return Use.attachUses(facts || {}, []);
  let rows = [];
  try {
    const folder = facts.folder;
    const around = await teamCatalogsOf(folder, facts.id);
    rows = Use.listUses(Object.assign({
      folder, roster: facts.team.roster, projectDir: String(project || ""),
      projectId: facts.id, teamCatalogs: around.team, libraryCatalogs: around.library, teamKeys: (await teamsNow()).teamKeys, ledger: readLanded(facts.folder), lead: await leadNow(),
    }, boxJudged(await boxContext(facts.folder, folder))));
  } catch (err) {
    process.stderr.write("studio  the catalogs in use could not be read: " + String(err && err.message || err) + "\n");
  }
  return Use.attachUses(facts, rows);
}
async function landDue(named) {
  const Use = await catalogUse();
  const folder = named;
  const ledger = readLanded(folder);
  if (unreadOf(ledger)) return false; /* with the record unread every answer would land again: they stay due */
  /* AN ANSWER LANDS ONLY AGAINST THIS STUDIO'S OWN ASK AND A PIN SOMEBODY TRUSTED PUT DOWN (src/catalog-use.mjs
     answerRefusal): the lead key and the roster come from the team this Studio leads here, and where it leads none, or its
     key file is not there, nothing lands. A held-back answer stays where it is and is said here. */
  let ctx = null;
  try { ctx = await boxContext(named, folder, true); } catch { return false; } /* a held file: the answers stay due */
  if (!ctx) return;
  const held = ctx.held, removed = ctx.removed;
  const refused = [];
  const due = Use.answersDue(folder, (await teamsNow()).teamKeys, ledger, {
    lead: held.team.lead, refused,
    roster: (held.team.roster || []).filter((e) => e && e.desk).map((e) => String(e.desk.id)),
    removed, /* plant:rs-land-removed */
    box: ctx.box, team: ctx.team, deskKeys: ctx.deskKeys, epoch: ctx.epoch, catalogs: ctx.catalogs,
  });
  refused.forEach((r) => process.stderr.write("studio  the catalog answer from " + r.desk + " was not landed: " + r.why + "\n"));
  if (!due.length) return;
  /* A CATALOG LANDS IN THE PROJECTS FOLDER ONLY FOR A STUDIO SOMEONE IS EDITING IN, one that holds the folder (the test architect's re-read,
     D6): a hidden Studio, or one another Studio holds the folder from, leaves the answer due and says so (false), and the next look lands it. */
  if (holdBlocks(projectsRoot())) return false; /* plant:hold-land */
  const hadDone = Object.keys(ledger.done || {}).length, hadUnopened = Object.keys(ledger.unopened || {}).length;
  const root = projectsRoot();
  const S = await studio();
  for (const item of due) {
    const temp = path.join(workDir(), "brought-" + item.askId);
    /* The project is named by the catalog's title, or after the desk by the name the lead gave it (sense pass finding 21). */
    const entry = (held.team.roster || []).find((e) => e && e.desk && String(e.desk.id) === item.desk);
    const deskName = entry ? fullName(entry.name) || fullName(entry.desk.name) : "";
    try {
      const landed = await S.landCatalog(root, item.catalog, temp, { title: item.title, desk: deskName, lang: recoveryLang() }); /* plant:txin-in5 */
      ledger.done[item.askId] = true;
      if (ledger.unopened) delete ledger.unopened[item.askId];
      ledger.desks[item.desk] = {
        movedOn: item.movedOn === true, got: item.sha256, asked: item.asked,
        dir: landed && landed.dir ? landed.dir : "", askId: item.askId,
      };
      writeLanded(folder, ledger);
      Use.withdrawAsk(folder, item.desk);
    } catch (err) {
      /* A copy that does not open as a catalog is the desk's answer all the same (board 899): the row says so. */
      if (Use.noteUnopened(ledger, item, err)) writeLanded(folder, ledger); /* plant:txau-note */
      process.stderr.write("studio  the catalog from " + item.desk + " was not imported: " + String(err && err.message || err) + "\n");
    }
  }
  /* One rev for every copy this pass recorded. A pass that recorded nothing does not write the team file. */
  if (Object.keys(ledger.done || {}).length > hadDone || Object.keys(ledger.unopened || {}).length > hadUnopened)
    await publishLead(held.team.id, folder);
}
function tellUse(folder) {
  const win = theWindow;
  if (win && !win.isDestroyed()) win.webContents.send("studio:team-moved", folder);
}
async function onUseMoved(folder) {
  if (useBusy.has(folder)) return;
  useBusy.add(folder);
  try {
    await landDue(folder);
    tellUse(folder);
  } catch (err) {
    process.stderr.write("studio  a catalog in use could not be read: " + String(err && err.message || err) + "\n");
  } finally { useBusy.delete(folder); }
}
async function armUseWatch(folder) {
  if (relayClosed) return;
  const key = path.resolve(String(folder || ""));
  if (!key || useWatchers.has(key) || useArming.has(key)) return;
  useArming.add(key);
  try {
    const Use = await catalogUse();
    if (relayClosed || useWatchers.has(key)) return;
    /* The first look is done before this returns, so a screen read does not leave a readdir for a later focus.
       A join.json takes teamWatch(""), the call the focus and the five-minute pass make. The stamp is what
       makes that pass read, so a folder already acted on is not admitted or told again. Any other file lands
       as before. */
    const h = Use.watchFolder(key, (ids, detail) => { Use.routeWatch(detail, () => { teamWatch(""); }, () => { onUseMoved(key); }); }, {}); /* plant:txjl-8jla-3 */
    /* A watch that did not arm is not kept, so the next pass arms it again (rearmUseWatches). */
    if (h.armed()) useWatchers.set(key, h); else h.close(); /* plant:txjl-8jlc-4 */
  } catch (err) {
    process.stderr.write("studio  the catalog watch could not start: " + String(err && err.message || err) + "\n");
  } finally { useArming.delete(key); }
}
/* At each focus and five-minute pass: a watch that has stopped is dropped and every led team's folder armed
   again, so a desks/ that appears later, or a share that comes back, is watched without a restart. */
async function rearmUseWatches() {
  try {
    const Use = await catalogUse();
    Use.dropUnarmed(useWatchers); /* plant:txjl-8jlc-6 */
    armCatalogWatches();
  } catch (err) {
    process.stderr.write("studio  the catalog watch could not be armed again: " + String(err && err.message || err) + "\n");
  }
}
function armCatalogWatches() {
  if (relayClosed) return;
  teamStore().then(async (K) => {
    if (relayClosed) return;
    if (!(await worksNow())) return; /* plant:s1b-catalog */
    const at = await teamsAt();
    K.watchedTeams(at).forEach((t) => armUseWatch(t.folder));
  }).catch((err) => {
    process.stderr.write("studio  the catalog watch could not be armed: " + String(err && err.message || err) + "\n");
  });
}
/* The lead asks one desk for the catalog it has loaded. The pin is read here from that desk's file,
   never from the page. The signing key is opened here, and where it does not open nothing is written. */
answer("studio:catalog-import", async (e, dir, desk) => guard(async () => {
  const project = projectDir(dir);
  const id = String(desk || "");
  const R = await refusal();
  const facts = await thread.call("teamFacts", project, withHere({ key: await keyFileNow() }));
  if (!facts || facts.file !== "ours" || !facts.folder || !facts.team)
    throw R.refuse("There is no team here led from this Studio, so no request was made.");
  const member = (facts.team.roster || []).find((r) => r && r.id === id);
  if (!member) throw R.refuse("This team member is not using a catalog this Studio can ask for.");
  const Use = await catalogUse();
  const work = facts.folder;
  const ctx = await boxContext(facts.folder, work);
  const around = await teamCatalogsOf(work, facts.id);
  const rows = Use.listUses(Object.assign({
    folder: work, roster: [member], projectDir: project, projectId: facts.id,
    teamCatalogs: around.team, libraryCatalogs: around.library,
    teamKeys: (await teamsNow()).teamKeys, ledger: readLanded(facts.folder), lead: await leadNow(),
  }, boxJudged(ctx)));
  const row = rows[0];
  if (!row || row.kind === "edition" || (!row.importable && !row.waiting))
    throw R.refuse("This team member is not using a catalog this Studio can ask for.");
  /* A catalog the team does not list is asked for as any other is, by an ask that names the team (board 1014). */
  const shape = Use.askShape(row.catalogId, ctx && ctx.held && ctx.held.team);
  if (!row.waiting) {
    const Sgn = await signLib();
    const secret = await keySecret();
    let opened = null;
    try { opened = secret ? Sgn.unlockKey(Sgn.readKeyFile(await keyFileNow()), secret) : null; }
    catch { opened = null; }
    if (!opened || !opened.privateKey || String(opened.keyId || "") !== String(facts.signing || ""))
      throw R.refuse("This Studio's signing key is not open, so no request was made.");
    const doc = Use.buildAsk({ sha256: row.sha256, desk: id, lead: { keyId: opened.keyId, privateKey: opened.privateKey },
      content: shape.content === true, team: ctx && ctx.team }); /* plant:b1014-st-import */
    Use.writeAsk(facts.folder, id, doc);
    armUseWatch(facts.folder);
  }
  const shown = await withUses(project, await withKept(facts));
  return { uses: shown.uses || [] };
}));
/* The lead imports one of a teammate's working copies sealed to the lead's box, as a new catalog, as an answered ask lands (board
   962, stage 3, call (2)). The copy is judged again here, never by the page. */
answer("studio:copy-import", async (e, dir, desk, ref) => guard(async () => {
  const project = projectDir(dir);
  const id = String(desk || ""), which = String(ref || "");
  const R = await refusal();
  const facts = await thread.call("teamFacts", project, withHere({ key: await keyFileNow() }));
  if (!facts || facts.file !== "ours" || !facts.folder || !facts.team)
    throw R.refuse("There is no team here led from this Studio, so no request was made.");
  const Use = await catalogUse();
  const work = facts.folder;
  const ctx = await boxContext(facts.folder, work);
  if (!ctx) throw R.refuse(Use.REFUSAL_COPY_GONE);
  const got = Use.boxCopiesOf(work, id, { deskKeys: ctx.deskKeys, box: ctx.box, team: ctx.team });
  const copy = got.copies.find((c) => c.ref === which);
  if (!copy) throw R.refuse(Use.REFUSAL_COPY_GONE);
  const entry = (ctx.held.team.roster || []).find((x) => x && x.desk && String(x.desk.id) === id);
  const deskName = entry ? fullName(entry.name) || fullName(entry.desk.name) : "";
  const S = await studio();
  const landed = await S.landCatalog(projectsRoot(), copy.catalog, path.join(workDir(), "copy-" + id + "-" + which),
    { title: copy.title, desk: deskName, lang: recoveryLang() });
  return Object.assign({ landed: landed && landed.dir ? path.basename(String(landed.dir)) : "" }, landed);
}));
answer("studio:catalog-withdraw", async (e, dir, desk) => guard(async () => {
  const project = projectDir(dir);
  const id = String(desk || "");
  const facts = await thread.call("teamFacts", project, withHere({ key: await keyFileNow() }));
  if (facts && facts.folder) {
    const Sgn = await signLib();
    const secret = await keySecret();
    let opened = null;
    try { opened = secret ? Sgn.unlockKey(Sgn.readKeyFile(await keyFileNow()), secret) : null; } catch { opened = null; }
    (await catalogUse()).withdrawAsk(facts.folder, id, opened);
  }
  const shown = await withUses(project, await withKept(facts || {}));
  return { uses: shown.uses || [] };
}));

/* A desk's Export of the sealed catalog, Plain or Sealed (23b-B): the team file it writes becomes the kept copy as an admission's does. */
answer("studio:team-exports", async (e, dir, sealed) => guard(async () => {
  const P = await placeFor(projectDir(dir)), keyToLock = await teamKeyFor(dir);
  return teamAct(keyToLock, async () => {
    const r = await thread.call("setTeamExports", P.thread, await keyFileNow(), sealed === true, await keySecret(),
      P.here({ teamKeys: (await teamsNow()).teamKeys }));
    await keepWritten(r);
    if (r) delete r.written;
    return withKept(r);
  });
}));

/* The lead's switch for sharing cards between teammates (board 1013, piece 6): the team file it writes becomes the kept copy as
   Exports' does, and the relay carries it to the desks at its next sync. */
answer("studio:team-sharing", async (e, dir, on) => guard(async () => {
  const P = await placeFor(projectDir(dir)), keyToLock = await teamKeyFor(dir);
  return teamAct(keyToLock, async () => {
    const r = await thread.call("setTeamSharing", P.thread, await keyFileNow(), on === true, await keySecret(),
      P.here({ teamKeys: (await teamsNow()).teamKeys }));
    await keepWritten(r);
    if (r) delete r.written;
    return withKept(r);
  });
}));

/* THE TEAM'S NAME (the lead's Rename): the team file it writes becomes the kept copy as Sharing's does, at the team's place, a team with no
   catalog included (placeFor), and the relay is asked to carry it to the desks at once, as an invitation's write is. */
answer("studio:team-name", async (e, dir, name) => guard(async () => {
  const P = await placeFor(projectDir(dir)), tp = await teamPlaceOf(P.place);
  const keyToLock = await teamKeyFor(dir, tp ? tp.team : undefined);
  const r = await teamAct(keyToLock, async () => {
    const got = await thread.call("setTeamName", P.thread, await keyFileNow(), typeof name === "string" ? String(name) : "", await keySecret(),
      P.here({ teamKeys: (await teamsNow()).teamKeys }));
    await keepWritten(got);
    if (got) delete got.written;
    return withKept(got);
  });
  relaySync();
  return r;
}));
/* THE SEAL SWITCH IS GONE (the pass over the retired folder mechanics, 2026-11-26): studio:team-sealed set a team Sealed or Plain at its folder, made a
   team there on a first seal, and made the signing key on the first seal. A team is made on the relay alone and is sealed from the first (studio:team-new),
   the page has no Sealed and Plain switch and no member on the bridge for it, so the verb was reached by no one but a leg. plant:u2-hold-sealed stood on the
   hold it met where it would make a team, and the mark stays until the plant guard has a way to retire one. */
/* A CATALOG CHOOSES A TEAM (board 962 stage 5, T3, 3.1): it joins a sealed team this Studio leads, beside any it is on. Inside the
   team's lock, before anything is read from the team's place, the shell refuses what only it knows: a handover of the team
   under way, a relay team past its grant,
   and a team this Studio does not keep as its own sealed one. The thread (src/studio.mjs chooseTeam) does the rest in an order a
   second press finishes. A relay team asks one sync after, outside the lock. */
const CHOOSE_UNDER_WAY = "A move or a handover of this team is under way, so no catalog can join it until that ends. Nothing was changed.";
const CHOOSE_PAST_GRANT = "The team's licence has ended, so no catalog can join the team until it is renewed. Nothing was changed.";
/* A licence the relay no longer accepts (words-t3 item 10): while the fetch of a new one runs it says so; once the fetch
   has come back with none (revokedNone) that clause is dropped, as her words allow. */
const CHOOSE_REVOKED = "The team's licence is being renewed. The catalog can be added to the team once it completes.";
const CHOOSE_REVOKED_NONE = "The team's licence is being renewed. The catalog can be added to the team once it completes.";
const CHOOSE_NO_TEAM = "This Studio does not lead that team as a sealed one, so the catalog did not join it. Nothing was changed.";
answer("studio:team-choose", async (e, dir, teamId) => guard(async () => {
  const project = projectDir(dir), named = String(teamId || "");
  if (!/^t-[0-9a-f]{16}$/.test(named)) throw (await refusal()).refuse(CHOOSE_NO_TEAM);
  return teamAct(named, async () => {
    const K = await teamStore(), at = await teamsAt();
    if (await teamGoes(named)) throw (await refusal()).refuse(CHOOSE_UNDER_WAY); /* plant:ct-choose-given */
    /* The refusals in the choose's own sentences, and the team's place (teamPlaceFor, shared with the leave). */
    const { folder, work, relay, keyFile } = await teamPlaceFor(named, CHOOSE_SAID);
    const r = await thread.call("chooseTeam", project, withHere({ key: keyFile, passphrase: await keySecret(), teamId: named, folder, work,
      relay, teamKeys: (await teamsNow()).teamKeys }));
    K.chooseSealed(at, named, true, folder, r.written);
    owedLook = true; /* the revision carried in is owed to the team until the server has it */
    relaySync();
    return { folder: r.folder, team: r.team, carried: r.carried === true, relay: true };
  });
}));
/* A CATALOG TAKEN OFF A TEAM (board 962 stage 6, U1, 3.1). Inside
   the team's lock, before anything is read from its place, the shell refuses what only it knows, as studio:team-choose does: a handover
   of the team under way, a relay team past its grant or whose licence
   the relay no longer accepts, and a team this Studio does not keep as its own sealed one. The thread (src/studio.mjs leaveTeam) does the rest, in an order a second press finishes. */
const LEAVE_SAID = {
  underWay: "A move or a handover of this team is under way, so no catalog can be taken off it until that ends. Nothing was changed.",
  pastGrant: "The team's licence has ended, so no catalog can be taken off the team until it is renewed. Nothing was changed.",
  revoked: "The team's licence is being renewed. The catalog can be removed from the team once it completes.",
  revokedNone: "The team's licence is being renewed. The catalog can be removed from the team once it completes.",
  noTeam: "This Studio does not lead that team as a sealed one, so no catalog was taken off it. Nothing was changed.",
};
const CHOOSE_SAID = { underWay: CHOOSE_UNDER_WAY, pastGrant: CHOOSE_PAST_GRANT, revoked: CHOOSE_REVOKED,
  revokedNone: CHOOSE_REVOKED_NONE, noTeam: CHOOSE_NO_TEAM };
const LEAVE_ON_NONE = "This catalog is on no team, so there is no team to take it off. Nothing was changed.";

/** The place of team `named` as a team act reads and writes it, {folder, work, relay, keyFile}, or a refusal in `said`'s sentences. */
async function teamPlaceFor(named, said) {
  const R = await refusal(), K = await teamStore(), Rl = await relayLib(), S = await signLib(), at = await teamsAt();
  const st = readStore();
  if (st.handover && st.handover.team === named) throw R.refuse(said.underWay); /* plant:place-under-way */
  const keyFile = await keyFileNow(), lead = S.readKeyFile(keyFile);
  const kept = K.keptTeam(at, named);
  const ours = !!lead && !!kept && kept.sealed === true && !!kept.file && !!kept.file.lead && kept.file.lead.public === lead.public;
  if (!ours) throw R.refuse(said.noTeam); /* plant:place-kept */
  const row = K.relayTeams(at).find((t) => t.team === named) || null;
  if (!row) throw R.refuse(said.noTeam);
  const step = Rl.lapseStep(row.lapse, Date.now());
  if (row.revoked && !row.taken) throw R.refuse(row.revokedNone ? said.revokedNone : said.revoked); /* plant:place-revoked */
  if (row.taken || (step && ["read-only", "lapsed", "gone"].indexOf(step.step) >= 0)) throw R.refuse(said.pastGrant); /* plant:place-grant */
  return { folder: row.folder, work: row.folder, relay: { rt: row.rt, url: row.url }, keyFile };
}
/* Whether the relay holds team `team`'s file as its mirror holds it now, read from the runner's channel, as relayHoldsEdition reads it. */
async function relayTeamSent(team) {
  if (!relayRunner || typeof relayRunner.channel !== "function") return false;
  const ch = relayRunner.channel(team), prog = ch && ch.program;
  const st = prog && typeof prog.state === "function" ? prog.state() : null;
  const row = (await teamStore()).relayTeams(await teamsAt()).find((t) => t.team === team);
  if (!st || !st.sent || !row) return false;
  const sent = st.sent["etiuda-team.json"];
  if (!sent || sent.del || sent.owe === true) return false;
  try { return sent.sha === require("node:crypto").createHash("sha256").update(readWithin(path.join(row.folder, "etiuda-team.json"), TEAM_READ_MAX)).digest("hex"); }
  catch { return false; }
}
/* How long an act that ends only once the server holds what it wrote waits for that. */
const MOVE_SETTLE_MS = 8000;
/* Whether the team file a team act wrote is on the team's place, waited out for MOVE_SETTLE_MS: the relay holding the mirror's
   file after one sync. */
async function teamWriteSettled(team) {
  if (RELAY_HELD_TEST) return true;
  const ms = Number(testOnly("STUDIO_MOVE_SETTLE_MS") || MOVE_SETTLE_MS);
  let timer = null;
  await Promise.race([Promise.resolve(relaySync()).catch(() => {}), new Promise((resolve) => { timer = setTimeout(resolve, ms); })]);
  if (timer) clearTimeout(timer);
  return relayTeamSent(team);
}
/* The project.json at `dir` as it stands, or null. */
function projectRecord(dir) {
  if (!dir) return null;
  try { return JSON.parse(fs.readFileSync(path.join(path.resolve(String(dir)), "project.json"), "utf8")); } catch { return null; }
}
/* TAKE OFF THIS TEAM: the catalog at `dir`, off the team `teamId`, which may go unsaid where it is on one; or, for a catalog the team lists whose
   project is not in this library, that team and the catalog id `catalog` with no `dir`. A catalog half taken off (its team no longer lists it,
   its project still names the team) is finished by the same press. */
answer("studio:team-leave", async (e, dir, teamId, catalog) => guard(async () => {
  const R = await refusal();
  const project = dir == null || dir === "" ? "" : projectDir(dir), cat = String(catalog || ""); /* plant:txic-leave */
  let named = String(teamId || "");
  if (project) {
    const on = OnTeams.teamsOf(projectRecord(project)).map((t) => t.team);
    if (!on.length) throw R.refuse(LEAVE_ON_NONE);
    if (named ? !on.includes(named) : on.length > 1) throw R.refuse(LEAVE_SAID.noTeam); /* plant:ct-leave-named */
    named = named || on[0];
  } else if (!cat) throw R.refuse(LEAVE_ON_NONE);
  if (!/^t-[0-9a-f]{16}$/.test(named)) throw R.refuse(LEAVE_SAID.noTeam);
  return teamAct(named, async () => {
    const place = await teamPlaceFor(named, LEAVE_SAID);
    const K = await teamStore(), at = await teamsAt();
    const r = await thread.call("leaveTeam", project || null, withHere({ key: place.keyFile, passphrase: await keySecret(), teamId: named, catalog: cat,
      folder: place.folder, work: place.work, relay: place.relay, root: projectsRoot(), placed: placedDirs(), teamKeys: (await teamsNow()).teamKeys }));
    /* The kept copy never lists a catalog the mirror no longer does. */
    K.chooseSealed(at, named, true, place.folder, r.written); /* plant:leave-keep-file */
    relaySync();
    return { team: r.team, removed: r.removed, relay: true };
  });
}));

/* LET GO OF A TEAM THIS STUDIO HOLDS NO KEYS FOR: the project's team mark comes off its project.json and nothing else is written. The thread
   (src/studio.mjs letGoTeam) judges it against teams.json, the same judgement the Team screen's offer is made on, so no team lock is
   taken: no team of this Studio is touched, and the relay is not told. Held back while saved data a newer Studio wrote stands, since
   its teams file reads as holding none here. */
answer("studio:team-let-go", async (e, dir, teamId) => guard(async () => {
  return thread.call("letGoTeam", projectDir(dir), withHere({ onTeam: String(teamId || "") }));
}));

/* A TEAM MADE ON THE ETIUDA RELAY, ON ITS OWN (board 926, relay slice 1's missing control; findings 29 and 31 of the pair of 24 November): the one way a team is
   made. It needs no catalog, lists none and touches no project: a catalog joins it afterwards by studio:team-choose. Until 2026-11-26 a second verb, studio:team-relay,
   made the team through a catalog, and the page never reached it (the pass over the retired folder mechanics); plant:ton-shell-own stood on the shell's reading of "no
   catalog", which is the only case now, and the mark stays until the plant guard has a way to retire one. It does in the product what a relay team's setup does in
   tests/relay-studio.mjs, through the same functions: mints the relay team id (src/relay.mjs relayId), keeps the team key, keeps the mirror through keepRelay with the
   built-in address, and has the thread write the signed team file into the mirror with the relay as its channel (src/studio.mjs startRelayTeam). The relay's own space is
   made by the runner, which owes one to every kept relay team that has none (src/relay.mjs relayRunner), so the sync asked for below makes it, and a Studio offline makes
   it at the next. The reply carries no path, no address and no relay team id. A throw part way, before the thread's writes or after them, takes the whole press back and
   presses again as a first press: the thread puts the team file as it was (src/studio.mjs undoRelayTeam), and only when that has been done is the team, with its key and
   mirror, forgotten here; where the thread cannot be asked to, all of it is kept together, so the key store never forgets a team whose file is still there (the test
   architect's edit E1). The relay comes with a licence (board 935, slice G3): before anything is kept or made, the grant held beside the signing key is judged, and with
   none that holds for this key now the press is refused in that sentence. */
answer("studio:team-new", async (e, name) => guard(async () => startTeamOnRelay(typeof name === "string" ? String(name) : "")));
async function startTeamOnRelay(name, as) {
  const keyToLock = await teamKeyFor(null);
  return teamAct(keyToLock, async () => {
    /* No count of teams is asked here: a Studio leads as many as it makes, up to the relay's own ceiling for one key, which the relay
       answers and the press says (src/relay.mjs TEAM_COUNT_SAID). */
    const R = await refusal(), K = await teamStore(), Rl = await relayLib(), S = await signLib(), at = await teamsAt(), key = await keyFileNow(); /* plant:nc-shell-teams */
    if (!vault.available()) {
      throw R.refuse(noKeyring()
        ? "A team key needs a keyring to be kept, and none is open on this computer. Installing or unlocking GNOME Keyring or KDE Wallet, then reopening Etiuda Studio, makes it available."
        : "This computer cannot keep a team key for this Windows account. Signing out of Windows and back in, then reopening Etiuda Studio, may clear this.");
    }
    /* THE RELAY COMES WITH A LICENCE (board 935, slice G3): a team is made there only under a grant the vendor's root signed over this
       lead's key, which Studio holds beside the key (src/relay.mjs). With none that holds now, nothing is made and nothing is sent, and
       the cover says so. A Studio with no key has none, since a grant names a key, so the key is
       no longer made here: it is made in Settings. */
    const lead = (() => { try { return S.readKeyFile(key); } catch { return null; } })();
    const no = Rl.grantRefusal(lead ? Rl.readGrant(key) : null, lead ? lead.public : null, Date.now(), relayRootsNow(), await revokedKeysNow()); /* plant:g3-handler */
    if (no) throw R.refuse(no.said, no.vars);
    const waits = await leadKeyWaits(); /* plant:lk-team-waits */
    if (waits) {
      const said = leadKeySaid(waits), none = R.refuse(said);
      if (said === LEAD_KEY_SAID.signin || said === LEAD_KEY_SAID.replaced) none.said.why = "signin-again"; /* the bubble offers the sign-in beside it */
      throw none;
    }
    /* `as` {team, rt}: ids kept before anything was made of them (takeUp). */
    const teamId = as ? as.team : "t-" + require("node:crypto").randomBytes(8).toString("hex"), teamKey = require("node:crypto").randomBytes(32);
    const rt = as ? as.rt : Rl.relayId();
    K.keepTeamKey(at, vault, teamId, 1, teamKey); /* plant:rs926-key */
    let r;
    try {
      /* A team made here lives where this build makes new teams: staging's relay in a test service build (src/relay.mjs). */
      const mirror = K.keepRelay(at, teamId, rt, Rl.NEW_TEAMS_URL); /* plant:rs926-keep */
      r = await thread.call("startRelayTeam", null, { key, passphrase: await keySecret(), teamId, rt, url: Rl.NEW_TEAMS_URL, /* plant:rts-start */
        mirror, teamKeys: (await teamsNow()).teamKeys, name });
      K.chooseSealed(at, teamId, true, mirror, r.written);
    } catch (err) {
      /* THE TEAM AND ITS KEY ARE FORGOTTEN ONLY TOGETHER WITH THE TEAM FILE AND THE PROJECT'S PLACE, which the thread may have
         written before this threw, whether or not its reply came back. Where it cannot take them back, all of it is kept. */
      let unwound = true;
      try { await thread.call("undoRelayTeam", null, { teamId, rt, mirror: K.relayMirror(at, rt), folder: null }); } catch { unwound = false; } /* plant:rs926-unwind */
      if (unwound) K.forgetTeam(at, teamId); /* plant:rs926-forget */ /* plant:rs926-together */
      throw err;
    }
    /* The relay's create is this sync. team-count is said as itself, and the press leaves nothing, which is what the sentence says. */
    const synced = await relaySync();
    const counted = Array.isArray(synced) && synced.some((w) => w && w.team === teamId && w.reason === "team-count" && w.said === Rl.TEAM_COUNT_SAID);
    if (counted) {
      let unwound = true;
      try { await thread.call("undoRelayTeam", null, { teamId, rt, mirror: K.relayMirror(at, rt), folder: null }); } catch { unwound = false; }
      if (unwound) {
        K.forgetTeam(at, teamId); /* plant:rs932-count-forget */
        throw R.refuse(Rl.TEAM_COUNT_SAID); /* plant:rs932-count-said */
      }
      throw new Error("the server refused a new team and the press could not be taken back");
    }
    /* The team is made whether or not the record of its making is written. */
    try { K.keepMade(at, teamId, { at: Date.now(), by: signInAddress() }); }
    catch (err) { process.stderr.write("studio  when and by whom the team was made could not be kept: " + String(err && err.message || err) + "\n"); }
    leadStoreOf().tend().catch(() => {}); /* the new team's row and key, into the leader's copy at once */
    return { created: true, relay: true, team: r.team };
  });
}

/* THE HANDOVER'S REASON (the ruling), as the page asks it: "new-computer" keeps the team's lead box,
   "other-hands" gives the new key a box of its own. Anything else is no reason, which src/studio.mjs handoverTeam takes as the
   behaviour before the ruling, a box of its own. Recorded with the handover, so a resume hands over for the same reason. */
function handoverReason(why) {
  return why === "new-computer" || why === "other-hands" ? why : "";
}
/* A HANDOVER THAT GAVE THE NEW KEY A BOX OF ITS OWN leaves behind a desk that does not take a team file naming that box before
   the team's keys next change. The desks admitted at the handover are kept by team with the key number it was made at, and the
   Desks screen names those that have not taken the next key change (withReinvite). A handover that kept the box keeps no row. */
function noteFreshBox(teamId, r) {
  if (!teamId || !r || r.box !== "fresh" || !r.written || !Number.isInteger(r.written.epoch)) return;
  const cur = readStore();
  const rows = cur.freshBox && typeof cur.freshBox === "object" && !Array.isArray(cur.freshBox) ? Object.assign({}, cur.freshBox) : {};
  rows[teamId] = { epoch: r.written.epoch, desks: Array.isArray(r.desks) ? r.desks.map(String) : [] }; /* plant:lb-note */
  writeStore(Object.assign({}, cur, { freshBox: rows }));
}
/* WHETHER THE PERSON SIGNED IN HERE IS THE TEAM'S LEADER BY THE LICENCE SERVICE'S OWN RECORD, asked before a new key takes it: what they answered then stands
   (src/team.mjs withHandover). False where the record names another person or none, null where the service did not answer. A key held here says nothing of it. */
async function teamStillMine(team) {
  try {
    const open = await leadOpen(), a = open && team ? await (await licenceClient()).myTeams(wire.licenceRequest, open, Date.now()) : null;
    return a && a.ok === true ? a.teams.some((t) => t.team === team) : null; /* plant:aa-record */
  } catch { return null; }
}
/* The page's press: a team named by its id is handed at its own place, and a catalog's at the one team it is on. */
async function handoverAsked(home, why) {
  const tp = await teamPlaceOf(home);
  if (!tp) oneTeamOnly(projectRecord(home));
  return tp ? runHandover(tp.folder, why, tp) : runHandover(home, why);
}
/* The former key a team's row names as handed over from until everything signed at the handover is sent (handoversSent), "" for a key not kept as one. */
const handedFrom = (pub) => (formersNow().some((f) => f.pub === pub) ? pub : "");
/* The keys a team was handed on from before `lead` whose files may not all have been sent, oldest first: a team handed on again before its last handover
   was sent still has that one's keys to finish (handOver). */
const handedOwed = (w, lead) => w.handedBefore.concat(w.handedBy || []).filter((p) => p !== lead && handedFrom(p));
/* A team's row once `from` handed it to `to`. The keys before `from` stand only beside it, since handoversSent lets go of them all by it. */
function handedMarked(K, at, team, to, from) {
  const row = K.relayTeams(at).find((w) => w.team === team), by = handedFrom(from);
  K.markRelay(at, team, { lead: to, handedBy: by, handedBefore: by && row ? handedOwed(row, from) : [] }); /* plant:rk-mark-before */
}
/* Whether the chain of keys of a team is at its end with `lead`, by the steps its file has up to that key or has still to get; where no file here tells, as
   the copy says. */
const handedFull = (T, Rl, w, lead) => {
  const chain = handedOwed(w, w.lead).concat(w.lead), at = chain.indexOf(Rl.mirrorLead(w.folder)), to = chain.indexOf(lead);
  return at >= 0 && to >= 0 ? Rl.mirrorSteps(w.folder) + to - at >= T.HANDED_MOST : w.handedFull;
};
/* A TEAM HANDED OVER COUNTS AS THE FORMER KEY'S UNTIL THE RELAY HAS TAKEN ALL OF IT, in the leader's copy (relayRows) and where a former key is let go: a
   computer lost before that leaves the next one every key, which is what finishing it takes. */
async function handoversSent() {
  const K = await teamStore(), at = await teamsAt(), sent = K.relayTeams(at).filter((w) => w.handedBy && relayRunner && relayRunner.allSent(w.team));
  for (const w of sent) K.markRelay(at, w.team, { handedBy: "", handedBefore: [], onRelay: null });
  if (sent.length) leadStoreOf().tend().catch(() => {});
}
/* Refuses a team file, read under `key`, from before the latest team key the relay is known to have. */
async function fileOfLatestKey(team, folder, key) {
  const K = await teamStore(), at = await teamsAt(), held = (await (await teamLib()).heldTeam(folder, { key })).team, unsent = K.unsentOf(at, team);
  const newest = Object.keys(K.teamKeysOf(at, vault)[team] || {}).map(Number).filter((n) => unsent.indexOf(n) < 0).reduce((m, n) => Math.max(m, n), 0);
  if (!held || held.epoch < newest) throw new Error("the team's file is older than its latest key"); /* plant:rk-older-file */
}
/* HANDING A TEAM TO THE NEW SIGNING KEY (board 931 (7)): hands the team to this Studio's new key. */
async function runHandover(dir, why, own) {
  /* `own` {team, folder}: a team handed at its mirror, as Forget my other computers hands each team, with or without a catalog. `own.from`, the former key
     it is handed from: where its file is the new key's already, the rest of that handover is made. `own.pressed`: when it was asked for, now where not given. */
  const mirrorOnly = !!(own && own.team && own.folder);
  const keyToLock = mirrorOnly ? own.team : await teamKeyFor(dir);
  return teamAct(keyToLock, async () => {
    const project = mirrorOnly ? path.resolve(own.folder) : projectDir(dir);
    const reason = handoverReason(why);
    const S = await signLib(), Rl = await relayLib(), R = await refusal();
    const currentKeyFile = await keyFileNow();

  /* K4: verify new key durable */
  /* plant:handover-k4-key */
  if (!fs.existsSync(currentKeyFile)) throw R.refuse("This Studio has no signing key.");
  const currentKeyDoc = S.readKeyFile(currentKeyFile);
  if (!currentKeyDoc) throw R.refuse("This Studio's signing key could not be read.");
  const verifiedDoc = S.readKeyFile(currentKeyFile);
  if (!verifiedDoc || verifiedDoc.public !== currentKeyDoc.public || verifiedDoc.keyId !== currentKeyDoc.keyId) {
    throw new Error("current key could not be verified on disk");
  }
  const currentSecret = await keySecret("handover");
  if (!currentSecret && currentKeyDoc.kept !== S.OS_WRAP) {
    throw R.refuse("This Studio's signing key could not be opened.");
  }

  const facts = await thread.call("teamFacts", project, withHere(Object.assign({ key: currentKeyFile }, mirrorOnly ? { atFolder: project } : {})));
  if (!facts || !facts.folder) throw R.refuse("There is no team here to hand over.");
  const oldPub = mirrorOnly && own.from && facts.leadPub === currentKeyDoc.public ? own.from : facts.leadPub;
  if (!facts.leadPub || (facts.file !== "theirs" && oldPub === facts.leadPub)) {
    throw R.refuse("This team is not led by another signing key.");
  }

  /* plant:handover-offer */
  const oldKey = await findOldKey(oldPub);
  if (!oldKey) throw R.refuse("This Studio does not hold the old signing key for this team.");

  const K = await teamStore(), at = await teamsAt();
  const relayRow = K.relayTeams(at).find((w) => (facts.folder && path.resolve(w.folder) === path.resolve(facts.folder)) || (facts.mark && w.team === facts.mark) || (facts.id && w.team === facts.id));
  if (!relayRow) throw R.refuse("There is no team here to hand over.");
  const teamId = facts.team ? facts.team.id : relayRow.team;
  /* A file from before the team's key last changed may name somebody taken off since: a former key hands none over. */
  if (formersNow().some((f) => f.pub === oldPub)) await fileOfLatestKey(teamId, facts.folder, oldPub === facts.leadPub ? oldKey.file : currentKeyFile);
  /* Before the relay is told anything: a lead moved there with no step to sign would leave the team led by nobody. */
  const T = await teamLib();
  if (oldPub === facts.leadPub && Rl.mirrorSteps(facts.folder) >= T.HANDED_MOST) throw R.refuse(T.HANDED_FULL_SAID); /* plant:handover-full-first */
  const kept = teamId ? K.keptTeam(at, teamId) : null;
  /* plant:handover-preserve-plain */
  const sealed = (kept && typeof kept.sealed === "boolean") ? kept.sealed
    : (facts && facts.team && typeof facts.team.sealed === "boolean" ? facts.team.sealed
    : (facts && typeof facts.sealed === "boolean" ? facts.sealed : true));

  let grant = Rl.readGrant(currentKeyFile);
  if (!grant) {
    try {
      await licenceOnce(true);
      grant = Rl.readGrant(currentKeyFile);
    } catch {}
  }
  const ho = {
    team: teamId,
    projectDir: project,
    folder: facts.folder,
    sealed,
    rt: relayRow.rt,
    url: relayRow.url || Rl.RELAY_URL,
    step: "(ii)",
    oldKeyFile: oldKey.file,
    oldPub,
    newPub: currentKeyDoc.public,
    newKeyId: currentKeyDoc.keyId,
    t: (own && own.pressed) || Date.now(),
    grant,
    reason,
    same: await teamStillMine(teamId)
  };
  writeStore(Object.assign({}, readStore(), { handover: ho })); /* plant:handover-ho-assigned */

  const request = relayRunner && typeof relayRunner.request === "function" ? relayRunner.request : wire.relayRequest;
  const currentOpen = S.unlockKey(currentKeyDoc, currentSecret);
  const ses = currentOpen ? await Rl.leadSession({ request, url: ho.url, rt: ho.rt, open: currentOpen, seat: () => leadSeatNow() }) : "";
  let leadRes = null;
  if (ses && /^[0-9a-f]{64}$/.test(ses)) {
    leadRes = { ok: true };
  } else {
    leadRes = await Rl.handoverLead({
      request,
      url: ho.url,
      rt: ho.rt,
      newKeyId: ho.newKeyId,
      newPub: ho.newPub,
      t: Date.now(),
      oldOpen: oldKey.opened,
      grant: ho.grant,
      seat: () => leadSeatNow(),
      leadRole: () => leadRoleNow() /* plant:handover-call-extra */
    });
  }
  if (!leadRes.ok) {
    if (leadRes.status === 0 || !Rl.isDefiniteRefusal(leadRes)) throw R.refuse(leadRes.said); /* plant:handover-uncertain-hold */
    /* plant:handover-refusal-stop */
    const cur = readStore();
    delete cur.handover;
    writeStore(cur);
    throw Object.assign(R.refuse(leadRes.said), { why: leadRes.reason });
  }

  ho.step = "(iii)";
  writeStore(Object.assign({}, readStore(), { handover: ho }));

  /* Step (iii) */
  const r = await thread.call("handoverTeam", project, {
    userData: app.getPath("userData"), projectsRoot: projectsRoot(), placed: placedDirs(),
    folder: facts.folder,
    oldKey: oldKey.file,
    oldPassphrase: oldKey.secret,
    key: currentKeyFile,
    passphrase: currentSecret,
    teamKeys: (await teamsNow()).teamKeys,
    same: ho.same,
    pressed: ho.t,
    reason
  });
  if (r && r.team) noteFreshBox(r.team.id, r);
  /* The catalogs this handover could not sign again stay on the team until published again; a handover replaces the list. */
  if (r && r.team) K.setUnsigned(at, r.team.id, r.unsigned);
  if (r && r.team) {
    const priorKept = K.keptTeam(at, r.team.id);
    /* plant:handover-preserve-plain */
    const sealedFinal = (priorKept && typeof priorKept.sealed === "boolean") ? priorKept.sealed
      : (typeof sealed === "boolean" ? sealed
      : (r.written && typeof r.written.sealed === "boolean" ? r.written.sealed
      : (r.team && typeof r.team.sealed === "boolean" ? r.team.sealed : true)));
    K.chooseSealed(at, r.team.id, sealedFinal, facts.folder, r.written);
  }
  handedMarked(K, at, teamId, currentKeyDoc.public, oldPub);

  /* Step (iv) and (v) */
  const cur = readStore();
  delete cur.handover;
  writeStore(cur);

  relaySync();

  return { ok: true, team: r ? r.team : null, created: true };
  });
}

/* `o.ended`, where given, is called once the record is cleared, before the relay's sync: the restore of board 984 waits for that
   much and no longer, so it can say the handover ended without waiting on the relay. */
async function resumeHandover(o) {
  const s = readStore();
  if (!s || !s.handover) return;
  const ho = s.handover;
  return teamAct(ho.team, async () => {
    try {
    const S = await signLib(), Rl = await relayLib();
    const currentKeyFile = await keyFileNow();

    /* plant:handover-k4-key */
    const currentKeyDoc = S.readKeyFile(currentKeyFile);
    if (!currentKeyDoc || currentKeyDoc.public !== ho.newPub) {
      return;
    }
    const verifiedDoc = S.readKeyFile(currentKeyFile);
    if (!verifiedDoc || verifiedDoc.public !== ho.newPub || verifiedDoc.keyId !== ho.newKeyId) {
      return;
    }
    const currentSecret = await keySecret("handover");
    const oldKey = await openOldKey(ho.oldKeyFile);
    /* The relay has the lead and the old key is not on this computer: the record says the last step still needs it,
       and the Desks screen is told once (board 931, handover 6). Earlier steps stay quiet. */
    if (!oldKey) {
      const needs = Rl.handoverNeedsOldKey(ho);
      if (needs) {
        const cur = readStore();
        if (cur) {
          cur.handover = needs.handover;
          cur.handoverEnded = needs.said;
          writeStore(cur);
        }
      }
      return;
    }

    if (ho.step === "(ii)") {
      const request = relayRunner && typeof relayRunner.request === "function" ? relayRunner.request : wire.relayRequest;
      const currentOpen = S.unlockKey(currentKeyDoc, currentSecret);
      const ses = currentOpen ? await Rl.leadSession({ request, url: ho.url, rt: ho.rt, open: currentOpen, seat: () => leadSeatNow() }) : "";
      if (ses && /^[0-9a-f]{64}$/.test(ses)) {
        ho.step = "(iii)";
        writeStore(Object.assign({}, readStore(), { handover: ho }));
      } else {
        const leadRes = await Rl.handoverLead({
          request,
          url: ho.url,
          rt: ho.rt,
          newKeyId: ho.newKeyId,
          newPub: ho.newPub,
          t: Date.now(), /* plant:handover-fresh-t */
          oldOpen: oldKey.opened,
          grant: ho.grant,
          seat: () => leadSeatNow(),
          leadRole: () => leadRoleNow()
        });
        if (!leadRes.ok) {
          if (leadRes.status !== 0 && Rl.isDefiniteRefusal(leadRes)) {
            /* plant:handover-refusal-stop */
            const cur = readStore();
            delete cur.handover;
            cur.handoverEnded = leadRes.said; /* plant:handover-ended */
            writeStore(cur);
          }
          return;
        }
        ho.step = "(iii)";
        writeStore(Object.assign({}, readStore(), { handover: ho }));
      }
    }

    /* plant:handover-resume-skip-ii */
    if (ho.step === "(iii)") {
      /* STEP (iii) WRITES THE NEW LEAD KEY INTO THE project.json OF EVERY CATALOG OF THE TEAM, in the projects folder, so it is finished only by a
         Studio that holds the folder: one out of sight, or one another Studio holds the folder from, leaves the record at (iii) and returns. It is
         resumed when the hold is taken again (the window shown) or at the next look of the watch (resumeWhenHeld). A colleague's publish lost to
         a write made without the hold outranks a handover waiting until the window is shown. */
      if (holdBlocks(projectsRoot())) { resumeOwed = true; return; } /* plant:hold-resume */
      const r = await thread.call("handoverTeam", ho.projectDir || ho.folder, {
        userData: app.getPath("userData"), projectsRoot: projectsRoot(), placed: placedDirs(),
        folder: ho.folder,
        oldKey: ho.oldKeyFile,
        oldPassphrase: oldKey.secret,
        key: currentKeyFile,
        passphrase: currentSecret,
        teamKeys: (await teamsNow()).teamKeys,
        same: ho.same,
        pressed: ho.t,
        reason: handoverReason(ho.reason) /* plant:lb-resume-reason */
      });
      if (r && r.team) noteFreshBox(r.team.id, r);
      const K = await teamStore(), at = await teamsAt();
      if (r && r.team) K.setUnsigned(at, r.team.id, r.unsigned);
      if (r && r.team) {
        const priorKept = K.keptTeam(at, r.team.id);
        /* plant:handover-preserve-plain */
        const sealedFinal = typeof ho.sealed === "boolean" ? ho.sealed
          : ((priorKept && typeof priorKept.sealed === "boolean") ? priorKept.sealed
          : (r.written && typeof r.written.sealed === "boolean" ? r.written.sealed
          : (r.team && typeof r.team.sealed === "boolean" ? r.team.sealed : true)));
        K.chooseSealed(at, r.team.id, sealedFinal, ho.folder, r.written);
      }
      handedMarked(K, at, ho.team, ho.newPub, ho.oldPub);
      const cur = readStore();
      delete cur.handover;
      writeStore(cur);
      /* A handover a restore set going (board 984) that ended after the restore replied leaves its ending for the Desks screen,
         and a Desks screen showing now is asked to read again. */
      const said = o && typeof o.ended === "function" ? o.ended() === true : false;
      if (ho.restored === true && !said && ho.projectDir) {
        writeStore(Object.assign({}, readStore(), { handoverDone: String(ho.projectDir) }));
        syncNoteNudge();
      }
      await relaySync();
    }
  } catch (err) {
    process.stderr.write("studio handover resume: " + String(err && err.message || err) + "\n");
  }
  });
}

answer("studio:team-handover", async (e, dir, why) => guard(async () => handoverAsked(projectDir(dir), String(why || ""))));

/* An older Studio may have left a team move record in studio.json; clear it at start with one log line and do nothing else. */
function dropLeftoverMove() {
  const cur = readStore();
  if (!cur || !Object.prototype.hasOwnProperty.call(cur, "move")) return;
  const next = Object.assign({}, cur);
  delete next.move;
  if (writeStore(next) !== false) {
    process.stderr.write("studio  removed a leftover move record written by an older Studio\n");
  }
}

/* THE COPY AN UPDATE SET ASIDE ("<folder>.setup-previous", the pinned installer hooks' etiudaSwap) loses, once this copy has
   started, the files its own list names (etiuda-files.ini, electron-builder.js installList) and the folders they leave empty;
   never a link, never anything else. Where this account may not write there (an all-users install), it stays for the next
   installer or the uninstall. The pinned engine's shell/main.js setAsideDrop, byte for byte: tests/studio-installer-mends.mjs sm2c
   holds it to the pin's wherever the pin carries one. */
async function setAsideDrop(fsp, join, aside, own, exe) {
  const st = await fsp.lstat(aside).catch(() => null);
  if (!st || !st.isDirectory() || st.isSymbolicLink() || !(await fsp.lstat(join(aside, exe)).catch(() => null))) return "none";
  let text = await fsp.readFile(join(aside, "etiuda-files.ini"), "utf8").catch(() => null), wide = false;
  if (text === null) { wide = true; text = await fsp.readFile(join(own, "etiuda-files.ini"), "utf8").catch(() => null); }
  if (text === null) return "no list";
  const listed = { files: new Set(), dirs: new Set() };
  let sect = "";
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim(), head = /^\[([^\]]*)\]$/.exec(line), eq = line.indexOf("=");
    if (head) sect = head[1].toLowerCase();
    else if (eq > 0 && listed[sect]) listed[sect].add(line.slice(0, eq).trim().toLowerCase());
  }
  const whole = key => wide && /^(resources|locales)(\\|$)/.test(key); /* a copy installed before the list: as etiudaDropOld counts them */
  const walk = async rel => {
    for (const name of await fsp.readdir(rel ? join(aside, rel) : aside).catch(() => [])) {
      const r = rel ? rel + "\\" + name : name, key = r.toLowerCase(), p = join(aside, r);
      const s = await fsp.lstat(p).catch(() => null);
      if (!s || s.isSymbolicLink()) continue;
      if (s.isDirectory()) { if (listed.dirs.has(key) || whole(key)) { await walk(r); await fsp.rmdir(p).catch(() => {}); } }
      else if (listed.files.has(key) || whole(key)) await fsp.unlink(p).catch(() => {});
    }
  };
  await walk("");
  return fsp.rmdir(aside).then(() => "gone", () => "kept");
}
function dropSetAside() {
  if (process.platform !== "win32" || !app.isPackaged) return;
  const own = path.dirname(process.execPath);
  /* Electron's node:fs reads an .asar as a folder, so resources\app.asar would be walked and never unlinked, and the copy aside
     never emptied: original-fs sees it as the file it is (outside Electron, as in the harness, node:fs already does). */
  let ofs = fs;
  try { ofs = require("original-fs"); } catch { ofs = fs; }
  setAsideDrop(ofs.promises, path.join, own + ".setup-previous", own, path.basename(process.execPath)).catch(() => {});
}

/* ---- THE LICENCE SERVICE (board 936, S6: the plan's L4) ------------------------------------------------------------------
 *
 * A lead who signs in gets this Studio's seat certificate and a relay grant with no command line (src/licence-client.mjs, which builds and
 * judges; every call goes through src/wire.cjs licenceRequest, under the service's one address). What comes
 * back is judged before anything is kept: the licence by verifyLicence under the root with the revoked keys applied, what it
 * says kept for the cover and the licence itself written to no file; the grant by the pinned relay's own grantWhy for this lead, written to relay-grant.json
 * beside the key, which is what the relay cover judges, so the relay is offered at once; the revoked keys' list only when the
 * root signed it and it is later than the one kept, in this folder.
 *
 * THE QUIET CHECK runs on a schedule while Studio runs: a minute after it starts, then each hour asks planFor whether it is due,
 * which it is an hour after the last answered check or failed try, so a sign-out on the service lands within the hour. A Studio never activated is never
 * checked. A key made again asks the lead to sign in. The record of the activation (`by`, the key it bound, when it was last
 * checked) is in licence-service.json beside the store, never in the store itself. Check now, in the cover, runs it at once.
 */
const licenceClient = lazy("licence-client.mjs");
const erasedLib = lazy("erased-desks.mjs");
const licenceMod = lazy("licence.mjs");
/* WHAT THIS STUDIO HAS SEEN (src/licence.mjs, review xi, A1, A3, A4): the newest revoked keys' list and
   the newest time, taken back once at the module's first load from licence-service.json where its digest, sealed by this account's
   keyring (vault), still opens to it, and kept there, sealed again, each time it changes in a way worth keeping; the signing key is
   never opened for it. A snapshot edited, sealed elsewhere, or with none, is not taken, and nothing is lowered by one. Where the
   system cannot seal, nothing is kept across a restart. */
let seenReady = null;
async function licenceLib() {
  const L = await licenceMod();
  if (!seenReady) seenReady = seenStart(L).catch((err) => { process.stderr.write("studio  what this Studio had seen was not taken back: " + String(err && err.message || err) + "\n"); });
  await seenReady;
  return L;
}
async function seenStart(L) {
  const st = readServiceState();
  let sealedHolds = false;
  try { sealedHolds = !!st.seen && typeof st.seenSealed === "string" && vault.available()
    && String(vault.open(Buffer.from(st.seenSealed, "base64"))) === L.seenDigest(st.seen); } catch { sealedHolds = false; }
  if (sealedHolds) L.seenFrom(st.seen, app.getPath("userData"), L.trustedKeyNow()); /* plant:seen-start */
  L.onSeen(() => seenKeepSoon());
}
/* KEPT BY A CHAIN, NOT A TIMER: changes arriving while a keep runs are kept once more after it, so the keyring is opened at most
   twice for a burst, and no timer is left behind the shell (relay-studio's leak checks). */
let seenKeeping = null, seenAgain = false;
function seenKeepSoon() {
  if (seenKeeping) { seenAgain = true; return; }
  seenKeeping = Promise.resolve().then(() => seenKeep()).catch(() => {}).then(() => {
    seenKeeping = null;
    if (seenAgain) { seenAgain = false; seenKeepSoon(); }
  });
}
async function seenKeep() {
  const L = await licenceLib();
  const snap = L.seenNow(app.getPath("userData"), L.trustedKeyNow()), st = readServiceState();
  /* A time alone, with no list and no certificate to hold it against, is nothing worth keeping (and the keyring is
     not asked about for it). */
  if (!snap.revoked && !(st.seatCerts && st.seatCerts.studio)) return;
  /* Sealed without asking which keyring first (that question is the shell's diagnostic line, said once, and a fresh profile has no reason
     to say it); where the system cannot seal for real, seenStart's vault.available() refuses the snapshot at the next start. */
  let sealed = "";
  try { sealed = Buffer.from(vault.seal(L.seenDigest(snap))).toString("base64"); } catch { return; }
  writeServiceState(Object.assign({}, st, { seen: snap, seenSealed: sealed }));
}
/* The serial of the revoked keys' list Studio reads now (0 for none), and the highest it ever took, kept in the state so the
   schedule asks again at once where the list it held can no longer be read (src/licence-client.mjs planFor). */
async function revokedSerialNow() {
  const L = await licenceLib();
  /* The files' own list, not what this Studio has seen (review xi, A3), so a list lost on disk is asked for again at once. */
  const kept = L.diskRevocations(app.getPath("userData"), L.trustedKeyNow());
  return kept && Number.isSafeInteger(kept.serial) ? kept.serial : 0;
}
async function keepRevokedSerial() {
  const serial = await revokedSerialNow(), st = readServiceState();
  if (serial > (Number(st.revokedSerial) || 0)) writeServiceState(Object.assign({}, st, { revokedSerial: serial }));
}
/* The service keys the licence root has revoked, as the runner reads them when a grant comes back refused. */
async function revokedKeysNow() {
  const L = await licenceLib();
  const kept = L.keptRevocations(app.getPath("userData"), L.trustedKeyNow());
  return kept && Array.isArray(kept.keys) ? kept.keys : [];
}
const LICENCE_FIRST_MS = 60000;
const LICENCE_TICK_MS = 3600000;
function serviceStateAt() { return path.join(app.getPath("userData"), "licence-service.json"); }
/* THE SIGN-IN'S SEALED REFRESH TOKEN IS A FILE OF ITS OWN, signin-token.json, not on Reset's keep list (RESET_KEEP_NAMES), so
   Reset takes the account's credential while the licence stays; Remove my data takes both. The two functions below
   are the state's one reader and writer and show it as one object; a token an older Studio kept inside licence-service.json is
   moved out at the first read. */
const TOKEN_FILE = "signin-token.json";
function tokenAt() { return path.join(app.getPath("userData"), TOKEN_FILE); }
/* THE ACCOUNT'S PICTURE (src/licence-client.mjs, THE ACCOUNT'S PICTURE AND NAME): its bytes kept in account-picture.json for the
   account they came with (signinPerson, the hash the state keeps beside the name), handed to the page as a data: address in licenceNow
   while that account is signed in, and forgotten at a sign-out. Like the token's, the file is not on Reset's keep list, so Reset takes it and
   the next sign-in, or Google's next renewal, brings it back. A file that does not read as one is none. */
const PICTURE_FILE = "account-picture.json";
/* How long a sign-in's answer to the page waits for its picture once the browser has landed; a slower one is kept when it comes and
   drawn at the next answer. */
const PICTURE_WAIT_MS = 8000;
function pictureAt() { return path.join(app.getPath("userData"), PICTURE_FILE); }
function pictureRead() {
  let d = null;
  try { d = JSON.parse(fs.readFileSync(pictureAt(), "utf8")); } catch { d = null; }
  const ok = !!d && d.format === 1 && /^[0-9a-f]{32}$/.test(String(d.person)) && typeof d.provider === "string" && typeof d.source === "string"
    && typeof d.url === "string" && /^data:image\/(?:jpeg|png|gif|webp);base64,[A-Za-z0-9+\/]+=*$/.test(d.url) && d.url.length <= 2 * 262144;
  return ok ? { person: d.person, provider: d.provider, source: d.source, url: d.url } : null;
}
function pictureKeep(kept) {
  if (!kept) { fs.rmSync(pictureAt(), { force: true }); return; } /* plant:st-picture-forget */
  writeWhole(pictureAt(), JSON.stringify(Object.assign({ format: 1 }, kept)) + "\n");
}
/** The signed-in account's picture as a data: address, "" where none is kept for it. */
function pictureNow(st) {
  const k = pictureRead(), s = st || {};
  return k && (s.by === "signin" || s.by === "admin") && k.person === s.signinPerson && k.provider === s.provider ? k.url : ""; /* plant:st-picture-who */
}
/** The account's own picture forgotten on this computer; a file another program holds is tried again at the next start (pictureSweep). */
function pictureForget() {
  try { pictureKeep(null); } catch { /* read for no one else (pictureNow) */ } /* plant:st-picture-delete */
}
/** What `ask()` (a sign-in's picture(), or a renewal's fetch) answers, kept for `account` while that account is still the one signed in, and
 *  sent to the licence service with the time of this look: an image kept, no picture forgotten, anything else changing and sending nothing.
 *  True where what is kept changed. Never rejects. */
async function pictureTake(provider, account, ask) {
  try {
    const got = await ask(), at = Date.now();
    const st = readServiceState();
    if (!got || !account || st.signinPerson !== account.person || st.provider !== provider) return false;
    if (got.none === true) { const had = !!pictureRead(); pictureForget(); pictureShare(null, at); return had; } /* plant:st-picture-gone */
    if (typeof got.url !== "string") return false;
    pictureKeep({ person: account.person, provider: String(provider), source: String(got.source || ""), url: got.url });
    pictureShare(got.url, at); /* plant:st-picture-share */
    return true;
  } catch { return false; }
}
/* THE ACCOUNT'S PICTURE AT THE LICENCE SERVICE (person/picture), shown beside the person's name in their leaders' lists. ONLY WHAT A LOOK AT
   THE PROVIDER HAS JUST FOUND IS SENT, with the time of that look, so a failed look sends nothing and an older picture never replaces a newer
   one. It is sent only where it differs from the one the service last answered for (state pictureSent: this key and the SHA-256 sent, or
   "none"), so a desk and a Studio of one person never send back and forth; each sign-in sends it again. */
const PICTURE_WAIT_DAY = 24 * 60 * 60 * 1000;
let pictureSharing = Promise.resolve();
/** Sends what a look found (`url`, or null for an account with none) after any send before it; never rejects. */
function pictureShare(url, at) {
  pictureSharing = pictureSharing.then(() => pictureShareStep(url, at)).catch(() => {});
  return pictureSharing;
}
const pictureShared = () => pictureSharing;
/** A refusal waited out: the picture it was for is fetched again and sent. */
const pictureDue = (st) => !!st.pictureWait && !(st.pictureWait.until > Date.now());
async function pictureShareStep(url, at) {
  const st = readServiceState(), person = st.signinPerson;
  if (st.by !== "signin" && st.by !== "admin") return;
  const open = await leadOpen();
  /* Another account signed in meanwhile: what was found is not its picture. */
  if (readServiceState().signinPerson !== person) return; /* plant:st-picture-account */
  const C = await licenceClient(), small = open && url ? pictureSmall(C, url) : null;
  const sent = open ? open.public + ":" + (small ? crypto.createHash("sha256").update(small).digest("hex") : "none") : "";
  if (open && (st.pictureSent === sent || (st.pictureWait && st.pictureWait.sent === sent && !pictureDue(st)))) return; /* plant:st-picture-send-once */
  const a = open ? await C.sendPicture(wire.licenceRequest, open, small, at, Date.now()) : { ok: false, reason: "unreached" };
  const after = readServiceState();
  if (after.signinPerson !== person) return;
  if (a.ok === true) {
    /* Kept, or not to be: either way answered, and asked again only at the next sign-in. */
    const next = Object.assign({}, after, { pictureSent: sent }); /* plant:st-picture-answered */
    delete next.pictureWait;
    writeServiceState(next);
    return;
  }
  /* Refused: nothing for a day. */
  if (a.reason !== "unreached" && a.reason !== "slow-down" && a.reason !== "unavailable") { writeServiceState(Object.assign({}, after, { pictureWait: { sent, until: Date.now() + PICTURE_WAIT_DAY } })); return; } /* plant:st-picture-wait */
  /* Not answered: nothing to say of it, so the next look fetches again. */
  const k = pictureRead();
  if (url && k && k.url === url) pictureKeep(Object.assign({}, k, { source: "" })); /* plant:st-picture-refetch */
}
/** The picture cut square from its middle at the service's size, a JPEG within its bytes; null where there is none to be had, a GIF or a
 *  WebP being read by no nativeImage. */
function pictureSmall(C, url) {
  const img = nativeImage.createFromBuffer(Buffer.from(url.slice(url.indexOf(",") + 1), "base64"));
  if (img.isEmpty()) return null;
  const { width, height } = img.getSize(), side = Math.min(width, height);
  const square = img.crop({ x: Math.floor((width - side) / 2), y: Math.floor((height - side) / 2), width: side, height: side })
    .resize({ width: C.PICTURE_SIDE, height: C.PICTURE_SIDE, quality: "best" });
  for (const q of [85, 70, 55, 40, 25]) {
    /* What the encoder writes beside the picture is dropped before it is judged, hashed or signed. */
    const jpeg = C.pictureNormalise(square.toJPEG(q)); /* plant:st-picture-normalised */
    if (jpeg && jpeg.length <= C.PICTURE_BYTES && C.pictureShape(jpeg)) return Buffer.from(jpeg);
  }
  return null;
}
/* THE PICTURES OF THE PEOPLE THE LISTS SHOW (src/people-pictures.cjs), for the signed-in account: what the last list of each view named, the
   page's asking answered with what is kept and the rest fetched, never more than PEOPLE_PICTURES_MAX at once. */
const PEOPLE_PICTURES_MAX = 1000;
const peopleListed = { team: null, org: null };
const peoplePicturesAt = () => path.join(app.getPath("userData"), "people-pictures");
const listedAccount = () => { const st = readServiceState(); return (st.by === "signin" || st.by === "admin") && /^[0-9a-f]{32}$/.test(String(st.signinPerson)) ? st.signinPerson : ""; };
function listRead(view, rows) {
  const account = listedAccount();
  if (!account) return;
  peopleListed[view] = { account, map: PeoplePictures.shown(rows) };
  PeoplePictures.keep(peoplePicturesAt(), account, view, peopleListed[view].map);
}
/** A list refused names no one; one out of reach, or slowed, leaves what was read. */
function listAnswered(view, a, rows) {
  if (a.ok === true) listRead(view, rows);
  else if (a.reason !== "unreached" && a.reason !== "slow-down" && a.reason !== "unavailable") listRead(view, []); /* plant:faces-refused */
}
const leaderList = (a) => listAnswered("team", a, a.ok === true ? a.people.concat(a.asks || []) : []);
function peopleForget() {
  peopleListed.team = null; peopleListed.org = null;
  PeoplePictures.drop(peoplePicturesAt());
}
/** At a start: what a held file kept from going is tried again, everything where nobody is signed in. */
function pictureSweep() {
  /* A state file another program holds reads as nobody signed in: nothing goes on its word. */
  if (unreadOf(readServiceState())) return; /* plant:faces-sweep-unread */
  const account = listedAccount();
  if (!account) { pictureForget(); peopleForget(); } else PeoplePictures.keep(peoplePicturesAt(), account, "", null); /* plant:faces-sweep */
}
/** An account that no longer administers keeps none of the organisation's pictures. */
function orgUnheld() {
  const st = readServiceState();
  if (!unreadOf(st) && !adminHere(st) && !directoryShown(st)) listRead("org", []); /* plant:faces-unheld */
}
/** The leader's list read for its pictures alone, where no screen and no watch has read it yet: the Publish window asks before the Team page was seen. */
async function teamListed() {
  if (readServiceState().by !== "signin") return;
  const open = await leadOpen();
  if (open) leaderList(await (await licenceClient()).listPeople(wire.licenceRequest, open, Date.now()));
}
async function peopleFetch(view, had) {
  if (view === "team" && !(peopleListed.team && peopleListed.team.account === listedAccount())) await teamListed();
  const seen = peopleListed[view];
  if (!seen || seen.account !== listedAccount()) return { pictures: {} };
  const root = peoplePicturesAt(), have = new Map();
  for (const [person, hash] of seen.map) { const bytes = PeoplePictures.read(root, seen.account, view, person, hash); if (bytes) have.set(person, bytes); } /* plant:faces-read-once */
  const missing = [...seen.map.keys()].filter((p) => !have.has(p)).slice(0, PEOPLE_PICTURES_MAX);
  const C = missing.length ? await licenceClient() : null, open = missing.length ? await leadOpen() : null;
  for (let i = 0; open && i < missing.length; i += C.PICTURES_AT_ONCE) {
    const a = await C.fetchPictures(wire.licenceRequest, open, view, missing.slice(i, i + C.PICTURES_AT_ONCE), Date.now());
    /* A newer list, or another account, since: what was asked is no longer what is shown. */
    if (a.ok !== true || peopleListed[view] !== seen || listedAccount() !== seen.account) break; /* plant:faces-late */
    for (const x of a.pictures) if (seen.map.get(x.person) === x.hash) { PeoplePictures.write(root, seen.account, view, x.person, x.hash, x.bytes); have.set(x.person, x.bytes); }
  }
  /* Superseded meanwhile: no answer, and the page asks once more. */
  if (peopleListed[view] !== seen) return { pictures: null }; /* plant:faces-superseded */
  const digest = crypto.createHash("sha256").update([...have.keys()].sort().map((p) => p + ":" + seen.map.get(p)).join()).digest("hex");
  if (digest === had) return { same: true, digest }; /* plant:faces-same */
  const pictures = {};
  for (const [person, bytes] of have) pictures[person] = "data:image/jpeg;base64," + bytes.toString("base64");
  return { pictures, digest };
}
/** After a renewal: Google's picture fetched where the refreshed token names an address other than the one kept for this account. */
async function accountRenewed(provider, account) {
  if (provider !== "google" || !account || !account.picture) return false;
  const k = pictureRead();
  if (k && k.person === account.person && k.source === account.picture && !pictureDue(readServiceState())) return false; /* plant:st-picture-new-only */
  const C = await licenceClient(), io = await signInIo();
  return pictureTake(provider, account, () => C.pictureFetch(io, "google", account.picture));
}
/* A STATE FILE THAT DOES NOT PARSE IS NO FILE (the test architect's D3; tests/licence-studio.mjs lsx3): here, and in seatedNow below, it reads as
   absent, so the gate and the cover say what they say of a Studio nobody signed in to, which asks for a sign-in and keeps every draft, and never
   throw. Only a file another program holds (EPERM, EACCES, EBUSY) is a file that is there but unreadable, and keeps the last certificate verified. */
function readServiceState() {
  let s = {}, held = "";
  try { const o = JSON.parse(readOwn(serviceStateAt(), "utf8")); s = o && typeof o === "object" && !Array.isArray(o) ? o : {}; }
  catch (e) { s = unreadAs({}, e); } /* plant:state-read */
  try { const t = JSON.parse(readOwn(tokenAt(), "utf8")); held = t && typeof t.refreshSealed === "string" ? t.refreshSealed : ""; }
  catch (e) { held = ""; s = unreadAs(s, e); }
  if (typeof s.refreshSealed === "string" && s.refreshSealed) {
    const moved = Object.assign({}, s, { refreshSealed: held || s.refreshSealed });
    try { writeServiceState(moved); } catch { /* moved at the next write */ }
    return moved;
  }
  if (held) s.refreshSealed = held; else delete s.refreshSealed;
  return s;
}
function writeServiceState(next) {
  const rest = Object.assign({}, next), token = typeof rest.refreshSealed === "string" ? rest.refreshSealed : "";
  delete rest.refreshSealed; /* plant:token-apart */
  mayWrite(serviceStateAt(), next);
  mayWrite(tokenAt(), next);
  fs.mkdirSync(path.dirname(serviceStateAt()), { recursive: true });
  if (token) writeWhole(tokenAt(), JSON.stringify({ refreshSealed: token }, null, 1) + "\n");
  writeWhole(serviceStateAt(), JSON.stringify(rest, null, 1) + "\n");
  if (!token) fs.rmSync(tokenAt(), { force: true });
}
/* The sentence for each way an act can fail, by the service's reason or the client's own; anything else is "unreached". */
const LICENCE_SAID = {
  /* The copywriter's. */
  refused: "The licence service did not accept this, so nothing was changed. Try again; if it happens again, write to us through etiuda.dev.",
  /* A Remove from the licence of a person who became a co-administrator meanwhile (the service's "coadmin", ownership 9). */
  coadmin: "This person has become a co-administrator, so they were not removed. Take away their co-administrator role first; the owner or any co-administrator can.", /* plant:said-coadmin */
  /* A licence whose owner was erased: the second co-administrator to take the ownership, {PERSON} the one who took it first by name, else
     address, and its own sentence where the service keeps neither; and an act that needs an owner, asked meanwhile. The designer's words. */
  "owned": "{PERSON} has already taken ownership, so nothing was changed.",
  "owned-unnamed": "Another co-administrator has already taken ownership, so nothing was changed.",
  "no-owner": "This licence has no owner, so nothing was changed. Take ownership in Administration first.",
  /* The ownership asked for of an owner who does not sign in: they have since, another co-administrator asked first, the owner is transferring it, or no email can reach them. */
  present: "The owner has signed in, so nothing was requested.",
  asked: "Another co-administrator has already asked for ownership, so nothing was requested.",
  transfer: "A transfer of ownership is already open, so nothing was requested.",
  unreachable: "The owner cannot be emailed, so nothing was requested.",
  /* An act asked from a sheet of a licence this Studio no longer acts on (ownership 7). */
  "shown-moved": "The licence shown changed while this was open, so nothing was sent. Start again.",
  /* "Nothing changed." added by the copywriter for the sign-in bug hunt, finding 5, so the desk's sentence and Studio's read alike. */
  stale: "This computer's clock is more than five minutes out, so the licence service did not take the request. Nothing changed. Once the clock is right, try again.",
  "slow-down": "There have been too many tries in the last hour. Try again later.",
  untrusted: "The licence service answered with nothing this Studio accepts, so nothing was kept. Write to us through etiuda.dev.",
  signature: "The licence service could not confirm this request against this Studio's key, so nothing was changed. Try again; if it happens again, write to us through etiuda.dev.", /* plant:s6-signature */
  replayed: "The licence service had already received this same request, most likely from this computer's own retry, so it did not take it twice. Try again.", /* plant:s6-replayed */
  malformed: "The licence service could not read this request, so nothing was changed. A newer version of Studio may be needed: look on etiuda.dev, or write to us there.", /* plant:s6-malformed */
  unreached: "The licence service could not be reached, so nothing was changed. Try again later.",
  /* What the service said when it did answer, for the Administration tab's acts (ADMIN_CODES): the designer's words. */
  owner: "This concerns the licence owner, so only they can do it. Nothing was changed.",
  "no-seat": "This person is no longer on the licence, or this account no longer administers it. Nothing was changed.",
  "not-coadmin": "This person is no longer a co-administrator, so ownership was not transferred.",
  trial: "The ownership of a trial licence cannot be transferred, so nothing was changed.",
  "no-transfer": "The transfer was already completed or cancelled, so nothing was changed.",
  "no-team": "The team or its leader changed while this was open, so nothing was changed. Start again from the current list.",
  "not-leader": "The team or its leader changed while this was open, so nothing was changed. Start again from the current list.",
  same: "The team or its leader changed while this was open, so nothing was changed. Start again from the current list.",
  moved: "The team or its leader changed while this was open, so nothing was changed. Start again from the current list.",
  /* The team people would join has lost its team leader, or a change of team leader waits on it: the page offers neither kind. */
  "no-leader": "The team or its leader changed while this was open, so nothing was changed. Start again from the current list.",
  moving: "The team or its leader changed while this was open, so nothing was changed. Start again from the current list.",
  signin: "This computer must sign in again before this can be done. Nothing was changed.",
  unavailable: "The licence service has a fault, so nothing was changed. Try again later.",
  /* A fault, or no answer, after an act was sent: whether it was made is not known (adminNo). */
  unconfirmed: "The licence service did not confirm the change. This page now shows whether it was made.",
  /* Another computer's sign-out, no answer or none this Studio knows: the row stays as the list gives it. */
  "end-unconfirmed": "The licence service did not confirm that the computer was signed out. Try again.",
  /* Sign-in (board 980, stage 2): the copywriter's words. */
  "signin-none": "That sign-in provider is not offered by this Studio, so nothing was changed.",
  "signin-cancelled": "The sign-in was cancelled, so nothing was changed.",
  "signin-browser": "No browser could be opened for the sign-in, so nothing was changed. Try again once this computer has a browser set to open links.",
  "signin-refused": "The sign-in provider ended the sign-in without an answer Studio can use, so nothing was changed. Try again.",
  "signin-state": "The browser came back with an answer that was not this sign-in's, so it was not used. Try again.",
  "signin-expired": "The sign-in's answer had expired by the time Studio used it, so nothing was changed. Try again.",
  "signin-timeout": "No sign-in came back from the browser within five minutes, so nothing was changed. Try again.",
  /* A managed installation (decision 49): an account the organisation's pin does not take, the copywriter's refusal; another account
     where the organisation keeps the one signed in; an act the managed computer does not offer, her
     locked row's sentence. */
  "signin-tenant": "The organisation has not given this account access to Etiuda, so it cannot sign in. Its IT department can give access.",
  "signin-other": "Only the account already signed in can sign in again on this computer, and that was another account, so nothing was changed.",
  "managed-act": "Set by the organisation's IT department, so it cannot be changed here.",
  "signin-token": "This account's sign-in was not accepted, so nothing was changed. Try again; if it happens again, write to us through etiuda.dev.",
  /* The two "not allowed" states (decision 20 (b)), each its own sentence: the copywriter's, the page drawing each half in
     its place. Her "All {N} are in use." is left out of the lead seat's: the service's answer names no count. */
  "signin-org": "This account's organisation has not allowed Etiuda at its sign-in provider. Its IT department can allow it; another account can be used meanwhile.",
  "signin-no-licence": "No Etiuda licence has a seat for this account. A trial, a purchase, or the licence owner assigning this account as team leader gives it one. Another account can be used instead.",
  "signin-full": "This licence has no free seat. The licence's owner can release one in Studio, from the Menu, under Settings, then Account.",
  /* The licence service's "trial-full": the trial this account had a seat on has ended and the licence bought after it has no seat free. The
     designer's words. */
  "signin-trial-full": "The trial this account had a seat on has ended, and the licence bought after it has no free seat for this account. The licence's owner or an administrator can add seats or admit you again. Your work stays on this computer.",
  /* The licence service's "other-account" (its keyHeld): the account signed in here is not the one this computer's team licence belongs
     to, which is never named. The copywriter's words. */
  "signin-other-account": "This computer's team licence belongs to another account. Sign in with that account instead. To use this one here, first sign out, from the Menu, under Settings, then Account.",
  /* A person removed from the licence by its owner or a co-administrator (the service's "removed"): at their own sign-in, and at a
     team leader's invitation or confirmation of them. The designer's words. */
  "signin-removed": "An administrator has removed you from this licence. To work on it again, ask them to add you back.",
  /* The same at their own sign-in, with an invitation waiting for them. */
  "signin-removed-invited": "An administrator has removed you from this licence. An invitation is waiting for you. To accept it, sign in to Etiuda Desk with this account.",
  removed: "An administrator has removed this person from the licence, so only an administrator can add them back.",
  /* An address of a pasted list that an administrator removed from the licence: the designer's words; asked alone, the invitation adds the person back. */
  "removed-listed": "Removed from the licence earlier, so not invited. To add this person back, invite this address on its own.",
  /* A licence whose seats follow Microsoft Entra (decision 49, held for a ruling): the copywriter's words. */
  "signin-no-role": "This account has no Etiuda role in its organisation, so it holds no seat. Its IT department assigns the roles.",
  /* A token holding the Agent role and not the Team leader's: the copywriter's words. */
  "signin-agent-role": "This account has the Agent role in its organisation, and Studio is for team leaders. The organisation's IT department assigns the Team leader role to its Microsoft accounts.",
  managed: "Seats on this licence follow the roles the organisation's IT department assigns, so nothing was changed here.",
  "signin-ask": "This Studio could not renew its sign-in. Sign in again below.",
  /* The service takes no Studio without a key of its computer's own (computerHere), which this sign-in, from before one was made, has none of. */
  computer: "This Studio could not renew its sign-in. Sign in again below.",
  /* A provider pressed in the sign-in preview (signInOffer): the copywriter's. */
  "signin-preview": "Sign-in is not set up yet, so nothing was sent. This is a preview.",
  /* Sign out everywhere on a licence of the directory's seats, refused: the designer's words. */
  "signout-no-role": "This work account does not hold Etiuda's administrator role (Etiuda.Admin) in your company's Microsoft sign-in, so no one was signed out. Whoever manages the directory can give the role.",
  "signout-token": "The sign-in with your work account has expired and could not be renewed, so no one was signed out. Sign in again, then repeat this.",
  "signout-unreached": "Your company's Microsoft sign-in could not be reached, so no one was signed out. Try again in a few minutes.",
  "signout-no-licence": "This work account belongs to a different company's directory from this licence's, so no one was signed out. Sign in with a work account from the company that holds this licence.",
  /* A team leader's act on a co-administrator (a withdrawal, a seat freed), refused "administrator": the designer's words, {NAME} the person;
     where no name is known, the designer's form without it. */
  "administrator": "{NAME} is a co-administrator of this licence, so nothing was changed. Only the licence's owner or another administrator can do this.", /* plant:said-administrator */
  "administrator-unnamed": "A removal was refused because that person is a co-administrator of this licence, so nothing was changed. Only the licence's owner or another administrator can do this.",
  /* Free seat, of either kind, pressed where this Studio's own lead seat is not current (lapsed, freed, a licence refunded): the
     service's 403 not-lead. The copywriter's words. */
  "not-lead": "This account no longer leads a team on this licence, or its seat has ended. Sign in again under Account to take one, if the licence still has one for this account.", /* plant:s46-not-lead */
  /* Board 1017: no code in any sentence; the copywriter's words, last section. */
  "lead-name-address": "That is not an email address, so nobody was named.",
  "already-invited": "Another team leader on this licence has already invited this address, so this invitation was not made.",
  /* The same, naming the lead whose invitation stands (the service's `name`). Words: a placeholder for the copywriter. */
  "already-invited-named": "Another team leader on this licence, {NAME}, has already invited this address, so this invitation was not made.",
  /* An invitation where the seats follow Entra (service invite): several people behind the address typed, the person picked no longer one
     to invite, or nobody of the licence's organisations signed in with the address. Words: placeholders for the copywriter. */
  "invite-several": "Several accounts use this email address, so no one was invited.",
  "invite-gone": "This person can no longer be invited.",
  /* An address the service may not email (invite's "domain"), and an Administration field that holds something that is no domain. The first is
     the copywriter's, as are a public mail service's two; the others await the copywriter. */
  "invite-domain": "{DOMAIN} is not among the domains your organisation allows. The licence's owner can add it in Administration.",
  "invite-public-domain": "{DOMAIN} is a public mail service, so this address was not invited. Use a work address.",
  "public-domain": "{DOMAIN} is a public mail service, so it cannot be added. The list was not changed.",
  "invite-domains-form": "Write domains such as example.com, separated by commas.",
  "invite-not-signed-in": "No one was invited. An invitation needs a recent sign-in to Etiuda with this email address, on an account the organisation has given access to Etiuda.",
  "switch-owner": "Only the licence's owner can change who may take a desk seat, so nothing was changed.",
  /* From the list, a lead the service will not let admit anyone. */
  "person-lead": "Admitting people needs this Studio signed in and this catalog shared with a team, so nobody was admitted.",
  /* Board 1017: each press its own ending (the test architect's read, D3); the copywriter's words. */
  "person-lead-invite": "Inviting people needs this Studio signed in and this catalog shared with a team, so nobody was invited.",
  "person-lead-withdraw": "Withdrawing an invitation needs this Studio signed in and this catalog shared with a team, so the invitation still stands.",
  "person-lead-confirm": "Confirming people needs this Studio signed in and this catalog shared with a team, so nobody was confirmed.",
  "person-lead-decline": "Declining a request needs this Studio signed in and this catalog shared with a team, so the request still waits.",
  /* The owner's confirm onto a team only freed or lapsed leads' doors hold (the service's "team-unled"): placeholder words until the copywriter's. */
  "team-unled": "This team has no active team leader, so nobody was confirmed. The request still waits: confirm it from a team that has one, or decline it.",
  /* Who stays under a coming seat reduction (seat/stay, piece c): the copywriter's, section 7. */
  "stay-full": "More people are chosen than the licence will have seats for, so nothing was changed.",
  /* A team leader's admission (person/admit, by the list or by a Join's confirmation) on a licence with no seat free: the service's "full",
     the one limit on a team's size. The copywriter's ordinary line; a managed licence refuses invite and admit outright
     ("managed") and never reaches this. {NAME} is left for the page, which knows whom the row shows (fullSaid). */
  "seat-full": "Every seat on the licence is taken, so {NAME} was not invited. The licence's owner can add seats or release one, from the Menu, under Settings, then Account.",
  "stay-none": "One of the people chosen no longer holds a seat on this licence, so nothing was changed.",
};
const licenceSaid = (reason) => LICENCE_SAID[reason] || LICENCE_SAID.unreached;
/* The codes the Administration tab's acts tell in their own words. Every other page keeps what it said for them before, the sentence for no answer:
   its acts were not read against these words (licenceSaidElse), but for "signin", true of any act. */
const ADMIN_CODES = new Set(["owner", "no-seat", "not-coadmin", "trial", "no-transfer", "no-team", "not-leader", "no-leader", "moving", "same", "moved", "unavailable", "fault", "present", "asked", "transfer", "unreachable"]);
/** A refusal of an act of the Administration tab. A fault, or an answer that never came, leaves it not known whether the service made the act:
 *  the sentence says so and `said.why` is "unknown", which the page answers by reading its lists again. Any other reason has its own sentence, or the
 *  general one, and is its own `why`. */
function adminNo(R, a) {
  const reason = a && a.reason ? String(a.reason) : "unreached";
  if (reason === "fault" || reason === "unreached") { const no = R.refuse(licenceSaid("unconfirmed")); no.said.why = "unknown"; return no; }
  const own = LICENCE_SAID[reason] ? reason : "refused";
  const no = R.refuse(licenceSaid(own));
  no.said.why = own;
  return no;
}
const licenceSaidElse = (reason) => (ADMIN_CODES.has(reason) ? LICENCE_SAID.unreached : licenceSaid(reason));
/** A refusal of one act on one person, the service's reason beside its sentence, so the page tells a refusal from no answer ("unreached").
 *  A service out of order ("unavailable", "fault") did nothing either way and is no answer. `none` is the sentence's key where this
 *  Studio holds no seat to act from. */
function personNo(R, a, none) {
  const no = R.refuse(licenceSaidElse(a && a.reason === "no-seat" ? none : a && a.reason));
  const why = String((a && a.reason) || "unreached");
  no.said.why = why === "unavailable" || why === "fault" ? "unreached" : why; /* plant:person-why */
  return no;
}
/** The full licence at an admission, said with the name left empty and marked, so the page puts the row's own name in. */
function fullSaid(R) {
  const no = R.refuse(licenceSaid("seat-full"), { NAME: "" });
  no.said.why = "seat-full";
  return no;
}
/* The key file at `at`, read once and judged on those bytes: {bytes, read, open, shut}. `shut` is true where this computer sealed it and cannot
   open it, or where it is no key file at all (`read` null). A refused read is thrown, never taken for either; null where there is no file.
   With `R`, the system's own sealing is tried before the key is judged. */
async function keyJudged(at, R) {
  const S = await signLib();
  let bytes = null, read = null, open = null;
  try { bytes = readOwn(at); } catch (e) { if (refusedRead(e)) throw e; return null; }
  try { read = S.readKeyFile(at, bytes); } catch { read = null; }
  const here = !!read && read.kept === S.OS_WRAP;
  if (R && (here || !read)) keySeals(R, true);
  if (read) try {
    open = S.unlockKey(read, here ? String(vault.open(Buffer.from(String(read.doc.private), "base64"))) : String(testOnly("STUDIO_KEY_PASSPHRASE") || ""));
  } catch { open = null; }
  return { bytes, read, open, shut: !read || (here && !open) };
}
/* The signing key in the file `at`, opened for the licence service's own requests, or null: one set aside for an account (src/kept-work.cjs). */
async function keyOpenAt(at) {
  const got = await keyJudged(at);
  return got ? got.open : null;
}
/** The lead's key opened for one signature, or null where there is none or it does not open. */
function leadOpen() { return asKeyHere(leadOpenNow); }
async function leadOpenNow() {
  /* From the sign-in under a new key until it stands in place here, the service knows this computer under that one. */
  const next = replacingNext();
  if (next) { const open = await keyOpenAt(next); return open ? Object.assign({}, open, administered(), await computerHere()) : null; }
  const S = await signLib();
  let read = null;
  try { read = S.readKeyFile(await keyFileNow()); } catch { return null; }
  if (!read) return null;
  const secret = await keySecret("licence");
  if (!secret) return null;
  let open = null;
  try { open = S.unlockKey(read, secret); } catch { return null; }
  return open ? Object.assign({}, open, administered(), await computerHere()) : open;
}
/* THIS COMPUTER'S OWN KEY (src/computer-key.mjs), as {computer} beside the signing key every request is signed with, or {} until a sign-in in
   the browser has made one: a Studio signed in before it had any sends none, as before. */
async function computerHere() {
  const K = await computerLib(), doc = K.readComputer(K.computerKeyFile(app.getPath("userData"))), shut = unreadOf(doc);
  /* A file there but not read is not no key: a request naming no computer is taken for a signed-out one's, so none is sent. */
  if (shut) return { computerShut: shut };
  const open = K.openComputer(doc, vault);
  return open ? { computer: open } : {};
}
/* The computer key a sign-in under the work in folder `dir` is made for, as {open, doc}: the one kept there while it stands, else a new one, sealed
   and not yet written (`made`). One the service has ended (`ended`, or the sign-in here ended from elsewhere) is never offered to it again. */
async function computerFor(dir) {
  const K = await computerLib(), doc = K.readComputer(K.computerKeyFile(dir));
  if (unreadOf(doc)) throw unreadOf(doc); /* a new key made now would be written over the one kept */
  const out = path.resolve(dir) === path.resolve(app.getPath("userData")) && !!readServiceState().signinOut;
  const open = doc && doc.ended !== true && !out ? K.openComputer(doc, vault) : null;
  if (open) return { open, doc, made: false };
  keySeals(await refusal());
  const made = K.makeComputer(vault);
  return { open: K.openComputer(made, vault), doc: made, made: true };
}
async function computerKeep(dir, doc) {
  writeWhole((await computerLib()).computerKeyFile(dir), JSON.stringify(doc, null, 1) + "\n", { mode: OWNER_ONLY });
}
async function computerForget() {
  try { fs.unlinkSync((await computerLib()).computerKeyFile(app.getPath("userData"))); } catch { /* none was kept */ }
}
/* THE LICENCE THIS STUDIO ACTS ON, the one place a request names it (the client's namedLicence): of the licences its person administers,
   the one last chosen on this computer, else the one they own, else the first; where they administer none, the licence its key sits on. */
function administered() {
  const st = readServiceState(), ref = adminLicenceOf(st);
  return ref ? { licence: ref } : {};
}
const REF_RE = /^[0-9a-f]{32}$/;
/* The licences the person administers as kept here: a sign-in's list, or the one licence the administrator's card names, its directory's. */
function administeredList(st) {
  if (st.by === "signin") return Array.isArray(st.signinAdministers) ? st.signinAdministers : [];
  const c = st.by === "admin" && st.adminCard && typeof st.adminCard === "object" ? st.adminCard : null; /* plant:admin-card-administers */
  return c && REF_RE.test(String(c.licence)) && c.seats ? [{ licence: c.licence, name: typeof c.org === "string" && c.org ? c.org : null, role: "directory",
    held: Number(c.seats.held) || 0, of: Number(c.seats.of) || 0 }] : [];
}
/** The licence this person owns, as {licence}, from what they administer, else the one their key sits on; {} where neither is known. */
function ownedLicence(st) {
  const own = administeredList(st).find((x) => x.role === "owner");
  const ref = own ? own.licence : st.licenceRef;
  return typeof ref === "string" && REF_RE.test(ref) ? { licence: ref } : {};
}
function adminLicenceOf(st) {
  const list = administeredList(st);
  const chosen = readStore().adminLicence;
  const pick = list.find((x) => x.licence === chosen) || list.find((x) => x.role === "owner") || list[0]; /* plant:admin-chosen */
  if (pick) return pick.licence;
  return typeof st.licenceRef === "string" && REF_RE.test(st.licenceRef) ? st.licenceRef : "";
}
/** The licences the page's chooser lists, each {licence, name, role, held, of}, and the one the tab shows. */
function administersView(st) {
  const list = administeredList(st);
  return { administers: list.map((x) => Object.assign({}, x)), adminLicence: list.length ? adminLicenceOf(st) : "" };
}
/** The lead's key's public half now, or "". */
function leadPub() {
  return asKeyHere(async () => { try { const read = (await signLib()).readKeyFile(await keyFileNow()); return read ? read.public : ""; } catch { return ""; } });
}
/* A licence and a grant name a key, so an activation on a Studio with none makes it first, as the first publish does (finding 9);
   a key that will not open is said, and nothing is sent. */
function leadReady(R) { return asKeyHere(() => leadReadyNow(R)); }
async function leadReadyNow(R) {
  if (await keyNone()) {
    await makeKey({ mark: false });
    /* Remembered as made here, with the relay spaces already made, so a team key's backup copy restored next may take its place
       while it has signed nothing (keyUnspent, item 10). */
    const K = await teamStore(), at = await teamsAt();
    let relay = [];
    try { relay = K.relayTeams(at).filter((t) => t.created).map((t) => t.rt); } catch { relay = []; }
    writeStore(Object.assign({}, readStore(), { keyMade: { pub: await leadPub(), relay } })); /* plant:k10-mark */
  }
  const open = await leadOpen();
  if (!open) throw R.refuse("Not sent. This Studio cannot sign on this computer. Sign in again to restore signing.");
  return open;
}
/* WHICH KEY A SIGN-IN STARTS UNDER AND ENDS UNDER. The token names the key its request was made for, and which account signs in is known only
   from that token: it starts under the key here, else the one of the account whose work was set aside last, and the flow asks signInKeyFor
   for the account's own. That is the key set aside for it; else the key here, where it is the account's or no account is recorded with it;
   else one made now in the account's folder, since the work here is another account's and no one signs in over it. `home` is that folder,
   "" for the key here; the work of both changes places at the next start (signInMoves). */
async function signInKeyFirst(R) {
  const ud = app.getPath("userData"), last = (await keyNone()) ? Kept.lastOf(ud) : "";
  const open = last ? await keyOpenAt(path.join(Kept.keptAt(ud, last), KEY_NAME)) : await keyShutNew(R);
  return open || leadReady(R);
}
/* A KEY HELD HERE THAT DOES NOT OPEN refuses every act that signs. Where the work here has an owner, a sign-in starts under a new key, marked
   `fresh` and held in memory: nothing is written until the service has taken it (keyStandsIn), and only the owner's account is let through. */
async function keyShutNew(R) {
  if (!workOwner() || replacingNext()) return null;
  const got = await keyJudged(await keyFileNow(), R);
  if (!got || !got.shut) return null;
  const S = await signLib(), pair = await S.makePair();
  return Object.assign(S.unlockKey(S.osFile(pair, vault.seal(pair.der)), pair.der), administered(), { fresh: pair });
}
/* The held key tried once more, before the service is asked and again before anything moves: one that opens now is left, and the next press
   signs in under it. */
async function stillShut(R) {
  const got = await keyJudged(await keyFileNow(), R);
  if (!got || !got.shut) throw R.refuse("This Studio has a signing key already, so no other was made.");
  return got;
}
/* The name beside the key file `at` for one that does not open: the copy that already holds `bytes`, else the next free one, so none is
   written over. */
function unopenedAt(at, bytes) {
  const stem = at.replace(/\.json$/i, "") + ".unopened-";
  let n = 1;
  while (fs.existsSync(stem + n + ".json") && !(bytes !== undefined && readOwn(stem + n + ".json").equals(bytes))) n++;
  return stem + n + ".json";
}
/* BESIDE A SIGNING KEY THAT DOES NOT OPEN, each team key in the file `teams` and this Studio's key at the store in the folder `dir` step
   aside where the system no longer opens them, or the account's copy could not be fetched or its keys kept. */
async function sealedShutAside(teams, dir) {
  const K = await teamStore(), own = path.join(dir, leadStoreLib.OWN_NAME), ownShut = leadStoreLib.ownKeyShut(own, vault);
  let rows = [];
  /* A damaged teams file is left as it is, so it shuts nobody out. */
  try { rows = Object.entries(K.teamsRead(teams)); } catch (e) { if (refusedRead(e)) throw e; }
  for (const [team, row] of rows)
    for (const [n, sealed] of Object.entries((row && row.keys) || {})) if (!K.openOne(vault, sealed)) K.setAsideTeamKey(teams, team, n);
  if (ownShut) fs.renameSync(own, unopenedAt(own));
}
/* The relay spaces of the teams file `teams` already made: a refused read is thrown, for none would count every one as made since. */
async function relaysMadeIn(teams) {
  const K = await teamStore();
  try { return K.relayTeams(teams, true).filter((t) => t.created).map((t) => t.rt); } catch (e) { if (refusedRead(e)) throw e; return []; }
}
/* THE NEW KEY TAKES THE PLACE OF THE ONE THAT DOES NOT OPEN, which is copied beside it first and recorded as an old key. It counts as unused
   (keyUnspent), so the account's copy gives the former one back. */
async function keyStandsIn(pair) {
  const R = await refusal(), teams = await teamsAt(), at = await keyFileNow();
  const { bytes, read: held } = await stillShut(R), aside = unopenedAt(at, bytes);
  await sealedShutAside(teams, app.getPath("userData"));
  if (!fs.existsSync(aside)) writeWhole(aside, bytes, { mode: OWNER_ONLY });
  const relay = await relaysMadeIn(teams);
  const cur = readStore(), old = (Array.isArray(cur.oldSigningKeys) ? cur.oldSigningKeys : []).filter((x) => !(x && x.file === aside));
  /* Recorded before the key takes its place: a stop between the two leaves a record of a key not in place, never a key in place unrecorded. */
  await keepStore(Object.assign({}, cur, { keyMade: { pub: pair.public, relay, stands: true },
    oldSigningKeys: old.concat(held ? [{ file: aside, keyId: held.keyId, public: held.public, when: todayStamp() }] : []) })); /* a damaged file names no key */
  await keepHere(pair, (where, R) => { if (!fs.readFileSync(where).equals(bytes)) throw R.refuse("This Studio has a signing key already, so no other was made."); });
  Promise.resolve(leadStoreOf().retake()).catch(() => {});
}
/* The refusal of a sign-in that brought another account than the one this computer keeps. */
function signInOtherNo(R) {
  const no = R.refuse(licenceSaid("signin-other"));
  no.said.why = "signin-other";
  return no;
}
/* Whose the work here is: the account recorded with it, else the one signed in. */
function workOwner() {
  const own = Kept.ownerOf(app.getPath("userData")), st = readServiceState();
  return own ? own.person : st.by === "signin" || st.by === "admin" ? String(st.signinPerson || "") : "";
}
async function signInKeyFor(person) {
  const R = await refusal(), S = await signLib(), ud = app.getPath("userData"), home = Kept.keptAt(ud, person);
  if (!home) return null;
  Kept.ownerNow(ud); /* unread, the work here may be another's, and this person would be signed in under its key */
  const owner = workOwner();
  const at = path.join(home, KEY_NAME);
  if ((owner !== person || (await keyNone())) && fs.existsSync(at)) { /* plant:kw-kept-key */
    const got = await keyJudged(at, R);
    if (got && got.open) return { open: got.open, home };
    /* One that is damaged, or that this computer sealed and no longer opens, steps aside beside it, never deleted, so its owner is not shut out of
       this computer: a key is made there for them, and the teams come back from the person's own store. A passphrase copy is left as it is. */
    if (!got || !got.shut) throw R.refuse("This Studio has a signing key already, so no other was made.");
    await sealedShutAside(path.join(home, "teams.json"), home); /* plant:kw-key-aside */
    fs.renameSync(at, unopenedAt(at));
  } else if (!owner || owner === person) return { open: await leadReady(R), home: "" }; /* plant:kw-other-account */
  keySeals(R);
  const pair = await S.makePair(), rows = path.join(home, Kept.FIELDS_NAME), waiting = bookOrNone(rows); /* unread, no key is made */
  fs.mkdirSync(home, { recursive: true });
  /* The teams waiting there are from before this key, so it counts as one that has signed nothing (keyUnspent). */
  const before = await relaysMadeIn(path.join(home, "teams.json"));
  writeWhole(rows, JSON.stringify(Object.assign({}, waiting, { keyMade: Object.assign({ pub: pair.public, relay: before }, before.length ? { stands: true } : {}) })));
  writeWhole(at, JSON.stringify(S.osFile(pair, vault.seal(pair.der)), null, 1) + "\n", { mode: OWNER_ONLY });
  return { open: await keyOpenAt(at), home };
}
async function licenceCtx(lead, now, keyFile) {
  const L = await licenceLib(), Rl = await relayLib();
  return { lead, now, dir: app.getPath("userData"), grantFile: Rl.grantFileOf(keyFile || await asKeyHere(keyFileNow)),
    trustedKey: L.trustedKeyNow(), roots: relayRootsNow() };
}
const dayOf = (ms) => (Number.isFinite(ms) ? new Date(ms).toISOString().slice(0, 10) : null);
/* A PAID ACT ON A STUDIO NOBODY SIGNED IN TO (decision 16; the review of 2026-11-12, finding 5): the page's paidWaits
   (ui/app.js), held here too, so a call that does not come through the page's own screen is refused as the page would refuse it,
   with the page's sentence, marked as the pause so Sign in stands beside it. With a provider offered (the preview's counted, as the
   page counts them) and no licence activated here by any way, reading statistics, taking proposals and publishing to a team wait. */
async function signInWaitsNow() {
  const st = readServiceState();
  /* An administrator signed in holds no seat (decision 49), so their paid acts wait as a Studio nobody signed in to does. */
  if (typeof st.by === "string" && st.by && st.by !== "admin") return false; /* plant:admin-waits */
  return (await signInOffer()).signIn.length > 0; /* plant:f5-offered */
}
async function signInWaits(frame) {
  if (!(await signInWaitsNow())) return;
  const waits = (await refusal()).refuse(frame);
  waits.said.why = "paused";
  throw waits;
}
/** Why the sign-in here has ended from elsewhere (src/licence-client.mjs signinOut), for the page, whose door then stands alone whatever
 *  certificate is left; "" where it has not. */
function signInOver(st) {
  return st.by === "signin" && ["ended", "removed", "role"].indexOf(st.signinOut) >= 0 ? st.signinOut : "";
}
/* THIS STUDIO'S OWN SEAT CERTIFICATE NOW (review xi, A1 and A2): the one licence-service.json keeps (seatCerts.studio, which on a licence
   that follows Entra is its lead certificate), judged for this Studio's key on the floor's clock (src/desk-seat.mjs checkOwnSeat), with the key itself
   opening on this computer, asked once a run, so the files copied to another computer work on nothing. A licence-service.json another
   program holds keeps the certificate this run last verified, judged again on the clock, so a scanner or a sync client strands nobody;
   nothing unverified is ever taken on its word. seatWhyNow answers "" where it holds, else why not (seatWhyOf), for the door's
   sentence; seatedNow is whether it holds. */
let seatSeen = null;
const keyOpensHere = new Set();
/** Why this Studio's own certificate does not hold, from checkOwnSeat's answer: "update" where it requires a field this build does not
 *  understand, "expired" past its end, "refused" for any other fault. */
function seatWhyOf(got) {
  if (got && got.ok === true) return "";
  const why = got && got.why;
  return why === "must" ? "update" : why === "expired" ? "expired" : "refused"; /* plant:seat-why-of */
}
async function seatedNow() { return (await seatWhyNow()) === ""; }
async function seatWhyNow() {
  const L = await licenceLib(), D = await deskSeatLib();
  let st = null, held = false;
  try { st = JSON.parse(fs.readFileSync(serviceStateAt(), "utf8")); }
  catch (e) { held = !!e && ["EPERM", "EACCES", "EBUSY"].indexOf(e.code) >= 0; st = null; } /* plant:state-seat */
  const pub = await leadPub();
  const certs = st && st.seatCerts && typeof st.seatCerts === "object" ? st.seatCerts : null;
  const cert = held ? (seatSeen && seatSeen.pub === pub ? seatSeen.cert : null) /* plant:seat-held */
    : certs && certs.studio ? certs.studio : null;
  if (!cert) return "none";
  /* A damaged key file names no key: said as one that does not open, so the door offers the way back. */
  if (!pub) {
    let got = null;
    try { got = await keyJudged(await asKeyHere(keyFileNow)); } catch { got = null; }
    return got && !got.read ? "key" : "none";
  }
  const got = D.checkOwnSeat(cert, { key: pub, now: L.clockFor({}, cert.issued), dir: app.getPath("userData") });
  if (got.ok !== true) return seatWhyOf(got); /* plant:seat-check */
  if (!keyOpensHere.has(pub)) {
    if (!(await leadOpen())) return "key"; /* plant:seat-why-key */
    keyOpensHere.add(pub);
  }
  if (!held) seatSeen = { cert, pub };
  return "";
}
/** This Studio's own certificate, where it holds now; else undefined. */
async function seatFor() { if (asLead.getStore()) return (await seatedNow()) ? formerSeat(asLead.getStore(), "studio") || undefined : undefined; return (await seatedNow()) && seatSeen ? seatSeen.cert : undefined; }
/** The person this Studio is signed in as, by the pseudonym the licence service named them in the certificate of its sign-in, on the licence its
 *  desks' certificates name; "" where that certificate does not hold here. A former key's own is never read for it. */
function ownPersonNow() {
  return asKeyHere(async () => { const c = await seatFor(), ref = seatRefNow(); return c && ref && c.licence === ref && typeof c.person === "string" ? c.person : ""; });
}
/* THE SENTENCE A STUDIO THAT DOES NOT WORK ANSWERS A CLOSED CHANNEL WITH, marked as a stop so the page can show the door (the
   words are the copywriter's to settle; the page reads the mark, not the sentence). */
const STOPPED_SAID = "Studio works after signing in with a trial or a licence, so nothing was done.";
async function stoppedRefusal() {
  const stopped = (await refusal()).refuse(STOPPED_SAID);
  stopped.said.why = "stopped";
  return stopped;
}
async function stoppedAnswer() { return bad(await stoppedRefusal()); }
/* DOES THIS STUDIO WORK, ASKED AT AN ACT'S OWN TURN (the gate; review xi: it rests on the sign-in's seat certificate alone): on this
   Studio's own seat certificate, which the licence service signs for this Studio's key at each sign-in and renewal and which runs at
   most thirty days (seatedNow). A sign-in's state alone, an administrator (no seat) and an ended trial do not. Every channel the table
   closes, publishing among them, and each background act Studio starts (the team watch, the catalog watches, the relay's sync, the
   waiting check), asks it when it runs, never once at launch; a failure to judge is a Studio that does not work. No act below the
   gate judges it again but a publish, which waits for the server and the teams' locks first.
   The first time it turns from not working to working, the background acts the stopped Studio let go are started (resumeBackground). */
let worksWas = null;
async function worksNow() {
  let works = false;
  try { works = await seatedNow(); } /* plant:works-seat */ catch { works = false; }
  const was = worksWas;
  worksWas = works;
  if (works && was === false) setImmediate(() => { resumeBackground(); });
  return works;
}
/* What a Studio that did not work let go, started once it works: the catalog watches, a look at the teams and a
   sync of the relay, each of which asks worksNow again at its own turn. */
function resumeBackground() {
  if (relayClosed) return;
  armCatalogWatches();
  teamWatch("");
  relaySync();
}
/** What the Licence cover shows: the licence this Studio works on, the relay grant held for this key and its end, how this Studio
 *  was activated and when it was last checked, and whether the key changed since. No key or address. */
async function licenceNow() {
  const C = await licenceClient(), Rl = await relayLib();
  const st = readServiceState(), lead = await leadPub(), now = Date.now();
  const g = lead ? C.grantHeld(Rl.grantFileOf(await keyFileNow()), lead, now, relayRootsNow()) : null;
  const seatWhy = await seatWhyNow();
  return {
    licence: licenceShown(st, seatWhy === "", now, seatWhy), /* plant:seat-why-shown */
    /* Whether this Studio works now (worksNow, on its own seat certificate): the gate's own answer. */
    works: await worksNow(),
    grant: g ? { until: dayOf(g.until), paid: g.paid === true } : null,
    by: typeof st.by === "string" ? st.by : null,
    checked: dayOf(Number(st.checked)),
    /* The moment of the last answered check, for Account's Last checked, and whether a try since went unanswered. */
    checkedAt: Number(st.checked) > 0 ? Number(st.checked) : null,
    unanswered: Number(st.tried) > Number(st.checked || 0),
    keyChanged: !!(st.by && lead && st.lead !== lead),
    /* Sign-in (board 980): the providers offered, by name alone, the one signed in with, and whether a renewal needs the lead. */
    ...(await signInOffer()),
    provider: (st.by === "signin" || st.by === "admin") && typeof st.provider === "string" ? st.provider : null,
    /* The account signed in, for this computer's own drawing of it: its full name, and its picture as a data: address ("" where none). */
    accountName: (st.by === "signin" || st.by === "admin") && typeof st.signinName === "string" ? st.signinName : "", /* plant:st-account-name-handed */
    picture: pictureNow(st),
    signinAsk: st.signinAsk === true,
    signinOut: signInOver(st), /* plant:so-out-handed */
    /* Whether this sign-in is kept here, so Sign out everywhere on a licence of the directory's seats asks no browser (directorySignOut). */
    signinKept: signinKeptHere(st),
    /* A renewal refused because the person was removed from the licence: Account says so in place of the renewal's line. */
    signinRemoved: st.by === "signin" && st.signinAsk === true && st.signinRemoved === true,
    /* Why, where the trial this account was on has ended and the licence bought after it has no seat for it (the service's "trial-full"). */
    signinTrialFull: st.signinAsk === true && st.signinTrialFull === true, /* plant:shell-trial-full */
    /* The person's store as Account says it (leadStoreShown). */
    store: await leadStoreShown(),
    /* Another account signed in, and the switch to it waits for the open editors (switchGoes): its address, "" where the provider names none. */
    switching: switchHeld(),
    /* A Sign out whose key the licence service has not yet ended (keyEndOwedStep). */
    keyEndOwed: keyEndOwedNames().length > 0,
    /* Replace the keys, as it stands (replaceShown). */
    replacing: await replaceShown(),
    /* An administrator of a licence whose seats follow Entra, signed in with no seat (decision 49): the provider and the licence's
       card as licence/admin last answered it. */
    admin: adminNow(st),
    /* Whether this person owns the licence. The sign-in's code stays in this process: no screen shows, asks or copies one (board 1017). */
    signinOwner: ownerHere(st) || (st.by === "signin" && typeof st.signinOwner !== "boolean" ? null : false), /* null: the service has not said */
    /* The licences this person administers, for the Administration tab's chooser, and the one it shows. */
    ...administersView(st),
    /* A team is its lead's own (decision 47): whether this lead, on a trial of its own, should ask its organisation's owner to name
       it; and to the owner of a paid licence its switch, and whether this Studio has yet asked the owner about it once. */
    signinAskOwner: st.by === "signin" && st.signinAskOwner === true,
    /* A managed tenant's person who also bought a licence of their own: which of the two they use, and why (decision 49). */
    signinCause: st.by === "signin" && (st.signinCause === "own-licence" || st.signinCause === "assigned") ? st.signinCause : null,
    /* Where this person's seat left a team for a licence they bought: each entry by its key, once per which the page tells them, and the team. */
    left: leftNow(st), /* plant:left-shell-person */
    told: toldNow(st),
    /* Board 1020: whether Buy goes anywhere, what this person pays (the portal as a yes or no) and a payment held naming them; no address. */
    buy: BUY.buyView(st, ORDER_ORIGIN, managedHere()),
    /* A team's relay refused this Studio's seat (a licence that follows Entra): "removed" where the service found no role, else "renew". */
    relaySeat: st.by === "signin" && relaySeatRefused.size ? (st.signinNoRole === true ? "removed" : "renew") : "",
    orgDesks: ownerHere(st) && typeof st.orgDesks === "boolean" ? st.orgDesks : null,
    statsPeople: statsPeopleNow(), /* plant:stats-state */
    /* Whether the account signed in belongs to a company's Microsoft directory, which may hold guests. */
    signinDirectory: st.by === "signin" && st.provider === "microsoft" && typeof st.signinOrg === "string" && st.signinOrg !== "" && st.signinOrg !== "personal",
    orgDesksAsk: ownerHere(st) && typeof st.orgDesks === "boolean" && !!st.licenceRef
      && st.orgDesksAsked !== st.licenceRef, /* plant:t-ask-once */
    /* Whether this system's store seals for real (vault.available); where it does not, no sign-in is kept and Account says so. */
    signinKeeps: vault.available(),
    ...(vault.available() ? {} : { signinUnkept: noKeyring() ? "keyring" : "windows-seal" }),
    hasKey: !!lead,
    signing: await signingNow(),
    relayTeams: (await relayLapses()).teams, /* plant:g2s-cover */
    ...managedShown(), ...(policyWaits() ? { buy: null } : {}), ...policyUnreadShown(),
  };
}
/* WHOSE FIGURES THIS PERSON MAY SEE, as Studio last read it for the licence their seat is on (the company's choice): true only where
   that was the whole team and each person; never read is false. A person's figures reach the page or an export only where this is true. */
function statsPeopleNow() { return readServiceState().statsPeople === true; }
/* THE LICENCE AS THE COVER SAYS IT: from the service's answer kept beside the sign-in (licenceShown, src/licence-client.mjs keepWho) and
   whether this Studio's own certificate holds. With the certificate holding: the
   trial and its end, or the licence, its organisation, seats and updates as the service last said them (null where it said none, and the
   page then says it in its own line). Without: a trial the service said has ended reads ended, so the door says so; anything else is none.
   `why` is seatWhyNow's: on none, a certificate held that this
   Studio does not take is said as `unseated` ("refused", "update", "expired" or "key"), so the door names that and not a missing licence. */
function licenceShown(st, seated, now, why) {
  const plain = (o) => ({ status: o.status, paused: !!o.paused, org: o.org || null, seats: o.seats || null, devicesEach: o.devicesEach || null,
    updatesUntil: o.updatesUntil || null, trial: o.trial || null, unseated: o.unseated || null });
  const s = st && st.licenceShown && typeof st.licenceShown === "object" ? st.licenceShown : null;
  const ends = s && Number.isSafeInteger(s.trialEnds) ? s.trialEnds : null;
  const trial = (over) => ({ until: dayOf(ends), ends, over, signed: true });
  if (seated) {
    if (ends !== null) return plain({ status: "trial", trial: trial(false) });
    /* The day it is paid to, its end and whether this person administers it, for the one sentence said between the two. */
    const paid = s && typeof s.paidDay === "string" && Number.isSafeInteger(s.paidUntil) ? { paidDay: s.paidDay, paidUntil: s.paidUntil, administered: st.signinOwner === true
      || (Array.isArray(st.signinAdministers) && st.signinAdministers.some((x) => !!x && !!st.licenceRef && x.licence === st.licenceRef)) } : {};
    return Object.assign(plain({ status: "active", org: s && s.org, seats: s && s.seats, devicesEach: s && s.seats ? 3 : null, updatesUntil: s && s.updatesUntil }), paid);
  }
  if (ends !== null && ends <= now) return plain({ status: "trial-ended", paused: true, trial: trial(true) }); /* plant:shown-trial-ended */
  /* A paid licence the service said has ended (keepWho's signinEnded). */
  if (st && st.signinEnded === true) return plain({ status: "paid-ended", paused: true }); /* plant:shown-paid-ended */
  return plain({ status: "none",
    unseated: ["refused", "update", "expired", "key"].indexOf(why) >= 0 ? why : null }); /* plant:shown-unseated */
}
/** The administrator's view as the page is handed it, or null for anyone else: the provider and the card, no token or seal. */
function adminNow(st) {
  const c = st && st.by === "admin" && st.adminCard && typeof st.adminCard === "object" ? st.adminCard : null;
  if (!c) return null;
  const pool = (d) => ({ held: Number(d && d.held) || 0, of: Number(d && d.of) || 0 });
  return { provider: typeof st.provider === "string" ? st.provider : "", org: typeof c.org === "string" ? c.org : "",
    seats: pool(c.seats), waiting: Number(c.waiting) || 0, /* plant:admin-now-one */
    paidUntil: typeof c.paidUntil === "string" ? c.paidUntil : null, updatesUntil: typeof c.updatesUntil === "string" ? c.updatesUntil : null,
    ...(typeof c.paidDay === "string" ? { paidDay: c.paidDay } : {}), ...(typeof c.updatesDay === "string" ? { updatesDay: c.updatesDay } : {}) };
}
/** A refused sign-in, for Buy (board 1020): where the service refused "no-licence", the code its answer carried, kept as signinNoLicence
 *  (src/buy-path.cjs noLicenceKept), and what the answer tells of a request for an ownership; any other refusal drops what an earlier one left. Nothing is written where there is nothing to keep
 *  or drop, so a refusal leaves the state as it was. */
function keepRefused(a, C) {
  const st = readServiceState(), kept = BUY.noLicenceKept(a);
  const told = st.by === "signin" ? null : C.toldKept(a && a.told);
  if (!kept && st.signinNoLicence === undefined && !(told && (told.length || st.signinTold !== undefined))) return;
  const next = Object.assign({}, st);
  if (told && told.length) next.signinTold = told; else if (told) delete next.signinTold;
  if (kept) next.signinNoLicence = kept; else delete next.signinNoLicence; /* plant:buy-refused-keep */
  writeServiceState(next);
}
/** One act of the lead's: `way` "signin", `act(open, now)` the client's call. Kept only what is judged; the record of the
 *  activation follows it. `sealed` is a function answering the refresh token's seal once the act has run, and `provider` the
 *  sign-in's provider. */
async function licenceAct(way, act, sealed, provider, apart) {
  const R = await refusal(), C = await licenceClient();
  const now = Date.now();
  let open = await signInKeyFirst(R);
  const a = await act(C, open, now);
  if (!a || a.ok !== true) {
    if (way === "signin" && !apart) keepRefused(a, C);
    /* The reason rides with the sentence, so the sign-in's door can make the fact its heading and mark the step it stopped at. */
    const refused = R.refuse(licenceSaidElse(a && a.reason));
    refused.said.why = String((a && a.reason) || "unreached");
    throw refused;
  }
  /* The key it ended under (signInKeyFor). `home`, where that is the account's own folder: the grant and who is signed in wait there until the
     next start, so nothing here changes before the other account's work has gone. */
  const flowed = typeof sealed === "function" ? sealed() : sealed, key = flowed && flowed.key ? flowed.key : null, home = key ? key.home : "";
  if (key) open = key.open;
  /* Known at the service from this answer on, so kept before anything else is judged. */
  if (open.fresh) await keyStandsIn(open.fresh);
  if (flowed && flowed.computer && flowed.computer.made) await computerKeep((!key.here && home) || app.getPath("userData"), flowed.computer.doc);
  const keepState = (next) => {
    keyEndOwedDrop(open.public);
    if (home) { stateWaits(home, next); signinsOlderGone(home); return; }
    switchDropped();
    Kept.moveDropped(app.getPath("userData")); /* before the state: a mark that stays fails the sign-in with nothing changed */
    signinsOlderGone("");
    writeServiceState(next);
    if (relayRunner) relayRunner.doorsAgain(); /* plant:sd-signin */
    if (flowed && flowed.account) workOwned(flowed.account.person);
  };
  /* An administrator's card (decision 49) brings no licence or grant to take: it is kept as the sign-in's state, `by` "admin", with
     the refresh token's seal for Check now, and nothing of a lead's sign-in or an activation stays beside it. */
  if (way === "signin" && a.admin === true && a.card) { /* plant:admin-act */
    const keep = typeof sealed === "function" ? sealed() : sealed;
    const next = Object.assign({}, readServiceState());
    for (const k of SIGNED_IN_STATE.concat(["licenceRef"])) delete next[k];
    Object.assign(next, { by: "admin", lead: open.public, checked: now, tried: now, provider: String(provider || ""), adminCard: a.card });
    if (keep && keep.refreshSealed) next.refreshSealed = keep.refreshSealed;
    keepState(C.accountKept(next, keep && keep.account)); /* plant:st-account-kept-admin */
    return Object.assign(await licenceNow(), { took: { admin: "kept" } });
  }
  const got = await C.take(a, await licenceCtx(open.public, now, home ? path.join(home, KEY_NAME) : ""));
  /* A sign-in answered that the paid licence has ended is taken: the sign-in, the person and what they pay for are kept, and the door says
     the licence ended, with Buy or the portal (src/licence-client.mjs keepWho, signinEnded). Nothing else is taken without a licence or a grant. */
  const ended = way === "signin" && got.licence === "ended" && a.ended === C.PAID_ENDED; /* plant:signin-ended-taken */
  /* A co-administrator with no seat signs in to no licence and no grant: the sign-in and what they administer are kept, nothing else. */
  const seatless = way === "signin" && C.keepWho({}, a).signinSeatless === true; /* plant:signin-seatless-taken */
  if (!ended && !seatless && got.licence !== "kept" && got.grant !== "kept" && got.grant !== "older") throw R.refuse(licenceSaid("untrusted"));
  const next = Object.assign({}, readServiceState(), { by: way, lead: open.public, checked: now, tried: now });
  /* A sign-in's refresh token is kept only sealed and only for a sign-in (board 980). */
  delete next.refreshSealed;
  delete next.signinAsk;
  delete next.signinTrialFull;
  delete next.provider;
  const keep = typeof sealed === "function" ? sealed() : sealed;
  /* A sign-in keeps its refresh token's seal for the quiet renewal, which signin/renew binds by this key (decision 15 item 1),
     and who the service said this person is (keepWho). */
  delete next.signinSeed;
  delete next.signinOrg;
  delete next.signinCode;
  delete next.signinOwner;
  delete next.signinWho;
  delete next.signinAccess;
  delete next.licenceRef;
  delete next.signinAskOwner;
  delete next.signinNaming;
  delete next.orgDesks;
  delete next.adminCard;
  delete next.signinCause;
  delete next.seatCerts;
  delete next.signinNoRole;
  delete next.signinRemoved;
  delete next.signinOut;
  delete next.signinBuy;
  delete next.signinManaged;
  delete next.signinEnded;
  delete next.signinLeft;
  delete next.signinTold;
  delete next.signinAddress;
  delete next.statsPeople;
  delete next.signinName;
  delete next.signinPerson;
  delete next.signinNoLicence;
  delete next.signinSeatless;
  if (way === "signin") {
    next.provider = String(provider || "");
    if (keep && keep.refreshSealed) next.refreshSealed = keep.refreshSealed;
    /* The organisation its token named, for the hint its desks are given (board 980, stage 3). */
    if (keep && keep.org) next.signinOrg = keep.org;
    /* Who signed in, as a hash, kept only on a managed computer for the same-account rule (decision 49). */
    if (keep && keep.who) next.signinWho = keep.who;
    /* The licence service asked this person for its own access token (decision 49, section 11.11): remembered, a flag and never the
       token, so the next sign-in and every renewal start on the managed path; cleared at sign-out (SIGNED_IN_STATE). */
    if (keep && keep.access === true) next.signinAccess = true;
    Object.assign(next, C.keepWho({}, a));
    /* The account's full name and the hash standing for it, for this computer's own drawing of it (THE ACCOUNT'S PICTURE). */
    if (keep && keep.account) Object.assign(next, C.accountKept({}, keep.account)); /* plant:st-account-kept-lead */
  }
  keepState(next);
  /* A grant kept goes to every team on the relay at once (src/relay.mjs owesGrant), so a bought trial's team works on. */
  if (got.grant === "kept" && !home) relaySync();
  return Object.assign(await licenceNow(), { took: got });
}
answer("studio:licence", async () => guard(async () => licenceNow()));
/* SIGN-IN (board 980, stage 2; src/licence-client.mjs signInFlow). The lead presses a provider in the cover; the shell opens
   that provider's page in the system browser, waits at the loopback for the code, exchanges it through src/wire.cjs and
   signs in at the licence service, all as one act. The page hands over only the provider's name and is handed back what
   licenceNow says, never a token. The page the browser lands on once it comes back says how it ended, in the shell's language. */
/* THE PAGE THE BROWSER LANDS ON after the sign-in, by the landing's kind: [headline, line, tab title], the copywriter's words. */
const SIGNIN_PAGE_WORDS = {
  en: {
    seat: ["Signed in", "This Studio is signed in and has its seat. This tab can be closed.", "Signed in"],
    back: ["Sign-in received", "Etiuda Studio completes it and shows the result. This tab can be closed.", "Sign-in received"],
    appfail: ["The sign-in could not be finished", "Etiuda Studio shows why. This tab can be closed.", "Not finished"],
    org: ["Not allowed by this organisation", "Its IT department can allow it. Another account can be used instead. This tab can be closed.", "Not allowed"],
    cancelled: ["Sign-in cancelled", "This tab can be closed.", "Cancelled"],
    earlier: ["This tab is from an earlier sign-in", "It was not used. This tab can be closed.", "An earlier sign-in"],
    foot: "Shown by Etiuda Studio on this computer. This page sends nothing.",
  },
  pl: {
    seat: ["Zalogowano", "Studio jest zalogowane i ma miejsce w licencji. Tę kartę można zamknąć.", "Zalogowano"],
    back: ["Logowanie odebrane", "Etiuda Studio je dokończy i pokaże wynik. Tę kartę można zamknąć.", "Logowanie odebrane"],
    appfail: ["Nie udało się dokończyć logowania", "Etiuda Studio pokazuje, dlaczego. Tę kartę można zamknąć.", "Nie dokończono"],
    org: ["Organizacja nie zezwala na Etiudę", "Może to zmienić jej dział IT. Można też użyć innego konta. Tę kartę można zamknąć.", "Bez zgody organizacji"],
    cancelled: ["Logowanie anulowano", "Tę kartę można zamknąć.", "Anulowano"],
    earlier: ["To karta wcześniejszego logowania", "Nie została użyta. Tę kartę można zamknąć.", "Wcześniejsze logowanie"],
    foot: "Tę stronę wyświetla Etiuda Studio na tym komputerze. Strona niczego nie wysyła.",
  },
};
/* THE LANDING'S LOOK, its one place: the product designer's variant A (quiet), the page whole from one kind's words. The marks
   are the logo set's solid: white on the band, and in the program's colours at 64 px, one for each ground. Nothing is fetched
   or run, and the policy beside the page allows only this style element. */
const SIGNIN_LANDING_MARKS = {
  band: '<defs><linearGradient id="mf" gradientUnits="userSpaceOnUse" x1="10.821" y1="0" x2="245.179" y2="0"><stop offset="0" stop-color="#ffffff"/><stop offset="0.001" stop-color="#ffffff"/><stop offset="0.004" stop-color="#ffffff"/><stop offset="0.008" stop-color="#ffffff"/><stop offset="0.015" stop-color="#ffffff"/><stop offset="0.023" stop-color="#ffffff"/><stop offset="0.034" stop-color="#ffffff"/><stop offset="0.046" stop-color="#ffffff"/><stop offset="0.06" stop-color="#ffffff"/><stop offset="0.076" stop-color="#ffffff"/><stop offset="0.095" stop-color="#ffffff"/><stop offset="0.115" stop-color="#ffffff"/><stop offset="0.136" stop-color="#ffffff"/><stop offset="0.16" stop-color="#ffffff"/><stop offset="0.185" stop-color="#ffffff"/><stop offset="0.212" stop-color="#ffffff"/><stop offset="0.24" stop-color="#ffffff"/><stop offset="0.269" stop-color="#ffffff"/><stop offset="0.3" stop-color="#ffffff"/><stop offset="0.332" stop-color="#ffffff"/><stop offset="0.364" stop-color="#ffffff"/><stop offset="0.398" stop-color="#ffffff"/><stop offset="0.431" stop-color="#ffffff"/><stop offset="0.466" stop-color="#ffffff"/><stop offset="0.5" stop-color="#ffffff"/><stop offset="0.534" stop-color="#ffffff"/><stop offset="0.569" stop-color="#ffffff"/><stop offset="0.602" stop-color="#ffffff"/><stop offset="0.636" stop-color="#ffffff"/><stop offset="0.668" stop-color="#ffffff"/><stop offset="0.7" stop-color="#ffffff"/><stop offset="0.731" stop-color="#ffffff"/><stop offset="0.76" stop-color="#ffffff"/><stop offset="0.788" stop-color="#ffffff"/><stop offset="0.815" stop-color="#ffffff"/><stop offset="0.84" stop-color="#ffffff"/><stop offset="0.864" stop-color="#ffffff"/><stop offset="0.885" stop-color="#ffffff"/><stop offset="0.905" stop-color="#ffffff"/><stop offset="0.924" stop-color="#ffffff"/><stop offset="0.94" stop-color="#ffffff"/><stop offset="0.954" stop-color="#ffffff"/><stop offset="0.966" stop-color="#ffffff"/><stop offset="0.977" stop-color="#ffffff"/><stop offset="0.985" stop-color="#ffffff"/><stop offset="0.992" stop-color="#ffffff"/><stop offset="0.996" stop-color="#ffffff"/><stop offset="0.999" stop-color="#ffffff"/><stop offset="1" stop-color="#ffffff"/></linearGradient><linearGradient id="mb" gradientUnits="userSpaceOnUse" x1="10.821" y1="0" x2="245.179" y2="0"><stop offset="0" stop-color="#ffffff"/><stop offset="0.001" stop-color="#ffffff"/><stop offset="0.005" stop-color="#ffffff"/><stop offset="0.011" stop-color="#ffffff"/><stop offset="0.02" stop-color="#ffffff"/><stop offset="0.031" stop-color="#ffffff"/><stop offset="0.044" stop-color="#ffffff"/><stop offset="0.059" stop-color="#ffffff"/><stop offset="0.075" stop-color="#ffffff"/><stop offset="0.094" stop-color="#ffffff"/><stop offset="0.114" stop-color="#ffffff"/><stop offset="0.136" stop-color="#ffffff"/><stop offset="0.159" stop-color="#ffffff"/><stop offset="0.183" stop-color="#ffffff"/><stop offset="0.208" stop-color="#ffffff"/><stop offset="0.234" stop-color="#ffffff"/><stop offset="0.262" stop-color="#ffffff"/><stop offset="0.29" stop-color="#ffffff"/><stop offset="0.319" stop-color="#ffffff"/><stop offset="0.348" stop-color="#ffffff"/><stop offset="0.378" stop-color="#ffffff"/><stop offset="0.408" stop-color="#ffffff"/><stop offset="0.438" stop-color="#ffffff"/><stop offset="0.469" stop-color="#ffffff"/><stop offset="0.5" stop-color="#ffffff"/><stop offset="0.531" stop-color="#ffffff"/><stop offset="0.562" stop-color="#ffffff"/><stop offset="0.592" stop-color="#ffffff"/><stop offset="0.622" stop-color="#ffffff"/><stop offset="0.652" stop-color="#ffffff"/><stop offset="0.681" stop-color="#ffffff"/><stop offset="0.71" stop-color="#ffffff"/><stop offset="0.738" stop-color="#ffffff"/><stop offset="0.766" stop-color="#ffffff"/><stop offset="0.792" stop-color="#ffffff"/><stop offset="0.817" stop-color="#ffffff"/><stop offset="0.841" stop-color="#ffffff"/><stop offset="0.864" stop-color="#ffffff"/><stop offset="0.886" stop-color="#ffffff"/><stop offset="0.906" stop-color="#ffffff"/><stop offset="0.925" stop-color="#ffffff"/><stop offset="0.941" stop-color="#ffffff"/><stop offset="0.956" stop-color="#ffffff"/><stop offset="0.969" stop-color="#ffffff"/><stop offset="0.98" stop-color="#ffffff"/><stop offset="0.989" stop-color="#ffffff"/><stop offset="0.995" stop-color="#ffffff"/><stop offset="0.999" stop-color="#ffffff"/><stop offset="1" stop-color="#ffffff"/></linearGradient><linearGradient id="mv" gradientUnits="userSpaceOnUse" x1="10.821" y1="0" x2="245.179" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="1"/><stop offset="0.001" stop-color="#fff" stop-opacity="1"/><stop offset="0.005" stop-color="#fff" stop-opacity="1"/><stop offset="0.011" stop-color="#fff" stop-opacity="1"/><stop offset="0.02" stop-color="#fff" stop-opacity="1"/><stop offset="0.031" stop-color="#fff" stop-opacity="1"/><stop offset="0.044" stop-color="#fff" stop-opacity="0.97"/><stop offset="0.059" stop-color="#fff" stop-opacity="0.873"/><stop offset="0.075" stop-color="#fff" stop-opacity="0.715"/><stop offset="0.094" stop-color="#fff" stop-opacity="0.571"/><stop offset="0.114" stop-color="#fff" stop-opacity="0.52"/><stop offset="0.136" stop-color="#fff" stop-opacity="0.48"/><stop offset="0.159" stop-color="#fff" stop-opacity="0.447"/><stop offset="0.183" stop-color="#fff" stop-opacity="0.421"/><stop offset="0.208" stop-color="#fff" stop-opacity="0.402"/><stop offset="0.234" stop-color="#fff" stop-opacity="0.388"/><stop offset="0.262" stop-color="#fff" stop-opacity="0.378"/><stop offset="0.29" stop-color="#fff" stop-opacity="0.372"/><stop offset="0.319" stop-color="#fff" stop-opacity="0.369"/><stop offset="0.348" stop-color="#fff" stop-opacity="0.366"/><stop offset="0.378" stop-color="#fff" stop-opacity="0.365"/><stop offset="0.408" stop-color="#fff" stop-opacity="0.364"/><stop offset="0.438" stop-color="#fff" stop-opacity="0.364"/><stop offset="0.469" stop-color="#fff" stop-opacity="0.364"/><stop offset="0.5" stop-color="#fff" stop-opacity="0.364"/><stop offset="0.531" stop-color="#fff" stop-opacity="0.364"/><stop offset="0.562" stop-color="#fff" stop-opacity="0.364"/><stop offset="0.592" stop-color="#fff" stop-opacity="0.364"/><stop offset="0.622" stop-color="#fff" stop-opacity="0.365"/><stop offset="0.652" stop-color="#fff" stop-opacity="0.366"/><stop offset="0.681" stop-color="#fff" stop-opacity="0.369"/><stop offset="0.71" stop-color="#fff" stop-opacity="0.372"/><stop offset="0.738" stop-color="#fff" stop-opacity="0.378"/><stop offset="0.766" stop-color="#fff" stop-opacity="0.388"/><stop offset="0.792" stop-color="#fff" stop-opacity="0.402"/><stop offset="0.817" stop-color="#fff" stop-opacity="0.421"/><stop offset="0.841" stop-color="#fff" stop-opacity="0.447"/><stop offset="0.864" stop-color="#fff" stop-opacity="0.48"/><stop offset="0.886" stop-color="#fff" stop-opacity="0.52"/><stop offset="0.906" stop-color="#fff" stop-opacity="0.571"/><stop offset="0.925" stop-color="#fff" stop-opacity="0.715"/><stop offset="0.941" stop-color="#fff" stop-opacity="0.873"/><stop offset="0.956" stop-color="#fff" stop-opacity="0.97"/><stop offset="0.969" stop-color="#fff" stop-opacity="1"/><stop offset="0.98" stop-color="#fff" stop-opacity="1"/><stop offset="0.989" stop-color="#fff" stop-opacity="1"/><stop offset="0.995" stop-color="#fff" stop-opacity="1"/><stop offset="0.999" stop-color="#fff" stop-opacity="1"/><stop offset="1" stop-color="#fff" stop-opacity="1"/></linearGradient><mask id="mk" maskUnits="userSpaceOnUse" x="0" y="0" width="256" height="256"><rect width="256" height="256" fill="url(#mv)"/></mask></defs><g mask="url(#mk)"><path fill="url(#mb)" stroke="url(#mb)" stroke-width="11.401" stroke-linejoin="round" d="M245.179 128.167C245.179 131.298 244.768 134.36 243.975 137.344C243.181 140.327 242.007 143.231 240.486 146.05C238.965 148.869 237.097 151.603 234.92 154.247C232.744 156.892 230.258 159.447 227.502 161.912C224.746 164.376 221.72 166.75 218.461 169.034C215.202 171.318 211.711 173.511 208.025 175.614C204.339 177.718 200.457 179.733 196.417 181.659C192.376 183.586 188.176 185.425 183.851 187.179C179.526 188.932 175.076 190.6 170.534 192.184C165.991 193.768 161.356 195.268 156.66 196.686C151.965 198.103 147.208 199.438 142.421 200.691C137.634 201.944 132.817 203.116 128 204.205C123.183 205.295 118.366 206.302 113.579 207.228C108.792 208.153 104.035 208.996 99.34 209.755C94.644 210.515 90.009 211.192 85.466 211.789C80.924 212.387 76.474 212.903 72.149 213.362C67.824 213.821 63.624 213.92 59.583 214.287C55.543 214.655 51.661 215.051 47.975 215.487C44.289 215.922 40.798 216.592 37.539 216.911C34.28 217.231 31.254 217.478 28.498 217.616C25.742 217.755 23.256 217.786 21.08 217.692C18.903 217.599 17.035 217.381 15.514 217.026C13.993 216.671 12.819 216.18 12.025 215.541C11.232 214.903 10.821 214.116 10.821 213.173L10.821 201.473C10.821 203.019 11.232 204.414 12.025 205.663C12.819 206.912 13.993 208.015 15.514 208.98C17.035 209.944 18.903 210.771 21.08 211.465C23.256 212.16 25.742 212.724 28.498 213.158C31.254 213.591 34.28 213.897 37.539 214.055C40.798 214.214 44.289 214.224 47.975 214.038C51.661 213.852 55.543 213.463 59.583 212.883C63.624 212.303 67.824 211.54 72.149 210.657C76.474 209.774 80.924 208.771 85.466 207.681C90.009 206.591 94.644 205.412 99.34 204.154C104.035 202.897 108.792 201.56 113.579 200.149C118.366 198.738 123.183 197.252 128 195.693C132.817 194.134 137.634 192.503 142.421 190.798C147.208 189.094 151.965 187.317 156.66 185.468C161.356 183.619 165.991 181.697 170.534 179.702C175.076 177.706 179.526 175.638 183.851 173.495C188.176 171.353 192.376 169.136 196.417 166.844C200.457 164.553 204.339 162.186 208.025 159.745C211.711 157.303 215.202 154.787 218.461 152.196C221.72 149.605 224.746 146.94 227.502 144.202C230.258 141.465 232.744 138.655 234.92 135.777C237.097 132.899 238.965 129.953 240.486 126.946C242.007 123.938 243.181 120.869 243.975 117.748C244.768 114.627 245.179 111.455 245.179 108.243Z"/></g><g mask="url(#mk)"><path fill="url(#mb)" stroke="url(#mb)" stroke-width="11.401" stroke-linejoin="round" d="M245.179 54.527C245.179 52.981 244.768 51.586 243.975 50.337C243.181 49.088 242.007 47.985 240.486 47.02C238.965 46.056 237.097 45.229 234.92 44.535C232.744 43.84 230.258 43.276 227.502 42.842C224.746 42.409 221.72 42.103 218.461 41.945C215.202 41.786 211.711 41.776 208.025 41.962C204.339 42.148 200.457 42.537 196.417 43.117C192.376 43.697 188.176 44.46 183.851 45.343C179.526 46.226 175.076 47.229 170.534 48.319C165.991 49.409 161.356 50.588 156.66 51.846C151.965 53.103 147.208 54.44 142.421 55.851C137.634 57.262 132.817 58.748 128 60.307C123.183 61.866 118.366 63.497 113.579 65.202C108.792 66.906 104.035 68.683 99.34 70.532C94.644 72.381 90.009 74.303 85.466 76.298C80.924 78.294 76.474 80.362 72.149 82.505C67.824 84.647 63.624 86.864 59.583 89.156C55.543 91.447 51.661 93.814 47.975 96.255C44.289 98.697 40.798 101.213 37.539 103.804C34.28 106.395 31.254 109.06 28.498 111.798C25.742 114.535 23.256 117.345 21.08 120.223C18.903 123.101 17.035 126.047 15.514 129.054C13.993 132.062 12.819 135.131 12.025 138.252C11.232 141.373 10.821 144.545 10.821 147.757L10.821 127.833C10.821 124.702 11.232 121.64 12.025 118.656C12.819 115.673 13.993 112.769 15.514 109.95C17.035 107.131 18.903 104.397 21.08 101.753C23.256 99.108 25.742 96.553 28.498 94.088C31.254 91.624 34.28 89.25 37.539 86.966C40.798 84.682 44.289 82.489 47.975 80.386C51.661 78.282 55.543 76.267 59.583 74.341C63.624 72.414 67.824 70.575 72.149 68.821C76.474 67.068 80.924 65.4 85.466 63.816C90.009 62.232 94.644 60.732 99.34 59.314C104.035 57.897 108.792 56.562 113.579 55.309C118.366 54.056 123.183 52.884 128 51.795C132.817 50.705 137.634 49.698 142.421 48.772C147.208 47.847 151.965 47.004 156.66 46.245C161.356 45.485 165.991 44.808 170.534 44.211C175.076 43.613 179.526 43.097 183.851 42.638C188.176 42.179 192.376 42.08 196.417 41.713C200.457 41.345 204.339 40.949 208.025 40.513C211.711 40.078 215.202 39.408 218.461 39.089C221.72 38.769 224.746 38.522 227.502 38.384C230.258 38.245 232.744 38.214 234.92 38.308C237.097 38.401 238.965 38.619 240.486 38.974C242.007 39.329 243.181 39.82 243.975 40.459C244.768 41.097 245.179 41.884 245.179 42.827Z"/></g><g mask="url(#mk)"><path fill="url(#mb)" stroke="url(#mb)" stroke-width="11.401" stroke-linejoin="round" d="M245.179 221.23C245.179 219.565 244.768 217.787 243.975 215.915C243.181 214.043 242.007 212.077 240.486 210.035C238.965 207.993 237.097 205.874 234.92 203.693C232.744 201.513 230.258 199.271 227.502 196.98C224.746 194.689 221.72 192.35 218.461 189.971C215.202 187.593 211.711 185.177 208.025 182.73C204.339 180.283 200.457 177.806 196.417 175.305C192.376 172.804 188.176 170.28 183.851 167.736C179.526 165.193 175.076 162.631 170.534 160.053C165.991 157.476 161.356 154.883 156.66 152.278C151.965 149.673 147.208 147.055 142.421 144.427C137.634 141.798 132.817 139.159 128 136.511C123.183 133.862 118.366 131.205 113.579 128.54C108.792 125.874 104.035 123.201 99.34 120.522C94.644 117.843 90.009 115.158 85.466 112.469C80.924 109.779 76.474 107.086 72.149 104.392C67.824 101.697 63.624 99.002 59.583 96.309C55.543 93.616 51.661 90.927 47.975 88.246C44.289 85.564 40.798 82.892 37.539 80.235C34.28 77.578 31.254 74.936 28.498 72.32C25.742 69.704 23.256 67.114 21.08 64.56C18.903 62.007 17.035 59.49 15.514 57.025C13.993 54.56 12.819 52.147 12.025 49.803C11.232 47.458 10.821 45.183 10.821 42.996L10.821 34.77C10.821 36.435 11.232 38.213 12.025 40.085C12.819 41.957 13.993 43.923 15.514 45.965C17.035 48.007 18.903 50.126 21.08 52.307C23.256 54.487 25.742 56.729 28.498 59.02C31.254 61.311 34.28 63.65 37.539 66.029C40.798 68.407 44.289 70.823 47.975 73.27C51.661 75.717 55.543 78.194 59.583 80.695C63.624 83.196 67.824 85.72 72.149 88.264C76.474 90.807 80.924 93.369 85.466 95.947C90.009 98.524 94.644 101.117 99.34 103.722C104.035 106.327 108.792 108.945 113.579 111.573C118.366 114.202 123.183 116.841 128 119.489C132.817 122.138 137.634 124.795 142.421 127.46C147.208 130.126 151.965 132.799 156.66 135.478C161.356 138.157 165.991 140.842 170.534 143.531C175.076 146.221 179.526 148.914 183.851 151.608C188.176 154.303 192.376 156.998 196.417 159.691C200.457 162.384 204.339 165.073 208.025 167.754C211.711 170.436 215.202 173.108 218.461 175.765C221.72 178.422 224.746 181.064 227.502 183.68C230.258 186.296 232.744 188.886 234.92 191.44C237.097 193.993 238.965 196.51 240.486 198.975C242.007 201.44 243.181 203.853 243.975 206.197C244.768 208.542 245.179 210.817 245.179 213.004Z"/></g><path fill="url(#mf)" stroke="url(#mf)" stroke-width="11.401" stroke-linejoin="round" d="M10.821 42.996C10.821 41.191 11.101 39.448 11.674 37.777C12.248 36.106 13.115 34.508 14.284 32.999C15.453 31.489 16.925 30.067 18.702 28.755C20.479 27.442 22.562 26.238 24.946 25.185C27.33 24.132 30.017 23.233 32.994 22.562C35.972 21.89 39.24 21.455 42.779 21.259C46.319 21.064 50.13 21.098 54.184 21.311C58.239 21.524 62.537 21.916 67.041 22.467C71.546 23.017 76.258 23.728 81.133 24.593C86.007 25.458 91.045 26.478 96.194 27.648C101.344 28.818 106.607 30.139 111.926 31.603C117.246 33.067 122.623 34.674 128 36.414C133.377 38.155 138.754 40.028 144.074 42.021C149.393 44.014 154.656 46.127 159.806 48.343C164.955 50.56 169.993 52.88 174.867 55.286C179.742 57.692 184.454 60.184 188.959 62.744C193.463 65.303 197.761 67.93 201.816 70.605C205.87 73.28 209.681 76.004 213.221 78.757C216.76 81.51 220.028 84.293 223.006 87.089C225.983 89.884 228.67 92.692 231.054 95.496C233.438 98.301 235.521 101.102 237.298 103.885C239.075 106.669 240.547 109.435 241.716 112.172C242.885 114.909 243.752 117.617 244.326 120.286C244.899 122.955 245.179 125.584 245.179 128.167L245.179 108.243C245.179 105.594 244.899 102.918 244.326 100.226C243.752 97.533 242.885 94.824 241.716 92.11C240.547 89.396 239.075 86.676 237.298 83.965C235.521 81.254 233.438 78.551 231.054 75.871C228.67 73.192 225.983 70.535 223.006 67.919C220.028 65.303 216.76 62.726 213.221 60.208C209.681 57.689 205.87 55.228 201.816 52.843C197.761 50.458 193.463 48.149 188.959 45.934C184.454 43.719 179.742 41.598 174.867 39.589C169.993 37.579 164.955 35.68 159.806 33.909C154.656 32.137 149.393 30.492 144.074 28.987C138.754 27.481 133.377 26.116 128 24.9C122.623 23.684 117.246 22.618 111.926 21.708C106.607 20.798 101.344 20.044 96.194 19.449C91.045 18.854 86.007 18.418 81.133 18.139C76.258 17.859 71.546 17.737 67.041 17.762C62.537 17.787 58.239 17.96 54.184 18.25C50.13 18.541 46.319 19.158 42.779 19.632C39.24 20.106 35.972 20.603 32.994 21.121C30.017 21.64 27.33 21.953 24.946 22.588C22.562 23.223 20.479 23.942 18.702 24.765C16.925 25.588 15.453 26.512 14.284 27.536C13.115 28.559 12.248 29.68 11.674 30.889C11.101 32.098 10.821 33.396 10.821 34.77Z"/><path fill="url(#mf)" stroke="url(#mf)" stroke-width="11.401" stroke-linejoin="round" d="M10.821 213.173C10.821 212.394 11.101 211.509 11.674 210.512C12.248 209.515 13.115 208.407 14.284 207.183C15.453 205.96 16.925 204.622 18.702 203.168C20.479 201.714 22.562 200.144 24.946 198.458C27.33 196.772 30.017 194.97 32.994 193.055C35.972 191.141 39.24 189.113 42.779 186.979C46.319 184.845 50.13 182.603 54.184 180.264C58.239 177.924 62.537 175.486 67.041 172.962C71.546 170.437 76.258 167.826 81.133 165.143C86.007 162.459 91.045 159.704 96.194 156.893C101.344 154.082 106.607 151.216 111.926 148.313C117.246 145.41 122.623 142.471 128 139.514C133.377 136.558 138.754 133.585 144.074 130.616C149.393 127.646 154.656 124.681 159.806 121.738C164.955 118.796 169.993 115.877 174.867 113C179.742 110.123 184.454 107.289 188.959 104.513C193.463 101.737 197.761 99.02 201.816 96.377C205.87 93.733 209.681 91.163 213.221 88.679C216.76 86.194 220.028 83.794 223.006 81.489C225.983 79.184 228.67 76.973 231.054 74.863C233.438 72.753 235.521 70.743 237.298 68.838C239.075 66.932 240.547 65.131 241.716 63.436C242.885 61.741 243.752 60.151 244.326 58.667C244.899 57.182 245.179 55.803 245.179 54.527L245.179 42.827C245.179 43.606 244.899 44.491 244.326 45.488C243.752 46.485 242.885 47.593 241.716 48.817C240.547 50.04 239.075 51.378 237.298 52.832C235.521 54.286 233.438 55.856 231.054 57.542C228.67 59.228 225.983 61.03 223.006 62.945C220.028 64.859 216.76 66.887 213.221 69.021C209.681 71.155 205.87 73.397 201.816 75.736C197.761 78.076 193.463 80.514 188.959 83.038C184.454 85.563 179.742 88.174 174.867 90.857C169.993 93.541 164.955 96.296 159.806 99.107C154.656 101.918 149.393 104.784 144.074 107.687C138.754 110.59 133.377 113.529 128 116.486C122.623 119.442 117.246 122.415 111.926 125.384C106.607 128.354 101.344 131.319 96.194 134.262C91.045 137.204 86.007 140.123 81.133 143C76.258 145.877 71.546 148.711 67.041 151.487C62.537 154.263 58.239 156.98 54.184 159.623C50.13 162.267 46.319 164.837 42.779 167.321C39.24 169.806 35.972 172.206 32.994 174.511C30.017 176.816 27.33 179.027 24.946 181.137C22.562 183.247 20.479 185.257 18.702 187.162C16.925 189.068 15.453 190.869 14.284 192.564C13.115 194.259 12.248 195.849 11.674 197.333C11.101 198.818 10.821 200.197 10.821 201.473Z"/><path fill="url(#mf)" stroke="url(#mf)" stroke-width="11.401" stroke-linejoin="round" d="M10.821 147.757C10.821 150.406 11.101 153.082 11.674 155.774C12.248 158.467 13.115 161.176 14.284 163.89C15.453 166.604 16.925 169.324 18.702 172.035C20.479 174.746 22.562 177.449 24.946 180.129C27.33 182.808 30.017 185.465 32.994 188.081C35.972 190.697 39.24 193.274 42.779 195.792C46.319 198.311 50.13 200.772 54.184 203.157C58.239 205.542 62.537 207.851 67.041 210.066C71.546 212.281 76.258 214.402 81.133 216.411C86.007 218.421 91.045 220.32 96.194 222.091C101.344 223.863 106.607 225.508 111.926 227.013C117.246 228.519 122.623 229.884 128 231.1C133.377 232.316 138.754 233.382 144.074 234.292C149.393 235.202 154.656 235.956 159.806 236.551C164.955 237.146 169.993 237.582 174.867 237.861C179.742 238.141 184.454 238.263 188.959 238.238C193.463 238.213 197.761 238.04 201.816 237.75C205.87 237.459 209.681 236.842 213.221 236.368C216.76 235.894 220.028 235.397 223.006 234.879C225.983 234.36 228.67 234.047 231.054 233.412C233.438 232.777 235.521 232.058 237.298 231.235C239.075 230.412 240.547 229.488 241.716 228.464C242.885 227.441 243.752 226.32 244.326 225.111C244.899 223.902 245.179 222.604 245.179 221.23L245.179 213.004C245.179 214.809 244.899 216.552 244.326 218.223C243.752 219.894 242.885 221.492 241.716 223.001C240.547 224.511 239.075 225.933 237.298 227.245C235.521 228.558 233.438 229.762 231.054 230.815C228.67 231.868 225.983 232.767 223.006 233.438C220.028 234.11 216.76 234.545 213.221 234.741C209.681 234.936 205.87 234.902 201.816 234.689C197.761 234.476 193.463 234.084 188.959 233.533C184.454 232.983 179.742 232.272 174.867 231.407C169.993 230.542 164.955 229.522 159.806 228.352C154.656 227.182 149.393 225.861 144.074 224.397C138.754 222.933 133.377 221.326 128 219.586C122.623 217.845 117.246 215.972 111.926 213.979C106.607 211.986 101.344 209.873 96.194 207.657C91.045 205.44 86.007 203.12 81.133 200.714C76.258 198.308 71.546 195.816 67.041 193.256C62.537 190.697 58.239 188.07 54.184 185.395C50.13 182.72 46.319 179.996 42.779 177.243C39.24 174.49 35.972 171.707 32.994 168.911C30.017 166.116 27.33 163.308 24.946 160.504C22.562 157.699 20.479 154.898 18.702 152.115C16.925 149.331 15.453 146.565 14.284 143.828C13.115 141.091 12.248 138.383 11.674 135.714C11.101 133.045 10.821 130.416 10.821 127.833Z"/>',
  light: '<defs><linearGradient id="lf" gradientUnits="userSpaceOnUse" x1="4.67" y1="0" x2="251.33" y2="0"><stop offset="0" stop-color="#6329d5"/><stop offset="0.001" stop-color="#6529d7"/><stop offset="0.004" stop-color="#662ada"/><stop offset="0.008" stop-color="#672adc"/><stop offset="0.015" stop-color="#692bdd"/><stop offset="0.023" stop-color="#692bdf"/><stop offset="0.034" stop-color="#6a2ce0"/><stop offset="0.046" stop-color="#6c2ee0"/><stop offset="0.06" stop-color="#6e30e1"/><stop offset="0.076" stop-color="#7033e2"/><stop offset="0.095" stop-color="#7236e3"/><stop offset="0.115" stop-color="#743ae4"/><stop offset="0.136" stop-color="#773de5"/><stop offset="0.16" stop-color="#7940e6"/><stop offset="0.185" stop-color="#7b43e7"/><stop offset="0.212" stop-color="#7d46e8"/><stop offset="0.24" stop-color="#7f49e9"/><stop offset="0.269" stop-color="#814bea"/><stop offset="0.3" stop-color="#834eeb"/><stop offset="0.332" stop-color="#8550ec"/><stop offset="0.364" stop-color="#8652ed"/><stop offset="0.398" stop-color="#8854ee"/><stop offset="0.431" stop-color="#8a56ef"/><stop offset="0.466" stop-color="#8c58f1"/><stop offset="0.5" stop-color="#8e5af1"/><stop offset="0.534" stop-color="#905cf2"/><stop offset="0.569" stop-color="#925ff4"/><stop offset="0.602" stop-color="#9461f5"/><stop offset="0.636" stop-color="#9663f6"/><stop offset="0.668" stop-color="#9965f7"/><stop offset="0.7" stop-color="#9b67f8"/><stop offset="0.731" stop-color="#9d69f9"/><stop offset="0.76" stop-color="#9f6bf9"/><stop offset="0.788" stop-color="#a06cfa"/><stop offset="0.815" stop-color="#a26dfb"/><stop offset="0.84" stop-color="#a36dfc"/><stop offset="0.864" stop-color="#a36dfc"/><stop offset="0.885" stop-color="#a46dfd"/><stop offset="0.905" stop-color="#a46cfd"/><stop offset="0.924" stop-color="#a46bfd"/><stop offset="0.94" stop-color="#a36afe"/><stop offset="0.954" stop-color="#a36afd"/><stop offset="0.966" stop-color="#a369fd"/><stop offset="0.977" stop-color="#a269fc"/><stop offset="0.985" stop-color="#a169fb"/><stop offset="0.992" stop-color="#a068f9"/><stop offset="0.996" stop-color="#9e67f7"/><stop offset="0.999" stop-color="#9c65f4"/><stop offset="1" stop-color="#9964f1"/></linearGradient><linearGradient id="lb" gradientUnits="userSpaceOnUse" x1="4.67" y1="0" x2="251.33" y2="0"><stop offset="0" stop-color="#6329d5"/><stop offset="0.001" stop-color="#652ad8"/><stop offset="0.005" stop-color="#672ada"/><stop offset="0.011" stop-color="#682bdd"/><stop offset="0.02" stop-color="#692bde"/><stop offset="0.031" stop-color="#6a2cdf"/><stop offset="0.044" stop-color="#6b2de0"/><stop offset="0.059" stop-color="#6c2ee1"/><stop offset="0.075" stop-color="#6c2ee1"/><stop offset="0.094" stop-color="#6d2fe2"/><stop offset="0.114" stop-color="#6d30e3"/><stop offset="0.136" stop-color="#6e31e3"/><stop offset="0.159" stop-color="#6f32e4"/><stop offset="0.183" stop-color="#7033e5"/><stop offset="0.208" stop-color="#7135e6"/><stop offset="0.234" stop-color="#7336e7"/><stop offset="0.262" stop-color="#7438e7"/><stop offset="0.29" stop-color="#753ae9"/><stop offset="0.319" stop-color="#773cea"/><stop offset="0.348" stop-color="#783eeb"/><stop offset="0.378" stop-color="#7a40ec"/><stop offset="0.408" stop-color="#7c42ed"/><stop offset="0.438" stop-color="#7d44ee"/><stop offset="0.469" stop-color="#7f46ef"/><stop offset="0.5" stop-color="#8148f0"/><stop offset="0.531" stop-color="#834af1"/><stop offset="0.562" stop-color="#854cf2"/><stop offset="0.592" stop-color="#874ff3"/><stop offset="0.622" stop-color="#8a51f4"/><stop offset="0.652" stop-color="#8c53f5"/><stop offset="0.681" stop-color="#8f56f6"/><stop offset="0.71" stop-color="#9158f7"/><stop offset="0.738" stop-color="#935af8"/><stop offset="0.766" stop-color="#965df9"/><stop offset="0.792" stop-color="#985ffa"/><stop offset="0.817" stop-color="#9a61fb"/><stop offset="0.841" stop-color="#9c62fb"/><stop offset="0.864" stop-color="#9d64fc"/><stop offset="0.886" stop-color="#9f65fd"/><stop offset="0.906" stop-color="#a066fd"/><stop offset="0.925" stop-color="#a168fd"/><stop offset="0.941" stop-color="#a269fd"/><stop offset="0.956" stop-color="#a269fd"/><stop offset="0.969" stop-color="#a269fc"/><stop offset="0.98" stop-color="#a269fc"/><stop offset="0.989" stop-color="#a168fa"/><stop offset="0.995" stop-color="#9f67f8"/><stop offset="0.999" stop-color="#9c65f5"/><stop offset="1" stop-color="#9964f1"/></linearGradient><linearGradient id="lv" gradientUnits="userSpaceOnUse" x1="4.67" y1="0" x2="251.33" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="1"/><stop offset="0.001" stop-color="#fff" stop-opacity="1"/><stop offset="0.005" stop-color="#fff" stop-opacity="1"/><stop offset="0.011" stop-color="#fff" stop-opacity="1"/><stop offset="0.02" stop-color="#fff" stop-opacity="0.996"/><stop offset="0.031" stop-color="#fff" stop-opacity="0.967"/><stop offset="0.044" stop-color="#fff" stop-opacity="0.893"/><stop offset="0.059" stop-color="#fff" stop-opacity="0.771"/><stop offset="0.075" stop-color="#fff" stop-opacity="0.657"/><stop offset="0.094" stop-color="#fff" stop-opacity="0.606"/><stop offset="0.114" stop-color="#fff" stop-opacity="0.562"/><stop offset="0.136" stop-color="#fff" stop-opacity="0.526"/><stop offset="0.159" stop-color="#fff" stop-opacity="0.496"/><stop offset="0.183" stop-color="#fff" stop-opacity="0.472"/><stop offset="0.208" stop-color="#fff" stop-opacity="0.455"/><stop offset="0.234" stop-color="#fff" stop-opacity="0.442"/><stop offset="0.262" stop-color="#fff" stop-opacity="0.433"/><stop offset="0.29" stop-color="#fff" stop-opacity="0.428"/><stop offset="0.319" stop-color="#fff" stop-opacity="0.424"/><stop offset="0.348" stop-color="#fff" stop-opacity="0.422"/><stop offset="0.378" stop-color="#fff" stop-opacity="0.421"/><stop offset="0.408" stop-color="#fff" stop-opacity="0.421"/><stop offset="0.438" stop-color="#fff" stop-opacity="0.42"/><stop offset="0.469" stop-color="#fff" stop-opacity="0.42"/><stop offset="0.5" stop-color="#fff" stop-opacity="0.42"/><stop offset="0.531" stop-color="#fff" stop-opacity="0.42"/><stop offset="0.562" stop-color="#fff" stop-opacity="0.42"/><stop offset="0.592" stop-color="#fff" stop-opacity="0.421"/><stop offset="0.622" stop-color="#fff" stop-opacity="0.421"/><stop offset="0.652" stop-color="#fff" stop-opacity="0.422"/><stop offset="0.681" stop-color="#fff" stop-opacity="0.424"/><stop offset="0.71" stop-color="#fff" stop-opacity="0.428"/><stop offset="0.738" stop-color="#fff" stop-opacity="0.433"/><stop offset="0.766" stop-color="#fff" stop-opacity="0.442"/><stop offset="0.792" stop-color="#fff" stop-opacity="0.455"/><stop offset="0.817" stop-color="#fff" stop-opacity="0.472"/><stop offset="0.841" stop-color="#fff" stop-opacity="0.496"/><stop offset="0.864" stop-color="#fff" stop-opacity="0.526"/><stop offset="0.886" stop-color="#fff" stop-opacity="0.562"/><stop offset="0.906" stop-color="#fff" stop-opacity="0.606"/><stop offset="0.925" stop-color="#fff" stop-opacity="0.657"/><stop offset="0.941" stop-color="#fff" stop-opacity="0.771"/><stop offset="0.956" stop-color="#fff" stop-opacity="0.893"/><stop offset="0.969" stop-color="#fff" stop-opacity="0.967"/><stop offset="0.98" stop-color="#fff" stop-opacity="0.996"/><stop offset="0.989" stop-color="#fff" stop-opacity="1"/><stop offset="0.995" stop-color="#fff" stop-opacity="1"/><stop offset="0.999" stop-color="#fff" stop-opacity="1"/><stop offset="1" stop-color="#fff" stop-opacity="1"/></linearGradient><mask id="lk" maskUnits="userSpaceOnUse" x="0" y="0" width="256" height="256"><rect width="256" height="256" fill="url(#lv)"/></mask></defs><g mask="url(#lk)"><path fill="url(#lb)" stroke="url(#lb)" stroke-width="5.339" stroke-linejoin="round" d="M251.33 132.086C251.33 135.341 250.897 138.519 250.062 141.61C249.227 144.7 247.991 147.703 246.39 150.611C244.789 153.52 242.824 156.335 240.533 159.052C238.242 161.77 235.626 164.39 232.725 166.912C229.824 169.434 226.639 171.858 223.209 174.184C219.779 176.51 216.105 178.738 212.225 180.87C208.346 183.002 204.261 185.038 200.008 186.98C195.756 188.921 191.335 190.769 186.783 192.525C182.231 194.281 177.547 195.945 172.766 197.52C167.985 199.094 163.107 200.579 158.165 201.975C153.222 203.372 148.216 204.68 143.178 205.901C138.14 207.122 133.07 208.255 128 209.301C122.93 210.347 117.86 211.306 112.822 212.176C107.784 213.046 102.778 213.827 97.835 214.519C92.893 215.211 88.015 215.812 83.234 216.323C78.453 216.835 73.769 217.255 69.217 217.608C64.665 217.961 60.244 218.195 55.992 218.584C51.739 218.972 47.654 219.381 43.775 219.842C39.895 220.304 36.221 220.89 32.791 221.36C29.361 221.83 26.176 222.22 23.275 222.491C20.374 222.762 17.758 222.917 15.467 222.94C13.176 222.964 11.211 222.857 9.61 222.607C8.009 222.356 6.773 221.963 5.938 221.416C5.103 220.868 4.67 220.166 4.67 219.298L4.67 202.48C4.67 204.214 5.103 205.791 5.938 207.216C6.773 208.641 8.009 209.914 9.61 211.043C11.211 212.171 13.176 213.155 15.467 214.002C17.758 214.85 20.374 215.561 23.275 216.14C26.176 216.72 29.361 217.171 32.791 217.473C36.221 217.775 39.895 217.932 43.775 217.827C47.654 217.723 51.739 217.321 55.992 216.635C60.244 215.949 64.665 215.014 69.217 213.965C73.769 212.916 78.453 211.748 83.234 210.497C88.015 209.245 92.893 207.907 97.835 206.49C102.778 205.074 107.784 203.578 112.822 202.007C117.86 200.435 122.93 198.788 128 197.067C133.07 195.345 138.14 193.55 143.178 191.68C148.216 189.811 153.222 187.867 158.165 185.85C163.107 183.833 167.985 181.742 172.766 179.576C177.547 177.41 182.231 175.17 186.783 172.855C191.335 170.539 195.756 168.149 200.008 165.683C204.261 163.216 208.346 160.675 212.225 158.057C216.105 155.439 219.779 152.746 223.209 149.979C226.639 147.211 229.824 144.369 232.725 141.455C235.626 138.541 238.242 135.555 240.533 132.502C242.824 129.449 244.789 126.329 246.39 123.149C247.991 119.969 249.227 116.73 250.062 113.441C250.897 110.153 251.33 106.816 251.33 103.444Z"/></g><g mask="url(#lk)"><path fill="url(#lb)" stroke="url(#lb)" stroke-width="5.339" stroke-linejoin="round" d="M251.33 53.52C251.33 51.786 250.897 50.209 250.062 48.784C249.227 47.359 247.991 46.086 246.39 44.957C244.789 43.829 242.824 42.845 240.533 41.998C238.242 41.15 235.626 40.439 232.725 39.86C229.824 39.28 226.639 38.829 223.209 38.527C219.779 38.225 216.105 38.068 212.225 38.173C208.346 38.277 204.261 38.679 200.008 39.365C195.756 40.051 191.335 40.986 186.783 42.035C182.231 43.084 177.547 44.252 172.766 45.503C167.985 46.755 163.107 48.093 158.165 49.51C153.222 50.926 148.216 52.422 143.178 53.993C138.14 55.565 133.07 57.212 128 58.933C122.93 60.655 117.86 62.45 112.822 64.32C107.784 66.189 102.778 68.133 97.835 70.15C92.893 72.167 88.015 74.258 83.234 76.424C78.453 78.59 73.769 80.83 69.217 83.145C64.665 85.461 60.244 87.851 55.992 90.317C51.739 92.784 47.654 95.325 43.775 97.943C39.895 100.561 36.221 103.254 32.791 106.021C29.361 108.789 26.176 111.631 23.275 114.545C20.374 117.459 17.758 120.445 15.467 123.498C13.176 126.551 11.211 129.671 9.61 132.851C8.009 136.031 6.773 139.27 5.938 142.559C5.103 145.847 4.67 149.184 4.67 152.556L4.67 123.914C4.67 120.659 5.103 117.481 5.938 114.39C6.773 111.3 8.009 108.297 9.61 105.389C11.211 102.48 13.176 99.665 15.467 96.948C17.758 94.23 20.374 91.61 23.275 89.088C26.176 86.566 29.361 84.142 32.791 81.816C36.221 79.49 39.895 77.262 43.775 75.13C47.654 72.998 51.739 70.962 55.992 69.02C60.244 67.079 64.665 65.231 69.217 63.475C73.769 61.719 78.453 60.055 83.234 58.48C88.015 56.906 92.893 55.421 97.835 54.025C102.778 52.628 107.784 51.32 112.822 50.099C117.86 48.878 122.93 47.745 128 46.699C133.07 45.653 138.14 44.694 143.178 43.824C148.216 42.954 153.222 42.173 158.165 41.481C163.107 40.789 167.985 40.188 172.766 39.677C177.547 39.165 182.231 38.745 186.783 38.392C191.335 38.039 195.756 37.805 200.008 37.416C204.261 37.028 208.346 36.619 212.225 36.158C216.105 35.696 219.779 35.11 223.209 34.64C226.639 34.17 229.824 33.78 232.725 33.509C235.626 33.238 238.242 33.083 240.533 33.06C242.824 33.036 244.789 33.143 246.39 33.393C247.991 33.644 249.227 34.037 250.062 34.584C250.897 35.132 251.33 35.834 251.33 36.702Z"/></g><g mask="url(#lk)"><path fill="url(#lb)" stroke="url(#lb)" stroke-width="5.339" stroke-linejoin="round" d="M251.33 227.035C251.33 225.398 250.897 223.638 250.062 221.774C249.227 219.911 247.991 217.945 246.39 215.894C244.789 213.843 242.824 211.707 240.533 209.502C238.242 207.296 235.626 205.022 232.725 202.692C229.824 200.362 226.639 197.976 223.209 195.546C219.779 193.116 216.105 190.64 212.225 188.13C208.346 185.619 204.261 183.072 200.008 180.496C195.756 177.921 191.335 175.316 186.783 172.688C182.231 170.06 177.547 167.409 172.766 164.737C167.985 162.066 163.107 159.375 158.165 156.667C153.222 153.959 148.216 151.235 143.178 148.495C138.14 145.756 133.07 143.002 128 140.234C122.93 137.467 117.86 134.686 112.822 131.894C107.784 129.102 102.778 126.298 97.835 123.484C92.893 120.669 88.015 117.845 83.234 115.013C78.453 112.181 73.769 109.341 69.217 106.496C64.665 103.651 60.244 100.8 55.992 97.949C51.739 95.098 47.654 92.245 43.775 89.398C39.895 86.55 36.221 83.707 32.791 80.875C29.361 78.044 26.176 75.225 23.275 72.428C20.374 69.63 17.758 66.855 15.467 64.113C13.176 61.371 11.211 58.664 9.61 56.005C8.009 53.346 6.773 50.737 5.938 48.194C5.103 45.651 4.67 43.175 4.67 40.787L4.67 28.965C4.67 30.602 5.103 32.362 5.938 34.226C6.773 36.089 8.009 38.055 9.61 40.106C11.211 42.157 13.176 44.293 15.467 46.498C17.758 48.704 20.374 50.978 23.275 53.308C26.176 55.638 29.361 58.024 32.791 60.454C36.221 62.884 39.895 65.36 43.775 67.87C47.654 70.381 51.739 72.928 55.992 75.504C60.244 78.079 64.665 80.684 69.217 83.312C73.769 85.94 78.453 88.591 83.234 91.263C88.015 93.934 92.893 96.625 97.835 99.333C102.778 102.041 107.784 104.765 112.822 107.505C117.86 110.244 122.93 112.998 128 115.766C133.07 118.533 138.14 121.314 143.178 124.106C148.216 126.898 153.222 129.702 158.165 132.516C163.107 135.331 167.985 138.155 172.766 140.987C177.547 143.819 182.231 146.659 186.783 149.504C191.335 152.349 195.756 155.2 200.008 158.051C204.261 160.902 208.346 163.755 212.225 166.602C216.105 169.45 219.779 172.293 223.209 175.125C226.639 177.956 229.824 180.775 232.725 183.572C235.626 186.37 238.242 189.145 240.533 191.887C242.824 194.629 244.789 197.336 246.39 199.995C247.991 202.654 249.227 205.263 250.062 207.806C250.897 210.349 251.33 212.825 251.33 215.213Z"/></g><path fill="url(#lf)" stroke="url(#lf)" stroke-width="5.339" stroke-linejoin="round" d="M4.67 40.787C4.67 38.817 4.965 36.906 5.568 35.068C6.172 33.231 7.085 31.465 8.315 29.787C9.546 28.109 11.095 26.518 12.965 25.033C14.835 23.548 17.027 22.166 19.537 20.938C22.046 19.709 24.874 18.631 28.007 17.863C31.141 17.095 34.581 16.674 38.306 16.575C42.031 16.477 46.043 16.663 50.31 17.023C54.577 17.382 59.1 17.922 63.842 18.622C68.583 19.321 73.542 20.183 78.672 21.205C83.803 22.227 89.105 23.408 94.525 24.744C99.945 26.08 105.484 27.572 111.083 29.21C116.681 30.849 122.341 32.635 128 34.557C133.659 36.478 139.319 38.535 144.917 40.714C150.516 42.892 156.055 45.192 161.475 47.595C166.895 49.998 172.197 52.505 177.328 55.098C182.458 57.69 187.417 60.367 192.158 63.109C196.9 65.852 201.423 68.659 205.69 71.511C209.957 74.363 213.969 77.261 217.694 80.184C221.419 83.107 224.859 86.056 227.993 89.012C231.126 91.968 233.954 94.932 236.463 97.887C238.973 100.842 241.165 103.788 243.035 106.711C244.905 109.634 246.454 112.534 247.685 115.398C248.915 118.263 249.828 121.092 250.432 123.876C251.035 126.66 251.33 129.399 251.33 132.086L251.33 103.444C251.33 100.663 251.035 97.858 250.432 95.04C249.828 92.221 248.915 89.39 247.685 86.559C246.454 83.727 244.905 80.894 243.035 78.076C241.165 75.257 238.973 72.451 236.463 69.676C233.954 66.9 231.126 64.154 227.993 61.455C224.859 58.756 221.419 56.105 217.694 53.519C213.969 50.933 209.957 48.413 205.69 45.978C201.423 43.542 196.9 41.192 192.158 38.945C187.417 36.698 182.458 34.555 177.328 32.533C172.197 30.51 166.895 28.609 161.475 26.845C156.055 25.081 150.516 23.454 144.917 21.977C139.319 20.499 133.659 19.172 128 18.004C122.341 16.837 116.681 15.829 111.083 14.987C105.484 14.145 99.945 13.469 94.525 12.961C89.105 12.453 83.803 12.112 78.672 11.938C73.542 11.764 68.583 11.756 63.842 11.906C59.1 12.057 54.577 12.399 50.31 12.84C46.043 13.281 42.031 13.735 38.306 14.237C34.581 14.739 31.141 15.248 28.007 15.799C24.874 16.351 22.046 16.902 19.537 17.492C17.027 18.081 14.835 18.637 12.965 19.383C11.095 20.13 9.546 20.991 8.315 21.959C7.085 22.928 6.172 24.004 5.568 25.175C4.965 26.347 4.67 27.614 4.67 28.965Z"/><path fill="url(#lf)" stroke="url(#lf)" stroke-width="5.339" stroke-linejoin="round" d="M4.67 219.298C4.67 218.583 4.965 217.754 5.568 216.808C6.172 215.862 7.085 214.798 8.315 213.613C9.546 212.427 11.095 211.12 12.965 209.689C14.835 208.259 17.027 206.704 19.537 205.025C22.046 203.346 24.874 201.544 28.007 199.62C31.141 197.696 34.581 195.65 38.306 193.489C42.031 191.327 46.043 189.05 50.31 186.665C54.577 184.28 59.1 181.787 63.842 179.198C68.583 176.61 73.542 173.925 78.672 171.159C83.803 168.393 89.105 165.545 94.525 162.634C99.945 159.723 105.484 156.747 111.083 153.727C116.681 150.706 122.341 147.641 128 144.552C133.659 141.463 139.319 138.35 144.917 135.234C150.516 132.118 156.055 128.999 161.475 125.899C166.895 122.798 172.197 119.716 177.328 116.672C182.458 113.628 187.417 110.622 192.158 107.672C196.9 104.722 201.423 101.828 205.69 99.006C209.957 96.184 213.969 93.434 217.694 90.769C221.419 88.104 224.859 85.523 227.993 83.038C231.126 80.553 233.954 78.162 236.463 75.874C238.973 73.585 241.165 71.399 243.035 69.319C244.905 67.24 246.454 65.267 247.685 63.402C248.915 61.538 249.828 59.783 250.432 58.136C251.035 56.489 251.33 54.951 251.33 53.52L251.33 36.702C251.33 37.417 251.035 38.246 250.432 39.192C249.828 40.138 248.915 41.202 247.685 42.387C246.454 43.573 244.905 44.88 243.035 46.311C241.165 47.741 238.973 49.296 236.463 50.975C233.954 52.654 231.126 54.456 227.993 56.38C224.859 58.304 221.419 60.35 217.694 62.511C213.969 64.673 209.957 66.95 205.69 69.335C201.423 71.72 196.9 74.213 192.158 76.802C187.417 79.39 182.458 82.075 177.328 84.841C172.197 87.607 166.895 90.455 161.475 93.366C156.055 96.277 150.516 99.253 144.917 102.273C139.319 105.294 133.659 108.359 128 111.448C122.341 114.537 116.681 117.65 111.083 120.766C105.484 123.882 99.945 127.001 94.525 130.101C89.105 133.202 83.803 136.284 78.672 139.328C73.542 142.372 68.583 145.378 63.842 148.328C59.1 151.278 54.577 154.172 50.31 156.994C46.043 159.816 42.031 162.566 38.306 165.231C34.581 167.896 31.141 170.477 28.007 172.962C24.874 175.447 22.046 177.838 19.537 180.126C17.027 182.415 14.835 184.601 12.965 186.681C11.095 188.76 9.546 190.733 8.315 192.598C7.085 194.462 6.172 196.217 5.568 197.864C4.965 199.511 4.67 201.049 4.67 202.48Z"/><path fill="url(#lf)" stroke="url(#lf)" stroke-width="5.339" stroke-linejoin="round" d="M4.67 152.556C4.67 155.337 4.965 158.142 5.568 160.96C6.172 163.779 7.085 166.61 8.315 169.441C9.546 172.273 11.095 175.106 12.965 177.924C14.835 180.743 17.027 183.549 19.537 186.324C22.046 189.1 24.874 191.846 28.007 194.545C31.141 197.244 34.581 199.895 38.306 202.481C42.031 205.067 46.043 207.587 50.31 210.022C54.577 212.458 59.1 214.808 63.842 217.055C68.583 219.302 73.542 221.445 78.672 223.467C83.803 225.49 89.105 227.391 94.525 229.155C99.945 230.919 105.484 232.546 111.083 234.023C116.681 235.501 122.341 236.828 128 237.996C133.659 239.163 139.319 240.171 144.917 241.013C150.516 241.855 156.055 242.531 161.475 243.039C166.895 243.547 172.197 243.888 177.328 244.062C182.458 244.236 187.417 244.244 192.158 244.094C196.9 243.943 201.423 243.601 205.69 243.16C209.957 242.719 213.969 242.265 217.694 241.763C221.419 241.261 224.859 240.752 227.993 240.201C231.126 239.649 233.954 239.098 236.463 238.508C238.973 237.919 241.165 237.363 243.035 236.617C244.905 235.87 246.454 235.009 247.685 234.041C248.915 233.072 249.828 231.996 250.432 230.825C251.035 229.653 251.33 228.386 251.33 227.035L251.33 215.213C251.33 217.183 251.035 219.094 250.432 220.932C249.828 222.769 248.915 224.535 247.685 226.213C246.454 227.891 244.905 229.482 243.035 230.967C241.165 232.452 238.973 233.834 236.463 235.062C233.954 236.291 231.126 237.369 227.993 238.137C224.859 238.905 221.419 239.326 217.694 239.425C213.969 239.523 209.957 239.337 205.69 238.977C201.423 238.618 196.9 238.078 192.158 237.378C187.417 236.679 182.458 235.817 177.328 234.795C172.197 233.773 166.895 232.592 161.475 231.256C156.055 229.92 150.516 228.428 144.917 226.79C139.319 225.151 133.659 223.365 128 221.443C122.341 219.522 116.681 217.465 111.083 215.286C105.484 213.108 99.945 210.808 94.525 208.405C89.105 206.002 83.803 203.495 78.672 200.902C73.542 198.31 68.583 195.633 63.842 192.891C59.1 190.148 54.577 187.341 50.31 184.489C46.043 181.637 42.031 178.739 38.306 175.816C34.581 172.893 31.141 169.944 28.007 166.988C24.874 164.032 22.046 161.068 19.537 158.113C17.027 155.158 14.835 152.212 12.965 149.289C11.095 146.366 9.546 143.466 8.315 140.602C7.085 137.737 6.172 134.908 5.568 132.124C4.965 129.34 4.67 126.601 4.67 123.914Z"/>',
  dark: '<defs><linearGradient id="df" gradientUnits="userSpaceOnUse" x1="4.67" y1="0" x2="251.33" y2="0"><stop offset="0" stop-color="#8255f1"/><stop offset="0.001" stop-color="#8456f4"/><stop offset="0.004" stop-color="#8658f7"/><stop offset="0.008" stop-color="#8859f9"/><stop offset="0.015" stop-color="#8a5afb"/><stop offset="0.023" stop-color="#8b5bfd"/><stop offset="0.034" stop-color="#8c5cfe"/><stop offset="0.046" stop-color="#8e5efe"/><stop offset="0.06" stop-color="#8f61fe"/><stop offset="0.076" stop-color="#9164fe"/><stop offset="0.095" stop-color="#9367fe"/><stop offset="0.115" stop-color="#966bfe"/><stop offset="0.136" stop-color="#986efe"/><stop offset="0.16" stop-color="#9a72fe"/><stop offset="0.185" stop-color="#9c76fd"/><stop offset="0.212" stop-color="#9e79fd"/><stop offset="0.24" stop-color="#a07dfd"/><stop offset="0.269" stop-color="#a280fc"/><stop offset="0.3" stop-color="#a484fc"/><stop offset="0.332" stop-color="#a687fc"/><stop offset="0.364" stop-color="#a88bfb"/><stop offset="0.398" stop-color="#aa8efb"/><stop offset="0.431" stop-color="#ac91fb"/><stop offset="0.466" stop-color="#ae94fb"/><stop offset="0.5" stop-color="#b097fa"/><stop offset="0.534" stop-color="#b299fb"/><stop offset="0.569" stop-color="#b49bfb"/><stop offset="0.602" stop-color="#b69efb"/><stop offset="0.636" stop-color="#b8a0fb"/><stop offset="0.668" stop-color="#bba2fc"/><stop offset="0.7" stop-color="#bda3fc"/><stop offset="0.731" stop-color="#bfa5fc"/><stop offset="0.76" stop-color="#c1a6fd"/><stop offset="0.788" stop-color="#c2a7fd"/><stop offset="0.815" stop-color="#c4a8fd"/><stop offset="0.84" stop-color="#c5a9fe"/><stop offset="0.864" stop-color="#c6a9fe"/><stop offset="0.885" stop-color="#c6a9fe"/><stop offset="0.905" stop-color="#c7a9fe"/><stop offset="0.924" stop-color="#c7a8fe"/><stop offset="0.94" stop-color="#c7a8fe"/><stop offset="0.954" stop-color="#c7a7fe"/><stop offset="0.966" stop-color="#c6a7fe"/><stop offset="0.977" stop-color="#c6a6fd"/><stop offset="0.985" stop-color="#c5a5fb"/><stop offset="0.992" stop-color="#c3a4f9"/><stop offset="0.996" stop-color="#c0a1f7"/><stop offset="0.999" stop-color="#bd9ff4"/><stop offset="1" stop-color="#ba9cf1"/></linearGradient><linearGradient id="db" gradientUnits="userSpaceOnUse" x1="4.67" y1="0" x2="251.33" y2="0"><stop offset="0" stop-color="#8255f1"/><stop offset="0.001" stop-color="#8556f5"/><stop offset="0.005" stop-color="#8758f8"/><stop offset="0.011" stop-color="#895afb"/><stop offset="0.02" stop-color="#8b5bfc"/><stop offset="0.031" stop-color="#8c5cfd"/><stop offset="0.044" stop-color="#8d5dfd"/><stop offset="0.059" stop-color="#8e5ffe"/><stop offset="0.075" stop-color="#8e60fe"/><stop offset="0.094" stop-color="#8f61fe"/><stop offset="0.114" stop-color="#9063fe"/><stop offset="0.136" stop-color="#9165fe"/><stop offset="0.159" stop-color="#9267fd"/><stop offset="0.183" stop-color="#946afd"/><stop offset="0.208" stop-color="#956cfd"/><stop offset="0.234" stop-color="#966ffc"/><stop offset="0.262" stop-color="#9872fc"/><stop offset="0.29" stop-color="#9a76fc"/><stop offset="0.319" stop-color="#9c79fb"/><stop offset="0.348" stop-color="#9d7cfb"/><stop offset="0.378" stop-color="#9f7ffb"/><stop offset="0.408" stop-color="#a183fa"/><stop offset="0.438" stop-color="#a386fa"/><stop offset="0.469" stop-color="#a588fa"/><stop offset="0.5" stop-color="#a78bfa"/><stop offset="0.531" stop-color="#a98dfa"/><stop offset="0.562" stop-color="#ab90fa"/><stop offset="0.592" stop-color="#ad92fa"/><stop offset="0.622" stop-color="#b094fb"/><stop offset="0.652" stop-color="#b296fb"/><stop offset="0.681" stop-color="#b498fb"/><stop offset="0.71" stop-color="#b79afc"/><stop offset="0.738" stop-color="#b99cfc"/><stop offset="0.766" stop-color="#bb9efc"/><stop offset="0.792" stop-color="#bda0fd"/><stop offset="0.817" stop-color="#bfa1fd"/><stop offset="0.841" stop-color="#c0a2fd"/><stop offset="0.864" stop-color="#c2a4fe"/><stop offset="0.886" stop-color="#c3a5fe"/><stop offset="0.906" stop-color="#c5a5fe"/><stop offset="0.925" stop-color="#c6a6fe"/><stop offset="0.941" stop-color="#c6a7fe"/><stop offset="0.956" stop-color="#c6a7fd"/><stop offset="0.969" stop-color="#c6a6fd"/><stop offset="0.98" stop-color="#c5a6fc"/><stop offset="0.989" stop-color="#c4a4fb"/><stop offset="0.995" stop-color="#c1a2f8"/><stop offset="0.999" stop-color="#be9ff5"/><stop offset="1" stop-color="#ba9cf1"/></linearGradient><linearGradient id="dv" gradientUnits="userSpaceOnUse" x1="4.67" y1="0" x2="251.33" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="1"/><stop offset="0.001" stop-color="#fff" stop-opacity="1"/><stop offset="0.005" stop-color="#fff" stop-opacity="1"/><stop offset="0.011" stop-color="#fff" stop-opacity="1"/><stop offset="0.02" stop-color="#fff" stop-opacity="0.996"/><stop offset="0.031" stop-color="#fff" stop-opacity="0.967"/><stop offset="0.044" stop-color="#fff" stop-opacity="0.893"/><stop offset="0.059" stop-color="#fff" stop-opacity="0.771"/><stop offset="0.075" stop-color="#fff" stop-opacity="0.657"/><stop offset="0.094" stop-color="#fff" stop-opacity="0.606"/><stop offset="0.114" stop-color="#fff" stop-opacity="0.562"/><stop offset="0.136" stop-color="#fff" stop-opacity="0.526"/><stop offset="0.159" stop-color="#fff" stop-opacity="0.496"/><stop offset="0.183" stop-color="#fff" stop-opacity="0.472"/><stop offset="0.208" stop-color="#fff" stop-opacity="0.455"/><stop offset="0.234" stop-color="#fff" stop-opacity="0.442"/><stop offset="0.262" stop-color="#fff" stop-opacity="0.433"/><stop offset="0.29" stop-color="#fff" stop-opacity="0.428"/><stop offset="0.319" stop-color="#fff" stop-opacity="0.424"/><stop offset="0.348" stop-color="#fff" stop-opacity="0.422"/><stop offset="0.378" stop-color="#fff" stop-opacity="0.421"/><stop offset="0.408" stop-color="#fff" stop-opacity="0.421"/><stop offset="0.438" stop-color="#fff" stop-opacity="0.42"/><stop offset="0.469" stop-color="#fff" stop-opacity="0.42"/><stop offset="0.5" stop-color="#fff" stop-opacity="0.42"/><stop offset="0.531" stop-color="#fff" stop-opacity="0.42"/><stop offset="0.562" stop-color="#fff" stop-opacity="0.42"/><stop offset="0.592" stop-color="#fff" stop-opacity="0.421"/><stop offset="0.622" stop-color="#fff" stop-opacity="0.421"/><stop offset="0.652" stop-color="#fff" stop-opacity="0.422"/><stop offset="0.681" stop-color="#fff" stop-opacity="0.424"/><stop offset="0.71" stop-color="#fff" stop-opacity="0.428"/><stop offset="0.738" stop-color="#fff" stop-opacity="0.433"/><stop offset="0.766" stop-color="#fff" stop-opacity="0.442"/><stop offset="0.792" stop-color="#fff" stop-opacity="0.455"/><stop offset="0.817" stop-color="#fff" stop-opacity="0.472"/><stop offset="0.841" stop-color="#fff" stop-opacity="0.496"/><stop offset="0.864" stop-color="#fff" stop-opacity="0.526"/><stop offset="0.886" stop-color="#fff" stop-opacity="0.562"/><stop offset="0.906" stop-color="#fff" stop-opacity="0.606"/><stop offset="0.925" stop-color="#fff" stop-opacity="0.657"/><stop offset="0.941" stop-color="#fff" stop-opacity="0.771"/><stop offset="0.956" stop-color="#fff" stop-opacity="0.893"/><stop offset="0.969" stop-color="#fff" stop-opacity="0.967"/><stop offset="0.98" stop-color="#fff" stop-opacity="0.996"/><stop offset="0.989" stop-color="#fff" stop-opacity="1"/><stop offset="0.995" stop-color="#fff" stop-opacity="1"/><stop offset="0.999" stop-color="#fff" stop-opacity="1"/><stop offset="1" stop-color="#fff" stop-opacity="1"/></linearGradient><mask id="dk" maskUnits="userSpaceOnUse" x="0" y="0" width="256" height="256"><rect width="256" height="256" fill="url(#dv)"/></mask></defs><g mask="url(#dk)"><path fill="url(#db)" stroke="url(#db)" stroke-width="5.339" stroke-linejoin="round" d="M251.33 132.086C251.33 135.341 250.897 138.519 250.062 141.61C249.227 144.7 247.991 147.703 246.39 150.611C244.789 153.52 242.824 156.335 240.533 159.052C238.242 161.77 235.626 164.39 232.725 166.912C229.824 169.434 226.639 171.858 223.209 174.184C219.779 176.51 216.105 178.738 212.225 180.87C208.346 183.002 204.261 185.038 200.008 186.98C195.756 188.921 191.335 190.769 186.783 192.525C182.231 194.281 177.547 195.945 172.766 197.52C167.985 199.094 163.107 200.579 158.165 201.975C153.222 203.372 148.216 204.68 143.178 205.901C138.14 207.122 133.07 208.255 128 209.301C122.93 210.347 117.86 211.306 112.822 212.176C107.784 213.046 102.778 213.827 97.835 214.519C92.893 215.211 88.015 215.812 83.234 216.323C78.453 216.835 73.769 217.255 69.217 217.608C64.665 217.961 60.244 218.195 55.992 218.584C51.739 218.972 47.654 219.381 43.775 219.842C39.895 220.304 36.221 220.89 32.791 221.36C29.361 221.83 26.176 222.22 23.275 222.491C20.374 222.762 17.758 222.917 15.467 222.94C13.176 222.964 11.211 222.857 9.61 222.607C8.009 222.356 6.773 221.963 5.938 221.416C5.103 220.868 4.67 220.166 4.67 219.298L4.67 202.48C4.67 204.214 5.103 205.791 5.938 207.216C6.773 208.641 8.009 209.914 9.61 211.043C11.211 212.171 13.176 213.155 15.467 214.002C17.758 214.85 20.374 215.561 23.275 216.14C26.176 216.72 29.361 217.171 32.791 217.473C36.221 217.775 39.895 217.932 43.775 217.827C47.654 217.723 51.739 217.321 55.992 216.635C60.244 215.949 64.665 215.014 69.217 213.965C73.769 212.916 78.453 211.748 83.234 210.497C88.015 209.245 92.893 207.907 97.835 206.49C102.778 205.074 107.784 203.578 112.822 202.007C117.86 200.435 122.93 198.788 128 197.067C133.07 195.345 138.14 193.55 143.178 191.68C148.216 189.811 153.222 187.867 158.165 185.85C163.107 183.833 167.985 181.742 172.766 179.576C177.547 177.41 182.231 175.17 186.783 172.855C191.335 170.539 195.756 168.149 200.008 165.683C204.261 163.216 208.346 160.675 212.225 158.057C216.105 155.439 219.779 152.746 223.209 149.979C226.639 147.211 229.824 144.369 232.725 141.455C235.626 138.541 238.242 135.555 240.533 132.502C242.824 129.449 244.789 126.329 246.39 123.149C247.991 119.969 249.227 116.73 250.062 113.441C250.897 110.153 251.33 106.816 251.33 103.444Z"/></g><g mask="url(#dk)"><path fill="url(#db)" stroke="url(#db)" stroke-width="5.339" stroke-linejoin="round" d="M251.33 53.52C251.33 51.786 250.897 50.209 250.062 48.784C249.227 47.359 247.991 46.086 246.39 44.957C244.789 43.829 242.824 42.845 240.533 41.998C238.242 41.15 235.626 40.439 232.725 39.86C229.824 39.28 226.639 38.829 223.209 38.527C219.779 38.225 216.105 38.068 212.225 38.173C208.346 38.277 204.261 38.679 200.008 39.365C195.756 40.051 191.335 40.986 186.783 42.035C182.231 43.084 177.547 44.252 172.766 45.503C167.985 46.755 163.107 48.093 158.165 49.51C153.222 50.926 148.216 52.422 143.178 53.993C138.14 55.565 133.07 57.212 128 58.933C122.93 60.655 117.86 62.45 112.822 64.32C107.784 66.189 102.778 68.133 97.835 70.15C92.893 72.167 88.015 74.258 83.234 76.424C78.453 78.59 73.769 80.83 69.217 83.145C64.665 85.461 60.244 87.851 55.992 90.317C51.739 92.784 47.654 95.325 43.775 97.943C39.895 100.561 36.221 103.254 32.791 106.021C29.361 108.789 26.176 111.631 23.275 114.545C20.374 117.459 17.758 120.445 15.467 123.498C13.176 126.551 11.211 129.671 9.61 132.851C8.009 136.031 6.773 139.27 5.938 142.559C5.103 145.847 4.67 149.184 4.67 152.556L4.67 123.914C4.67 120.659 5.103 117.481 5.938 114.39C6.773 111.3 8.009 108.297 9.61 105.389C11.211 102.48 13.176 99.665 15.467 96.948C17.758 94.23 20.374 91.61 23.275 89.088C26.176 86.566 29.361 84.142 32.791 81.816C36.221 79.49 39.895 77.262 43.775 75.13C47.654 72.998 51.739 70.962 55.992 69.02C60.244 67.079 64.665 65.231 69.217 63.475C73.769 61.719 78.453 60.055 83.234 58.48C88.015 56.906 92.893 55.421 97.835 54.025C102.778 52.628 107.784 51.32 112.822 50.099C117.86 48.878 122.93 47.745 128 46.699C133.07 45.653 138.14 44.694 143.178 43.824C148.216 42.954 153.222 42.173 158.165 41.481C163.107 40.789 167.985 40.188 172.766 39.677C177.547 39.165 182.231 38.745 186.783 38.392C191.335 38.039 195.756 37.805 200.008 37.416C204.261 37.028 208.346 36.619 212.225 36.158C216.105 35.696 219.779 35.11 223.209 34.64C226.639 34.17 229.824 33.78 232.725 33.509C235.626 33.238 238.242 33.083 240.533 33.06C242.824 33.036 244.789 33.143 246.39 33.393C247.991 33.644 249.227 34.037 250.062 34.584C250.897 35.132 251.33 35.834 251.33 36.702Z"/></g><g mask="url(#dk)"><path fill="url(#db)" stroke="url(#db)" stroke-width="5.339" stroke-linejoin="round" d="M251.33 227.035C251.33 225.398 250.897 223.638 250.062 221.774C249.227 219.911 247.991 217.945 246.39 215.894C244.789 213.843 242.824 211.707 240.533 209.502C238.242 207.296 235.626 205.022 232.725 202.692C229.824 200.362 226.639 197.976 223.209 195.546C219.779 193.116 216.105 190.64 212.225 188.13C208.346 185.619 204.261 183.072 200.008 180.496C195.756 177.921 191.335 175.316 186.783 172.688C182.231 170.06 177.547 167.409 172.766 164.737C167.985 162.066 163.107 159.375 158.165 156.667C153.222 153.959 148.216 151.235 143.178 148.495C138.14 145.756 133.07 143.002 128 140.234C122.93 137.467 117.86 134.686 112.822 131.894C107.784 129.102 102.778 126.298 97.835 123.484C92.893 120.669 88.015 117.845 83.234 115.013C78.453 112.181 73.769 109.341 69.217 106.496C64.665 103.651 60.244 100.8 55.992 97.949C51.739 95.098 47.654 92.245 43.775 89.398C39.895 86.55 36.221 83.707 32.791 80.875C29.361 78.044 26.176 75.225 23.275 72.428C20.374 69.63 17.758 66.855 15.467 64.113C13.176 61.371 11.211 58.664 9.61 56.005C8.009 53.346 6.773 50.737 5.938 48.194C5.103 45.651 4.67 43.175 4.67 40.787L4.67 28.965C4.67 30.602 5.103 32.362 5.938 34.226C6.773 36.089 8.009 38.055 9.61 40.106C11.211 42.157 13.176 44.293 15.467 46.498C17.758 48.704 20.374 50.978 23.275 53.308C26.176 55.638 29.361 58.024 32.791 60.454C36.221 62.884 39.895 65.36 43.775 67.87C47.654 70.381 51.739 72.928 55.992 75.504C60.244 78.079 64.665 80.684 69.217 83.312C73.769 85.94 78.453 88.591 83.234 91.263C88.015 93.934 92.893 96.625 97.835 99.333C102.778 102.041 107.784 104.765 112.822 107.505C117.86 110.244 122.93 112.998 128 115.766C133.07 118.533 138.14 121.314 143.178 124.106C148.216 126.898 153.222 129.702 158.165 132.516C163.107 135.331 167.985 138.155 172.766 140.987C177.547 143.819 182.231 146.659 186.783 149.504C191.335 152.349 195.756 155.2 200.008 158.051C204.261 160.902 208.346 163.755 212.225 166.602C216.105 169.45 219.779 172.293 223.209 175.125C226.639 177.956 229.824 180.775 232.725 183.572C235.626 186.37 238.242 189.145 240.533 191.887C242.824 194.629 244.789 197.336 246.39 199.995C247.991 202.654 249.227 205.263 250.062 207.806C250.897 210.349 251.33 212.825 251.33 215.213Z"/></g><path fill="url(#df)" stroke="url(#df)" stroke-width="5.339" stroke-linejoin="round" d="M4.67 40.787C4.67 38.817 4.965 36.906 5.568 35.068C6.172 33.231 7.085 31.465 8.315 29.787C9.546 28.109 11.095 26.518 12.965 25.033C14.835 23.548 17.027 22.166 19.537 20.938C22.046 19.709 24.874 18.631 28.007 17.863C31.141 17.095 34.581 16.674 38.306 16.575C42.031 16.477 46.043 16.663 50.31 17.023C54.577 17.382 59.1 17.922 63.842 18.622C68.583 19.321 73.542 20.183 78.672 21.205C83.803 22.227 89.105 23.408 94.525 24.744C99.945 26.08 105.484 27.572 111.083 29.21C116.681 30.849 122.341 32.635 128 34.557C133.659 36.478 139.319 38.535 144.917 40.714C150.516 42.892 156.055 45.192 161.475 47.595C166.895 49.998 172.197 52.505 177.328 55.098C182.458 57.69 187.417 60.367 192.158 63.109C196.9 65.852 201.423 68.659 205.69 71.511C209.957 74.363 213.969 77.261 217.694 80.184C221.419 83.107 224.859 86.056 227.993 89.012C231.126 91.968 233.954 94.932 236.463 97.887C238.973 100.842 241.165 103.788 243.035 106.711C244.905 109.634 246.454 112.534 247.685 115.398C248.915 118.263 249.828 121.092 250.432 123.876C251.035 126.66 251.33 129.399 251.33 132.086L251.33 103.444C251.33 100.663 251.035 97.858 250.432 95.04C249.828 92.221 248.915 89.39 247.685 86.559C246.454 83.727 244.905 80.894 243.035 78.076C241.165 75.257 238.973 72.451 236.463 69.676C233.954 66.9 231.126 64.154 227.993 61.455C224.859 58.756 221.419 56.105 217.694 53.519C213.969 50.933 209.957 48.413 205.69 45.978C201.423 43.542 196.9 41.192 192.158 38.945C187.417 36.698 182.458 34.555 177.328 32.533C172.197 30.51 166.895 28.609 161.475 26.845C156.055 25.081 150.516 23.454 144.917 21.977C139.319 20.499 133.659 19.172 128 18.004C122.341 16.837 116.681 15.829 111.083 14.987C105.484 14.145 99.945 13.469 94.525 12.961C89.105 12.453 83.803 12.112 78.672 11.938C73.542 11.764 68.583 11.756 63.842 11.906C59.1 12.057 54.577 12.399 50.31 12.84C46.043 13.281 42.031 13.735 38.306 14.237C34.581 14.739 31.141 15.248 28.007 15.799C24.874 16.351 22.046 16.902 19.537 17.492C17.027 18.081 14.835 18.637 12.965 19.383C11.095 20.13 9.546 20.991 8.315 21.959C7.085 22.928 6.172 24.004 5.568 25.175C4.965 26.347 4.67 27.614 4.67 28.965Z"/><path fill="url(#df)" stroke="url(#df)" stroke-width="5.339" stroke-linejoin="round" d="M4.67 219.298C4.67 218.583 4.965 217.754 5.568 216.808C6.172 215.862 7.085 214.798 8.315 213.613C9.546 212.427 11.095 211.12 12.965 209.689C14.835 208.259 17.027 206.704 19.537 205.025C22.046 203.346 24.874 201.544 28.007 199.62C31.141 197.696 34.581 195.65 38.306 193.489C42.031 191.327 46.043 189.05 50.31 186.665C54.577 184.28 59.1 181.787 63.842 179.198C68.583 176.61 73.542 173.925 78.672 171.159C83.803 168.393 89.105 165.545 94.525 162.634C99.945 159.723 105.484 156.747 111.083 153.727C116.681 150.706 122.341 147.641 128 144.552C133.659 141.463 139.319 138.35 144.917 135.234C150.516 132.118 156.055 128.999 161.475 125.899C166.895 122.798 172.197 119.716 177.328 116.672C182.458 113.628 187.417 110.622 192.158 107.672C196.9 104.722 201.423 101.828 205.69 99.006C209.957 96.184 213.969 93.434 217.694 90.769C221.419 88.104 224.859 85.523 227.993 83.038C231.126 80.553 233.954 78.162 236.463 75.874C238.973 73.585 241.165 71.399 243.035 69.319C244.905 67.24 246.454 65.267 247.685 63.402C248.915 61.538 249.828 59.783 250.432 58.136C251.035 56.489 251.33 54.951 251.33 53.52L251.33 36.702C251.33 37.417 251.035 38.246 250.432 39.192C249.828 40.138 248.915 41.202 247.685 42.387C246.454 43.573 244.905 44.88 243.035 46.311C241.165 47.741 238.973 49.296 236.463 50.975C233.954 52.654 231.126 54.456 227.993 56.38C224.859 58.304 221.419 60.35 217.694 62.511C213.969 64.673 209.957 66.95 205.69 69.335C201.423 71.72 196.9 74.213 192.158 76.802C187.417 79.39 182.458 82.075 177.328 84.841C172.197 87.607 166.895 90.455 161.475 93.366C156.055 96.277 150.516 99.253 144.917 102.273C139.319 105.294 133.659 108.359 128 111.448C122.341 114.537 116.681 117.65 111.083 120.766C105.484 123.882 99.945 127.001 94.525 130.101C89.105 133.202 83.803 136.284 78.672 139.328C73.542 142.372 68.583 145.378 63.842 148.328C59.1 151.278 54.577 154.172 50.31 156.994C46.043 159.816 42.031 162.566 38.306 165.231C34.581 167.896 31.141 170.477 28.007 172.962C24.874 175.447 22.046 177.838 19.537 180.126C17.027 182.415 14.835 184.601 12.965 186.681C11.095 188.76 9.546 190.733 8.315 192.598C7.085 194.462 6.172 196.217 5.568 197.864C4.965 199.511 4.67 201.049 4.67 202.48Z"/><path fill="url(#df)" stroke="url(#df)" stroke-width="5.339" stroke-linejoin="round" d="M4.67 152.556C4.67 155.337 4.965 158.142 5.568 160.96C6.172 163.779 7.085 166.61 8.315 169.441C9.546 172.273 11.095 175.106 12.965 177.924C14.835 180.743 17.027 183.549 19.537 186.324C22.046 189.1 24.874 191.846 28.007 194.545C31.141 197.244 34.581 199.895 38.306 202.481C42.031 205.067 46.043 207.587 50.31 210.022C54.577 212.458 59.1 214.808 63.842 217.055C68.583 219.302 73.542 221.445 78.672 223.467C83.803 225.49 89.105 227.391 94.525 229.155C99.945 230.919 105.484 232.546 111.083 234.023C116.681 235.501 122.341 236.828 128 237.996C133.659 239.163 139.319 240.171 144.917 241.013C150.516 241.855 156.055 242.531 161.475 243.039C166.895 243.547 172.197 243.888 177.328 244.062C182.458 244.236 187.417 244.244 192.158 244.094C196.9 243.943 201.423 243.601 205.69 243.16C209.957 242.719 213.969 242.265 217.694 241.763C221.419 241.261 224.859 240.752 227.993 240.201C231.126 239.649 233.954 239.098 236.463 238.508C238.973 237.919 241.165 237.363 243.035 236.617C244.905 235.87 246.454 235.009 247.685 234.041C248.915 233.072 249.828 231.996 250.432 230.825C251.035 229.653 251.33 228.386 251.33 227.035L251.33 215.213C251.33 217.183 251.035 219.094 250.432 220.932C249.828 222.769 248.915 224.535 247.685 226.213C246.454 227.891 244.905 229.482 243.035 230.967C241.165 232.452 238.973 233.834 236.463 235.062C233.954 236.291 231.126 237.369 227.993 238.137C224.859 238.905 221.419 239.326 217.694 239.425C213.969 239.523 209.957 239.337 205.69 238.977C201.423 238.618 196.9 238.078 192.158 237.378C187.417 236.679 182.458 235.817 177.328 234.795C172.197 233.773 166.895 232.592 161.475 231.256C156.055 229.92 150.516 228.428 144.917 226.79C139.319 225.151 133.659 223.365 128 221.443C122.341 219.522 116.681 217.465 111.083 215.286C105.484 213.108 99.945 210.808 94.525 208.405C89.105 206.002 83.803 203.495 78.672 200.902C73.542 198.31 68.583 195.633 63.842 192.891C59.1 190.148 54.577 187.341 50.31 184.489C46.043 181.637 42.031 178.739 38.306 175.816C34.581 172.893 31.141 169.944 28.007 166.988C24.874 164.032 22.046 161.068 19.537 158.113C17.027 155.158 14.835 152.212 12.965 149.289C11.095 146.366 9.546 143.466 8.315 140.602C7.085 137.737 6.172 134.908 5.568 132.124C4.965 129.34 4.67 126.601 4.67 123.914Z"/>',
};
const SIGNIN_LANDING_STYLE = ":root{--bg:#f7f8fa;--panel:#fff;--ink:#0f172a;--dim:#475569;--line:#e4e8ee;--mark:#5729a6;--band:#5729a6;--deep:#2c1466;--ok:#0a7d4a;--warn:#c2410c;--dot:rgba(15,23,42,.13)}"
  + "@media (prefers-color-scheme:dark){:root{--bg:#0f1013;--panel:#131418;--ink:#e3e6ea;--dim:#8f98a6;--line:#262a31;--mark:#a78bfa;--band:#3b1d70;--deep:#1a0f33;--ok:#4ec98a;--warn:#ff9f43;--dot:rgba(227,230,234,.10)}}"
  + "*{box-sizing:border-box}html,body{height:100%;margin:0}"
  + "body{font:16px/1.5 \"Segoe UI Variable Text\",\"Segoe UI\",system-ui,-apple-system,\"Liberation Sans\",sans-serif;color:var(--ink);background:var(--bg);display:flex;flex-direction:column;-webkit-text-size-adjust:100%}"
  + "h1{font-family:\"Segoe UI Variable Display\",\"Segoe UI\",system-ui,sans-serif;font-weight:300;letter-spacing:-.01em;margin:0;text-wrap:balance}p{margin:0}svg{display:block;fill:currentColor}"
  + ".st{display:inline-block;flex:none;border-radius:50%}.st.ok{background:var(--ok)}.st.no{border:2px solid var(--warn);background:radial-gradient(circle,var(--warn) 0 30%,transparent 34%)}.st.wt{border:2px solid var(--mark)}"
  + ".band{background:var(--band);color:#fff;height:40px;display:flex;align-items:center;gap:9px;padding:0 16px;font-size:15px;flex:none}.band svg{width:24px;height:24px}"
  + "main{flex:1;display:flex;flex-direction:column;justify-content:center;padding:32px clamp(20px,7vw,120px) 9vh;background-image:radial-gradient(var(--dot) 1px,transparent 1.4px);background-size:22px 22px}"
  + ".m{width:64px;height:64px;margin-bottom:24px}.m.on-dark{display:none}.hd{display:flex;align-items:center;gap:16px}"
  + "h1{font-size:clamp(30px,4.4vw,52px);line-height:1.12}.st{width:30px;height:30px}.st svg{width:30px;height:30px}"
  + "main p{font-size:clamp(16px,1.5vw,19px);color:var(--dim);max-width:36em;margin-top:16px}"
  + "footer{flex:none;padding:14px clamp(20px,7vw,120px);font-size:13px;color:var(--dim);border-top:1px solid var(--line);background:var(--panel)}"
  + "@media (prefers-color-scheme:dark){.m.on-light{display:none}.m.on-dark{display:block}}"
  + "@media (max-width:520px){.hd{align-items:flex-start;gap:12px}.st{margin-top:4px;width:24px;height:24px}.st svg{width:24px;height:24px}}";
/* Each kind's sign: a tick for a seat, a ring in the app's colour while Studio has not finished, an amber ring for the rest. */
const SIGNIN_LANDING_SIGN = { seat: "ok", back: "wait" };
function signInLandingLook(w, sign, foot, app, lang) {
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const mark = (cls, drawn) => "<svg" + (cls ? " class=\"" + cls + "\"" : "") + " viewBox=\"0 0 256 256\" aria-hidden=\"true\">" + drawn + "</svg>";
  const dot = sign === "ok" ? "<span class=\"st ok\"><svg viewBox=\"0 0 20 20\" aria-hidden=\"true\"><path d=\"M5.2 10.4l3.1 3.1 6.5-7\" fill=\"none\" stroke=\"#fff\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg></span>"
    : sign === "wait" ? "<span class=\"st wt\"></span>" : "<span class=\"st no\"></span>";
  return "<!DOCTYPE html><html lang=\"" + lang + "\"><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><meta name=\"color-scheme\" content=\"light dark\">"
    + "<link rel=\"icon\" href=\"data:,\"><title>" + esc(w[2] + " · " + app) + "</title><style>" + SIGNIN_LANDING_STYLE + "</style>"
    + "<body" + (sign === "ok" || sign === "wait" || sign === "warn" ? "" : " class=\"bad\"") + ">"
    + "<div class=\"band\">" + mark("", SIGNIN_LANDING_MARKS.band) + "<span>" + app + "</span></div><main>" + mark("m on-light", SIGNIN_LANDING_MARKS.light)
    + mark("m on-dark", SIGNIN_LANDING_MARKS.dark) + "<div class=\"hd\">" + dot + "<h1>" + esc(w[0]) + "</h1></div><p>" + esc(w[1]) + "</p></main>"
    + "<footer>" + esc(foot) + "</footer></body></html>";
}
/* The page for `kind` in `lang` ("pl", else English) and its policy: nothing fetched, framed or run, its own style element alone
   by hash. A kind it does not know is the could-not-finish page. */
function signInLandingHtml(kind, lang) {
  const L = lang === "pl" ? "pl" : "en", words = SIGNIN_PAGE_WORDS[L];
  const k = Object.prototype.hasOwnProperty.call(words, kind) && Array.isArray(words[kind]) ? kind : "appfail";
  const body = signInLandingLook(words[k], SIGNIN_LANDING_SIGN[k] || "bad", words.foot, "Etiuda Studio", L);
  const hash = crypto.createHash("sha256").update(SIGNIN_LANDING_STYLE, "utf8").digest("base64"); /* plant:st-land-policy */
  return { body, policy: "default-src 'none'; style-src 'sha256-" + hash + "'; img-src data:; base-uri 'none'; form-action 'none'; frame-ancestors 'none'" };
}
/* END OF THE LANDING'S LOOK */
function signInPage(kind) { return signInLandingHtml(kind, recoveryLang()); }
/* How a sign-in ended, as the landing says it, from the flow's answer where it reached one: Studio keeps nothing of a refusal, so
   anything but a sign-in taken is the could-not-finish page, the person's Cancel and the organisation's refusal apart. */
function signInLanding(answer, managed) {
  const why = answer && answer.ok !== true ? String(answer.reason || "") : "";
  /* A managed computer offers no other account, which the organisation's page ("org") does (decision 49). */
  if (managed === true && why !== "signin-cancelled") return "appfail"; /* plant:mp-land */
  return why === "signin-cancelled" ? "cancelled" : why === "signin-org" ? "org" : "appfail"; /* plant:st-land-kinds */
}
/* The provider's page, opened only as src/wire.cjs admits it: https at a sign-in provider's fixed host (tests/no-model.mjs 5z3).
   The opening is awaited, so a system with no browser to open it is said at once, not after the loopback's wait. */
async function openSignInPage(url) {
  const authorize = wire.identityAuthorize(url);
  if (!authorize) return false;
  signInOpened = url;
  try { await shell.openExternal(authorize); } catch { return false; }
  return true;
}
/* The provider's page of the sign-in under way, which Open the browser again opens once more through openSignInPage, admitted
   again by wire.cjs; forgotten as the sign-in ends. */
let signInOpened = "";
/* The loopback of the sign-in under way, which the cover's Close closes (studio:licence-signin-stop). */
let signInLoop = null;
/* THE SIGN-IN LINK for the page that pressed (studio:signin-link): the provider's page as the browser is handed it, sent before the
   browser is asked, so a browser that does not open (Linux answers the call all the same) leaves the lead a link to paste. It
   goes to that page alone and is written nowhere. */
function signInLinkTo(sender, url) {
  const link = wire.identityAuthorize(url);
  try { if (link && sender && !sender.isDestroyed()) sender.send("studio:signin-link", link); } catch { /* the page has gone */ }
}
async function signInIo(sender) {
  const C = await licenceClient();
  return {
    listen: async (pageFor, ends, clean) => { const loop = await wire.identityListen(pageFor, ends, clean); signInLoop = loop; return loop; },
    openPage: (url) => { signInLinkTo(sender, url); return openSignInPage(url); },
    /* Unread, a renewal reaches no provider: it reads as not reached and the sign-in is kept. */
    tokenAsk: (...a) => (policyShuts() ? Promise.reject(new Error("the policy is unread")) : wire.identityRequest(...a)),
    ask: wire.licenceRequest,
    picture: wire.identityPicture,
    seal: (token) => C.sealRefresh(vault, token),
    unseal: (sealed) => String(vault.open(Buffer.from(String(sealed), "base64"))),
    page: signInPage,
    trace: SIGNIN_TRACE_ASKED ? (line) => { process.stderr.write(line + "\n"); } : null, /* plant:st-trace-wired */
  };
}
/** The providers offered to the page, by name alone, and whether they are the preview's: the configured ones; or, with none
 *  configured and ETIUDA_SIGNIN_PREVIEW=1 at the start, both by name with `signinPreview`, so the vendor can see the sign-in screens before
 *  a client id exists. The preview signs nobody in: a press is answered "signin-preview" before anything is opened, sent or written. */
async function signInOffer() {
  const C = await licenceClient();
  if (!C.signInPreview(SIGNIN_PREVIEW_ASKED)) return { signIn: C.signInProviders().map((p) => p.id) };
  return { signIn: C.SIGN_IN_PROVIDERS.map((p) => p.id), signinPreview: true };
}
let signInRun = null;
/* A sign-in under a new signing key is on its way: a request under the key it leaves would turn this computer back to that one at the service, so
   what is told there unasked waits for the next sync. */
let keyTurning = false;
answer("studio:licence-signin", async (e, id) => guard(async () => signInAsked(e, String(id == null ? "" : id).slice(0, 40))));
/* A sign-in in the browser with provider `id`, under the key in place: the press on the door or in Account, and Forget my other
   computers' own sign-in under its fresh key. */
/* `under` {open, home, kept}: a sign-in under the new key Replace the keys made, of this same account and computer; what it brings waits in `home`, and
   `kept` is called the moment it has been taken. */
async function signInAsked(e, id, under) {
  const C = await licenceClient(), R = await refusal();
  await policyKnown(R, true);
  const provider = C.providerOf(String(id == null ? "" : id).slice(0, 40));
  if (!provider && C.signInPreview(SIGNIN_PREVIEW_ASKED) && C.SIGN_IN_PROVIDERS.some((p) => p.id === String(id))) {
    const no = R.refuse(licenceSaid("signin-preview"));
    no.said.why = "signin-preview";
    throw no;
  }
  if (!provider) throw R.refuse(licenceSaid("signin-none"));
  /* One sign-in at a time: a second press while the browser is open waits on the first rather than opening another loopback. */
  if (signInRun) return signInRun;
  let kept = null, flowed = null;
  const io = await signInIo(e.sender);
  /* Each signing key this sign-in comes to with the computer key of its own work, one for each however often it is asked for. */
  const computers = new Map();
  const withComputer = async (open, dir) => {
    if (!computers.has(open.public)) computers.set(open.public, Object.assign({ dir }, await computerFor(dir)));
    return Object.assign({}, open, { computer: computers.get(open.public).open, computerShut: undefined });
  };
  /* The key this sign-in started under, where the one held here does not open (keyShutNew). */
  let shut = null;
  io.keyFor = async (person) => {
    if (under) {
      if (person === workOwner()) return null;
      throw signInOtherNo(R);
    }
    if (shut) {
      if (person === workOwner()) { await stillShut(R); return { open: shut, home: "" }; }
      if (!apart) throw signInOtherNo(R);
    }
    const k = await signInKeyFor(person);
    return k && k.open ? Object.assign({}, k, { open: await withComputer(k.open, k.home || app.getPath("userData")) }) : k;
  };
  /* On a managed computer that is not shared, a sign-in while signed in must bring back the same account: by the hash
     kept at its sign-in, before anything is sent; or, signed in before the policy came, by the seat's code the service answers,
     with nothing kept (src/licence-client.mjs signInFlow). Unmanaged, `same` is undefined and the flow is today's. */
  const st0 = readServiceState();
  /* A sign-in ended from elsewhere (signinOut) holds nobody, as after Sign out; a lapse, an ended licence and a service not reached hold still. */
  const held = st0.by === "signin" && !st0.signinOut && managedHere() && !sharedHere(); /* plant:mp-held-out */
  /* An account the policy now refuses is not kept: the one it allows is taken, as a change of account. */
  const bound = held && !C.policyRefuses(st0.provider, st0.signinOrg); /* plant:mp-held-refused */
  const heldWho = bound && typeof st0.signinWho === "string" ? st0.signinWho : "";
  const same = managedHere() ? { who: heldWho, code: bound && !heldWho && typeof st0.signinCode === "string" ? st0.signinCode : "" } : undefined;
  /* The account held here is one the policy refuses: this sign-in is another's, whose refusal is not kept in that account's state. */
  const apart = held && !bound;
  /* The service's earlier "access-token" for this sign-in, which puts it on the managed path (src/licence-client.mjs managedScope). */
  const remembered = st0.by === "signin" && st0.signinAccess === true;
  /* Microsoft refused this computer's sign-in for the picture's scope within PICTURE_OFF_MS: asked without it (signInFlow askPicture). */
  io.pictureOff = Number.isSafeInteger(st0.pictureOff) && st0.pictureOff > 0 && Date.now() - st0.pictureOff < C.PICTURE_OFF_MS; /* plant:st-picture-off-read */
  /* The browser's landing page, held at the loopback until the sign-in is taken or refused, says which. */
  const land = (kind) => { if (signInLoop && typeof signInLoop.land === "function") signInLoop.land(kind); }; /* plant:st-land-wired */
  /* An administrator holds no seat (decision 49): the landing says only that Studio has the sign-in and shows the result. */
  keyTurning = !!under; /* plant:rk-turning */
  signInRun = licenceAct("signin", async (Cl, open) => {
    const ud = app.getPath("userData"), last = !under && (await keyNone()) ? Kept.lastOf(ud) : "";
    const mine = await withComputer(under ? under.open : open, last ? Kept.keptAt(ud, last) : ud);
    shut = !under && mine.fresh ? mine : null;
    const r = await Cl.signInFlow(io, provider, mine, Date.now, same, remembered);
    flowed = r.answer;
    const used = computers.get((r.key ? r.key.open : mine).public);
    /* Ended from another computer meanwhile: marked, so the next press signs in under a new one. */
    if (r.answer && r.answer.ok !== true && r.answer.reason === "signin" && !used.made) await computerKeep(used.dir, Object.assign({}, used.doc, { ended: true }));
    /* The refusal of the picture's scope is this computer's, kept whatever the service answers and through a sign-out, by its date. */
    if (r.pictureDropped === true) writeServiceState(Object.assign({}, readServiceState(), { pictureOff: Date.now() })); /* plant:st-picture-off-keep */
    kept = { refreshSealed: r.refreshSealed || "", seed: r.seed || "", org: r.org || "" };
    if (same && r.who) kept.who = r.who;
    if (r.access === true) kept.access = true;
    if (r.account) kept.account = r.account;
    if (typeof r.picture === "function") kept.picture = r.picture;
    kept.seated = !!r.answer && r.answer.ok === true && !r.answer.card;
    if (r.key) kept.key = r.key;
    if (under) kept.key = { open: mine, home: under.home, here: true };
    kept.computer = used;
    return r.answer;
  }, () => kept, provider.id, apart).then(async (v) => {
    /* A co-administrator with no seat lands as an administrator does: the sign-in received, no seat claimed. */
    const home = kept && kept.key ? kept.key.home : "", st = home ? bookRead(path.join(home, path.basename(serviceStateAt()))) : readServiceState();
    land(v && (st.by === "admin" || st.signinSeatless === true) ? "back" /* plant:signin-seatless-land */
      : "seat");
    /* Signed in under a key of the account's own that is not the key here: the two accounts' work changes places at once, at the next start,
       before anything looks at this person's store with the other account's keys. */
    if (under || home) peopleForget(); /* plant:faces-switch */
    if (under) { under.kept(); await signInPicture(provider.id, kept); return v; }
    if (home) { await signInMoves(home, provider.id, kept); return Object.assign(v, { restarts: true, switching: switchHeld() }); } /* plant:kw-no-look */
    /* The copies kept with the account, whose keys this sign-in brings (THE COPIES KEPT WITH THE ACCOUNT). */
    if (v && v.by === "signin") { leadStoreLook(true); replaceGoes(); }
    await signInPicture(provider.id, kept);
    return Object.assign(v, { picture: pictureNow(readServiceState()) });
  }, (err) => { land(signInLanding(flowed, managedHere())); throw err; })
    .finally(() => { signInRun = null; keyTurning = false; signInLoop = null; signInOpened = ""; });
  return signInRun;
}
/* The account's picture, once the browser has landed: waited for PICTURE_WAIT_MS at most, so the answer usually carries it. */
async function signInPicture(provider, kept) {
  { const s = readServiceState(); if (s.pictureSent !== undefined || s.pictureWait !== undefined) { delete s.pictureSent; delete s.pictureWait; writeServiceState(s); } } /* plant:st-picture-resend */
  if (kept && kept.account && typeof kept.picture === "function") { /* plant:st-picture-signin */
    const ask = kept.picture, taken = pictureTake(provider, kept.account, ask);
    await Promise.race([taken, new Promise((r) => { const w = setTimeout(r, PICTURE_WAIT_MS); if (w.unref) w.unref(); })]);
  }
}
/* Cancel on the door or in Account while the browser is out: the loopback closes, and the sign-in ends as cancelled, nothing changed. */
answer("studio:licence-signin-stop", async () => guard(async () => {
  if (signInLoop) signInLoop.close();
  return { stopped: !!signInLoop };
}));
/* Open the browser again: the provider's page of the sign-in under way, opened once more by the same door; nothing else. */
answer("studio:licence-signin-again", async () => guard(async () => {
  if (!signInLoop || !signInOpened) return { opened: false };
  return { opened: await openSignInPage(signInOpened) };
}));
/* SIGN OUT (Settings, Account): this computer forgets who signed in. Forgotten: how it was activated (`by`), the provider, the
   sealed refresh token, the sign-in's code, whether this person owns the licence, the organisation the token named, whether the
   licence service asked for its own access token, and any ask to sign in again. Set aside for the person (SIGNING OUT, ONE
   ACT, below): the signing key, the teams and what Studio made here for them; kept: every catalog and its drafts. The lead seat frees itself at the service once it goes unseen. An administrator's sign-in
   (decision 49) is forgotten the same way, with the licence's card.
   This computer is ended at the licence service (keys/end, signedOutThere), which closes the doors of the person's teams with their last
   computer; from a sign-in made before a computer had a key of its own, the signing key is, unless another of the person's computers still holds
   it. A service not reached leaves the sign-out done here, keeps the key aside and asks again at each check until the service has ended it
   (keyEndOwedStep), and Account says so meanwhile (`keyEndOwed`). */
const SIGNED_IN_STATE = ["by", "provider", "refreshSealed", "signinCode", "signinOwner", "signinAdministers", "signinSeatless", "signinOrg", "signinAsk", "signinTrialFull", "signinSeed", "signinAskOwner", "signinNaming", "orgDesks", "adminCard", "signinCause", "seatCerts", "signinNoRole", "signinRemoved", "signinOut", "signinWho", "signinBuy", "signinManaged", "signinNoLicence", "signinTold", "signinAddress", "signinAccess", "signinName", "signinPerson", "signinEnded", "signinLeft", "pictureSent", "pictureWait", "statsPeople"]; /* plant:ma-signout */
/* SIGNING OUT, ONE ACT: a sign-out asks nothing, waits for nothing and deletes nothing Studio made here for the person. All of it waits whole,
   sealed as it is, in the person's own folder (asideMarked), out of reach of whoever signs in next, and comes back when they sign in
   here, beside what their account then holds; a change that has not reached the account by then goes to it after that sign-in. A managed
   computer signs out as any other: the shared-computer policy is the desk's. Sign out removes nothing from the catalogs folder and writes
   nothing there: each catalog stays as it is, listed again when its account signs in here (catalogMark). */
answer("studio:licence-signout", async () => guard(async () => {
  return signOutNow();
}));
/* The most a sign-out spends on the account before it goes ahead: once for a last look and send, once for its place marked out. */
const SIGNOUT_LOOK_MS = 6000;
const settleWithin = (p, ms) => new Promise((resolve) => {
  const t = setTimeout(resolve, ms);
  if (t.unref) t.unref();
  Promise.resolve(p).then(() => { clearTimeout(t); resolve(); }, () => { clearTimeout(t); resolve(); });
});
/* While a sign-out runs, the catalogs' merge uploads and writes nothing into the catalogs folder (leadStoreCatalogs mayLand). */
let signingOut = false;
/* Every edit the page holds saved, since Studio starts again after it; then what the account has not got, and beside it what a team's relay has
   not (an edition published a moment ago), sent once more where they are reached. The sign-out goes ahead whatever they answer. */
async function signOutSends() {
  await pageFlushed(); /* plant:so-flush */
  if (readServiceState().by !== "signin") return;
  await settleWithin((async () => {
    const teams = (async () => { await endsTell(); await relaySync(); if (relayRunner) await relayRunner.idle(); })().catch(() => {});
    try {
      await leadStoreLook(false);
      await Promise.all([leadStoreOf(), workStoreOf()].map(async (ls) => { const ch = ls.channel(); if (ch) { ch.kick(); await ch.idle(); await ls.tend(); } })); /* plant:so-sends */
    } finally { await teams; }
  })(), SIGNOUT_LOOK_MS); /* plant:so-bound */
}
/* One of the account's books as a plain object, {} where there is none; one that does not read throws, so it is never taken for empty. */
function bookRead(at) {
  let text = "";
  try { text = readOwn(at, "utf8"); } catch (e) { if (e && e.code === "ENOENT") return {}; throw e; }
  const d = JSON.parse(text.replace(/^\uFEFF/, ""));
  if (!d || typeof d !== "object" || Array.isArray(d)) throw new Error(path.basename(at) + " does not read");
  return d;
}
/* As bookRead, but a book that does not read is empty too: only one the system will not let be read throws. */
function bookOrNone(at) {
  try { return bookRead(at); } catch (e) { if (refusedRead(e)) throw e; return {}; }
}
async function signOutNow() {
  signingOut = true;
  try { await signOutSends(); return await signOutHere(); } finally { signingOut = false; }
}
async function signOutHere() {
  /* Unread, nobody reads as signed in, or this computer as having no key of its own: the work would go aside with the service not told. */
  const Ck = await computerLib(), unread = unreadOf(readServiceState()) || unreadOf(Ck.readComputer(Ck.computerKeyFile(app.getPath("userData"))));
  if (unread) throw unread;
  if (signInLoop) signInLoop.close();
  switchDropped();
  signinsOlderGone("");
  /* No pseudonym is kept against a code here any more (board 1017: Studio sends no person's code): a press names the person by the pseudonym the list
     gave, which the service judges against the signed-in account's own licence, so nothing an earlier account listed is held for the next. */
  const st = readServiceState(), who = workOwner(), signedIn = st.by === "signin" || st.by === "admin";
  /* Opened first: with a key of its own, this computer alone is ended at the service below, whatever the account's synced copy says. */
  const mine = signedIn ? await leadOpen() : null;
  if (mine && mine.computerShut) throw mine.computerShut; /* taken since the look above */
  /* THE SIGNING KEY THE PERSON'S COMPUTERS SHARE: this sign-out ends this computer's part only. Where another of the person's computers
     still holds the key (the store's places, leadStore holders), the key, its doors and its teams stand at the licence service; the last
     computer holding it ends it, and Sign out everywhere ends it at once. */
  let shared = false; /* asked only for a Studio with no key of its own yet: the service counts the person's computers for itself */
  if (st.by === "signin") {
    try { shared = leadStoreOf().holders(await leadPub()).length > 0; } catch { shared = false; } /* plant:so-key-shared */
  }
  /* WHAT IS OWED IS WRITTEN DOWN BEFORE THE NETWORK IS ASKED, so a Studio quit while it waits is finished by the next start: this
     computer's end kept for the service (keyEndOwedStep), its key forgotten once that copy is made, the work marked to go aside. */
  const ends = !!(mine && mine.computer) || (st.by === "signin" && !shared);
  const owed = ends && (await keyEndOwe(mine));
  /* The sealed refresh token goes whatever this Studio was activated by, so a stray one cannot outlive a sign-out. */
  if (st.by === "signin" || st.by === "admin" || st.refreshSealed) {
    const next = Object.assign({}, st);
    if (st.by === "signin" || st.by === "admin") for (const k of SIGNED_IN_STATE) delete next[k]; /* plant:admin-signout */
    delete next.refreshSealed; /* plant:signout-token */
    writeServiceState(next);
  }
  if (owed) await computerForget();
  let relaunch = false;
  relaunch = asideMarked(who); /* plant:kw-sign-out */
  if (st.by === "signin") {
    try { await leadStoreOf().signOutMark(SIGNOUT_LOOK_MS); } catch { /* the place stays as it was: the others read it as holding */ }
  }
  /* The store's state goes aside with the rest, the key's generation in it. */
  await settleWithin(Promise.all([leadStoreOf().leave(), workStoreOf().leave(), visitsStop()]), SIGNOUT_LOOK_MS); /* plant:kw-store-leaves */
  if (mine && mine.computer) await signedOutThere(mine, owed);
  else if (st.by === "signin" && !shared) await signedOutThere(mine, owed); /* plant:so-key-end */
  typingKept.closing(); /* the page's question said what its editors hold is lost; a waiting import stays */
  if (relaunch) relaunchAfterReset();
  /* The account's picture goes with who signed in (THE ACCOUNT'S PICTURE), and last: nothing above may wait on a file another program holds. */
  pictureForget(); /* plant:st-picture-signout */
  peopleForget(); /* plant:faces-signout */
  return licenceNow();
}
/* SETTING ASIDE (src/kept-work.cjs): asked for now, done at the next start before anything reads what it moves; Studio then starts again at
   once, as Reset Studio does, so nothing this run still holds in memory writes any of it back. `who` the account it belongs to; with none
   known it goes aside under no account's name, never left for the next one. False where the mark could not be written, and then nothing
   starts again. */
function asideMarked(who) {
  try { Kept.moveAtNextStart(path.resolve(app.getPath("userData")), who || Kept.UNOWNED, ""); return true; } catch { return false; } /* plant:kw-unowned */
}
/* A CHANGE OF ACCOUNT THAT A HELD FILE STOPPED at this start (src/kept-work.cjs): the person here stays and the other account's sign-in
   waits in its own folder, so the page can ask for the same change again (studio:account-switch "again"). */
let switchUnmade = null;
/* Whether nobody is signed in here: no sign-in kept, or one ended from elsewhere. */
function nobodySignedIn() {
  const st = readServiceState();
  return !((st.by === "signin" || st.by === "admin") && !st.signinOut);
}
/* Whether that change still has a sign-in waiting; with none, it is forgotten and not said again. */
function switchWaiting() {
  if (switchUnmade && !fs.existsSync(path.join(Kept.keptAt(app.getPath("userData"), switchUnmade.to), path.basename(serviceStateAt())))) switchUnmade = null;
  return !!switchUnmade;
}
/* The move marked again and made as any switch is (switchGoes); false where that sign-in no longer waits. */
function switchAgain() {
  if (!switchWaiting()) return false;
  const ud = app.getPath("userData"), { from, to } = switchUnmade, home = Kept.keptAt(ud, to);
  Kept.moveAtNextStart(ud, from, to);
  switchUnmade = null;
  if (leadStoreMade) { leadStoreMade.rest(); workStoreMade.rest(); visitsStop(); }
  accountSwitch = { home, landed: true };
  switchGoes();
  return true;
}
/* Whether `name` is the work of the account signed in, the copy kept of a damaged file of it too (src/whole-write.cjs setAside). */
function isWorkName(name) {
  const n = String(name).replace(/\.damaged-\d+$/, "");
  return WORK_NAMES.indexOf(n) >= 0 || Typing.isTyping(n) || /^(signing-key.*|lead-store-key\.unopened-\d+)\.json$/i.test(n);
}
function workMoverOf(userDataDir) {
  const ud = path.resolve(userDataDir), at = path.join(ud, "studio.json");
  return Kept.workMover({ ud, names: isWorkName, fields: WORK_FIELDS, /* plant:kw-keys */
    state: [path.basename(serviceStateAt()), TOKEN_FILE],
    read: () => Saved.readWhole(at),
    write: (next) => { Saved.writeSaved(at, next, writeWhole, app.getVersion() || Saved.studioVersion()); },
    refused: (from, to) => { switchUnmade = { from, to }; } });
}
/* The account `person` recorded with the work here, at a sign-in under the key here. Work that stood here with no account recorded, as an
   earlier Studio left it, becomes that of the account signed in as it signs out or, with nobody signed in, the first to sign in. */
function workOwned(person) {
  const ud = app.getPath("userData");
  try { if (!/^[0-9a-f]{32}$/.test(String(person)) || Kept.ownerNow(ud)) return; } catch { return; } /* unread, it may name another */
  writeWhole(path.join(ud, Kept.OWNER_NAME), Kept.ownerText(person)); /* plant:kw-owned */
}
/* Who is signed in, waiting in the account's folder `home` (Kept.workMover `state`), written as writeServiceState writes it here. */
function stateWaits(home, next) {
  const rest = Object.assign({}, next), token = typeof rest.refreshSealed === "string" ? rest.refreshSealed : "";
  delete rest.refreshSealed;
  mayWrite(path.join(home, path.basename(serviceStateAt())), next);
  /* A sign-in newer than one put away or not made waits here now, and neither a Close nor the next start takes it. */
  Kept.signinWaits(home);
  if (switchUnmade && home === Kept.keptAt(app.getPath("userData"), switchUnmade.to)) switchUnmade = null;
  if (token) writeWhole(path.join(home, TOKEN_FILE), JSON.stringify({ refreshSealed: token }, null, 1) + "\n");
  else fs.rmSync(path.join(home, TOKEN_FILE), { force: true });
  writeWhole(path.join(home, path.basename(serviceStateAt())), JSON.stringify(rest, null, 1) + "\n");
}
/* How long the browser has to fetch the landing page before Studio starts again. */
const SIGNIN_LAND_MS = 1500;
/* The rest of a sign-in whose account's work is not the work here: that it signed in and the picture wait beside its key, and the next
   start sets the work here aside for its own account and brings this one's in. */
async function signInMoves(home, provider, kept) {
  const ud = app.getPath("userData");
  for (const n of kept.seated ? [leadStoreLib.STATE_NAME, leadStoreLib.LEAD_STATE_NAME] : []) {
    writeWhole(path.join(home, n), JSON.stringify(Object.assign({}, bookOrNone(path.join(home, n)), { signin: true })), { mode: OWNER_ONLY });
  }
  /* The switch is written before anything of the picture: neither a picture that throws nor a quit while it is waited for undoes it. */
  if (!Kept.ownerOf(home)) writeWhole(path.join(home, Kept.OWNER_NAME), Kept.ownerText(kept.account.person));
  Kept.moveAtNextStart(ud, workOwner() || Kept.UNOWNED, kept.account.person);
  /* This change takes the place of one not made. */
  switchUnmade = null;
  try { await signInMovesPicture(home, provider, kept); } catch { /* the picture is not the switch */ } /* plant:st-picture-move-apart */
  if (leadStoreMade) { leadStoreMade.rest(); workStoreMade.rest(); visitsStop(); } /* plant:sw-rest */
  const mine = accountSwitch = { home, landed: false };
  const t = setTimeout(() => { mine.landed = true; if (accountSwitch === mine) switchGoes(); }, SIGNIN_LAND_MS); /* plant:sw-goes */
  if (t.unref) t.unref();
}
/* The picture of the account moving in: kept beside its key and sent under it. Kept as unsent until the service answers, so its next look
   fetches it again. */
async function signInMovesPicture(home, provider, kept) {
  const keep = (got, source) => writeWhole(path.join(home, PICTURE_FILE), JSON.stringify({ format: 1, person: kept.account.person, provider: String(provider), source, url: got.url }) + "\n");
  let got = null;
  const late = new Promise((r) => { const w = setTimeout(r, PICTURE_WAIT_MS); if (w.unref) w.unref(); });
  try { if (typeof kept.picture === "function") got = await Promise.race([kept.picture(), late]); } catch { got = null; }
  if (got && typeof got.url === "string") keep(got, "");
  if (got && got.none === true) { try { fs.rmSync(path.join(home, PICTURE_FILE), { force: true }); } catch { /* read for no one else */ } }
  /* This sign-in sends it, under the key it signed in with, and what that account's state remembers of an earlier send goes. */
  const homeState = path.join(home, path.basename(serviceStateAt()));
  try { const s = bookRead(homeState); delete s.pictureSent; delete s.pictureWait; writeWhole(homeState, JSON.stringify(s, null, 1) + "\n"); } catch { /* a state that does not read is replaced by the move */ } /* plant:st-picture-moved */
  if (got && (got.none === true || typeof got.url === "string")) {
    const at = Date.now(), C = await licenceClient();
    const a = await Promise.race([C.sendPicture(wire.licenceRequest, kept.key.open, got.url ? pictureSmall(C, got.url) : null, at, at).catch(() => null), new Promise((r) => { const w = setTimeout(r, PICTURE_WAIT_MS); if (w.unref) w.unref(); })]); /* plant:st-picture-move-send */
    if (got.url && a && a.ok === true) keep(got, String(got.source || ""));
  }
}
/* THE SWITCH TO ANOTHER ACCOUNT, which Studio's next start makes (signInMoves): made at once, what the page's editors hold unsaved going
   aside with this person's work (editorsAsideKept). Studio quit meanwhile makes it at its next start; a window closed to the tray does not
   come back for it, so it waits until that window is opened. An edit the page could not save, or has not said is saved, holds it
   (`refused`), the former account's work still here and neither account's store looked at (leadStoreLook), and the page asks (licenceNow
   `switching`), until a save lands, the window is opened, or the page's "go" (`go`), which stands whatever the disk answers; so does a page
   that does not hand its editors' typing over. */
let accountSwitch = null;
const editorsUnsaved = () => { const w = theWindow; return !!w && !(typeof w.isDestroyed === "function" && w.isDestroyed()) && w.etiudaEditorsUnsaved === true; };
/* What the switch waits for: "refused" for an edit refused or not known to be saved, or editors' typing not handed over; null where none waits. */
const switchHeld = () => (!accountSwitch ? null : accountSwitch.refused ? "refused" : null);
const windowAway = () => { const w = theWindow; return !!w && (w.etiudaGoing === true || w.etiudaAway === true); }; /* plant:sw-away */
/* THE EDITORS' TYPING GOES ASIDE WITH THEIR PERSON: what the page's editors hold unsaved (ui/app.js STUDIO_HOLD.aside) is written to its file
   (typingKept), so the next start sets it aside with the rest of this person's work and their own start hands it back (editorsAsideTaken).
   False where an editor holds changes and the page handed nothing over, or the disk did not take it. */
async function editorsAsideKept() {
  const w = theWindow;
  if (!w || (typeof w.isDestroyed === "function" && w.isDestroyed())) return true;
  const list = await askPage(w, "aside", HIDE_WAIT_MS);
  if (!Array.isArray(list)) return !editorsUnsaved(); /* plant:sw-aside-holds */
  return typingKept.put(keptPicks(list), true) || !list.length; /* plant:sw-aside-kept */
}
async function switchGoes(letGo) {
  const mine = accountSwitch, held = () => accountSwitch !== mine || windowAway(); /* plant:sw-held */
  if (mine && letGo === true) mine.go = true;
  if (!mine || (!mine.landed && !mine.go)) return;
  if (held()) { licenceSignal(); return; }
  const sent = mine.now ? null : await pageFlushed();
  for (let i = 0; !mine.now && i < HIDE_WAIT_MS / 100 && verbsRunning > 0; i++) await new Promise((r) => setTimeout(r, 100));
  if (held()) { if (accountSwitch === mine) licenceSignal(); return; }
  if (sent !== true && sent !== null && !mine.go) { mine.refused = true; licenceSignal(); return; } /* plant:sw-refused */
  if (!(await editorsAsideKept())) { if (accountSwitch === mine) { mine.refused = true; licenceSignal(); } return; }
  if (held()) { if (accountSwitch === mine) licenceSignal(); return; }
  accountSwitch = null;
  relaunchAfterReset();
}
/* The sign-in waiting in the account folder `home` removed; that account's key and work stay (src/kept-work.cjs signinGone). */
function signinWaitsGone(home) { Kept.signinGone(home, [path.basename(serviceStateAt()), TOKEN_FILE]); }
/* A newer sign-in, or a Sign out, ends every older sign-in still waiting in an account's folder, so none moves over the newer one or is left
   lying. `keep` the folder the newer one was just written to, "" for none. */
function signinsOlderGone(keep) {
  const ud = app.getPath("userData");
  let names = [];
  try { names = fs.readdirSync(path.join(ud, Kept.KEPT_DIR)); } catch { return; }
  const state = path.basename(serviceStateAt());
  let pending; /* read before the first removal, and only where there is one to make */
  /* With the newer one waiting elsewhere the account here stays in place, and a token a stopped return left behind is the rest of its sign-in. */
  const here = keep ? String(readServiceState().signinPerson || "") : "";
  for (const n of names) {
    const home = Kept.keptAt(ud, n);
    if (!home || home === keep) continue;
    const waits = [state, TOKEN_FILE].filter((f) => fs.existsSync(path.join(home, f)));
    if (!waits.length || (n === here && waits.indexOf(state) < 0)) continue;
    /* The mark goes first: left standing, a quit here would bring that account's work in under whoever is signed in. */
    if (pending === undefined) pending = Kept.movePending(ud);
    if (n === pending) Kept.moveDropped(ud);
    signinWaitsGone(home);
  }
}
/* A switch not made is dropped: who signed in goes from the other account's folder, whose key and work wait there as before, and the person
   here stays. The move's mark goes first: whatever fails after it, the next start changes nothing. */
function switchDropped() {
  const mine = accountSwitch, unmade = switchUnmade, ud = app.getPath("userData");
  if (!mine && !unmade) return;
  Kept.moveDropped(ud);
  for (const home of [mine && mine.home, unmade && Kept.keptAt(ud, unmade.to)]) if (home) signinWaitsGone(home);
  accountSwitch = switchUnmade = null;
}
/* The page's word on a switch that waits: "go" once its editors may be let go, or "now" without waiting for a save, answered `went` false where no switch was left to
   make, or "stay", nothing of the person here changed. */
answer("studio:account-switch", async (e, act) => guard(async () => {
  if (act === "go" || act === "now") { const went = !!accountSwitch; if (went && act === "now") accountSwitch.now = true; switchGoes(true); return Object.assign({}, await licenceNow(), { went }); } /* plant:sw-go */
  if (act === "stay" && accountSwitch) { switchDropped(); leadStoreLook(false); } /* plant:sw-stay */
  /* With the move's mark still standing the change is pending, and its sign-in is left to it. */
  if (act === "close" && switchUnmade) {
    const ud = app.getPath("userData");
    if (!fs.existsSync(path.join(ud, Kept.MOVE_MARK))) signinWaitsGone(Kept.keptAt(ud, switchUnmade.to));
    switchUnmade = null;
  }
  if (act === "again") { const went = !!switchUnmade && switchAgain(); return Object.assign({}, await licenceNow(), { went }); }
  return licenceNow();
}));
/* WHAT IS THE ACCOUNT'S: what Studio made here for the person signed in, beside their signing key and every key set aside with it: the relay
   grant, the teams and their keys, the relay mirrors and the statistics the desks sent into them, the person's store (its
   state, this computer's key at it and its mirror), the books of people and seats, the addresses typed, what desks landed, the
   catalogs' moves, what others publish on its teams, the editors' typing, and the person's rows in studio.json, their open tabs, the folders they pointed at and where they are in the tour among them. A file or field Studio comes to keep for an account is named here. Not the
   account's: the catalogs folder, Studio's own settings, the AI service, a key's end still owed, and the record of the accounts whose catalogs
   this computer held (src/lead-store.cjs SEEN_NAME). */
const WORK_NAMES = ["relay-grant.json", "teams.json", "team-revs.json", "computer-key.json", "relay", "desk-seats.json",
  "team-people.json", "typed-addresses.json", "catalog-landed.json", "account-picture.json", "editors-typing.json", "handup-kept", "moves.json" /* plant:mv-clear */, "people-orders.json", "authored",
  leadStoreLib.STATE_NAME, leadStoreLib.OWN_NAME, leadStoreLib.MIRROR_DIR, leadStoreLib.LEAD_STATE_NAME, leadStoreLib.LEAD_MIRROR_DIR, Replace.NEXT_DIR, Replace.FORMER_DIR,
  ...leadStoreLib.WORK_KINDS.flatMap((k) => Object.values(leadStoreLib.visitNames(k)))];
const WORK_FIELDS = ["keyMade", "oldSigningKeys", "replacing", "formerKeys", "keyAgain", "copiesLeft", "replaceMissed", "handover", "handoverEnded", "handoverDone", "freshBox", "keyBackup", "erasedLeft", "adminRefused", "invitesClosed", "tabs", "placed", "tour"]; /* plant:kw-fields */
/* A KEY'S END OWED: a Sign out the service did not take keeps a copy of the key file, under a name that is not the account's work, until keys/end
   for that key is answered; each check asks again first (licenceStep), signed under the kept key. Gone once taken. */
const KEY_END_OWED_RE = /^key-end-owed-[0-9a-f]{16}\.json$/;
const keyEndOwedNames = () => { try { return fs.readdirSync(app.getPath("userData")).filter((n) => KEY_END_OWED_RE.test(n)); } catch { return []; } };
async function keyEndOwe(open) {
  const own = open && open.computer, pub = own ? own.public : open ? open.public : await leadPub();
  if (!pub) return false;
  try {
    const K = await computerLib(), text = fs.readFileSync(await keyFileNow(), "utf8");
    writeWhole(path.join(app.getPath("userData"), "key-end-owed-" + pub.slice(0, 16) + ".json"), !own ? text
      : JSON.stringify(Object.assign(JSON.parse(text.replace(/^\uFEFF/, "")), { computer: K.readComputer(K.computerKeyFile(app.getPath("userData"))) })), { mode: OWNER_ONLY }); /* plant:key-end-owe */
    return true;
  } catch { return false; /* nothing kept: the key lapses at the service with its proof */ }
}
/* THIS COMPUTER SIGNED OUT at the service (keys/end naming its own key, or the signing key from a sign-in made before it had one). Which of the
   person's doors close is the service's to say, since it knows their computers (core.mjs endComputer): no door is set from here, and the
   relay's are closed only once it answers that no other computer is left. Not reached, the end is owed (keyEndOwe), the copy carrying the
   computer's own key and named by it, so it can end no other. */
async function signedOutThere(open, owed) {
  let a = null;
  if (open) { try { a = await (await licenceClient()).keyEnd(wire.licenceRequest, open, (open.computer || open).public, Date.now()); } catch { a = null; } }
  const taken = !!a && (a.ok === true || ENDED_BEFORE.has(a.reason));
  if (!taken) { if (!owed) await keyEndOwe(open); }
  else if (a.ok === true && a.others !== true) Promise.resolve(relaySync(false, true)).catch(() => {}); /* plant:f4c-send */
  if (taken && owed) keyEndOwedDrop((open.computer || open).public);
  await computerForget();
}
/* What an end is answered where there is nothing left to end: the computer ended before, or a key kept by an earlier Studio that names none. */
const ENDED_BEFORE = new Set(["signin", "computer"]);
/* A key signed in under again is owed no end: the copy kept for it goes before a check would end the key in use. */
function keyEndOwedDrop(pub) {
  try { fs.unlinkSync(path.join(app.getPath("userData"), "key-end-owed-" + String(pub).slice(0, 16) + ".json")); } catch { /* none was owed */ } /* plant:kw-end-dropped */
}
async function keyEndOwedStep() {
  const names = keyEndOwedNames();
  /* A Sign out under way asks for its own end. */
  if (signingOut || !names.length) return;
  const S = await signLib(), C = await licenceClient();
  for (const n of names) {
    const at = path.join(app.getPath("userData"), n);
    /* `dead`: not a key file, or one its secret does not unlock, which no later try can mend. The keyring refusing to open the secret
       may pass (a locked session), so the copy is kept for the next check. */
    let open = null, dead = false;
    /* A copy that cannot be read just now (held open by another program) is kept; readKeyFile calls any read error "not JSON". */
    try { fs.readFileSync(at); } catch { continue; } /* plant:key-end-owed-read-kept */
    let read = null;
    try { read = S.readKeyFile(at); } catch { read = null; }
    if (!read) dead = true;
    else {
      let secret = "";
      try { secret = read.kept !== S.OS_WRAP ? String(testOnly("STUDIO_KEY_PASSPHRASE") || "") : String(vault.open(Buffer.from(String(read.doc.private), "base64"))); }
      catch { secret = ""; } /* plant:key-end-owed-vault-kept */
      if (secret) { try { open = S.unlockKey(read, secret); } catch { dead = true; } }
    }
    /* The copy of a computer with its own key ends that computer, and where its key does not open it ends nothing: never the signing key. */
    const own = open && read.doc.computer ? (await computerLib()).openComputer(read.doc.computer, vault) : null;
    if (open && read.doc.computer) open = own ? Object.assign({}, open, { computer: own }) : null;
    let a = null;
    if (open) { try { a = await C.keyEnd(wire.licenceRequest, open, own ? own.public : open.public, Date.now()); } catch { a = null; } }
    /* Taken, or a copy nothing here can ever sign with: it goes. */
    if (dead || (a && (a.ok === true || ENDED_BEFORE.has(a.reason)))) { try { fs.unlinkSync(at); } catch { /* asked again next time */ } } /* plant:key-end-owed-taken */
  }
}
/* THE COPIES KEPT WITH THE ACCOUNT (src/lead-store.cjs), each opened by keys the licence service hands to a computer its person has just signed
   in on in the browser. THE LEADER'S OWN holds the signing key, the teams and the books of people, whatever sync or a policy says, so
   signing in on another computer is enough to lead the same teams. The other, the person's or the organisation's as policy says, holds the
   catalogs. A look at both follows each seated sign-in and each answered check. */
let leadStoreMade = null, workStoreMade = null, leadStoreBeat = null, leadStoreBoth = null, visitMade = null;
const LEAD_STORE_NOTICE_MS = 14 * 24 * 60 * 60 * 1000;
function leadStoreOf() {
  if (leadStoreMade) return leadStoreMade;
  const E = require("../src/engine.mjs"), R = E.relayRules(), Y = E.storeRules(), ud = app.getPath("userData");
  const both = {
    userData: ud, vault, now: Date.now,
    L: Y.store, SY: Y.sync, C: R.channel, core: R.core,
    request: (m, u, h, b) => wire.relayRequest(m, u, h, b), connect: (u, h, on) => wire.relayConnect(u, h, on),
    relayOk: (url) => /^https:\/\/[a-z0-9.-]+\//.test(String(url) + "/"), relayUrl: wire.RELAY_ORIGIN.replace(/\/$/, ""),
    writeFile: (at, text) => writeWhole(at, text, { mode: OWNER_ONLY }),
    provider: () => { const st = readServiceState(); return st.by === "signin" && (st.provider === "microsoft" || st.provider === "google") ? st.provider : ""; },
    keeper: copyKeeper, grant: leadStoreGrant,
    host: () => os.hostname(), say: (line) => process.stderr.write("studio  the copy kept with the account: " + line + "\n"), offList: () => { leadStoreLook(false); },
  };
  leadStoreBoth = both;
  workStoreMade = leadStoreLib.createLeadStore(Object.assign({}, both, { policy: leadStorePolicy, catalogs: leadStoreCatalogs(E), handed: leadPartHanded }));
  leadStoreMade = leadStoreLib.createLeadStore(Object.assign({}, both, { kind: "lead", names: { state: leadStoreLib.LEAD_STATE_NAME, mirror: leadStoreLib.LEAD_MIRROR_DIR },
    here: leadStoreHere, rows: leadStoreRows, adopt: leadStoreAdopt,
    /* Another computer's place in the store being left: its teams taken where a key of this account known here leads them. */
    anewFrom: async (p) => (p.pub === (await leadPub()) || formersNow().some((f) => f.pub === p.pub) ? (await leadStoreAdopt(p, "rows")) === true : true), lacking: leadTeamsLacking, older: () => workStoreMade.places(),
    first: () => { const { gen, opened } = workStoreMade.state(); return gen === undefined ? {} : { gen, opened }; } }));
  /* A catalog changed here reaches the account without waiting for its copy's next cycle: both are tended every so often while they run, until
     quit (endRelay clears it). */
  if (!relayClosed && !leadStoreBeat) {
    leadStoreBeat = setInterval(() => { for (const s of leadStoreMade ? [leadStoreMade, workStoreMade] : []) if (s.running()) s.tend().catch(() => {}); }, LEAD_STORE_TEND_MS);
    if (leadStoreBeat.unref) leadStoreBeat.unref();
  }
  return leadStoreMade;
}
function workStoreOf() { leadStoreOf(); return workStoreMade; }
/* THE COPY OF THE WORK NOT IN USE HERE, opened only to make its keys anew (Replace the keys), under the keys the service hands over: with no catalogs of this
   computer's, so nothing of it lands here and nothing from here goes into it. */
function visitOf(kind) {
  if (visitMade && visitMade.kind === kind) return visitMade.store;
  visitsStop();
  leadStoreOf();
  visitMade = { kind, store: leadStoreLib.createLeadStore(Object.assign({}, leadStoreBoth, { kind, visit: true, names: leadStoreLib.visitNames(kind), offList: () => {},
    policy: () => ({ on: leadStorePolicy().on, company: kind === "company", held: false }) })) };
  return visitMade.store;
}
function visitsStop() { const v = visitMade; visitMade = null; return v ? v.store.leave() : Promise.resolve(); }
/* Nothing of a visit stays, one the policy cut off included. */
async function visitsGone() {
  await visitsStop();
  for (const n of leadStoreLib.WORK_KINDS.flatMap((k) => Object.values(leadStoreLib.visitNames(k)))) fs.rmSync(path.join(app.getPath("userData"), n), { recursive: true, force: true });
}
/* The row of one kind of copy at the licence service (the pinned store.cjs keeper), asked by the signing key and this computer's own, which only a
   sign-in in the browser makes: until then the row is not asked for. Who the leader's keys were handed to comes with its answer, this
   computer known among them by the line its own handing-out adds. */
function copyKeeper(kind) {
  return require("../src/engine.mjs").storeRules().store.keeper({ kind, ask: async (body) => {
    const open = await leadOpen(), C = await licenceClient();
    if (!open || (!open.computer && !open.computerShut)) return { status: 403, bytes: Buffer.from(JSON.stringify({ reason: open ? "fresh" : "signin" })) };
    let raw = null;
    const a = await C.storeKeys(async (route, bytes) => (raw = await (kind === "lead" ? leadAsk : wire.licenceRequest)(route, bytes)), open, body, Date.now());
    if (kind === "lead" && Array.isArray(a.handed)) handedKept(a.handed, !!a.keys); /* plant:lk-handed-kept */
    return raw;
  } });
}
/* The handings-out as the service lists them, and when each computer is first known here, so one that signs in again is no new one. */
function handedKept(list, mine) {
  const ls = leadStoreOf(), was = ls.state().known || {}, known = Object.assign({}, was);
  const rows = list.filter((h) => h && /^[0-9a-f]{32}$/.test(String(h.computer)) && Number.isSafeInteger(h.at)).map((h) => ({ computer: h.computer, at: h.at }));
  for (const h of rows.slice().reverse()) if (known[h.computer] === undefined) known[h.computer] = h.at;
  if (mine && rows.length) ls.note("self", rows[0].computer);
  ls.note("known", known);
  ls.note("handed", rows);
}
/* What the licence service records of the person's teams beside those led from here (src/lead-store.cjs `lacking`): one ended here whose end the
   service has not taken yet is not missing. */
async function leadTeamsLacking() {
  const open = await leadOpen(), K = await teamStore(), at = await teamsAt();
  const a = open ? await (await licenceClient()).myTeams(leadAsk, open, Date.now()) : null;
  if (!a || a.ok !== true) return "unreached";
  const led = new Set(K.relayTeams(at).filter((t) => !t.lead || t.lead === open.public || formersNow().some((f) => f.pub === t.lead)).map((t) => t.team)), ended = new Set(K.endedHere(at));
  const theirs = a.teams.filter((t) => !ended.has(t.team)), missing = theirs.filter((t) => !led.has(t.team)).length;
  return !missing ? "none" : missing === theirs.length ? "all" : "some";
}
/* Whether the leader's own copy holds every item the place `was`, in the copy from before there were two, still carries: but for a team ended here
   and a team key set aside here, which no copy takes back. */
async function leadPartHanded(was) {
  const K = await teamStore(), at = await teamsAt(), ended = new Set(K.endedHere(at)), aside = K.asideTeamKeysOf(at, vault), c = was.copy;
  const dropped = (r) => ((aside[r.team] || {})[r.epoch] || []).some((k) => Buffer.from(k).toString("hex") === r.key);
  return leadStoreOf().holds(Object.assign({}, was, { copy: Object.assign({}, c, { relays: (c.relays || []).filter((r) => !ended.has(r.team)), epochs: (c.epochs || []).filter((r) => !dropped(r)) }) }));
}
/* NO TEAM BEFORE BOTH HOLD THE KEY: "" where the licence service keeps the keys of the leader's copy and the relay holds this computer's signing key
   in it, asked anew for each new team; else why not (src/lead-store.cjs confirmed). */
async function leadKeyWaits() {
  if (!leadStoreOf().running()) await leadStoreLook(false);
  return leadStoreOf().confirmed();
}
const LEAD_KEYS_UNSENT = "This account leads teams, but their keys have not reached this computer. Open Etiuda Studio on the computer the teams were last led from and sign in there, so that it sends them. If that computer is gone, replace the keys.";
/* Why no team was made, the designer's words. */
const LEAD_KEY_SAID = {
  unsent: LEAD_KEYS_UNSENT,
  apart: "No team was made. This account's teams are led with another key, from another computer. Make the team on that computer, or replace the keys to lead every team from here too.",
  signin: "No team was made. This computer's signing key is not yet kept with the account, and a team made now would be lost with the computer. Sign in again, then make the team.",
  replaced: "No team was made. This account's keys were replaced on another computer. Sign in again, then make the team.",
  offline: "No team was made, because this computer could not reach Etiuda's servers. Try again once it is online.",
  hour: "No team was made, because Etiuda's servers have not yet confirmed this computer's signing key. Try again in an hour.",
  gone: "No team was made. Etiuda's servers no longer hold the copy of this account's keys. Replace the keys, then make the team.",
  other: "No team was made, because Etiuda's servers have not yet confirmed this computer's signing key. Try again in a few minutes.",
};
/* What the licence service last answered about the leader's copy: its HTTP status, 0 where nothing was reached, -1 before any. Past its limit of asks, counted by
   the clock's hour (core.mjs overLimit), it answers again within the hour. */
let leadAnswered = -1;
async function leadAsk(route, bytes) {
  leadAnswered = 0;
  const r = await wire.licenceRequest(route, bytes);
  leadAnswered = r.status;
  return r;
}
/* The reasons only a sign-in in the browser here mends: the keys kept back, the sign-in ended, this computer taken off the copy's list. */
const LEAD_KEY_SIGNIN = ["browser", "fresh", "signin", "capped", "taken-off"];
function leadKeySaid(why) {
  if (why === "stale") return licenceSaid("stale");
  if (LEAD_KEY_SIGNIN.indexOf(why) >= 0) return LEAD_KEY_SAID.signin;
  if (why === "unreached") return leadAnswered === 0 ? LEAD_KEY_SAID.offline : leadAnswered === 429 ? LEAD_KEY_SAID.hour : LEAD_KEY_SAID.other;
  return LEAD_KEY_SAID[why] || LEAD_KEY_SAID.other;
}
/* THE CATALOGS IN THE ACCOUNT'S COPY (src/catalog-travel.cjs): this Studio's catalogs folder and the catalogs pointed at outside it; a
   catalog lands in the catalogs folder only while this Studio may write there on its own (holdBlocks) and no sign-out looks or waits,
   and one removed on another computer goes to the recycle bin, as Remove sends it. Only the signed-in account's catalogs travel. */
const LEAD_STORE_TEND_MS = 20000;
/* Whether a catalog removed on another computer may go to the recycle bin here: only where Remove would take it, with no team's folder
   inside it, by a team's file at any depth (CatalogTravel.holdsTeam) or by any catalog's own team folder (teamInside). */
async function catalogTrashable(dir) {
  if (CatalogTravel.holdsTeam(dir)) return false;
  return !(await teamInside(path.resolve(dir))); /* plant:ct-trash-team */
}
function leadStoreCatalogs(E) {
  let sampleId = "";
  try { sampleId = String(JSON.parse(fs.readFileSync(E.sampleCatalog(), "utf8")).id || ""); } catch { sampleId = ""; }
  let older = null, stem = null;
  return {
    roots: () => ({ root: projectsRoot(), placed: placedDirs() }),
    older: (a, b) => (older || (older = E.editionRules().catalogEditionOlder))(a, b),
    stem: (name) => (stem || (stem = E.fileStem()))(name),
    sampleId,
    write: (at, text, was) => writeWhole(at, text, Buffer.isBuffer(was) ? { was } : undefined),
    /* A catalog removed on another computer goes to the recycle bin here, unless a team's folder is kept inside it (catalogTrashable):
       it stays, and the removal is asked again at each merge. `still` as src/catalog-travel.cjs asks it. */
    trash: async (dir, still) => {
      /* Confined as Remove confines the page's path: an existing folder directly under the catalogs folder, never a link. */
      const gone = folderAt(projectPlace(dir));
      if (!gone || !(await catalogTrashable(gone))) return false;
      let linked = true;
      try { linked = fs.lstatSync(gone).isSymbolicLink(); } catch { linked = true; }
      if (linked || !still()) return false; /* plant:ct-bin-asked */
      try { await shell.trashItem(gone); } catch { return false; }
      if (fs.existsSync(gone)) return false;
      placedDrop((d) => pathsSame(d, gone));
      return true;
    },
    mayLand: () => !signingOut && !holdBlocks(projectsRoot()), /* plant:so-writes-none */
    account: catalogMark,
    theirs: () => othersCatalogs(true),
    /* A review's decision or a publish writes the draft and project.json on the worker thread without a guard of its own. A thread
       stood in without busy makes nothing busy. */
    busy: (dir) => typeof thread.busy === "function" && thread.busy(dir) === true,
    /* Another computer's work was written, made or removed here: the page reads that catalog and the list again. */
    landed: (dir) => { if (theWindow && !theWindow.isDestroyed()) theWindow.webContents.send("studio:catalog-mended", dir); },
  };
}
/* Whether the person's store may be on here, as the desk reads it (store.cjs storePolicy): on a managed computer only where PersonalStore
   turns it on ("on", or "company" for the company's store), off wherever it says "off", and on everywhere else. Studio has no switch. */
function leadStorePolicy() {
  return require("../src/engine.mjs").storeRules().store.storePolicy(managedHere(), leadStoreLib.personalStoreFrom(policyTextRead), false);
}
/* A look, where this Studio is signed in and its relay is not closing; `fresh` a seated sign-in's own. Never rejects. */
function leadStoreLook(fresh) {
  const st = readServiceState(), ud = app.getPath("userData"), own = Kept.ownerOf(ud);
  if (relayClosed || st.by !== "signin") return Promise.resolve(null);
  /* Never one account's work into another's store, nor while the two wait to change places (signInMoves). */
  if ((own && st.signinPerson && own.person !== st.signinPerson) || fs.existsSync(path.join(ud, Kept.MOVE_MARK))) return Promise.resolve(null); /* plant:kw-look-own */
  /* Nor while some of the account's own work still waits in its folder: a place written without it would be the one its other computers follow. */
  if (own && workMoverOf(ud).waits(own.person)) return Promise.resolve(null); /* plant:kw-look-waits */
  const looked = (of) => new Promise((done) => done(of().look(fresh === true))).catch((err) => { process.stderr.write("studio  a copy kept with the account was not looked at: " + String(err && err.message || err) + "\n"); return null; });
  return Promise.all([looked(leadStoreOf), looked(workStoreOf)]).then(async (got) => {
    await leadSystemRead();
    await copiesLeftAsked().catch((err) => { process.stderr.write("studio  a copy that keeps its former keys was not asked after: " + String(err && err.message || err) + "\n"); });
    return got[0];
  });
}
async function leadStoreGrant(rt, sPub, extra) {
  const open = await leadOpen();
  if (!open) return { why: "unreached" };
  return (await licenceClient()).storeStudio(extra.kind === "lead" ? leadAsk : wire.licenceRequest, open, { desk: extra.desk, rt, store: sPub, company: extra.company === true, replace: extra.replace === true, kind: extra.kind }, Date.now()); /* plant:ls-grant-company */
}
/* This computer's signing key: its public half ("" for none) and whether it is one this Studio made and never signed with (keyUnspent);
   `unread` where a file stands in the key's place that does not read, which nothing replaces. */
function leadStoreHere() { return asKeyHere(leadStoreHereNow); }
async function leadStoreHereNow() {
  const S = await signLib();
  let have = null;
  try { have = S.readKeyFile(await keyFileNow()); } catch { return { pub: "", unspent: false, unread: true }; }
  if (!have || !have.public) return { pub: "", unspent: false };
  let unspent = false;
  try { unspent = keyUnspent(have, await teamStore(), await teamsAt()); } catch { unspent = false; }
  return { pub: have.public, unspent };
}
/* The place's payload: the key's public half, a digest of what the copy would carry, and make(), which makes the copy itself (the thread's
   storeCopy, the key and its rows plain inside the store's seal) only when the place is written. Null where there is no key to carry. */
function leadStoreRows() { return asKeyHere(leadStoreRowsNow); }
async function leadStoreRowsNow() {
  const S = await signLib();
  let have = null;
  try { have = S.readKeyFile(await keyFileNow()); } catch { return null; }
  if (!have || !have.public) return null;
  /* Anything here that does not read throws: a place written without it would stand over the good one. */
  (await teamStore()).teamsRead(await teamsAt());
  for (const at of [teamPeopleAt(), seatBooksAt()]) bookRead(at);
  const rows = { relays: await relayRows(), epochs: await epochRows(), people: peopleRows() };
  const K = await teamStore(), Rl = await relayLib(), more = replaceRows(K.relayTeams(await teamsAt()).some((w) => w.handedBy && !teamGone(Rl, w)));
  /* Asked again: the readers above take a file damaged since the first asking for one that holds no team. */
  (await teamStore()).teamsRead(await teamsAt()); /* plant:ls-rows-read */
  const digest = crypto.createHash("sha256").update(JSON.stringify({ pub: have.public, box: !!(have.doc && have.doc.box), rows, more })).digest("hex");
  return { pub: have.public, digest, make: async () => {
    const secret = await keySecret("open");
    if (!secret) return null;
    const formers = [];
    for (const f of more.formers || []) formers.push({ file: f.file, spared: f.spared, secret: await asLead.run(f, () => keySecret("open")) });
    return thread.call("storeCopy", await keyFileNow(), secret, Object.assign({}, rows, more, { formers }));
  } };
}
/* ANOTHER STUDIO'S PLACE TAKEN (src/lead-store.cjs planOf): its copy read (the thread's storeOpen), and for "adopt" its key kept here
   in place of this computer's, which is copied aside first, never lost; then, for either, the teams, their keys and the
   books of people the copy carries, adding what this computer lacks and leaving what it holds. A file in the key's place that does not
   read is never written over. An adopted key then renews the sign-in quietly under itself, as the key the licence and the relay grant
   name. True where the place was taken, "key" where its key was and something beside it did not land. */
function leadStoreAdopt(place, plan) { return asKeyHere(() => leadStoreAdoptNow(place, plan)); }
async function leadStoreAdoptNow(place, plan) {
  let pair = null;
  try { pair = await thread.call("storeOpen", place.copy); } catch { pair = null; }
  if (!pair || pair.public !== place.pub) return false;
  if (plan === "adopt") {
    let kept = false;
    try {
      await keepHere(pair, (at, R, S) => {
        let have = null;
        /* Caught below (kept stays false): no person reads it, so it is no refusal frame. */
        try { have = S.readKeyFile(at); } catch { throw new Error("the key's place does not read"); }
        if (!have || !have.public || have.public === pair.public) return;
        const stem = at.replace(/\.json$/i, "") + ".replaced-" + (String(have.keyId || "").replace(/[^0-9a-z-]/gi, "") || "prev");
        let aside = stem + ".json";
        for (let n = 1; fs.existsSync(aside); n++) aside = stem + "-" + n + ".json";
        writeWhole(aside, fs.readFileSync(at, "utf8"), { mode: OWNER_ONLY });
        const cur = readStore(), oldSigningKeys = Array.isArray(cur.oldSigningKeys) ? cur.oldSigningKeys.slice() : [];
        oldSigningKeys.push({ file: aside, keyId: have.keyId, public: have.public, when: todayStamp() });
        writeStore(Object.assign({}, cur, { oldSigningKeys }));
      });
      kept = true;
    } catch { kept = false; }
    if (!kept) return false;
    const after = readStore();
    if (after.keyMade && after.keyMade.pub !== pair.public) { delete after.keyMade; writeStore(after); }
  }
  let all = false;
  try {
    const ended = (await teamStore()).endedHere(await teamsAt()), open = (rows) => (rows || []).filter((r) => r && ended.indexOf(r.team) < 0); /* plant:ls-ended-here */
    pair.relays = open(pair.relays); pair.epochs = open(pair.epochs);
    /* A handover to a key replaced since on another computer can be finished by nobody, and its record would hold up every later one: the teams stand as
       the copy names them. */
    const ho = readStore().handover;
    if (ho && ho.newPub !== pair.public) storeRows({ handover: null }); /* plant:rk-record-old */
    const goes = pair.formers || pair.replacing ? await replaceBack(pair) : false;
    if (pair.relays && pair.relays.length) await relaysBack(pair.relays);
    if (pair.epochs && pair.epochs.length) await epochsBack(pair.epochs);
    if (goes) setImmediate(() => { replaceGoes(); });
    const books = pair.people ? peopleBack(pair.people) : true;
    all = books && await placeLanded(pair); /* plant:ls-landed */
  } catch { all = false; }
  if (plan === "adopt") await leadStoreRebind();
  return all ? true : plan === "adopt" ? "key" : false;
}
/* Whether everything the place carried stands here now: each team, each team key's number (another key under it, or another team in its place,
   was left on purpose). */
async function placeLanded(pair) {
  try {
    const K = await teamStore(), at = await teamsAt(), teams = K.teamsRead(at), keys = K.teamKeysOf(at, vault), aside = K.asideTeamKeysOf(at, vault);
    return (pair.relays || []).every((r) => !!K.keptTeam(at, r.team)) && (pair.epochs || []).every((r) => !!(teams[r.team] && ((keys[r.team] && keys[r.team][r.epoch]) || (aside[r.team] && aside[r.team][r.epoch]))));
  } catch { return false; }
}
/* The sign-in renewed quietly under the key now in place, which a sign-in on another computer bound to the same person; the licence and
   the relay grant it answers are taken for it. Where the renewal is refused nothing changes, and the next check asks as for any key
   made again. */
async function leadStoreRebind() {
  try {
    const C = await licenceClient(), st = readServiceState(), chosen = statsChosen, open = await leadOpen();
    if (st.by !== "signin" || !open || st.lead === open.public) return;
    const r = await C.renewSignIn(await signInIo(), C.providerOf(st.provider), open, st.refreshSealed, Date.now, st.signinAccess === true);
    if (!sameSignIn(st, readServiceState()) || !r.answer || r.answer.ok !== true) return;
    const got = await C.take(r.answer, await licenceCtx(open.public, Date.now()));
    const now = Date.now();
    writeServiceState(Object.assign({}, readServiceState(), chosenKept(C.keepWho({}, r.answer), chosen), { lead: open.public, checked: now, tried: now },
      r.refreshSealed ? { refreshSealed: r.refreshSealed } : {}));
    if (got.grant === "kept") relaySync();
  } catch (err) { process.stderr.write("studio  the sign-in was not renewed under the key the account carries: " + String(err && err.message || err) + "\n"); }
}
/* REPLACE THE KEYS (src/replace-keys.cjs: the steps, their record and what a stop leaves). The press makes a new signing key beside the one here and signs
   in under it in the browser; until that sign-in is taken nothing has changed, and the key waits for the next press. From then on
   the record stands, and the steps go on by themselves: at once, at each start, after each sign-in and after a sync that reached the relay. */
const nextKeyDir = () => path.join(app.getPath("userData"), Replace.NEXT_DIR), nextKeyAt = () => path.join(nextKeyDir(), KEY_NAME);
const replacingNow = () => Replace.recordOf(readStore());
function storeRows(rows) {
  const cur = readStore();
  for (const k of Object.keys(rows)) { if (rows[k] === null) delete cur[k]; else cur[k] = rows[k]; }
  if (writeStore(cur) === false) throw new Error("Studio's settings file could not be written");
}
const replacingKept = (r) => storeRows({ replacing: r });
/* The new key's file while the licence service knows this computer under it and the former one still stands here; "" else. */
function replacingNext() {
  const r = replacingNow(), at = r && (r.step === "others" || r.step === "keys") ? nextKeyAt() : "";
  return at && fs.existsSync(at) ? at : "";
}
const REPLACE_AGAIN_MS = 60000;
let replaceMade = null, replaceTried = 0, keysReplaced = false, releasing = false;
function replaceRun() {
  return replaceMade || (replaceMade = Replace.replacer({
    read: replacingNow,
    write: (r) => { storeRows(Object.assign({ replacing: r }, r ? {} : { replaceMissed: null })); if (!r) keysReplaced = true; licenceSignal(); },
    said: (line) => { process.stderr.write("studio  " + line + "\n"); },
    cut: (step, kept) => REPLACE_CUT_TEST === step + (kept ? "" : ".before"),
    steps: { others: replaceOthers, keys: replaceKey, copy: replaceCopy, teams: replaceTeams, work: replaceWork, doors: () => formersLetGo(true) },
  }));
}
/* `soon`: a sync's or a look's own word, which asks no more often than REPLACE_AGAIN_MS and never where only a sign-in can go on. */
function replaceGoes(soon) {
  /* Unread policy holds the copies off, which would write them down as left for good. */
  const r = relayClosed || policyWaits() ? null : replacingNow();
  if (!r || (soon && (r.waits === "signin" || Date.now() - replaceTried < REPLACE_AGAIN_MS))) return Promise.resolve();
  replaceTried = Date.now();
  return activeTeamActs.exit(() => asKeyHere(async () => { await replaceRun().go(); await replaceWaitsTell(); })).catch((err) => { process.stderr.write("studio  the keys could not be replaced yet: " + String(err && err.message || err) + "\n"); });
}
answer("studio:keys-replace", async (e) => guard(async () => {
  const R = await refusal(), st = readServiceState();
  if (st.by !== "signin") throw R.refuse(licenceSaid("signin-ask"));
  await policyKnown(R);
  const r = replacingNow();
  if (r) { if (r.waits === "signin") await signInAsked(e, st.provider); }
  else {
    keysReplaced = false;
    const S = await signLib(), at = nextKeyAt(), have = S.readKeyFile(await keyFileNow());
    if (!have || !have.public) throw R.refuse(licenceSaid("computer"));
    let open = fs.existsSync(at) ? await keyOpenAt(at) : null;
    if (!open) {
      keySeals(R);
      const pair = await S.makePair();
      fs.mkdirSync(nextKeyDir(), { recursive: true });
      writeWhole(at, JSON.stringify(S.osFile(pair, vault.seal(pair.der)), null, 1) + "\n", { mode: OWNER_ONLY });
      open = await keyOpenAt(at);
    }
    await signInAsked(e, st.provider, { open, home: nextKeyDir(), kept: () => storeRows({ replacing: { step: "others", next: open.public, was: have.public, teams: {}, waits: "", at: Date.now() } }) });
  }
  replaceGoes();
  return licenceNow();
}));
/* Before the press: the teams of this account another key leads, which are taken up without their catalogs; `known` false where the service was not asked. */
answer("studio:keys-replace-about", async () => guard(async () => {
  const got = replacingNow() ? null : await teamsSorted();
  if (got && got.why === "signin") throw (await refusal()).refuse(licenceSaid("signin-ask"));
  return got && got.plan ? { known: true, apart: await teamNames(got.plan.take.map((t) => t.team)) } : { known: false, apart: [] }; /* plant:rk-about */
}));
async function teamNames(ids) {
  const K = await teamStore(), at = await teamsAt();
  return ids.map((id) => { const k = K.keptTeam(at, id); return k && k.file && typeof k.file.name === "string" ? k.file.name : ""; });
}
/* What Account says of it: `state` "running", "signin" or "", `done` once one ended in this run, `missed` where the last was let go before anything was replaced, the teams that still keep a former key, and the copies of the work
   ("own", "company") that keep their former keys, as this computer's policy turns them off. `waits`: each team it is not finished for, where why is known
   (replaceWaits). */
async function replaceShown() {
  const r = replacingNow(), kept = [];
  if (!r) {
    const K = await teamStore(), led = new Map(K.relayTeams(await teamsAt()).map((w) => [w.team, w.lead]));
    for (const f of formersNow()) kept.push(...Object.keys(f.spared).filter((t) => led.get(t) === f.pub).map((team) => ({ team, why: f.spared[team] })));
  }
  const waits = await replaceWaits(), called = await teamNames(waits.map((w) => w.team));
  return { waits: waits.map((w, i) => Object.assign({ name: called[i] }, w)), state: r ? (r.waits === "signin" ? "signin" : "running") : "", done: keysReplaced && !r, kept: (await teamNames(kept.map((k) => k.team))).map((name, i) => Object.assign({ name }, kept[i])),
    missed: !r && !!readStore().replaceMissed && readStore().replaceMissed === await leadPub(),
    copies: r ? [] : leadStoreLib.WORK_KINDS.filter((k) => (readStore().copiesLeft || {})[k]) };
}
/* The teams still under a former key while the replacement runs, and once it has ended those not all sent, each {team, why}: "file" one of its files
   did not arrive, "refused" the server did not take one, "licence" it takes none since the licence ended. A team whose reason is not known is left out. */
const handedLacks = new Set();
async function replaceWaits() {
  const r = replacingNow(), formers = formersNow().map((f) => f.pub), out = [];
  if (!formers.length || (r && ["teams", "work", "doors"].indexOf(r.step) < 0)) return out;
  /* A refusal that can pass is known by the last look's note alone, a lasting one by the channel's record. */
  const Rl = await relayLib(), refused = (w) => (w.syncNote !== "" && w.syncNote !== "elsewhere") || (!!relayRunner && relayRunner.refusedAt(w.team));
  for (const w of (await teamStore()).relayTeams(await teamsAt())) {
    if (teamGone(Rl, w) || !(r ? formers.indexOf(w.lead) >= 0 && r.teams[w.team] === undefined : w.handedBy)) continue;
    const lapse = Rl.lapseStep(w.lapse, Date.now());
    const why = lapse && ["read-only", "lapsed", "gone"].indexOf(lapse.step) >= 0 ? "licence" : r ? (handedLacks.has(w.team) ? "file" : "") : refused(w) ? "refused" : "";
    if (why) out.push({ team: w.team, why });
  }
  return out;
}
/* The page hears of it where it changed. */
let waitsTold = "[]";
async function replaceWaitsTell() {
  const now = JSON.stringify(await replaceWaits());
  if (now !== waitsTold) { waitsTold = now; licenceSignal(); }
}
/* THE PERSON'S OTHER COMPUTERS AND EVERY DESK OF THEIRS SIGNED OUT. Only the service's own word ends the step, and once it has come the step is never made
   again: a desk signed in since stays signed in. A sign-in no longer fresh here, with nothing replaced yet, leaves nothing to go on with, and Account says so
   until a replacement is made (`replaceMissed`, the key that stayed in place). */
async function replaceOthers() {
  const open = await leadOpen(), a = open ? await (await licenceClient()).keysEndOthers(wire.licenceRequest, open, Date.now(), true) : null;
  if (a && a.ok === true) return true;
  if (a && ["fresh", "signin", "computer"].indexOf(a.reason) >= 0) { storeRows({ replacing: null, replaceMissed: await leadPub() }); keysReplaced = false; licenceSignal(); return "signin"; }
  return "later";
}
/* THE NEW KEY IN PLACE. The former one is kept whole first, with its grant and its seat, and every team it leads is marked with it. */
async function replaceKey(r) {
  const S = await signLib(), K = await teamStore(), Rl = await relayLib(), ud = app.getPath("userData"), at = await teamsAt(), here = await keyFileNow(), home = nextKeyDir();
  /* Only a file that is not there is empty: over a held one the key would be written as nothing, and the step is tried again instead. */
  const textAt = (p) => { try { return readOwn(p, "utf8"); } catch (e) { if (refusedRead(e)) throw e; return ""; } };
  const have = S.readKeyFile(here), state = readServiceState();
  if (unreadOf(state)) throw unreadOf(state); /* the former key's seat certificates are kept from it */
  if (have.public !== r.next) {
    leadStoreOf().anewAsked();
    for (const w of K.relayTeams(at)) if (!w.lead && !w.taken) K.markRelay(at, w.team, { lead: have.public });
    const f = Replace.formerAt(ud, have.public), grant = textAt(Rl.grantFileOf(here)), certs = state.seatCerts;
    fs.mkdirSync(f.dir, { recursive: true });
    writeWhole(f.file, textAt(here), { mode: OWNER_ONLY });
    if (grant) writeWhole(Rl.grantFileOf(f.file), grant, { mode: OWNER_ONLY });
    if (certs) writeWhole(f.seat, JSON.stringify(certs, null, 1) + "\n", { mode: OWNER_ONLY });
    formerKept(have.public, {});
    storeRows({ keyMade: null });
    /* What goes over the signing key is read as the key it is to be: a file that is gone or damaged stops the step. */
    const fresh = S.readKeyFile(nextKeyAt());
    if (!fresh || fresh.public !== r.next) throw new Error("the new key's file does not hold the new key");
    writeWhole(here, textAt(nextKeyAt()), { mode: OWNER_ONLY });
  }
  if (fs.existsSync(nextKeyAt())) {
    const grant = textAt(Rl.grantFileOf(nextKeyAt())), st = bookRead(path.join(home, path.basename(serviceStateAt()))), token = bookRead(path.join(home, TOKEN_FILE));
    if (grant) writeWhole(Rl.grantFileOf(here), grant, { mode: OWNER_ONLY });
    if (st.by) writeServiceState(Object.assign({}, st, token.refreshSealed ? { refreshSealed: token.refreshSealed } : {}));
    for (const n of fs.readdirSync(home).filter((x) => x !== KEY_NAME).concat([KEY_NAME])) fs.rmSync(path.join(home, n), { force: true });
  }
  relaySync();
  return true;
}
/* A former key in the list the shell leads by, and among the keys a handover looks in. */
function formerKept(pub, spared) {
  const cur = readStore(), file = Replace.formerAt(app.getPath("userData"), pub).file;
  const list = Replace.formersOf(cur).filter((f) => f.pub !== pub), old = (Array.isArray(cur.oldSigningKeys) ? cur.oldSigningKeys : []).filter((x) => !(x && x.file === file));
  storeRows({ formerKeys: list.concat([{ pub, spared }]), oldSigningKeys: old.concat([{ file, public: pub, when: todayStamp() }]) });
}
/* One copy's keys made anew (src/lead-store.cjs anew). `only`: the store it had when the others were signed out, so one made since is left. */
async function copyAnew(ls, only) { return copyWaits(await ls.anew(only)); }
const copyWaits = (why) => (!why ? true : LEAD_KEY_SIGNIN.indexOf(why) >= 0 ? "signin" : "later");
/* The leader's copy, once the record names the store of each copy of the work, "" for none: it travels in that copy, so a computer going on with this from
   there makes none of them anew a second time. The new key's box is made before it is written: a computer going on from a copy without one would make another
   than the team's file names, and no desk opens a team key it seals with that. */
async function replaceCopy(r) {
  const S = await signLib(), open = await leadOpen();
  if (!open) return "later";
  S.ensureLeadBox(S.readKeyFile(await keyFileNow()), open); /* plant:rk-box-copy */
  if (!r.copies) {
    const copies = {};
    for (const kind of leadStoreLib.WORK_KINDS) {
      const row = await copyKeeper(kind).read();
      if (!row.ok) return copyWaits(row.why);
      copies[kind] = row.ended ? "" : row.rt;
    }
    replacingKept(Object.assign({}, r, { copies }));
  }
  return copyAnew(leadStoreOf());
}
/* A PERSON MAY HAVE BOTH COPIES OF THE WORK, as the policy of each of their computers says which it uses, and the keys of both are made anew from here: the
   one in use here first, then the other as a visit. Where policy turns them off here, neither is opened: each keeps its keys, and the answer names it. */
async function replaceWork(r) {
  const pol = leadStorePolicy(), used = pol.company ? "company" : "own", copies = r.copies || {};
  if (!pol.on) {
    const left = {};
    for (const kind of leadStoreLib.WORK_KINDS.filter((k) => copies[k])) {
      const row = await copyKeeper(kind).read();
      if (!row.ok) return copyWaits(row.why);
      if (!row.ended && row.rt === copies[kind]) left[kind] = row.rt;
    }
    await visitsGone();
    storeRows({ copiesLeft: Object.keys(left).length ? left : null });
    return true;
  }
  const mine = await copyAnew(workStoreOf(), copies[used] || "none");
  let all = mine;
  for (const kind of leadStoreLib.WORK_KINDS) if (kind !== used && copies[kind]) { const a = await copyAnew(visitOf(kind), copies[kind]); if (a === true) visitMade = null; else if (all === true) all = a; }
  if (all === true) { await visitsGone(); storeRows({ copiesLeft: null }); }
  return all;
}
/* The copies that kept their former keys (`copiesLeft`, each kind with its store), asked after with each look, which follows every start, sign-in and licence
   check: one its person ended, or whose keys another computer replaced, is named no more. */
async function copiesLeftAsked() {
  const left = readStore().copiesLeft;
  for (const kind of left && typeof left === "object" ? leadStoreLib.WORK_KINDS.filter((k) => left[k]) : []) {
    const row = await copyKeeper(kind).read(), now = readStore().copiesLeft || {};
    if (!row.ok || (!row.ended && row.rt === left[kind]) || now[kind] !== left[kind]) continue;
    const rest = Object.assign({}, now);
    delete rest[kind];
    storeRows({ copiesLeft: Object.keys(rest).length ? rest : null });
    licenceSignal();
  }
}
/* This account's teams as the licence service lists them and this computer keeps them, sorted (src/replace-keys.cjs sortTeams). */
async function teamsSorted() {
  const open = await leadOpen(), K = await teamStore(), Rl = await relayLib(), at = await teamsAt();
  const a = open ? await (await licenceClient()).myTeams(wire.licenceRequest, open, Date.now()) : null;
  if (!a || a.ok !== true) return { why: a && ["signin", "computer"].indexOf(a.reason) >= 0 ? "signin" : "later" };
  const r = replacingNow(), takes = r && r.takes ? r.takes : {};
  return { plan: Replace.sortTeams({ listed: a.teams, ended: a.ended, rows: K.relayTeams(at).filter((w) => !teamGone(Rl, w)),
    here: await leadPub(), formers: formersNow().map((f) => f.pub), made: new Set(Object.values(takes).map((t) => t.made)) }), open };
}
/* A CERTIFICATE ISSUED SINCE THE OTHERS WERE SIGNED OUT, asked for once before the first handover. That step may have named the former key freed after the
   new key's certificate was issued, and the relay refuses a handover to the same person on one older than the freeing. "" once it is here. */
async function seatSince() {
  const r = replacingNow(), issued = () => { const c = leadSeatNow(); return c && Number.isSafeInteger(c.issued) ? c.issued : 0; }, was = issued();
  if (!r || r.seated === true) return "";
  await seatRenewNow(true);
  if (issued() <= was) return readServiceState().signinAsk === true ? "signin" : "later";
  replacingKept(Object.assign({}, replacingNow(), { seated: true }));
  return "";
}
/* EACH TEAM UNDER THE NEW KEY, one at a time, each noted as it is done. One that cannot come now keeps its key, named with why, and the rest go on. */
async function replaceTeams() {
  await resumeHandover();
  if (holdBlocks(projectsRoot())) return "later";
  /* The record of a replacement's own handover that could not be finished just now: handOver makes that one again, so it holds up no other team. */
  const ho = readStore().handover, own = !!ho && ho.oldKeyFile === Replace.formerAt(app.getPath("userData"), ho.oldPub).file; /* plant:rk-record-own */
  if (ho && !own) return "later";
  const got = await teamsSorted();
  if (!got.plan) return got.why;
  if (got.plan.hand.length) { const why = await seatSince(); if (why) return why; } /* plant:rk-seat-since */
  if (own) storeRows({ handover: null });
  const K = await teamStore(), at = await teamsAt(), left = Object.assign({}, got.plan.left);
  let waits = "", n = 0;
  const noted = (team, word) => {
    const r = replacingNow();
    if (r) replacingKept(Object.assign({}, r, { teams: Object.assign({}, r.teams, { [team]: word || "done" }) }));
    n++;
    if (REPLACE_CUT_TEST === "teams." + n) { replaceRun().stop(); throw new Error("stopped after team " + n); }
  };
  const each = async (team, act) => {
    let word = "later";
    try { word = await act(); } catch (err) { process.stderr.write("studio  team " + team + " is not under the new key yet: " + String(err && err.message || err) + "\n"); }
    if (word === "later" || word === "signin") { waits = waits || word; return; }
    if (word) left[team] = word;
    noted(team, word);
  };
  for (const team of got.plan.hand) if (!replaceRun().stopped()) await each(team, () => handOver(team));
  const r = replacingNow(), owed = Object.keys((r && r.takes) || {}).filter((t) => r.teams[t] === undefined && !got.plan.take.some((x) => x.team === t));
  for (const t of got.plan.take.concat(owed.map((team) => ({ team, over: "" })))) if (!replaceRun().stopped()) await each(t.team, () => takeUp(t));
  if (replaceRun().stopped()) return "later";
  for (const f of formersNow()) {
    const led = K.relayTeams(at).filter((w) => w.lead === f.pub).map((w) => w.team);
    formerKept(f.pub, Object.fromEntries(led.filter((t) => left[t]).map((t) => [t, left[t]]))); /* plant:rk-spared */
  }
  return waits || true;
}
/* A team handed in place from the former key this computer holds: the same team, its members and its catalogs. "" once it is led by the key here, "later", or why
   it keeps its key. Where the relay has the new key already, from a handover cut off here or on another computer, the team's files are fetched first, and what
   that handover had still to sign is signed from them. So they are where the copy says it was handed on before with files unsent, each step between then
   signed again as the lost computer signed it, so a desk that follows any of the keys goes on to the last. */
let handedFetch = "";
async function handOver(team) {
  const K = await teamStore(), Rl = await relayLib(), S = await signLib(), at = await teamsAt(), keyAt = await keyFileNow(), row = () => K.relayTeams(at).find((w) => w.team === team);
  const was = row(), doc = S.readKeyFile(keyAt);
  if (!was) return "";
  /* One made here that the relay has not yet. A row that came in the copy says nothing of it. */
  const from = await formerOfTeam(team);
  if (!was.created && from && Rl.readGrant(from.file)) return "later";
  if (from && handedFull(await teamLib(), Rl, was, from.pub)) return "full"; /* plant:rk-full-first */
  const url = was.url || Rl.RELAY_URL, keys = [], kept = formersNow();
  for (const f of from ? handedOwed(was, from.pub).map((p) => kept.find((x) => x.pub === p)).concat(from) : []) keys.push({ pub: f.pub, file: f.file, secret: await asLead.run(f, () => keySecret("open")) });
  if (from) keys.push({ pub: doc.public, file: keyAt, secret: await keySecret("open") });
  for (const k of keys) k.opened = Rl.leadOpened(k.file, k.secret);
  const held = keys.length > 1 && keys.every((k) => k.opened), here = held ? keys[keys.length - 1].opened : null, seat = () => leadSeatNow();
  const leadsHere = async () => held && /^[0-9a-f]{64}$/.test(await Rl.leadSession({ request: wire.relayRequest, url, rt: was.rt, open: here.open, seat }));
  const fetched = async () => {
    let whole = "later";
    /* No other channel stands on the mirror meanwhile. */
    handedFetch = team;
    try {
      if (relayBusy) await relayBusy;
      if (relayRunner) await relayRunner.stopTeam(team);
      whole = await Rl.handedMirror({ row: Object.assign({}, was, { url }), leads: keys.map((k) => k.opened), here, seat, keys: K.teamKeysOf(at, vault)[team] || {}, request: wire.relayRequest,
        say: (line) => { process.stderr.write("studio  team " + team + ": " + line + "\n"); } });
      if (whole === "whole" && keys.length > 2) await teamAct(team, () => handedThrough(team, was.folder, keys, keys.findIndex((k) => k.pub === Rl.mirrorLead(was.folder)))); /* plant:rk-through */
    } finally { handedFetch = ""; }
    if (whole === "file") handedLacks.add(team); else handedLacks.delete(team);
    if (whole !== "whole") return false;
    K.markRelay(at, team, { created: true, taken: false, takenFirst: false });
    return true;
  };
  /* A row from the copy whose file here is not that key's: this computer has no certificate for the former key, so the relay lists it nothing until it has
     the new key as the lead. */
  const bare = held && [was.lead, doc.public].indexOf(Rl.mirrorLead(was.folder)) < 0; /* plant:rk-file-behind */
  let whole = await leadsHere();
  if (whole && !(await fetched())) return "later";
  for (let i = 0; ; i++) {
    try {
      if (!whole && bare) { /* plant:rk-lead-first */
        if (!Rl.readGrant(keyAt)) await licenceOnce(true);
        const r = await Rl.handoverLead({ request: wire.relayRequest, url, rt: was.rt, newKeyId: here.open.keyId, newPub: here.open.public, t: Date.now(), oldOpen: keys[keys.length - 2].opened.open,
          grant: Rl.readGrant(keyAt), seat, leadRole: () => leadRoleNow() });
        if (!r.ok) throw Object.assign(new Error(r.said), Rl.isDefiniteRefusal(r) ? { why: r.reason } : {}); /* plant:rk-lead-refused */
        whole = true;
        if (!(await fetched())) return "later";
      }
      await runHandover(was.folder, "other-hands", { team, folder: was.folder, from: was.lead, pressed: (replacingNow() || {}).at });
      return teamHanded(team);
    }
    catch (err) {
      const why = String(err && err.why || "");
      process.stderr.write("studio  team " + team + " could not be handed to the new key: " + (why || String(err && err.message || err)) + "\n");
      if (why === "not-enrolled") return "";
      if (!why) return "later";
      /* The seat's certificate or the grant may be older than the key's last turn at the service: both are asked for once more. */
      if (i === 0) { await seatRenewNow(true); await licenceOnce(true); continue; }
      /* Any other refusal passes, so the team waits for it and is never counted as one that keeps its key. */
      return why === "bad-grant" || why === "trial-over-paid" ? "licence" : "later";
    }
  }
}
/* The steps of a chain of handovers before its last, on the team's mirror and sent by nobody yet: `keys` oldest first, `lead` the place among them of the key
   the team's file names. Each signs what the key before it signed, the team's file with it where that key still leads there; done already, a step is passed over. */
async function handedThrough(team, folder, keys, lead) {
  if (lead < 0) throw new Error("the team's file names a key this computer does not hold");
  await fileOfLatestKey(team, folder, keys[lead].file);
  const same = await teamStillMine(team);
  for (let i = 0; i < keys.length - 2; i++) {
    const to = keys[Math.max(lead, i + 1)];
    await thread.call("handoverTeam", folder, { userData: app.getPath("userData"), projectsRoot: projectsRoot(), placed: placedDirs(), folder,
      oldKey: keys[i].file, oldPassphrase: keys[i].secret, key: to.file, passphrase: to.secret, teamKeys: (await teamsNow()).teamKeys, same, pressed: (replacingNow() || {}).at, reason: "other-hands" });
  }
}
/* A team handed over owes its own key made new (keyMadeAgain). */
async function teamHanded(team) {
  const row = (await teamStore()).relayTeams(await teamsAt()).find((w) => w.team === team);
  const held = row ? (await (await teamLib()).heldTeam(row.folder, { key: await keyFileNow() }).catch(() => ({ team: null }))).team : null;
  /* A file not fetched yet is counted by the latest key held of the team. */
  const epoch = held ? held.epoch : Object.keys(((await teamStore()).teamKeysOf(await teamsAt(), vault))[team] || {}).reduce((m, n) => Math.max(m, Number(n)), 0);
  if (epoch) storeRows({ keyAgain: Object.assign({}, readStore().keyAgain, { [team]: { at: Date.now(), epoch } }) });
  return "";
}
/* THE KEY OF A TEAM HANDED OVER, MADE NEW when it is due (src/replace-keys.cjs keyAgainWord), so a computer that held the former one opens nothing sealed
   from then on. Nobody leaves the team by it. Not while the keys are being replaced: the copy takes a team's new key only once the relay has it, so a
   computer lost in between would leave the next one a file it cannot open. True where it was made now. */
async function keyMadeAgain(t, ch) {
  const all = readStore().keyAgain, owed = all && typeof all === "object" ? all[t.team] : null;
  if (!owed || asLead.getStore() || replacingNow()) return false;
  const K = await teamStore(), at = await teamsAt(), keyAt = await keyFileNow(), read = (await signLib()).readKeyFile(keyAt);
  const held = (await (await teamLib()).heldTeam(t.folder, { key: keyAt }).catch(() => ({ team: null }))).team;
  if (!held || !read) return false;
  const word = Replace.keyAgainWord(owed, held, t.folder, read.keyId, Date.now());
  if (word === "done") { const rest = Object.assign({}, all); delete rest[t.team]; storeRows({ keyAgain: Object.keys(rest).length ? rest : null }); return false; }
  if (word !== "now" || K.removalsOf(at, t.team).length) return false;
  const to = held.epoch + 1;
  let key = (K.teamKeysOf(at, vault)[t.team] || {})[to];
  if (!key) { key = crypto.randomBytes(32); K.keepTeamKey(at, vault, t.team, to, key); K.markKeyPending(at, t.team, to); K.markUnsent(at, t.team, to, true); }
  const r = await thread.call("moveEpoch", t.folder, keyAt, t.team, await keySecret(), withHere({ confirm: true, atFolder: t.folder, teamKeys: (await teamsNow()).teamKeys, teamsFile: at, nextKey: Buffer.from(key), nextEpoch: to }));
  if (!r || r.moved !== true) return false;
  K.clearKeyPending(at, t.team, to);
  await keepWritten(Object.assign({ team: { id: t.team } }, r));
  ch.kick();
  return true;
}
/* A team another computer's key leads, taken up here: an empty team made for it, whose ids are kept before anything is made of them, and its members
   moved there by the licence service (team/take). Its catalog comes from a member's computer, as a new leader's does. */
async function takeUp(t) {
  const K = await teamStore(), Rl = await relayLib(), C = await licenceClient(), at = await teamsAt(), r = replacingNow();
  const kept = (r.takes && r.takes[t.team]) || { made: "t-" + crypto.randomBytes(8).toString("hex"), rt: Rl.relayId() };
  if (!r.takes || !r.takes[t.team]) replacingKept(Object.assign({}, r, { takes: Object.assign({}, r.takes, { [t.team]: kept }) }));
  const here = K.keptTeam(at, kept.made);
  if (!here || !here.file) {
    if (here) { await thread.call("undoRelayTeam", null, { teamId: kept.made, rt: kept.rt, mirror: K.relayMirror(at, kept.rt), folder: null }); K.forgetTeam(at, kept.made); }
    await startTeamOnRelay((await teamNames([t.team]))[0], { team: kept.made, rt: kept.rt });
  }
  const ask = async (over) => C.takeTeam(wire.licenceRequest, await leadOpen(), t.team, kept.made, over || undefined, Date.now());
  let a = await ask(t.over);
  if (a && a.reason === "no-target") { await relaySync(); a = await ask(t.over); }
  if (a && a.reason === "led" && a.key && a.key !== t.over) a = await ask(a.key);
  if (a && a.ok === true) { moveReadAt = 0; moveRead().catch(() => {}); return ""; }
  const why = a ? String(a.reason || "") : "";
  if (["signin", "computer"].indexOf(why) >= 0) return "signin";
  if (["licence", "moving", "taken", "ended", "no-team", "yours"].indexOf(why) < 0) return "later";
  await thread.call("endLedTeam", kept.made, await keyFileNow(), withHere({ onlyEmpty: true }));
  endsTell();
  return why === "licence" || why === "moving" ? why : "";
}
/* A FORMER KEY THAT LEADS NOTHING MORE, with every team handed from it sent, IS LET GO: its doors at the licence service
   closed, which then releases it, and this computer and the copy rid of
   it. One that still leads a team stays, its doors open, until that team has moved or ended, and one a team is not all sent from yet stays too; asked again
   after each sync. Neither holds the replacement: a file the relay never takes would keep each team's own key from being made new (keyMadeAgain). */
async function formersLetGo(sync) {
  if (releasing || !formersNow().length) return true;
  releasing = true;
  try {
    const K = await teamStore(), Rl = await relayLib(), C = await licenceClient(), at = await teamsAt();
    if (sync) await relaySync();
    let all = true;
    for (const f of formersNow()) {
      const rows = K.relayTeams(at);
      if (rows.some((w) => w.lead === f.pub && !teamGone(Rl, w))) continue;
      if (rows.some((w) => (w.handedBy === f.pub || w.handedBefore.indexOf(f.pub) >= 0) && !teamGone(Rl, w))) continue; /* plant:rk-let-unsent */
      const open = await keyOpenAt(f.file), ids = rows.map((w) => w.team).slice(0, 64);
      if (open && ids.length) {
        const a = await C.setDoors(wire.licenceRequest, Object.assign({}, open, await computerHere(), { former: true }), [], Date.now(), ids);
        if (!a || (a.ok !== true && ["no-seat", "signin"].indexOf(a.reason) < 0)) { all = false; continue; }
        /* This computer signs under the key in place again at once, which releases a former one it still stood under; one it did not went with its last door. */
        await C.myTeams(wire.licenceRequest, await leadOpen(), Date.now());
      }
      const cur = readStore(), rest = Replace.formersOf(cur).filter((x) => x.pub !== f.pub);
      storeRows({ formerKeys: rest.length ? rest : null, oldSigningKeys: (cur.oldSigningKeys || []).filter((x) => !(x && x.file === f.file)) });
      for (const n of fs.readdirSync(f.dir)) fs.rmSync(path.join(f.dir, n), { force: true });
      fs.rmdirSync(f.dir);
      leadStoreOf().tend().catch(() => {});
    }
    return all || "later";
  } finally { releasing = false; }
}
/* A former key that still leads a team keeps its seat's certificate and its grant current, and a computer that took it from the copy gets both:
   the sign-in is renewed under it at half their time, said as a former key's, so this computer stands under the key in place at the service throughout. */
const formerAsked = new Map();
async function formersCurrent() {
  const C = await licenceClient(), Rl = await relayLib(), now = Date.now(), led = (await teamStore()).relayTeams(await teamsAt()).map((w) => w.lead);
  for (const f of formersNow()) {
    if (led.indexOf(f.pub) < 0) continue;
    const half = (d) => !!d && now < (Number(d.issued) + Number(d.until)) / 2, st = readServiceState();
    if ((half(formerSeat(f)) && half(Rl.readGrant(f.file))) || now - (formerAsked.get(f.pub) || 0) < SEAT_RENEW_MS || st.by !== "signin") continue; /* plant:rk-former-half */
    formerAsked.set(f.pub, now);
    const key = await keyOpenAt(f.file), open = key ? Object.assign({}, key, await computerHere(), { former: true }) : null; /* plant:rk-former-said */
    if (!open) continue;
    const a = await C.quietCheck(wire.licenceRequest, open, now);
    await C.take(a, await licenceCtx(f.pub, now, f.file));
    const after = await C.afterCheck(await signInIo(), C.providerOf(st.provider), { ok: true, proof: "due" }, st, open, Date.now);
    if (after.answer && after.answer.ok === true && after.state.seatCerts) writeWhole(f.seat, JSON.stringify(after.state.seatCerts, null, 1) + "\n", { mode: OWNER_ONLY });
    if (sameSignIn(st, readServiceState()) && after.state.refreshSealed) writeServiceState(Object.assign({}, readServiceState(), { refreshSealed: after.state.refreshSealed }));
  }
}
/* What the leader's copy carries of it: the former keys that lead a team still, so a computer signed in next can hand those teams over where this one is gone.
   `unsent`: a team handed over is not all sent yet, and the next computer has it to finish, though the replacement has ended here. */
function replaceRows(unsent) {
  const r = replacingNow(), again = readStore().keyAgain, formers = formersNow();
  return Object.assign({}, formers.length ? { formers } : {}, again ? { again } : {}, r && ["copy", "teams", "work", "doors"].indexOf(r.step) >= 0 ? { replacing: { copies: r.copies || {} } } : unsent ? { replacing: { copies: {} } } : {}); /* plant:rk-rows-unsent */
}
/* And what a computer taking the copy does with them: the former keys kept as its own, and the replacement taken up from its teams, which is answered: it
   goes on once the teams and their keys are here too. */
async function replaceBack(pair) {
  const rows = pair.relays || [], S = await signLib(), ud = app.getPath("userData");
  for (const f of pair.formers || []) {
    const led = rows.some((r) => r.lead === f.public || (r.before || []).indexOf(f.public) >= 0); /* plant:rk-formers-before */
    if (f.public === pair.public || !led || formersNow().some((x) => x.pub === f.public)) continue;
    const at = Replace.formerAt(ud, f.public);
    fs.mkdirSync(at.dir, { recursive: true });
    writeWhole(at.file, JSON.stringify(S.osFile(f, vault.seal(f.der)), null, 1) + "\n", { mode: OWNER_ONLY });
    formerKept(f.public, f.spared || {}); /* plant:rk-formers-back */
  }
  const K = await teamStore(), tf = await teamsAt(), known = formersNow().map((f) => f.pub);
  for (const w of K.relayTeams(tf)) {
    const r = rows.find((x) => x.team === w.team);
    if (!r) continue;
    /* A handover this computer had not all sent is in the copy's list where it counts still. */
    if (r.lead && known.indexOf(r.lead) >= 0 && w.lead !== pair.public && w.lead !== r.lead) K.markRelay(tf, w.team, { lead: r.lead, handedBy: "", handedBefore: r.before || [], handedFull: r.full === true, onRelay: r.onRelay || null }); /* plant:rk-back-by */
    if (!r.lead && known.indexOf(w.lead) >= 0) K.markRelay(tf, w.team, { lead: "", handedBefore: [] });
  }
  if (pair.again) storeRows({ keyAgain: Object.assign({}, pair.again, readStore().keyAgain) });
  const copies = pair.replacing && pair.replacing.copies ? pair.replacing.copies : {};
  /* A replacement this computer had begun counts only for the key in place, or for one not in place yet. */
  const own = replacingNow(), past = !!own && own.next !== pair.public && ["others", "keys"].indexOf(own.step) < 0; /* plant:rk-later-own */
  if (pair.replacing && (!own || past) && (await leadPub()) === pair.public && (rows.some((r) => r.lead) || leadStoreLib.WORK_KINDS.some((k) => copies[k]))) {
    replacingKept({ step: "teams", next: pair.public, teams: {}, waits: "", at: Date.now(), copies });
    return true;
  }
  return false;
}
/* What the page shows of the copies: `line` "keyring" where no keyring is open (Linux), "windows-seal" where Windows could not seal, "signin" where
   their keys wait for a sign-in in the browser here, "replaced" where another computer replaced them, which waits for the same, "" otherwise; `teams` "unsent" or "apart" (src/lead-store.cjs standing); `notice` the latest
   new computer the leader's keys were handed to ({system, at}; leadNewComputer), or null; `held` whether both copies hold everything
   this Studio carries. Null before any look in this run. */
async function leadStoreShown() {
  if (!leadStoreMade || readServiceState().by !== "signin") return null;
  const look = leadStoreMade.now(), work = workStoreMade.now(), off = !!work && work.state === "off";
  /* Either copy's reason, so one that waits for a sign-in is said whatever the other meets. */
  const whys = [look, work].filter((x) => x && x.state !== "on").map((x) => x.why);
  const line = whys.indexOf("keyring") >= 0 ? (noKeyring() ? "keyring" : "windows-seal") : whys.indexOf("replaced") >= 0 ? "replaced" : whys.some((w) => w === "browser" || w === "fresh") ? "signin" : "";
  const fresh = leadNewComputer();
  const all = async (s) => { try { return await s.heldAll(); } catch { return false; } };
  const held = (await all(leadStoreMade)) && (off || await all(workStoreMade));
  /* Policy keeps the catalogs here: said only on a Studio that holds a team leader's signing key and leads, or has led, a team here. */
  let stays = false;
  if (off && !policyWaits()) {
    try { const K = await teamStore(), at = await teamsAt(); stays = !!(await leadPub()) && (K.relayTeams(at).length > 0 || K.watchedTeams(at).length > 0); } catch { stays = false; }
  }
  /* The person's other Studios, newest first, and how many there are with this one: no desk is on the roster of the leader's copy. */
  const others = leadStoreMade.running() ? leadStoreMade.others() : [];
  const computers = leadStoreMade.running() && leadStoreMade.keys() ? (leadStoreMade.keys().devices || []).length : 0;
  /* The catalogs too large to travel, by name (src/catalog-travel.cjs bigNames). */
  let big = [];
  try { big = workStoreMade.catalogsBig(); } catch { big = []; }
  return { line, teams: leadStoreMade.standing(), notice: fresh ? { system: fresh.system || "", at: fresh.at } : null, held, stays, big, computers,
    others: others.map((x) => ({ kind: "studio", host: x.host, seen: x.seen })) };
}
/* The latest computer handed the leader's keys that was new to this one within LEAD_STORE_NOTICE_MS, {computer, at, system}, or null; one signed out
   since is left out. `system` is the service's word for its platform, undefined until it was asked. */
function leadNewComputer() {
  const st = leadStoreMade.state(), known = st.known || {}, systems = st.systems || {};
  return (Array.isArray(st.handed) ? st.handed : []).filter((h) => h.computer !== st.self).map((h) => ({ computer: h.computer, at: known[h.computer], system: systems[h.computer] }))
    .filter((h) => h.system !== null && h.at > (st.since || 0) && Date.now() - h.at < LEAD_STORE_NOTICE_MS).sort((a, b) => b.at - a.at)[0] || null; /* plant:lk-trace-new */
}
/* That computer's system asked of the service once, from the list Account shows; null where the list no longer has it. */
async function leadSystemRead() {
  const fresh = leadStoreMade && leadNewComputer();
  if (!fresh || fresh.system !== undefined) return;
  const got = await leadKeysNow().catch(() => null), row = got && got.keys.find((k) => k.key === fresh.computer);
  if (got && got.keys.length) leadSystemKept(fresh.computer, row ? String(row.platform || "") : null);
}
const leadSystemKept = (computer, system) => leadStoreMade.note("systems", Object.assign({}, leadStoreMade.state().systems, { [computer]: system }));
/* WHAT THIS STUDIO TYPED (board 1017's rule 5: "the owner's own Studio remembering what it typed for its list"): each address an owner named
   or a lead invited, by the handle the service answered, kept in typed-addresses.json beside Studio's settings, on this computer only, and
   forgotten once the service no longer lists the handle. The service keeps only a keyed hash; no request carries this file. */
function typedAt() { return path.join(app.getPath("userData"), "typed-addresses.json"); }
function readTyped() {
  try {
    const s = JSON.parse(readOwn(typedAt(), "utf8"));
    const part = (o) => (o && typeof o === "object" && !Array.isArray(o) ? o : {});
    return { lead: part(s && s.lead), desk: part(s && s.desk), coadmin: part(s && s.coadmin) };
  } catch (e) { return unreadAs({ lead: {}, desk: {}, coadmin: {} }, e); }
}
function writeTyped(next) {
  mayWrite(typedAt(), next);
  fs.mkdirSync(path.dirname(typedAt()), { recursive: true });
  writeWhole(typedAt(), JSON.stringify(next, null, 1) + "\n");
}
/** One handle's typed address kept, of `kind` "lead" or "desk"; `R` refusal.mjs. Where it cannot be, the invitation has gone all the same,
 *  and the sentence says so. */
function keepTyped(kind, handle, entry, R) {
  const t = readTyped();
  t[kind] = Object.assign({}, t[kind], { [handle]: entry });
  try { writeTyped(t); } catch (e) { throw e && e.code ? R.refuse("The invitation was sent, but the address was not saved on this computer.") : e; }
}
/** The handles of `kind` the service no longer lists are forgotten (only after a list it answered). */
function pruneTyped(kind, listed) {
  const t = readTyped(), keep = new Set(listed);
  const next = {};
  for (const h of Object.keys(t[kind])) if (keep.has(h)) next[h] = t[kind][h];
  if (Object.keys(next).length !== Object.keys(t[kind]).length) { t[kind] = next; writeTyped(t); }
}
/** A withdrawn invitation's address forgotten. An unread file lists nothing, so nothing is pruned by it. */
function forgetTyped(handle) {
  const t = readTyped();
  if (!unreadOf(t)) pruneTyped("desk", Object.keys(t.desk).filter((x) => x !== handle));
}
/* THE OWNER'S SEATS (decision 15 (b); one seat): a signed-in Studio whose person owns the licence lists the seats from seat/list and frees
   one (seat/free), each by the person's pseudonym on the licence, never a code (board 1017). Anyone else is shown none, and nothing is
   sent for them. The page hands over only the pseudonym; the shell signs. */
async function leadSeatsNow() {
  const st = readServiceState();
  const admin = administersView(st).administers.length > 0;
  if (!(st.by === "admin" && admin) && (st.by !== "signin" || (st.signinOwner !== true && !admin))) return { seats: [] }; /* plant:seats-card */
  if (!admin && !ownerHere(st)) return { seats: [] };
  const open = await leadOpen();
  if (!open) return { seats: [] };
  const C = await licenceClient(), a = await C.seatList(wire.licenceRequest, open, Date.now());
  if (a.ok !== true) return { seats: [], reason: a.reason };
  /* Studio sends no person's code, and none reaches the page or stays here (board 1017): each seat by the pseudonym the service gave, which
     the client keeps and nothing else (src/licence-client.mjs seatList). */
  const seats = a.seats.filter((x) => x.person);
  return Object.assign({ seats, counts: a.counts, orgDesks: a.orgDesks }, adminSeatsOf(a)); /* plant:owner-seats-one */
}
/* What an administrator's seat/list adds, for the page: each pending co-administrator and lapsed address with the address this Studio typed
   for its handle (the service keeps none in the clear), or null where another computer typed it. */
function adminSeatsOf(a) {
  if (!a.as) return {};
  const typed = readTyped().coadmin || {};
  const addr = (h) => (typed[h] && typeof typed[h].address === "string" ? typed[h].address : null);
  return { as: a.as, coadmins: (a.coadmins || []).map((x) => (x.coadmin ? Object.assign({ address: addr(x.coadmin) }, x) : x)),
    lapsed: (a.lapsed || []).map((x) => (x.coadmin ? Object.assign({ address: addr(x.coadmin) }, x) : x)), transfer: a.transfer || null,
    notes: a.notes || [], noOwner: a.noOwner === true, away: a.away || null, request: a.request || null };
}
/* AN ACT ASKED FROM A SHEET OF ANOTHER LICENCE (ownership 7): the page hands the licence its tab showed; where this Studio no longer acts on
   it (chosen elsewhere, or authority over it lost and the next check keeping another), the act is refused and nothing is sent. A call
   that names none ("") is taken as before. */
function shownHolds(R, st, shown) {
  if (shown && shown !== adminLicenceOf(st)) throw R.refuse(licenceSaid("shown-moved")); /* plant:admin-shown-holds */
}
/* THE ADMINISTRATOR'S ACTS ON WHAT WAITS AND WHAT LAPSED, each on the licence the tab shows, each answered with the seats read again: the
   licence chosen on this computer; the owner's cancel of the open transfer; a lapse dismissed on every computer; a pending address withdrawn. */
async function adminAct(R, run, shown) {
  const st = readServiceState();
  if (st.by !== "signin" || !administersView(st).administers.length) throw R.refuse(licenceSaid("refused"));
  shownHolds(R, st, shown);
  const open = await leadReady(R);
  const a = await run(await licenceClient(), open);
  if (!a || a.ok !== true) throw adminNo(R, a);
  return leadSeatsNow();
}
answer("studio:licence-choose", async (e, ref) => guard(async () => {
  const st = readServiceState(), r = String(ref == null ? "" : ref);
  if (!administersView(st).administers.some((x) => x.licence === r)) return administersView(st);
  writeStore(Object.assign({}, readStore(), { adminLicence: r })); /* plant:admin-choose */
  return administersView(readServiceState());
}));
answer("studio:licence-transfer-cancel", async (e, to, shown) => guard(async () => adminAct(await refusal(), (C, open) => C.cancelTransfer(wire.licenceRequest, open, PERSON_ARG(typeof to === "string" ? to : ""), Date.now()), String(shown == null ? "" : shown))));
answer("studio:licence-lapse-dismiss", async (e, lapse, shown) => guard(async () => adminAct(await refusal(), (C, open) => C.dismissLapse(wire.licenceRequest, open, String(lapse == null ? "" : lapse), Date.now()), String(shown == null ? "" : shown))));
answer("studio:licence-coadmin-withdraw", async (e, coadmin, shown) => guard(async () => adminAct(await refusal(), (C, open) => C.withdrawCoadmin(wire.licenceRequest, open, String(coadmin == null ? "" : coadmin), Date.now()), String(shown == null ? "" : shown))));
/* THE ACTS ON ONE PERSON, each on the licence the tab shows and each answered with the seats read again: a co-administrator added by the
   pseudonym seat/list gave or by an address, which this Studio then keeps for the handle the service answers; one removed; ownership
   transferred to one; a person removed from the licence. The page hands over a pseudonym or an address; the shell signs. */
/* Each channel below takes its argument only as a string, where the page's type is seen, and PERSON_ARG then holds it to a pseudonym's shape. */
const PERSON_ARG = (v) => { const p = String(v == null ? "" : v); return /^[0-9a-f]{64}$/.test(p) ? p : ""; };
answer("studio:licence-coadmin-add", async (e, who, shown) => guard(async () => {
  const w = who && typeof who === "object" ? who : {}, person = PERSON_ARG(w.person), address = person ? "" : String(w.address == null ? "" : w.address).trim().slice(0, 254);
  const R = await refusal();
  return adminAct(R, async (C, open) => {
    const a = await C.addCoadmin(wire.licenceRequest, open, person ? { person } : { address }, Date.now());
    if (a && a.ok === true && !person && /^[0-9a-f]{32}$/.test(String(a.coadmin))) keepTyped("coadmin", a.coadmin, { address, at: Date.now() }, R); /* plant:coadmin-add-typed */
    return a;
  }, String(shown == null ? "" : shown));
}));
answer("studio:licence-coadmin-remove", async (e, person, shown) => guard(async () => {
  const went = {};
  const seats = await adminAct(await refusal(), async (C, open) => {
    const a = await C.removeCoadmin(wire.licenceRequest, open, PERSON_ARG(typeof person === "string" ? person : ""), Date.now());
    /* Of those that co-administrator added: `withdrawn`, the addresses nobody had signed in with, gone with them; `standing`, the
       co-administrators who still are. */
    for (const k of ["withdrawn", "standing"]) if (a && Number.isSafeInteger(a[k]) && a[k] > 0) went[k] = a[k];
    return a;
  }, String(shown == null ? "" : shown));
  return Object.keys(went).length ? Object.assign({}, seats, went) : seats;
}));
answer("studio:licence-transfer", async (e, to, shown) => guard(async () => adminAct(await refusal(), (C, open) => C.transferOwner(wire.licenceRequest, open, PERSON_ARG(typeof to === "string" ? to : ""), Date.now()), String(shown == null ? "" : shown))));
/* Take ownership of a licence whose owner was erased: refused "owned", the sentence names who took it first, by name or address, or by neither. */
answer("studio:licence-take", async (e, shown) => guard(async () => {
  const R = await refusal();
  return adminAct(R, async (C, open) => {
    const a = await C.takeOwnership(wire.licenceRequest, open, Date.now());
    const by = a && (a.name || a.address);
    if (a && a.ok !== true && a.reason === "owned") throw by ? R.refuse(licenceSaid("owned"), { PERSON: a.name || a.address }) : R.refuse(licenceSaid("owned-unnamed")); /* plant:take-owned-said */
    return a;
  }, String(shown == null ? "" : shown));
}));
/* The ownership asked for of an owner who does not sign in; the email to the owner goes in this Studio's language. */
answer("studio:licence-owner-request", async (e, shown) => guard(async () => adminAct(await refusal(), (C, open) => C.requestOwnership(wire.licenceRequest, open, recoveryLang(), Date.now()), String(shown == null ? "" : shown))));
/** What came of a request for a licence's ownership (src/licence-client.mjs toldKept), said also after a refused sign-in; `admin` where this person
 *  still administers that licence. */
function toldNow(st) {
  const here = new Set(administersView(st).administers.map((x) => x.licence));
  return (Array.isArray(st.signinTold) ? st.signinTold : []).filter((x) => x && typeof x.note === "string").map((x) => Object.assign({}, x, here.has(x.licence) ? { admin: true } : {}));
}
/* One of those closed on every computer (lapse/dismiss), on the licence it names whichever the tab shows, and forgotten here once the service has it. */
answer("studio:licence-told-close", async (e, note) => guard(async () => {
  const R = await refusal(), st = readServiceState(), x = toldNow(st).find((t) => t.note === note);
  if (!x) return { told: toldNow(st) };
  const a = await (await licenceClient()).dismissLapse(wire.licenceRequest, Object.assign({}, await leadReady(R), { licence: x.licence }), x.note, Date.now());
  if (a.ok !== true) throw adminNo(R, a);
  const now = readServiceState();
  if (Array.isArray(now.signinTold)) writeServiceState(Object.assign({}, now, { signinTold: now.signinTold.filter((t) => t && t.note !== x.note) }));
  return { told: toldNow(readServiceState()) };
}));
/** Whether a sealed refresh token is kept for this sign-in; the page is told the yes or no alone, and Sign out everywhere goes by the same
 *  answer, so the line that a browser sign-in comes first is shown exactly where one will. */
const signinKeptHere = (st) => (st.by === "signin" || st.by === "admin") && typeof st.refreshSealed === "string" && st.refreshSealed !== "";
/** Whether the licence the tab shows is one this person administers as its directory's administrator. */
function directoryShown(st) {
  const L = adminLicenceOf(st);
  return administersView(st).administers.some((x) => x.licence === L && x.role === "directory");
}
/* By the kept refresh token, with no browser, the rotation kept; else one browser sign-in, one at a time as every sign-in, nothing of it kept.
   A kept token that is dead (its seal does not open, or the provider refuses it for good) is dropped, and the same press goes the browser's
   way, so no later press meets it again. A scope the provider will not give silently goes the browser's way for this act alone, the seal
   kept for the ordinary renewal. `send` (C, open, ask, now, fresh) is the act sent by the administrator's tokens; its answer comes back as
   {answer, browser}. */
async function directorySignOut(e, R, st, person, send) {
  const C = await licenceClient(), provider = C.providerOf(String(st.provider || ""));
  if (!provider || !person) throw R.refuse(licenceSaid("refused"));
  const open = await leadReady(R);
  let r = null;
  if (signinKeptHere(st)) { /* plant:directory-kept-same */
    r = await C.signOutDirectory(await signInIo(), provider, open, st.refreshSealed, person, Date.now, (ask, now, fresh) => send(C, open, ask, now, fresh));
    const now = readServiceState();
    if (r && r.dead === true) {
      if (sameSignIn(st, now) && now.refreshSealed === st.refreshSealed) { const next = Object.assign({}, now); delete next.refreshSealed; writeServiceState(next); } /* plant:directory-dead-dropped */
      r = null;
    } else if (r && r.browser === true) r = null; /* plant:directory-browser-kept */
    else if (r && r.refreshSealed && r.refreshSealed !== st.refreshSealed && sameSignIn(st, now)) writeServiceState(Object.assign({}, now, { refreshSealed: r.refreshSealed }));
  }
  if (!r) { /* plant:directory-dead-browser */
    if (signInRun) throw R.refuse(licenceSaid("refused"));
    const io = await signInIo(e.sender);
    try { signInRun = C.signOutDirectoryFlow(io, provider, open, person, Date.now, (ask, now, fresh) => send(C, open, ask, now, fresh)); r = await signInRun; }
    finally { signInRun = null; signInLoop = null; signInOpened = ""; }
    return { answer: r && r.answer, browser: true };
  }
  return { answer: r && r.answer, browser: false };
}
/* SEVERAL PEOPLE AT ONCE (the Administration tab): one part of an act, "release", "remove" or "signout", on at most ORG_PARTS[act] people of
   the licence the page names, which must be the one shown, else nothing is sent. On a licence of the directory's seats, signing out alone,
   by its administrator's tokens as directorySignOut fetches them. A part with no answer is sent once more at once (those done answer
   "already"), never later, since someone added back meanwhile would go again, and never where a browser sign-in gave the tokens; still none
   is {unknown: true}. Else {people, counts, reread}, reread where a team leader was released or removed, and always after a second send,
   whose "already" hides what the first one did; a refusal as every act's. */
const NO_ANSWER = new Set(["unreached", "fault"]), PEOPLE_ACTS = new Set(["release", "remove", "signout"]);
answer("studio:licence-people-act", async (e, act, persons, shown) => guard(async () => {
  const R = await refusal(), st = readServiceState(), A = String(act == null ? "" : act), S = String(shown == null ? "" : shown);
  const list = Array.isArray(persons) ? persons.map((p) => PERSON_ARG(typeof p === "string" ? p : "")) : [];
  if (!PEOPLE_ACTS.has(A) || !list.length || list.length > ORG_PARTS[A] || list.some((p) => !p) || new Set(list).size !== list.length)
    throw R.refuse(licenceSaid("refused"));
  if (A === "release") await notManaged(R);
  if (!S) throw R.refuse(licenceSaid("shown-moved"));
  shownHolds(R, st, S);
  const dir = directoryShown(st);
  if (dir ? A !== "signout" : !adminHere(st)) throw R.refuse(licenceSaid("refused"));
  const send = (C, open, ask, now, fresh) => C.peopleAct(ask, open, A, list, now, fresh);
  const once = async () => {
    if (dir) return directorySignOut(e, R, st, list, send);
    const C = await licenceClient(), open = await leadReady(R);
    return { answer: await send(C, open, wire.licenceRequest, Date.now()), browser: false };
  };
  let r = await once(), again = false;
  if (r.answer && r.answer.ok !== true && NO_ANSWER.has(r.answer.reason) && !r.browser) { r = await once(); again = true; }
  const a = r.answer;
  if (!a || (a.ok !== true && NO_ANSWER.has(a.reason))) return { unknown: true };
  if (a.ok !== true) throw adminNo(R, a); /* plant:directory-said */
  /* A freed key is named in the next grant, which reaches the relay only through a check: asked now, not awaited. */
  if (A === "release") licenceOnce(true); /* plant:free-check-now */
  return { people: a.people, counts: a.seats, reread: again || a.led === true };
}));
/* TEAM LEADERS FROM THE ADMINISTRATION TAB, each on the licence the page names, which must be the one shown, else nothing is sent; each
   answers {ok} (Change team leader {ok, order}) or a refusal as every act's, and the page reads the organisation again. Making and removing a
   team leader are the owner's and a co-administrator's; a directory decides its own ("managed"). Change team leader goes with `make` only
   where the page says the person is not a team leader yet (it then says the press makes them one), so a page read before someone stopped
   leading is answered "not-leader" and makes nobody; "-" puts a waiting change back. On a licence of the directory's seats, Change
   team leader and a dismissal go by its administrator's tokens, as directorySignOut fetches them. */
const TEAM_ARG = (v) => { const t = String(v == null ? "" : v); return /^t-[0-9a-f]{16}$/.test(t) ? t : ""; };
async function orgLeaderAct(e, shown, key, token) {
  const R = await refusal(), st = readServiceState(), S = String(shown == null ? "" : shown);
  if (!S) throw R.refuse(licenceSaid("shown-moved"));
  shownHolds(R, st, S);
  let a = null;
  if (directoryShown(st)) {
    if (!token) throw R.refuse(licenceSaid("managed"));
    a = (await directorySignOut(e, R, st, true, token)).answer;
  } else {
    if (!adminHere(st)) throw R.refuse(licenceSaid("refused"));
    a = await key(await licenceClient(), await leadReady(R));
  }
  if (!a || a.ok !== true) throw adminNo(R, a);
  return a;
}
answer("studio:licence-lead-make", async (e, person, shown) => guard(async () => {
  const P = PERSON_ARG(typeof person === "string" ? person : "");
  await orgLeaderAct(e, shown, (C, open) => C.makeLead(wire.licenceRequest, open, P, Date.now()));
  return { ok: true };
}));
answer("studio:licence-lead-stop", async (e, person, shown) => guard(async () => {
  const P = PERSON_ARG(typeof person === "string" ? person : "");
  await orgLeaderAct(e, shown, (C, open) => C.stopLead(wire.licenceRequest, open, P, Date.now()));
  return { ok: true };
}));
answer("studio:licence-org-leader", async (e, team, to, shown, make) => guard(async () => {
  const id = TEAM_ARG(typeof team === "string" ? team : ""), p = to === "-" ? "-" : PERSON_ARG(typeof to === "string" ? to : ""), making = make === true && p !== "-";
  if (!id || !p) throw (await refusal()).refuse(licenceSaid("refused"));
  const a = await orgLeaderAct(e, shown,
    (C, open) => (making ? C.teamLeaderMaking(wire.licenceRequest, open, id, p, Date.now()) : C.teamLeader(wire.licenceRequest, open, id, p, Date.now())),
    (C, open, ask, now, fresh) => C.teamLeaderByToken(ask, open, id, p, now, fresh));
  moveReadAt = 0;
  try { await moveRead(); } catch { /* the book follows at the next read */ }
  return { ok: true, order: typeof a.order === "string" ? a.order : null };
}));
answer("studio:licence-team-dismiss", async (e, team, shown) => guard(async () => {
  const id = TEAM_ARG(typeof team === "string" ? team : "");
  if (!id) throw (await refusal()).refuse(licenceSaid("refused"));
  await orgLeaderAct(e, shown, (C, open) => C.dismissTeamLapse(wire.licenceRequest, open, id, Date.now()),
    (C, open, ask, now, fresh) => C.dismissTeamLapse(ask, open, id, now, fresh));
  return { ok: true };
}));
/* THE MEMBERS OF A LEADER'S TEAM, BY AN ADMINISTRATOR: one part of an act, "add" (to `team`), "move" (from `team` to `into`), "off" or
   "withdraw", on at most ORG_PARTS.people people of the licence the page names, which must be the one shown, else nothing is sent. Each is an
   order the service keeps and the team leader's Studio completes. Asked as studio:licence-people-act asks, once more where no answer came
   (a repeat answers "already"), and on a licence of the directory's seats by its administrator's tokens. {people} or {unknown: true}, else a
   refusal as every act's. */
const TEAM_PEOPLE_ACTS = new Set(["add", "move", "off", "withdraw"]);
answer("studio:licence-team-people", async (e, act, team, into, persons, shown) => guard(async () => {
  const R = await refusal(), st = readServiceState(), A = String(act == null ? "" : act), S = String(shown == null ? "" : shown);
  const id = TEAM_ARG(typeof team === "string" ? team : ""), to = TEAM_ARG(typeof into === "string" ? into : "");
  const list = Array.isArray(persons) ? persons.map((x) => PERSON_ARG(typeof x === "string" ? x : "")) : [];
  if (!TEAM_PEOPLE_ACTS.has(A) || !id || (A === "move") !== (to !== "") || to === id || !list.length || list.length > ORG_PARTS.people || list.some((p) => !p) || new Set(list).size !== list.length)
    throw R.refuse(licenceSaid("refused"));
  if (!S) throw R.refuse(licenceSaid("shown-moved"));
  shownHolds(R, st, S);
  const dir = directoryShown(st);
  if (!dir && !adminHere(st)) throw R.refuse(licenceSaid("refused"));
  const send = (C, open, ask, now, fresh) => C.teamPeople(ask, open, A, id, to || undefined, list, now, fresh);
  const once = async () => {
    if (dir) return directorySignOut(e, R, st, list, send);
    const C = await licenceClient(), open = await leadReady(R);
    return { answer: await send(C, open, wire.licenceRequest, Date.now()), browser: false };
  };
  let r = await once();
  if (r.answer && r.answer.ok !== true && NO_ANSWER.has(r.answer.reason) && !r.browser) r = await once();
  const a = r.answer;
  if (!a || (a.ok !== true && NO_ANSWER.has(a.reason))) return { unknown: true };
  if (a.ok !== true) throw adminNo(R, a);
  return { people: a.people };
}));
/* A NAMED LEAD'S OWN TEAM (a team is its lead's own; decision 47): for a signed-in lead who does not own the licence, from seat/list,
   whether the owner holds a lead seat, this lead's team's seated desks and the licence's desk seats in use; the owner, and a
   Studio not signed in, are answered nothing and nothing is sent for them. */
answer("studio:licence-team", async () => guard(async () => {
  const st = readServiceState();
  if (st.by !== "signin" || st.signinOwner === true || st.signinAskOwner === true) return { team: undefined };
  const open = await leadOpen();
  if (!open) return { team: undefined };
  const a = await (await licenceClient()).seatList(wire.licenceRequest, open, Date.now());
  if (a.ok !== true) return { team: undefined, reason: a.reason };
  const mine = a.seats.find((x) => x.you), owner = a.seats.find((x) => x.owner === true);
  return { team: mine && Number.isInteger(mine.team) ? mine.team : null, owner: !!owner, desks: a.desks || null };
}));
/* THE OWNER'S SWITCH, set from Account or answered once when the paid licence first reaches its owner (decision 47's addition):
   `on` true seats colleagues' desks by the organisation. Sent only where it differs from what the service last said; either way this
   Studio does not ask again for this licence (orgDesksAsked, by the licence's reference). */
answer("studio:licence-switch", async (e, on) => guard(async () => {
  const R = await refusal(), C = await licenceClient(), st = readServiceState();
  if (st.by !== "signin" || st.signinOwner !== true || typeof on !== "boolean") throw R.refuse(licenceSaid("switch-owner"));
  let orgDesks = typeof st.orgDesks === "boolean" ? st.orgDesks : null;
  if (orgDesks !== on) {
    /* Account's switch is the owner's own licence, whichever one the Administration tab shows (ownership 8). */
    const open = Object.assign({}, await leadReady(R), ownedLicence(st)); /* plant:switch-owned */
    const a = await C.setOrgDesks(wire.licenceRequest, open, on, Date.now());
    if (!a || a.ok !== true) throw adminNo(R, a && a.reason === "no-seat" ? { reason: "switch-owner" } : a);
    orgDesks = a.orgDesks === true;
  }
  const now = readServiceState();
  writeServiceState(Object.assign({}, now, { orgDesks }, now.licenceRef ? { orgDesksAsked: now.licenceRef } : {}));
  return Object.assign(await licenceNow(), { seatsNow: await leadSeatsNow() });
}));
answer("studio:licence-seats", async () => guard(async () => leadSeatsNow()));
/* A CHECK BEGUN BEFORE A CHOICE MADE HERE may carry the answer from before it, so what it leaves keeps the choice: `at` is statsChosen as it began. */
let statsChosen = 0;
function chosenKept(state, at) {
  return at === statsChosen ? state : Object.assign({}, state, { statsPeople: readServiceState().statsPeople }); /* plant:stats-chosen */
}
/* WHOSE FIGURES TEAM LEADERS SEE (licence/set), on the licence the Administration tab shows: by the owner, a trial's too, a co-administrator
   or the directory's administrator, who may do so on a managed computer. Kept at once only where this person's seat is on that licence. */
answer("studio:licence-stats-people", async (e, on, shown) => guard(async () => {
  const R = await refusal(), C = await licenceClient(), was = readServiceState();
  if (typeof on !== "boolean" || !(adminHere(was) || directoryShown(was))) throw R.refuse(licenceSaid("refused")); /* plant:stats-directory-shell */
  shownHolds(R, was, String(shown == null ? "" : shown));
  const open = await leadReady(R);
  const a = await C.setStatsPeople(wire.licenceRequest, open, on, Date.now());
  if (!a || a.ok !== true) throw adminNo(R, a);
  const st = readServiceState();
  if (!open.licence || open.licence === st.licenceRef) { statsChosen += 1; writeServiceState(Object.assign({}, st, { statsPeople: on })); } /* plant:stats-own */
  return { statsPeople: on, lic: await licenceNow() };
}));
/* THE OWNER'S OTHER DOMAINS an invitation may be emailed to, as typed with commas, set on the licence the Administration tab shows. */
answer("studio:licence-invite-domains", async (e, typed, shown) => guard(async () => {
  const R = await refusal(), list = String(typed == null ? "" : typed).slice(0, 4000).split(/[\s,;]+/).map((d) => d.replace(/^@/, "").toLowerCase()).filter(Boolean);
  const domains = [...new Set(list)];
  if (domains.length > 50 || !domains.every((d) => /^(?=.{1,253}$)(?:[\p{L}\p{N}](?:[\p{L}\p{N}-]{0,61}[\p{L}\p{N}])?\.)+[\p{L}\p{N}-]{2,63}$/u.test(d))) throw R.refuse(licenceSaid("invite-domains-form"));
  await adminAct(R, async (C, open) => {
    const a = await C.setInviteDomains(wire.licenceRequest, open, domains, Date.now());
    if (a && a.ok !== true && a.reason === "public-domain" && a.domain) throw R.refuse(licenceSaid("public-domain"), { DOMAIN: a.domain });
    return a;
  }, String(shown == null ? "" : shown));
  return { inviteDomains: domains };
}));
/* THE ORGANISATION FOR THE ADMINISTRATION TAB (org/teams, org/people), for whoever administers the licence the tab shows, the directory's
   administrator included: its teams with the frame, and its people, each read whole or answered {reason}, never a list shown short. The
   frame adds the licence it was read for, how many people one act sends at a time (ORG_PARTS), how many one act may name at most where a
   directory administrator's sign-in is not kept here (each part then asks the browser), whether it is kept, and the address this Studio
   typed for a pending co-administrator. Anyone else is answered "refused" and nothing is sent. */
const ORG_PARTS = Object.freeze({ release: 50, remove: 25, signout: 50, people: 50 });
async function orgOpen() {
  const st = readServiceState();
  if (!adminHere(st) && !directoryShown(st)) return { st, open: null }; /* plant:org-directory */
  return { st, open: await leadOpen() };
}
answer("studio:licence-org", async () => guard(async () => {
  const { st, open } = await orgOpen();
  if (!open) { orgUnheld(); return { reason: "refused" }; }
  const a = await (await licenceClient()).orgTeams(wire.licenceRequest, open, Date.now());
  if (a.ok !== true) return { reason: a.reason || "unreached" };
  const kept = signinKeptHere(st), dir = directoryShown(st);
  return { org: Object.assign({}, a.org, adminSeatsOf(a.org), { licence: adminLicenceOf(st), parts: ORG_PARTS, most: dir && !kept ? ORG_PARTS.signout : null,
    signinKept: kept }) };
}));
answer("studio:licence-people", async () => guard(async () => {
  const { open } = await orgOpen();
  if (!open) { orgUnheld(); return { reason: "refused" }; }
  const a = await (await licenceClient()).orgPeople(wire.licenceRequest, open, Date.now());
  listAnswered("org", a, a.people);
  return a.ok === true ? { people: a.people } : { reason: a.reason || "unreached" };
}));
/* The pictures of the people the page's list of `view` shows, by person, as data addresses. */
answer("studio:people-pictures", async (e, view, had) => guard(async () => peopleFetch(view === "org" ? "org" : "team", had)));
/* SIGNED IN ON (Account): the computers this account is signed in on, as the service lists the person's keys (keys/list), this one
   marked; each by the handle the service gave, with its platform and dates and no computer's name. Not signed in here: none. */
async function leadKeysNow() {
  const st = readServiceState();
  if (st.by !== "signin") return { keys: [] };
  const open = await leadOpen();
  if (!open) return { keys: [] };
  const a = await (await licenceClient()).keysList(wire.licenceRequest, open, Date.now());
  return a.ok === true ? { keys: a.keys } : { keys: [], reason: String(a.reason || "") }; /* plant:keys-shell-list */
}
answer("studio:licence-keys", async () => guard(async () => leadKeysNow()));
/* Another computer signed out: a fresh sign-in in the browser with the provider this Studio signed in with, whose token goes to
   keys/end alone (src/licence-client.mjs keyEndFlow), so a key that is still proved cannot sign the person's other computers out
   without the person. This computer's own is Sign out (studio:licence-signout). One sign-in at a time, as signInAsked. */
/** Why another computer was not signed out, for its row: a sign-in's own reason in its own sentence, no answer or another as not confirmed. Null for a
 *  cancel, which says nothing, and where a fresh sign-in is what is missing, which the page says ("fresh", "signin", or one under way, "busy"). */
async function keyEndSaid(reason) {
  if (!reason || ["signin-cancelled", "fresh", "signin", "busy"].includes(reason)) return null;
  const own = reason === "token" ? "signin-token" : reason;
  const say = own.startsWith("signin-") && LICENCE_SAID[own] || LICENCE_SAID["end-unconfirmed"];
  return Object.assign({}, (await refusal()).refuse(say).said, { why: reason });
}
answer("studio:licence-key-end", async (e, key) => guard(async () => {
  const C = await licenceClient(), st = readServiceState();
  const handle = String(key == null ? "" : key);
  const provider = st.by === "signin" ? C.providerOf(String(st.provider || "")) : null;
  const open = provider && /^[0-9a-f]{32}$/.test(handle) && !signInRun ? await leadOpen() : null; /* plant:keys-shell-end-shape */
  if (!open) return Object.assign(await leadKeysNow(), { ended: false, endReason: signInRun ? "busy" : "signin" });
  const io = await signInIo(e.sender);
  let r = null;
  try { signInRun = C.keyEndFlow(io, provider, open, handle, Date.now); r = await signInRun; }
  finally { signInRun = null; signInLoop = null; signInOpened = ""; }
  const a = r && r.answer ? r.answer : { ok: false, reason: "signin" };
  if (a.ok === true && a.ended === true && leadStoreMade) leadSystemKept(handle, null);
  const reason = a.ok === true ? "" : String(a.reason || "unreached");
  return Object.assign(await leadKeysNow(), { ended: a.ok === true && a.ended === true, endReason: reason, endSaid: await keyEndSaid(reason) });
}));
/* A DESK'S SEAT, AS ITS LEAD SEES IT (board 980; src/desk-seat.mjs). The desk signs its person in to the licence service itself
   and writes the seat certificate it is given; this Studio sends nothing for it. Only a lead that signed in reads any of this: its
   hint goes into each invitation and the team file, and at each look of the watch whose folder moved, every roster desk's
   seat.json is checked (the thread's seatProofs) against this Studio's licence reference and the roster's key, and the Desks
   screen says which desks are seated. Free seat frees one at the service by seat/free. A desk is never removed or re-keyed for any
   of it: a removal gives the whole team a new key. The book is desk-seats.json beside Studio's settings, the service's
   pseudonyms, codes and times only, never a token or a name. */
const deskSeatLib = lazy("desk-seat.mjs");
function seatBooksAt() { return path.join(app.getPath("userData"), "desk-seats.json"); }
function readSeatBooks() {
  try { const s = JSON.parse(readOwn(seatBooksAt(), "utf8")); return s && typeof s === "object" && !Array.isArray(s) ? bookCodesOut(s) : {}; }
  catch (e) { return unreadAs({}, e); }
}
/** Every team's book as read, with the code an older Studio kept on each desk's entry taken out: the book holds the person's pseudonym
 *  and never their code, so Studio keeps and sends no person's code (board 1017). Pure; sliced by tests/desk-seats.mjs ds23. */
function bookCodesOut(all) {
  const out = {};
  for (const team of Object.keys(all)) {
    const book = all[team];
    if (!book || typeof book !== "object" || !book.desks || typeof book.desks !== "object") { out[team] = book; continue; }
    const desks = {};
    for (const d of Object.keys(book.desks)) {
      const e = book.desks[d];
      if (!e || typeof e !== "object" || !("code" in e)) { desks[d] = e; continue; }
      const kept = Object.assign({}, e);
      delete kept.code; /* plant:cr-book-read */
      desks[d] = kept;
    }
    out[team] = Object.assign({}, book, { desks });
  }
  return out;
}
function writeSeatBooks(next) {
  mayWrite(seatBooksAt(), next);
  fs.mkdirSync(path.dirname(seatBooksAt()), { recursive: true });
  writeWhole(seatBooksAt(), JSON.stringify(next, null, 1) + "\n");
}
/** The hint this Studio's desks are given: its sign-in's provider, admitting its own organisation, or null where it did not sign in. */
async function signinHintNow() {
  const st = readServiceState();
  if (st.by !== "signin" || typeof st.signinOrg !== "string" || !st.signinOrg) return null; /* plant:s3-hint-floor */
  const C = await licenceClient(), D = await deskSeatLib();
  return D.hintFor(C.providerOf(st.provider), st.signinOrg);
}
/** The licence reference a desk's certificate must name: the one this Studio's sign-in answers carried (keepWho), else "". */
function seatRefNow() {
  const st = readServiceState();
  return st.by === "signin" && typeof st.licenceRef === "string" && /^[0-9a-f]{32}$/.test(st.licenceRef) ? st.licenceRef : "";
}
/* WHO EACH COMPUTER'S PERSON IS, BY THEIR FULL NAME: the lead's list names a person (peopleHeard, at each read of it) and the seat book says
   whose a desk is, and the two are matched here alone. The names stay in memory on this side; what keeps them is the team's own file
   (namesPass), which every screen and every member reads. */
const peopleNamed = new Map(), peopleAddressed = new Map();
function peopleHeard(people) {
  for (const p of Array.isArray(people) ? people : []) {
    if (!p || typeof p.person !== "string") continue;
    const name = fullName(p.name);
    if (name) peopleNamed.set(p.person, name); else peopleNamed.delete(p.person);
    if (typeof p.address === "string" && p.address) peopleAddressed.set(p.person, p.address); else peopleAddressed.delete(p.person);
  }
}
/** The full name of each desk's person on team `teamId`, {desk id: name}; a desk whose person or name is not known is left out, and every
 *  desk where no one is signed in. */
function fullNamesOf(teamId) {
  if (!seatRefNow()) return {};
  const books = readSeatBooks(), book = books[teamId], out = {};
  for (const d of Object.keys((book && book.desks) || {}).sort()) {
    const name = peopleNamed.get(personOfDesk(teamId, d, books));
    if (name) out[d] = name;
  }
  return out;
}
/* The names this Studio last put in each team's file. A name changed at the service is written over the one kept; with none changed here,
   a file another of the lead's computers wrote is only filled in, so two that heard different names never write over each other in turn. */
const namesPut = new Map();
/* Not while the keys are being replaced, nor for a team a former key still leads: the names wait for the look after. */
const namesWait = () => !!asLead.getStore() || !!replacingNow();
function namesDue(teamId) {
  const now = JSON.stringify(fullNamesOf(teamId));
  return now !== "{}" && !namesWait() && now !== namesPut.get(teamId);
}
async function namesPass(t, secret) {
  const names = fullNamesOf(t.team), now = JSON.stringify(names);
  if (now === "{}") return;
  const keyAt = await keyFileNow(), teamKeys = (await teamsNow()).teamKeys;
  if (namesWait()) return;
  const r = await thread.call("keepNames", t.folder, keyAt, secret, withHere({ names, fill: namesPut.get(t.team) === now, teamKeys }));
  namesPut.set(t.team, now);
  if (r && r.written && theWindow && !theWindow.isDestroyed()) theWindow.webContents.send("studio:team-moved", t.folder);
}
/** One team's desks' seats at the watch: `t` the watched team, `secret` the signing key's. */
async function seatPass(t, secret) {
  const hint = await signinHintNow(), ref = seatRefNow();
  const r = await thread.call("seatProofs", t.folder, await keyFileNow(), secret,
    withHere({ hint, ref, revoked: await revokedKeysNow(), teamKeys: (await teamsNow()).teamKeys }));
  if (!ref || !r || !r.team) return; /* plant:s3-pass-floor */
  const D = await deskSeatLib();
  const books = readSeatBooks(), id = r.team.id;
  const book = D.seatBook(books[id], r.opened, Date.now());
  if (JSON.stringify(books[id] || null) !== JSON.stringify(book)) writeSeatBooks(Object.assign({}, books, { [id]: book }));
  await namesPass(t, secret);
}
/** Where each desk of team `teamId` stands with its seat, for the Desks screen: {desk id: state}, and whether the lead signed in. */
async function seatsShown(teamId) {
  const st = readServiceState(), book = readSeatBooks()[teamId];
  const out = {};
  const desks = book && book.desks && typeof book.desks === "object" ? book.desks : {};
  /* ONE ROW A PERSON on the Team page: each desk is handed the pseudonym its certificate last named (personOfDesk), the one the lead's
     list of people already names a person by, so the page groups a person's computers into one row; and, where this Studio's admission
     of that person to this team is kept with a time (team-people.json, via admit or join), when they joined. A desk whose person the
     book does not know carries neither and stands as its own row. */
  const all = readTeamPeople(), here = all[teamId] && typeof all[teamId] === "object" ? all[teamId] : {}, books = { [teamId]: book };
  for (const d of Object.keys(desks)) if (desks[d] && typeof desks[d].state === "string") {
    out[d] = { state: desks[d].state, held: !!desks[d].seat };
    const who = personOfDesk(teamId, d, books), kept = who && here[who] && typeof here[who] === "object" ? here[who] : null;
    if (who) out[d].person = who; /* plant:tp-person-shown */
    if (kept && Number.isFinite(kept.at)) out[d].joined = kept.at;
  }
  /* Whether a person's row leads to their figures. */
  return { signedIn: st.by === "signin", desks: out, statsPeople: statsPeopleNow() };
}
/* FREE SEAT LEFT STUDIO (the owner's ruling: "remove"): a desk's seat is released by Remove, or by itself after
   the wait; the lead seats' own Free in Account (studio:licence-seat-free) is another act and stays. */
/* THE LEAD'S LIST OF PEOPLE WHO SIGNED IN, AND ADMITTING ONE (board 980; the product designer's handoff, section 6; night decision
   20 (c)). A signed-in lead is shown, on a team's screen, the people of its licence's organisations whose desk signed in (person/list),
   by pseudonym and day, and admits one from the list by that pseudonym, never a code (person/admit; board 1017). The admission is recorded here as the
   person's per-licence pseudonym under the team, in team-people.json beside Studio's settings, which the watch reads (src/studio.mjs
   watchAdmit) to let in, with nobody acting, a desk whose certificate names that person, its first desk included. The page hands over
   a pseudonym alone; no request carries a name. */
function teamPeopleAt() { return path.join(app.getPath("userData"), "team-people.json"); }
function readTeamPeople() {
  try { const s = JSON.parse(readOwn(teamPeopleAt(), "utf8")); return s && typeof s === "object" && !Array.isArray(s) ? s : {}; }
  catch (e) { return unreadAs({}, e); }
}
/** The people of the teams written whole, `next` made from readTeamPeople's reading. */
function writeTeamPeople(next) {
  mayWrite(teamPeopleAt(), next);
  fs.mkdirSync(path.dirname(teamPeopleAt()), { recursive: true });
  writeWhole(teamPeopleAt(), JSON.stringify(next, null, 1) + "\n");
}
/** The person desk `deskId` of team `teamId` belongs to, as the seat book `books` (or the one on disk) last heard it, or "". A seat
 *  freed, or a certificate run out, holds no `seat`; the person is still known by `freed` or `last`. */
function personOfDesk(teamId, deskId, books) {
  const book = (books || readSeatBooks())[teamId], entry = book && book.desks ? book.desks[deskId] : null;
  const who = entry ? entry.seat || (entry.freed && entry.freed.seat) || entry.last || "" : "";
  return /^[0-9a-f]{64}$/.test(who) ? who : "";
}
/** The person `id` names on team `teamId`: a desk's, or the pseudonym itself, as a row with no computer is named. */
const PERSON_ID = /^[0-9a-f]{64}$/;
function personNamed(teamId, id, books) { return PERSON_ID.test(id) ? id : personOfDesk(teamId, id, books); }
/** The other desks of team `teamId` the seat book names for desk `deskId`'s person, the person's other computers there. */
function desksOfPerson(teamId, deskId) {
  const books = readSeatBooks(), who = personOfDesk(teamId, deskId, books), book = books[teamId];
  if (!who || !book || !book.desks || typeof book.desks !== "object") return [];
  return Object.keys(book.desks).filter((d) => d !== deskId && personOfDesk(teamId, d, books) === who);
}
/** The ids of the teams this Studio leads or watches, folder and relay alike, as its teams file holds them. */
async function heldTeamIds() {
  const K = await teamStore(), at = await teamsAt();
  K.teamsReadable(at); /* unread, it would name no other team, and a person's seat would be withdrawn */
  return new Set(K.watchedTeams(at).map((t) => t.team).concat(K.relayTeams(at).map((t) => t.team)));
}
/** Whether `person` is in one of this lead's teams other than `teamId` (decision 27 (a)): admitted there and not
 *  marked removed, or named by a desk of that team's seat book. */
function inOtherTeams(person, teamId, held, people, books) {
  for (const id of held) {
    if (id === teamId) continue;
    const e = people[id] && typeof people[id] === "object" ? people[id][person] : null;
    /* A Join no read naming that team has confirmed since (src/desk-seat.mjs joinedPeople's `unsure`) is no team they are still in (the test
       architect's read of ff35a9e5, finding 5). */
    if (e && typeof e === "object" && !Number.isFinite(e.removed) && !(e.via === "join" && e.unsure === true)) return true; /* plant:jd-shell-unsure */
    const desks = books[id] && books[id].desks && typeof books[id].desks === "object" ? books[id].desks : {};
    if (Object.keys(desks).some((d) => personOfDesk(id, d, books) === person)) return true;
  }
  return false;
}
/** Whether this Studio admitted `person` to any of its teams, so the service holds an admission of theirs that is this lead's own
 *  (person/admit, decision 27 (a)): an entry by pseudonym (`via` "admit"), one an earlier Studio wrote by code, or a Join. */
function admittedHere(person, people) {
  /* A person kept from the lead's list as seated by their own Join (board 1017) is this lead's admission too: their Remove withdraws it. */
  return Object.values(people).some((m) => m && typeof m === "object" && m[person] && (typeof m[person].code === "string" || m[person].via === "admit" || m[person].via === "join")); /* plant:jd-shell-here */
}
/** What Remove of each roster desk of team `teamId` will do, for the confirmation (decision 27; the page's teamCoverHtml): the
 *  computers of the desk's person on this team (`roster`, the ids on it now), whether this lead's admission of them goes
 *  ("licence"), stays as they are in another of this lead's teams ("kept"), or is not this lead's at all ("team"), and whether
 *  they hold a lead seat on the licence, by their pseudonym on it. A desk whose person the book does not know has no entry. `persons` are those on the
 *  team with no computer on it, answered by pseudonym. */
async function removalShown(teamId, roster, persons) {
  const books = readSeatBooks(), people = readTeamPeople(), held = await heldTeamIds();
  /* On a relay team a person still in another team is taken off this one at the service (forgetAdmitted's `unplace`), and the words say so
     before the press (the condition 2 on person/withdraw's team, 2026-11-22). */
  const relay = !!(await relayIdOf(teamId));
  const ids = new Set((Array.isArray(roster) ? roster : []).map((m) => m && m.id).filter(Boolean));
  const out = {};
  let leads, admins;
  for (const d of [...ids, ...(persons || [])]) {
    const who = personNamed(teamId, d, books);
    if (!who) continue;
    const computers = [...ids].filter((x) => personOfDesk(teamId, x, books) === who).length;
    const mine = admittedHere(who, people);
    const scope = !mine ? "team" : inOtherTeams(who, teamId, held, people, books) ? "kept" : "licence";
    if (leads === undefined) { leads = await leadPersonsNow(false); admins = leads ? leadPersonsKept.admins || new Set() : null; }
    /* The page is told only whether the person holds a lead seat, and whether they are a co-administrator, found by the pseudonym their
       desk's certificate names (board 1017). */
    out[d] = Object.assign({ computers, scope, lead: leads ? leads.has(who) : null, admin: admins ? admins.has(who) : null }, /* plant:rm-shell-admin */
      scope === "kept" && relay ? { unplace: true } : {}); /* plant:jd-shell-says-unplace */
  }
  return out;
}
/* WHO HOLDS ANOTHER LEAD SEAT ON THE LICENCE, by their pseudonym on it (seat/list; the owner is answered in full, another lead each seat's
   pseudonym and which is theirs, never a code: board 1017), the pseudonym a desk's certificate on the licence names its person by too:
   decision 29 (b), the words: "A lead who is not the owner cannot remove another lead, from the team or the licence".
   Kept for LEAD_CODES_MS, so a look at the Desks screen asks once in a while; `fresh` asks now, as Remove's press does. A service
   not reached leaves what was last heard, and null where nothing was: then nobody is known to be a lead. */
const LEAD_CODES_MS = 5 * 60000;
let leadPersonsKept = { at: 0, persons: null };
async function leadPersonsNow(fresh) {
  if (readServiceState().by !== "signin") return null;
  if (!fresh && leadPersonsKept.persons && Date.now() - leadPersonsKept.at < LEAD_CODES_MS) return leadPersonsKept.persons;
  const open = await leadOpen();
  if (!open) return leadPersonsKept.persons;
  let a = null;
  try { a = await (await licenceClient()).seatList(wire.licenceRequest, open, Date.now()); } catch { a = null; }
  if (!a || a.ok !== true) return leadPersonsKept.persons;
  /* A lead is a seat seat/list marks a leader: an administrator's list names every seat, and a co-administrator leading no team is no lead;
     the co-administrators kept apart. */
  leadPersonsKept = { at: Date.now(), persons: new Set(a.seats.filter((s) => !s.you && s.leader === true).map((s) => s.person)), /* plant:lead-persons-leader */
    admins: new Set(a.seats.filter((s) => !s.you && s.coadmin === true).map((s) => s.person)) }; /* plant:admin-persons-kept */
  return leadPersonsKept.persons;
}
/** The co-administrators seat/list last named, by pseudonym, read as leadPersonsNow reads the leads; null where nothing was heard. */
async function adminPersonsNow(fresh) {
  const leads = await leadPersonsNow(fresh);
  return leads ? leadPersonsKept.admins || new Set() : null;
}
/** Whether this Studio, signed in and not the licence's owner, must leave desk `deskId` of team `teamId`, or any of a list, as it is: its person is a
 *  co-administrator of the licence (MU5: a team leader does not act on an administrator). */
async function adminStays(teamId, deskId) {
  const st = readServiceState();
  if (st.by !== "signin" || ownerHere(st)) return false;
  const books = readSeatBooks(), who = [].concat(deskId).map((d) => personNamed(teamId, d, books)).filter(Boolean);
  const admins = who.length ? await adminPersonsNow(true) : null;
  return !!admins && who.some((p) => admins.has(p));
}
/** Whether this Studio, signed in and not the licence's owner, must keep desk `deskId` of team `teamId`, or any of a list, on it: its person holds
 *  another lead seat on the licence, as seat/list says now (decision 29 (b)). */
async function leadStays(teamId, deskId) {
  const st = readServiceState();
  if (st.by !== "signin" || ownerHere(st)) return false;
  const books = readSeatBooks(), who = [].concat(deskId).map((d) => personNamed(teamId, d, books)).filter(Boolean);
  const leads = who.length ? await leadPersonsNow(true) : null;
  return !!leads && who.some((p) => leads.has(p));
}
/** The person a removed desk's certificate named, as the seat book last heard it, marked removed for team `teamId`: no desk of
 *  theirs is let in by its certificate, whatever another of their desks holds, until the lead admits them again (person-admit
 *  writes the entry afresh). The relay refuses a removed key at its door but cannot see that person's next desk, so Studio does
 *  not let it in by itself. `gone` is every desk of one removal, {id, name, person, service}: each book is written once for all of them, `person`,
 *  where given, stands before the book, which may have let the desk go, and `service` is when, by the service's clock, where known. With `alone`
 *  the service is asked to take them off this team and no more. */
async function forgetAdmitted(teamId, gone, alone) {
  const held = await heldTeamIds();
  /* STILL IN ANOTHER TEAM, ON A RELAY TEAM (board 1017's B; the test architect's read of ec990251): the service is still asked to take them off
     this team alone (`unplace`, person/withdraw with the team), so the lead's other computer no longer sees them on it, and a Join of theirs
     after that is the only thing that puts them back (src/desk-seat.mjs joinedPeople). */
  /* Always on a relay team, the withdrawal or not (the test architect's read of ff35a9e5, finding 3): a withdrawal the service keeps (an owner, a
     co-lead) leaves the placement, which the unplace then takes. */
  const unplace = !!(await relayIdOf(teamId)); /* plant:jd-shell-unplace */
  /* Nothing is awaited from here to the write: a mark an administrator's order puts in the file meanwhile would be written over. */
  const all = readTeamPeople(), books = readSeatBooks();
  /* Either book unread, whose each desk is cannot be told and neither is touched. */
  mayWrite(teamPeopleAt(), all);
  mayWrite(seatBooksAt(), books);
  const left = gone.map((d) => ({ who: d.person || personOfDesk(teamId, d.id, books), name: d.name, service: d.service })).filter((d) => d.who);
  /* The desk is off the roster now, so its book holds it no longer: the next seat pass would drop it, and until then it would
     still count its person as in this team (inOtherTeams, when the lead next removes them from another). */
  const book = books[teamId];
  if (book && book.desks && typeof book.desks === "object" && gone.some((d) => book.desks[d.id])) {
    const desks = Object.assign({}, book.desks);
    gone.forEach((d) => { delete desks[d.id]; });
    writeSeatBooks(Object.assign({}, books, { [teamId]: Object.assign({}, book, { desks }) }));
  }
  if (!left.length) return;
  const mine = Object.assign({}, all[teamId] || {});
  for (const { who, name, service } of left) {
    const prior = mine[who] && typeof mine[who] === "object" ? mine[who] : {};
    /* Taken off by an administrator's order: the service ended their place itself, and their seat is not this lead's to withdraw. */
    if (typeof prior.order === "string" && Number.isFinite(prior.removed)) continue;
    /* Admitted by this lead, by code or from the list, to any of its teams: the service's admission is withdrawn too, owed
       (`withdraw`) until it answers, but only where the person is left in none of this lead's teams (decision 27 (a)); still in
       another, they leave this team alone and keep their seat. */
    const owed = prior.withdraw === true || (!alone && admittedHere(who, all) && !inOtherTeams(who, teamId, held, all, books));
    const fresh = Object.assign({}, prior, { removed: Date.now() }, owed ? { withdraw: true } : {}, owed && name ? { name: String(name).slice(0, 120) } : {},
      unplace ? { unplace: true } : {});
    delete fresh.ackAt;
    /* When, by the service's clock, which the withdrawal owed names (withdrawPass). */
    if (Number.isFinite(service)) fresh.service = service; else delete fresh.service;
    mine[who] = fresh;
  }
  writeTeamPeople(Object.assign(all, { [teamId]: mine }));
}
/* THE LEAD'S BOOKS BROUGHT BACK WITH THE KEY'S BACKUP COPY (the review of 2026-11-12, finding 4 (b); src/studio.mjs
   peopleRowForBackup): a person or a desk this computer already has an entry for keeps it, as what was done here is newer than the
   copy; one it has none for takes the copy's. So on a second computer the lead's own admissions are known as its own, a Remove there
   withdraws them at the service, and a person removed on the first stays removed. A withdrawal the copy still owed is owed here. */
function peopleBack(row) {
  const fill = (have, got) => { const out = Object.assign({}, have); for (const k of Object.keys(got || {})) if (!(k in out)) out[k] = got[k]; return out; };
  try {
    const people = readTeamPeople(), gotPeople = row && row.people ? row.people : {};
    let peopleMoved = false;
    for (const id of Object.keys(gotPeople)) {
      const next = fill(people[id] && typeof people[id] === "object" ? people[id] : {}, gotPeople[id]);
      if (JSON.stringify(next) !== JSON.stringify(people[id] || {})) { people[id] = next; peopleMoved = true; }
    }
    if (peopleMoved) writeTeamPeople(people);
    const books = readSeatBooks(), gotSeats = row && row.seats ? row.seats : {};
    let seatsMoved = false;
    for (const id of Object.keys(gotSeats)) {
      const was = books[id] && typeof books[id] === "object" ? books[id] : {};
      const desks = fill(was.desks && typeof was.desks === "object" ? was.desks : {}, gotSeats[id] && gotSeats[id].desks);
      if (JSON.stringify(desks) !== JSON.stringify(was.desks || {})) { books[id] = Object.assign({}, was, { desks }); seatsMoved = true; }
    }
    if (seatsMoved) writeSeatBooks(books);
    if (peopleMoved) withdrawOwed();
    return true;
  } catch (err) { process.stderr.write("studio  the books of people the backup copy carried could not be kept: " + String(err && err.message || err) + "\n"); return false; }
}
/* REMOVE MEANS OUT (decision 22): a person marked removed with `withdraw` owed has their admission by name withdrawn at the
   service (person/withdraw, by the pseudonym), so they take no seat on the licence until a lead admits them again. A pass runs after
   each Remove and at each look of the watch, never awaited by either; a service not reached leaves the rest owed for the next
   look, and a refusal leaves that one owed. Admissions and withdrawals take turns, so neither lands on the service out of the order the lead acted in. */
let peopleTurn = Promise.resolve(), withdrawRun = null, withdrawAgain = false;
/* How long a Remove on a relay team waits for the pass that tells the service, at most (removeDeskNow): the service not answering never holds it longer. */
const UNPLACE_WAIT_MS = 3000;
function peopleInTurn(fn) {
  const run = peopleTurn.then(fn, fn);
  peopleTurn = run.catch(() => {});
  return run;
}
function withdrawOwed() {
  if (withdrawRun) { withdrawAgain = true; return withdrawRun; }
  withdrawRun = activeTeamActs.exit(() => peopleInTurn(withdrawPass))
    .catch((err) => { process.stderr.write("studio  an admission could not be withdrawn: " + String(err && err.message || err) + "\n"); })
    .finally(() => { withdrawRun = null; if (withdrawAgain) { withdrawAgain = false; withdrawOwed(); } });
  return withdrawRun;
}
/* A WITHDRAWAL THE SERVICE WILL NEVER TAKE is settled as an answered one, so it never holds the ones behind it: "administrator" (MU5: the
   person is a co-administrator, which a team leader does not act on), "malformed" (the request itself) and "not-yours" (the team has another leader
   or ended, or the asker leads nothing any more). Everything else is asked again: "no-seat" is also a sign-in or a licence that ran out for now. */
const NEVER_TAKEN = Object.freeze(["administrator", "malformed", "not-yours"]);
const ADMIN_REFUSED_ID = /^[0-9a-f]{16}$/;
/** The lead told, on the next Desks screen it opens, that the withdrawal of person `p` was refused: by the name kept with it, under an id of
 *  its own, at most 20 kept. */
function adminRefusedTell(p) {
  const all = readTeamPeople();
  let name = "";
  for (const id of Object.keys(all)) { const e = all[id] && all[id][p]; if (e && typeof e.name === "string" && e.name) { name = e.name; break; } }
  const cur = readStore(), list = Array.isArray(cur.adminRefused) ? cur.adminRefused : [];
  writeStore(Object.assign({}, cur, { adminRefused: list.concat([{ id: crypto.randomBytes(8).toString("hex"), name }]).slice(-20) }));
}
/** What adminRefusedTell kept, each {id, name} (name "" where none was), oldest first. A read does not forget them: a Desks answer may never
 *  be painted, so they stay until the page says which it painted (adminRefusedSeen). */
function adminRefusedShown() {
  const cur = readStore();
  return (Array.isArray(cur.adminRefused) ? cur.adminRefused : []).filter((x) => x && ADMIN_REFUSED_ID.test(String(x.id)))
    .map((x) => ({ id: x.id, name: String(x.name || "") }));
}
/** The page painted the lines of these ids on the Desks screen: those are forgotten, and any other stays, painted or told since or not. */
function adminRefusedSeen(ids) {
  const seen = new Set(ids);
  const cur = readStore();
  if (!seen.size || !Array.isArray(cur.adminRefused)) return;
  const rest = cur.adminRefused.filter((x) => !(x && seen.has(x.id))); /* plant:admin-refused-seen */
  if (rest.length) cur.adminRefused = rest; else delete cur.adminRefused;
  writeStore(cur);
}
answer("studio:admin-refused-seen", async (e, ids) => guard(async () => {
  adminRefusedSeen((Array.isArray(ids) ? ids : []).slice(0, 20).filter((x) => typeof x === "string" && ADMIN_REFUSED_ID.test(x)));
  return {};
}));
async function withdrawPass() {
  if (readServiceState().by !== "signin") return;
  const owedOf = (e) => !!e && typeof e === "object" && e.withdraw === true && Number.isFinite(e.removed);
  const unplaceOf = (e) => !!e && typeof e === "object" && e.unplace === true && Number.isFinite(e.removed);
  const owed = new Set(), unplaced = [];
  for (const [id, mine] of Object.entries(readTeamPeople())) {
    if (!mine || typeof mine !== "object") continue;
    for (const p of Object.keys(mine)) {
      if (!/^[0-9a-f]{64}$/.test(p)) continue;
      if (owedOf(mine[p])) owed.add(p);
      if (unplaceOf(mine[p])) unplaced.push([id, p]); /* plant:jd-shell-both */
    }
  }
  if (!owed.size && !unplaced.length) return;
  const open = await leadOpen();
  if (!open) return;
  const C = await licenceClient();
  /* When the removal owed was made: the service leaves the person where they were put on the team again since, by whomever, and the answer settles it. By its own clock,
     worked out now where the removal knew none; null while no answer has told it, and then that one waits for the next pass. */
  const offWhen = (list) => { const at = list.map((e) => (Number.isFinite(e.service) ? e.service : wire.serviceTime(e.removed))); return at.includes(null) ? null : Math.max(...at); };
  /* Each answered removal marks when the service took it (`ackAt`, this computer's clock): a list asked after that shows the person on the team
     only through a place made since (src/desk-seat.mjs joinedPeople). Read again before each write, so an entry the lead admitted afresh meanwhile
     is left as the admission wrote it. */
  const settle = (match, flag) => {
    const all = readTeamPeople(), at = Date.now();
    for (const id of Object.keys(all)) {
      if (!all[id] || typeof all[id] !== "object") continue;
      for (const p of Object.keys(all[id])) {
        if (!match(id, p, all[id][p])) continue;
        const done = Object.assign({}, all[id][p], { ackAt: at });
        delete done[flag];
        if (flag === "withdraw") delete done.name;
        all[id] = Object.assign({}, all[id], { [p]: done });
      }
    }
    writeTeamPeople(all);
  };
  /* A licence whose seats follow Entra answers "managed": its admissions are the tenant's roles, so there is nothing to withdraw there, now or
     later; the entry is settled as an answered one is, and the pass goes on, so the unplaces behind it are sent (was: kept owed and asked again
     at every look, holding every unplace behind it). Anything else not answered stays owed, as before. */
  const settled = (a) => !!a && (a.ok === true || a.reason === "managed" || NEVER_TAKEN.includes(a.reason)); /* plant:withdraw-managed-settled */
  /* A refusal the service may lift later stays owed, asked again at the next pass, and holds none behind it, "slow-down" among them, which one person's
     row changing as it was read is answered too; a service not reached ends the pass. */
  const held = (a) => {
    if (!a || a.reason === "unreached") return true; /* plant:withdraw-skip */
    process.stderr.write("studio  a withdrawal stays owed, refused " + String(a.reason).slice(0, 40) + "\n");
    return false;
  };
  /* A withdrawal the service took frees the person's desks, named in the next grant, which reaches the relay only through a check:
     asked once the pass ends, not awaited. */
  let took = false;
  const above = new Set();
  try {
    for (const p of owed) {
      /* Let go of by an administrator's order read since this pass began. */
      const due = Object.values(readTeamPeople()).map((m) => m && m[p]).filter(owedOf);
      if (!due.length || offWhen(due) === null) continue;
      const a = await C.withdrawPerson(wire.licenceRequest, open, p, Date.now(), undefined, offWhen(due)); /* plant:withdraw-when */
      if (!settled(a)) { if (held(a)) return; continue; }
      took = took || a.ok === true;
      /* A co-administrator's withdrawal refused (MU5): settled, and the lead told on the Desks screen, by the name kept with it. Their unplaces
         are refused alike, so they are settled with it and not sent. */
      if (a.reason === "administrator") { adminRefusedTell(p); above.add(p); } /* plant:withdraw-admin-told */
      settle((id, q, e) => q === p && owedOf(e), "withdraw");
      if (above.has(p)) settle((id, q, e) => q === p && unplaceOf(e), "unplace");
    }
    for (const [id, p] of unplaced) {
      if (above.has(p)) continue; /* plant:withdraw-admin-unplace */
      const due = (readTeamPeople()[id] || {})[p];
      if (!unplaceOf(due) || offWhen([due]) === null) continue;
      const a = await C.withdrawPerson(wire.licenceRequest, open, p, Date.now(), id, offWhen([due])); /* plant:jd-shell-unplace-send */
      if (!settled(a)) { if (held(a)) return; continue; }
      took = took || a.ok === true;
      settle((tid, q, e) => tid === id && q === p && unplaceOf(e), "unplace");
    }
  } finally { if (took) licenceOnce(true); } /* plant:withdraw-check-now */
}
/* THE DOORS AT THE LICENCE SERVICE (board 980, the door-finding): what the relay runner hands after a sync, this lead key's open
   doors, set at the service under the lead's key (door/set), and the teams whose doors this computer closed, by name. {ok} as the
   service answers, or not ok where the key does not open. */
async function serviceDoorsSet(doors, closed) {
  const open = await leadOpen(), C = await licenceClient();
  if (!open) return { ok: false, reason: "key" };
  if (keyTurning) return { ok: false, reason: "unreached" };
  return C.setDoors(wire.licenceRequest, open, doors, Date.now(), closed);
}
/* A TEAM ENDED HERE IS TOLD TO THE LICENCE SERVICE (team/end), whose record of it then ends: its door goes, no computer under this key sets
   it again, and the relay is told. Owed in the teams file until the service takes it, and asked again at each look; an answer no later
   ask would change settles it, as one whose team another key of this person's leads. */
let endsRun = null;
function endsTell() {
  if (!endsRun) endsRun = endsPass().catch((err) => { process.stderr.write("studio  the end of a team could not be told: " + String(err && err.message || err) + "\n"); })
    .finally(() => { endsRun = null; });
  return endsRun;
}
async function endsPass() {
  const K = await teamStore(), at = await teamsAt(), due = readServiceState().by === "signin" ? K.endsOwed(at) : [];
  const open = due.length ? await leadOpen() : null;
  for (const id of open ? due : []) {
    const a = await (await licenceClient()).endTeam(wire.licenceRequest, open, id, Date.now());
    if (a && (a.ok === true || ["no-team", "led", "moving"].includes(a.reason))) K.endTold(at, id); /* plant:te-told */
  }
}
/* A LED TEAM'S KEY, PEOPLE AND NAME, GIVEN TO THE LICENCE SERVICE (team/key), for the computers its people sign in on and the
   licence's administrators. Sent of a team file only while the relay holds that same file, so a revision never means two lists: every desk's person is known first, or known to have none, and the desks
   taken off are read from the book the file itself carries. Nothing owed is written down: whatever the service has not said it holds, in this
   run, is sent at the next sync, as the team then stands. */
const TEAM_KEY_REMOVED = 1000; /* the service's bound on a list */
const teamKeysHeld = new Map(); /* by lead key and team: the latest {epoch, rev} the service said it holds, `same` where that is the list sent here, with the `name` sent */
let teamKeysRun = null, teamKeysAgain = false;
function teamKeysTell() {
  teamKeysAgain = true;
  if (!teamKeysRun) teamKeysRun = (async () => { while (teamKeysAgain && !relayClosed) { teamKeysAgain = false; await teamKeysPass(); } })()
    .catch((err) => { process.stderr.write("studio  the key of a team could not be given to the service: " + String(err && err.message || err) + "\n"); })
    .finally(() => { teamKeysRun = null; });
  return teamKeysRun;
}
async function teamKeysPass() {
  if (readServiceState().by !== "signin") return;
  const K = await teamStore(), at = await teamsAt(), T = await teamLib(), keyFile = await keyFileNow();
  let open = null;
  for (const t of K.relayTeams(at)) {
    /* The file is read before the relay is asked about it, so one that moves between the two is not in step. */
    const file = (await T.heldTeam(t.folder, { key: keyFile }).catch(() => ({ team: null }))).team;
    if (!file || !teamInStepNow(t.team)) continue;
    open = open || await leadOpen();
    if (!open || !open.computer) return;
    if (!file.lead || file.lead.public !== open.public) continue;
    const id = open.public + "|" + t.team, was = teamKeysHeld.get(id), past = was ? file.epoch - was.epoch || file.rev - was.rev : 1, name = T.teamNameTold(file, readServiceState().signinName);
    /* A later list held there is waited for: this computer's older one is never sent again, and never counts as sent. */
    if (past < 0 || (past === 0 && was.same && was.name === name)) continue;
    await absorbLeadFolder(t.folder);
    const key = (K.teamKeysOf(at, vault)[t.team] || {})[file.epoch], books = readSeatBooks(), known = (books[t.team] && books[t.team].desks) || {}, desks = (file.roster || []).map((e) => e.desk);
    if (!key || desks.some((d) => !known[d.id])) continue;
    const removed = Object.values(K.removedOf(at, t.team)).filter((r) => r.key !== r.person).sort((a, b) => b.at - a.at).map((r) => r.key) /* plant:away-no-key */.filter((k) => !desks.some((d) => d.key === k));
    const C = await licenceClient();
    if (keyTurning) return;
    const a = await C.teamKey(wire.licenceRequest, open, { team: t.team, epoch: file.epoch, rev: file.rev, key: Buffer.from(key).toString("hex"),
      people: teamPersons(t.team, desks.map((d) => d.id), books), removed: [...new Set(removed)].slice(0, TEAM_KEY_REMOVED), name }, Date.now());
    if (a.ok !== true && !(a.reason === "older" && Number.isSafeInteger(a.epoch) && Number.isSafeInteger(a.rev))) continue;
    const same = a.ok === true || (a.epoch === file.epoch && a.rev === file.rev);
    teamKeysHeld.set(id, same ? { epoch: file.epoch, rev: file.rev, same, name } : { epoch: a.epoch, rev: a.rev, same });
    if (!same) relaySync();
  }
}
/** Who the service may give team `teamId`'s key: the persons of `desks`, the roster's, and those an administrator added who have no computer on it yet;
 *  never one taken off whose computer is still on the roster. */
function teamPersons(teamId, desks, books) {
  const all = readTeamPeople();
  /* Either book unread, one taken off cannot be told from one still on: nothing is said to the service, and it is asked again. */
  if (unreadOf(all) || unreadOf(books)) throw unreadOf(all) || unreadOf(books);
  const people = all[teamId] || {}, off = (p) => !!people[p] && Number.isFinite(people[p].removed);
  const added = Object.keys(people).filter((p) => /^[0-9a-f]{64}$/.test(p) && people[p] && people[p].via === "order");
  return [...new Set(desks.map((d) => personOfDesk(teamId, d, books)).concat(added))].filter((p) => p && !off(p));
}
/** An act on a team, its people or its names is never aimed by a catalog that is on several: the page names the team by its id. */
function oneTeamOnly(record) {
  if (OnTeams.teamsOf(record).length > 1) throw new Error("this catalog is on several teams, so the team is named by its own id; nothing was changed"); /* plant:ct-one-team */
}
/** The id of the team the catalog at `project` publishes to, as teamFacts reads it, or "". The
 *  directory is one this Studio lists, the same rule as every other handler that reads a catalog
 *  the page names, and the refusal comes before the read. */
async function teamIdOf(project) {
  const home = projectDir(project); /* plant:txic-people */
  const tp = await teamPlaceOf(home); /* a team named by its own id */
  if (tp) return tp.team;
  oneTeamOnly(projectRecord(home));
  const facts = await thread.call("teamFacts", home, withHere({ key: await keyFileNow() }));
  return facts && facts.team && typeof facts.team.id === "string" ? facts.team.id : "";
}
/** The team's relay id where it is a relay team of this Studio (a relay row in the teams file), else null: every team id is t- and 16 hex,
 *  so the id alone says nothing (board 1017, finding B). */
async function relayIdOf(teamId) {
  const K = await teamStore();
  return K.relayTeams(await teamsAt()).some((t) => t.team === teamId) ? teamId : null;
}
/* THE MOVE OF A TEAM'S MEMBERS (src/move.mjs). The licence service orders it and names it in the answer to the lead's list; every read of that
   list is kept here in a book beside Studio's settings, moves.json, whose entries by move id grow until the service names one as ended without
   effect, or no longer has one into no team yet (src/move.mjs afterList). What it holds is used three ways, none of
   them by a press: the persons of a move into a team this Studio leads are kept as that team's people, so the watch lets their desks in; the
   hand-up a member desk made of the old team's catalog is taken up in the watch's pass, once per move; and each team's row says how far the
   move has come (studio:teams). Where the order names no team of this Studio's yet, this Studio makes one for it. The list is read for this
   alone at most every ten minutes, and never where Studio is not signed in. */
const moveLib = lazy("move.mjs");
const MOVE_READ_MS = 10 * 60000;
let moveReadAt = 0;
async function moveBookAt() { return path.join(app.getPath("userData"), (await moveLib()).MOVE_FILE); }
async function readMoveBook() { return (await moveLib()).readBook(await moveBookAt()); }
/** The book written whole, `book` made from readBook's reading. */
function writeMoveBook(at, book) {
  mayWrite(at, book);
  fs.mkdirSync(path.dirname(at), { recursive: true });
  writeWhole(at, JSON.stringify(book, null, 1) + "\n");
}
/** The answer to the lead's list `a`, its moves kept: a change to the book lets the persons in and has the watch look again at each team a
 *  move goes into. */
async function moveKept(a, asked) {
  moveReadAt = Date.now();
  peopleHeard(a && a.people);
  /* The list names everyone but its reader, whose own computers may be on the team too. */
  const own = await ownPersonNow(), ownName = accountFullName();
  if (own && ownName) peopleHeard([{ person: own, name: ownName }]);
  await ordersHeard(a, asked);
  /* A move an administrator's order names is told by that order's own line. */
  const told = new Set((a && Array.isArray(a.orders) ? a.orders : []).map((o) => o.move).filter(Boolean));
  const rows = (a && Array.isArray(a.moves) ? a.moves : []).map((r) => (r && told.has(r.move) ? Object.assign({}, r, { ordered: true }) : r)), ended = a && Array.isArray(a.movesEnded) ? a.movesEnded : [];
  const M = await moveLib(), at = await moveBookAt();
  const next = M.afterList(M.readBook(at), rows, ended, Date.now()); /* plant:mv-shell-book */
  if (!next.book) return;
  await moveBookKept(at, next);
  await movePeopleKept(next.book);
  for (const key of Array.from(watchActed.keys())) if (rows.some((r) => r && r.into && key.indexOf(r.into + "|") === 0)) watchActed.delete(key);
  void teamWatch("");
}
/** `next` ({book, drop}, src/move.mjs afterList's or afterStates') written to the book at `at`; a team this Studio made for a move the service
 *  no longer has, never named to it, is ended while no desk is on it. */
async function moveBookKept(at, next) {
  writeMoveBook(at, next.book);
  void teamsGivenKept(); /* never awaited: a caller may hold one of the teams' locks */
  for (const id of next.drop) {
    try { await thread.call("endLedTeam", id, await keyFileNow(), withHere({ onlyEmpty: true })); } /* plant:mv-shell-end-gone */
    catch (err) { process.stderr.write("studio  the team made for a move that went could not be ended: " + String(err && err.message || err) + "\n"); }
  }
}
/** A team that goes to another leader leaves the list of every catalog on it, and comes back where the order is put back (src/studio.mjs setGiven):
 *  after each change of the book and at a start, inside the locks of the teams it is about, so a publish under way ends first. A Studio that
 *  does not work writes nothing, and looks again once it works (resumeBackground). */
let givenAs = "";
async function teamsGivenKept() {
  try {
    const book = await readMoveBook();
    if (unreadOf(book)) return; /* an unread book gives no team away, and takes none back */
    const m = (await moveLib()).teamsGiven(book, Date.now()), as = JSON.stringify(m);
    if (as === givenAs) return;
    const about = new Set(m.given.concat(m.final, givenAs ? JSON.parse(givenAs).given : []));
    const dirs = await underTeams([...about], async () => ((await worksNow()) ? thread.call("setGiven", projectsRoot(), m, listOpts()) : null)); /* plant:ct-given-works */
    if (!dirs) return;
    givenAs = as; owedLook = true;
    /* The page reads the teams of an open catalog again on any word of one of them. */
    for (const dir of dirs) if (theWindow && !theWindow.isDestroyed()) theWindow.webContents.send("studio:publish-sent", { dir, team: "", edition: "" });
  } catch (err) { process.stderr.write("studio  the teams that went to another leader could not be taken off their catalogs: " + String(err && err.message || err) + "\n"); }
}
/** Whether team `id` is going to another leader, so that no catalog joins it. */
const teamGoes = async (id) => (await moveLib()).teamsGiven(await readMoveBook(), Date.now()).given.includes(id);
/** After a read of the list that the service answered, `a` its answer (ok or refused): each move the book holds that the list did not name is
 *  asked of the service (move/state, src/move.mjs asksDue), so a leader whose seat has gone still learns that an order was put back or ran out. */
async function moveAsk(open, a) {
  const M = await moveLib(), at = await moveBookAt(), ok = !!a && a.ok === true;
  const due = M.asksDue(M.readBook(at), ok && Array.isArray(a.moves) ? a.moves : [], ok && Array.isArray(a.movesEnded) ? a.movesEnded : [], Date.now());
  if (!due.length) return;
  const C = await licenceClient(), answers = [];
  for (const move of due) {
    let r = null;
    try { r = await C.moveState(wire.licenceRequest, open, move, Date.now()); } catch { r = null; }
    if (r && r.ok === true) answers.push(Object.assign({ move }, r.ended ? { ended: r.ended } : {}, r.waits === true ? { waits: true } : {}));
  }
  const next = M.afterStates(M.readBook(at), answers, Date.now()); /* plant:mv-shell-states */
  if (next.book) await moveBookKept(at, next);
}
/** The persons of the book's moves into a team this Studio leads, kept as that team's people (team-people.json). */
async function movePeopleKept(book) {
  const M = await moveLib(), held = await heldTeamIds();
  /* Whom an administrator adds is let in by that order alone, after every taking off. */
  const rows = M.rowsOf(book).map((r) => (Array.isArray(r.persons) ? Object.assign({}, r, { persons: r.persons.filter((p) => !ordersNow.rows.some((o) => o.kind === "on" && o.team === r.into && o.person === p)) }) : r));
  let all = readTeamPeople(), changed = false;
  for (const id of new Set(rows.filter((r) => r.kind === "in" && held.has(r.into)).map((r) => r.into))) {
    const got = M.notePeople(all, id, rows, Date.now()); /* plant:mv-shell-people */
    if (got) { all = got; changed = true; }
  }
  if (!changed) return;
  writeTeamPeople(all);
}
/** A read of the list for the moves alone, where none was made lately and Studio is signed in. */
async function moveRead() {
  if (readServiceState().by !== "signin" || Date.now() - moveReadAt < MOVE_READ_MS) return;
  moveReadAt = Date.now();
  const open = await leadOpen();
  if (!open) return;
  let a = null;
  const at = Date.now();
  try { a = await (await licenceClient()).listPeople(wire.licenceRequest, open, at); } catch { a = null; }
  if (a) leaderList(a);
  if (a && a.ok === true) joinList = { at, people: a.people }; /* the door judges by it too, with no read of its own */
  if (a && a.ok === true) await moveKept(a, at);
  /* An answer, ok or refused, but not a service out of reach or slowing this Studio down. */
  if (a && (a.ok === true || (a.reason !== "unreached" && a.reason !== "slow-down" && a.reason !== "unavailable"))) await moveAsk(open, a); /* plant:mv-shell-ask-read */
}
/* THE ORDERS OF AN ADMINISTRATOR ON THIS LEADER'S PEOPLE (src/people-orders.mjs), carried out at each look of the watch with nobody pressing. `ordersNow` is
   what the newest read of the list named and is not yet done, never kept on disk: after a restart the list is read again, so a withdrawn order is
   not acted on from an old copy. `at` is when that list was asked, or an order was last done, so an answer asked before is not taken. */
const ordersLib = lazy("people-orders.mjs");
let ordersNow = { at: 0, rows: [], more: false, waiting: new Set() };
const ordersSaid = new Map(); /* by order id, the reason last given the service for one that waits */
const ordersSigned = new Set(); /* the "on" orders whose team file was signed again in this run, for the list of people that goes with it */
const ordersDid = new Set(); /* the orders done in this run, so one the service could not be told of holds no door and is only told again */
const offWaits = (team) => ordersNow.rows.some((o) => o.kind === "off" && o.team === team && !ordersDid.has(o.order));
async function ordersAt() { return path.join(app.getPath("userData"), (await ordersLib()).ORDERS_FILE); }
async function readOrders() { return (await ordersLib()).readBook(await ordersAt()); }
async function ordersKept(book) {
  const at = await ordersAt();
  if (JSON.stringify(book) === JSON.stringify(await readOrders())) return;
  mayWrite(at, book);
  fs.mkdirSync(path.dirname(at), { recursive: true });
  writeWhole(at, JSON.stringify(book, null, 1) + "\n");
}
function peopleWritten(all) {
  if (all) writeTeamPeople(all);
}
/** The orders of a read of the lead's list `a`, asked at `asked`: each person to be taken off is marked so at once, before that same read lets anyone in,
 *  and the watch looks again where the read was not its own. */
async function ordersHeard(a, asked) {
  if (!a || a.ok !== true || !(asked > ordersNow.at)) return;
  const O = await ordersLib(), rows = Array.isArray(a.orders) ? a.orders : [], had = new Set(ordersNow.rows.map((o) => o.order));
  /* The marks first: an order known here with its person unmarked is carried out as the leader's own removal, which withdraws the seat. */
  peopleWritten(O.markOff(readTeamPeople(), rows, Date.now()));
  ordersNow = { at: asked, rows: rows.slice(), more: a.ordersMore === true,
    waiting: new Set((Array.isArray(a.people) ? a.people : []).filter((p) => p && p.waiting === true).map((p) => p.person)) };
  await ordersKept(O.noteList(await readOrders(), rows.map((o) => o.order), ordersNow.more, Date.now()));
  if (rows.some((o) => !had.has(o.order))) void teamWatch("");
}
/** Whether this Studio holds the relay's current file of `team`, read again now; called inside the team's act. */
async function teamCaughtUp(team) {
  try { await relayOnceLent(); } catch { /* said by the sync; not in step below */ }
  const up = await (await relayLib()).catchUpBeforeMove(relayRunner, team);
  return RELAY_CAUGHT_UP_TEST || (!!up && up.ok === true && teamInStepNow(team));
}
/** EVERY "OFF" OF ONE TEAM, IN ONE REMOVAL UNDER ONE NEW KEY: every computer of each of `persons` (person to when they were ordered off), by Studio's
 *  own removal. True only where the relay holds a team file with none of them on it, and the seat book holds every computer on it: one it does not hold
 *  may be theirs, so nothing is taken off or said done until it does. A stop anywhere leaves the order named by the list, and this again finishes it. */
async function ordersOff(t, persons) {
  const secret = await keySecret();
  if (!secret || !(await teamCaughtUp(t.team))) return false;
  const left = async () => {
    await seatPass(t, secret);
    const file = (await (await teamLib()).heldTeam(t.folder, { key: await keyFileNow() })).team, books = readSeatBooks();
    if (!file) throw new Error("the team's file could not be read");
    const on = (file.roster || []).map((e) => e.desk.id), known = (books[t.team] && books[t.team].desks) || {};
    return on.some((d) => !known[d]) ? null : on.filter((d) => persons.has(personOfDesk(t.team, d, books)));
  };
  /* An order done is named by no list any more, so the leader's other computers learn of it from the record alone: each person has one of their own,
     after a stop before it was written and where they had no computer here too. */
  const recorded = async () => {
    const K = await teamStore(), at = await teamsAt(), epoch = (await rosterAsked(K, at, t.team)).epoch, ids = [];
    for (const [p, when] of persons) {
      const off = K.removedOf(at, t.team), had = Object.keys(off).find((id) => off[id].person === p && !(K.offTime(off[id]) < when));
      if (!had) K.markRemoved(at, t.team, { id: awayId(p), key: p }, Date.now(), epoch, {}, { service: when, person: p }); /* plant:order-record */
      ids.push(had || awayId(p));
    }
    return (await bookHolds(t, ids) || await publishLead(t.team, t.folder)) && teamWriteSettled(t.team);
  };
  const desks = await left();
  if (!desks) return false;
  if (!desks.length) return recorded();
  await removeDeskNow("", t.team, desks, t.folder, persons);
  const still = await left();
  return !!still && !still.length && recorded();
}
/** THE "ON" ORDERS OF ONE TEAM: each person among those the watch lets in, and the team's file signed again where one of them has no computer on it, so the
 *  list of people the service holds beside the team's key names them (teamKeysPass). */
async function ordersOn(t, orders) {
  const O = await ordersLib(), secret = await keySecret();
  if (!secret || !(await teamAct(t.team, () => teamCaughtUp(t.team)))) return false;
  await peopleInTurn(async () => { for (const o of orders) peopleWritten(O.markOn(readTeamPeople(), o, Date.now())); });
  return teamAct(t.team, async () => {
    const file = (await (await teamLib()).heldTeam(t.folder, { key: await keyFileNow() })).team, books = readSeatBooks();
    if (!file) return false;
    const on = new Set((file.roster || []).map((e) => personOfDesk(t.team, e.desk.id, books)));
    if (orders.every((o) => on.has(o.person) || ordersSigned.has(o.order))) return true;
    await thread.call("signTeamAgain", t.folder, await keyFileNow(), secret, withHere({ teamKeys: (await teamsNow()).teamKeys }));
    orders.forEach((o) => ordersSigned.add(o.order));
    return teamWriteSettled(t.team);
  });
}
/** The orders the newest read named, done: every "off", each team's together, then each "on" but of a person or a team whose "off" is not done. What cannot
 *  be done now (the key not opened, the relay out of reach) is left for the next pass, its team's door held meanwhile where it is an "off". */
async function ordersPass() {
  const rows = ordersNow.rows.slice(), pass = Date.now();
  if (!rows.length || signingOut || replacingNow() || !vault.available() || (await savedNewerNow())) return;
  const O = await ordersLib(), teams = new Map((await teamStore()).relayTeams(await teamsAt()).map((t) => [t.team, t])), did = [];
  const tried = async (team, fn) => {
    try { return await asTeamLead(team, fn); }
    catch (err) { process.stderr.write("studio  an administrator's change to team " + team + " could not be made: " + String(err && err.message || err) + "\n"); return false; }
  };
  const each = async (list, fn) => {
    for (const id of new Set(list.map((o) => o.team))) {
      const own = list.filter((o) => o.team === id);
      if (own.every((o) => ordersDid.has(o.order)) || await tried(id, () => fn(teams.get(id), own))) own.forEach((o) => { ordersDid.add(o.order); did.push(o); });
    }
  };
  await each(rows.filter((o) => o.kind === "off" && teams.has(o.team)), (t, own) => teamAct(t.team, () => ordersOff(t, new Map(own.slice().sort((a, b) => a.at - b.at).map((o) => [o.person, o.at])))));
  const open = rows.filter((o) => o.kind === "off" && !did.includes(o));
  const ons = rows.filter((x) => x.kind === "on" && teams.has(x.team) && !open.some((y) => y.team === x.team || y.person === x.person));
  const not = ons.filter((o) => ordersNow.waiting.has(o.person));
  await each(ons.filter((o) => !not.includes(o)), ordersOn);
  if (did.length) {
    await ordersKept(O.noteSent(await readOrders(), did, pass));
    ordersNow = Object.assign({}, ordersNow, { at: Math.max(ordersNow.at, Date.now()) });
  }
  for (const o of not) await ordersKept(O.noteNoSeat(await readOrders(), o, pass));
  await ordersTell(did, not);
}
/** The service told of the orders done here, and of each that waits, once a run for its reason. One it says no longer stands is asked after again. */
async function ordersTell(did, not) {
  const O = await ordersLib(), list = did.map((o) => ({ order: o.order, did: "done" }))
    .concat(not.filter((o) => ordersSaid.get(o.order) !== "no-seat").map((o) => ({ order: o.order, did: "not", why: "no-seat" })));
  const open = list.length ? await leadOpen() : null;
  let again = false, moved = not.length > 0;
  for (let i = 0; open && i < list.length; i += ORDERS_TOLD) {
    const part = list.slice(i, i + ORDERS_TOLD), a = await (await licenceClient()).peopleDone(wire.licenceRequest, open, part, Date.now());
    if (!a || a.ok !== true) break;
    for (const [k, x] of a.orders.entries()) {
      if (part[k].did === "not" && x.did === "waits") { ordersSaid.set(x.order, "no-seat"); continue; }
      if (x.did === "waits") continue;
      if (x.did === "gone" || ordersNow.more) again = true;
      moved = true;
      ordersNow = Object.assign({}, ordersNow, { rows: ordersNow.rows.filter((o) => o.order !== x.order) });
      await ordersKept(O.noteAnswer(await readOrders(), x.order, x.did, Date.now()));
    }
  }
  if (again) { moveReadAt = 0; void teamWatch(""); }
  const win = theWindow;
  if (moved && win && !win.isDestroyed()) win.webContents.send("studio:people-orders-due");
}
const ORDERS_TOLD = 50; /* the service's bound on one report */
/* The notices the leader has not closed; the page asks after a nudge and as it starts, and names each it closed. */
answer("studio:people-orders", async () => guard(async () => ({ due: (await ordersLib()).dueOf(await readOrders()) })));
answer("studio:people-orders-seen", async (e, id) => guard(async () => {
  await ordersKept((await ordersLib()).noteSeen(await readOrders(), String(id || "")));
  return {};
}));
/** A move into a team this Studio does not lead yet, the leader having none: this Studio makes one, named for the team the members came from,
 *  as the one press that makes a team does, keeps it in the book at once, and names it to the service (move/team). The service holds the first
 *  team named for an order: where it already holds another, that one, made on the leader's other computer, is adopted and this Studio's own,
 *  empty, is ended. A team that cannot be made or named now (no grant, the relay's ceiling, its door not yet set at the service) is tried again
 *  later, never made twice; a naming the service refuses five times is given up, and the team's row says so. */
let moveStuckCleared = false;
async function moveMakeTeams() {
  const M = await moveLib(), at = await moveBookAt();
  const keep = (book) => writeMoveBook(at, book);
  if (!moveStuckCleared) { moveStuckCleared = true; const got = M.clearStuck(M.readBook(at)); if (got) keep(got); } /* plant:mv-shell-start */
  for (const move of Object.keys(M.readBook(at))) {
    let book = M.readBook(at);
    const m = book[move];
    if (!M.namingDue(m, Date.now())) continue; /* plant:mv-shell-due */
    try {
      let made = /^t-[0-9a-f]{16}$/.test(String(m.made)) ? m.made : "";
      if (!made) {
        mayWrite(at, book); /* a team made and not noted is made a second time at the next look */
        const r = await startTeamOnRelay(m.name || ""); /* plant:mv-shell-make */
        if (!r || !r.team || !r.team.id) continue;
        made = r.team.id;
        book = Object.assign({}, book, { [move]: Object.assign({}, m, { made }) });
        keep(book);
      }
      const open = await leadOpen();
      if (!open) continue;
      const answer = await (await licenceClient()).moveTeam(wire.licenceRequest, open, move, made, Date.now()); /* plant:mv-shell-name */
      const got = M.afterNaming(await readMoveBook(), move, made, answer, Date.now());
      if (got.book) keep(got.book);
      if (got.drop) await thread.call("endLedTeam", got.drop, await keyFileNow(), withHere({ onlyEmpty: true })); /* plant:mv-shell-drop */
      if (got.book) { await movePeopleKept(got.book); void teamWatch(""); }
    } catch (err) {
      process.stderr.write("studio  the team a move goes into could not be made or named: " + String(err && err.message || err) + "\n");
    }
  }
}
/* WHERE A NEWER HAND-UP LEFT OUT IS KEPT (src/move.mjs KEPT_DIR), in Studio's own folder. It may be the only copy of that catalog, so it
   leaves this folder outright only once it has landed as a separate catalog, and for the Recycle Bin where the person deletes it or no line in the
   book names it (moveKeptBin); its line goes only after that. */
async function moveKeptAt(move) { return path.join(app.getPath("userData"), (await moveLib()).KEPT_DIR, move ? String(move) : ""); }
/* Only once the catalog stands on its own (studio:v1-land, moveKeptLand). */
async function moveKeptDrop(move) {
  if (!/^[0-9a-f]{32}$/.test(String(move))) return;
  try { fs.rmSync(await moveKeptAt(move), { recursive: true, force: true }); } catch { /* the next pass's pruning takes it */ }
}
/** The file `name` in the kept folder `dir` where it is a regular file and no link, or null. */
function keptFileAt(dir, name) {
  const at = path.join(dir, path.basename(name));
  try { return fs.lstatSync(at).isFile() ? at : null; } catch { return null; }
}
/** What is kept of `move` sent to the Recycle Bin, each file under its own name, so the person can find it there. "" once nothing of it is left
 *  here, or the path that stayed, where Windows refused it or it is still there afterwards. */
async function moveKeptBin(move) {
  const dir = /^[0-9a-f]{32}$/.test(String(move)) ? folderAt(await moveKeptAt(move)) : null;
  if (!dir) return "";
  for (const name of fs.readdirSync(dir)) {
    const gone = keptFileAt(dir, name);
    if (!gone) return path.join(dir, name);
    try { await shell.trashItem(gone); } catch { return gone; }
    if (fs.existsSync(gone)) return gone;
  }
  try { fs.rmdirSync(dir); } catch { /* an empty folder: the next pass takes it */ }
  return "";
}
/* The line of `move`'s newer hand-up gone from the book. */
async function moveNewerGone(move) {
  const M = await moveLib(), at = await moveBookAt(), n = M.noteNewerGone(M.readBook(at), String(move || ""));
  if (n) writeMoveBook(at, n);
}
/** The kept catalog `file` of `move`, its team no longer here, landed in the Library with nobody pressing (src/studio.mjs landKept), where it is the
 *  notice; then its line and its file go. A landing that fails, or a folder nothing may be written to now, leaves both for the next pass. */
async function moveKeptLand(move, file) {
  if (signingOut || holdBlocks(projectsRoot())) return;
  const M = await moveLib(), at = await moveBookAt(), book = M.readBook(at), n = M.noteLanding(book, move, crypto.randomUUID()), m = (n || book)[move];
  if (n) writeMoveBook(at, n);
  if (!m || !m.hand || !m.hand.newer) return;
  try { await thread.call("landKept", projectsRoot(), file, { id: m.hand.newer.id, account: catalogMark() }); }
  catch (err) { process.stderr.write("studio  a catalog kept from a move could not be landed: " + String(err && err.message || err) + "\n"); return; }
  await moveNewerGone(move);
  await moveKeptDrop(move);
}
/* What is kept of `move`, which no team's row can offer: landed where `book` still holds its line, else sent to the Recycle Bin. */
async function moveKeptLetGo(book, move) {
  const n = book && book[move] && book[move].hand && book[move].hand.newer;
  const file = n && n.file ? keptFileAt(await moveKeptAt(move), String(n.file)) : null;
  if (file) return moveKeptLand(move, file);
  if (!(await moveKeptBin(move))) await moveNewerGone(move);
}
/** At each pass of the watch: what is kept of a move no team's row can offer any more is let go of (moveKeptLetGo). A book, or a teams file, that is
 *  there and does not read says nothing of what is still kept, so nothing goes. */
async function moveKeptPrune() {
  let names = [], book = {}, held = null;
  try { names = fs.readdirSync(await moveKeptAt("")); } catch { names = []; }
  if (!names.length) return;
  try { book = JSON.parse(fs.readFileSync(await moveBookAt(), "utf8")); } catch (err) { if (!err || err.code !== "ENOENT") return; }
  const at = await teamsAt();
  try { held = fs.existsSync(at) ? new Set(Object.keys((await teamStore()).teamsRead(at))) : null; } catch { held = null; }
  const M = await moveLib();
  for (const move of M.keptStale(book, names, Date.now(), held)) await moveKeptLetGo(book, move); /* plant:mv-shell-prune */
}
/* DELETE THIS COPY, or Close where none is kept: the kept catalog to the Recycle Bin first, then the line off the team's row. Where Windows
   refuses, both stay and the page is told so, as Remove tells it. */
answer("studio:move-dismiss", async (e, move) => guard(async () => {
  const id = String(move || ""), stayed = await moveKeptBin(id);
  if (stayed) return projectStays(PROJECT_STAYED, stayed);
  await moveNewerGone(id); /* plant:mv-shell-dismiss */
  return { ok: true };
}));
/* ADD AS A SEPARATE CATALOG: the kept catalog of a move's newer hand-up, chosen for the landing road any catalog file takes (the upgrade cover),
   which lands it as a second catalog of its own name. A move with nothing kept answers no file. */
answer("studio:move-copy", async (e, move) => guard(async () => {
  const m = (await readMoveBook())[String(move || "")];
  const file = m && m.hand && m.hand.newer && typeof m.hand.newer.file === "string" ? m.hand.newer.file : "";
  const inside = !!file && path.dirname(path.dirname(path.resolve(file))) === await moveKeptAt("");
  return { file: inside && fs.existsSync(file) ? chosen.keep("v1", file) : null }; /* plant:mv-shell-copy */
}));
/** The hand-ups of the moves into team `t` that this Studio has not taken up, taken up as drafts, each move once; a later hand-up of a higher
 *  revision replaces a draft taken up while nothing is on top of it (src/studio.mjs takeUpHandUps). Then the licence service is told of each
 *  hand-up taken up and not yet told (move/taken), so it names no further desk to hand the catalog up; one it could not hear is told at a
 *  later pass. */
async function moveTakeUp(t, secret) {
  const M = await moveLib(), at = await moveBookAt(), book = M.readBook(at);
  const awaiting = Object.keys(book).filter((id) => book[id] && book[id].kind === "in" && book[id].into === t.team && !Number.isFinite(book[id].handUp));
  const open = M.handsOpen(book, t.team);
  if ((awaiting.length || Object.keys(open).length) && !holdBlocks(projectsRoot())) {
    mayWrite(at, book); /* what is taken up is noted here */
    const names = Object.fromEntries(awaiting.map((id) => [id, book[id].name]));
    const r = await thread.call("takeUpHandUps", t.folder, await keyFileNow(), secret, { moves: awaiting, open, names, root: projectsRoot(), work: path.join(workDir(), "handup"),
      keep: await moveKeptAt("") });
    let now = await readMoveBook(), wrote = false;
    for (const x of (r && Array.isArray(r.taken) ? r.taken : [])) { const n = M.noteTakenUp(now, x.move, Date.now(), x); if (n) { now = n; wrote = true; } } /* plant:mv-shell-take */
    for (const x of (r && Array.isArray(r.replaced) ? r.replaced : [])) { const n = M.noteReplaced(now, x.move, x); if (n) { now = n; wrote = true; } } /* plant:mv-shell-replace */
    for (const x of (r && Array.isArray(r.closed) ? r.closed : [])) { const n = M.noteReplaced(now, x.move, null, x, Date.now()); if (n) { now = n; wrote = true; } } /* plant:mv-shell-closed */
    if (wrote) writeMoveBook(at, now);
    (r && Array.isArray(r.refused) ? r.refused : []).forEach((x) => process.stderr.write("studio  the hand-up from " + x.desk + " was not taken up: " + x.why + "\n"));
  }
  const tells = M.tellsDue(await readMoveBook());
  const lead = tells.length ? await leadOpen() : null;
  for (const move of lead ? tells : []) {
    let answer = null;
    try { answer = await (await licenceClient()).moveTaken(wire.licenceRequest, lead, move, Date.now()); } catch { answer = null; } /* plant:mv-shell-tell */
    /* Heard, or refused as no order of this leader's (one put back or erased meanwhile): told either way; unreached is told later. */
    if (answer && (answer.ok === true || answer.reason === "no-seat")) {
      const n = M.noteTold(await readMoveBook(), move);
      if (n) writeMoveBook(at, n);
    }
  }
}
/* A MEMBER SEATED BY THEIR OWN JOIN IS LET IN AT THEIR RELAY TEAM'S DOOR (board 1017, fold 95's B; the requirement is one seamless step,
   optimally without any codes to write down or share with other people). The lead's list (person/list) names every person an admission of this
   lead's placed on one of its own teams, with that team, whether the seat is held now and when they were placed. The watch reads it only at a
   look whose first pass refused a request (src/desk-seat.mjs doorLook), never on a quiet look, and keeps in team-people.json each person listed
   as added, seated and on that team (joinedPeople), as admit-by-code's entry is kept; a kept Join the list no longer shows so goes. The reads are
   spaced JOIN_MIN_MS and come out of a store that fills again (src/desk-seat.mjs readsAt), below the route's sixty an hour per lead and per
   address; the people screen's reads are its own. */
const JOIN_MIN_MS = 500;
let joinList = { at: 0, people: null }, joinRelook = null, joinReads = null;
/* The teams whose door waits for a read: the look set for it is at all of them, each past its gathering (watchOnce). */
const joinOwed = new Set();
/* By team, the waiting computers nobody can name that the list was read for (doorLook's `asked`); a start asks about each once more. */
const knocksAsked = new Map();
/** The lead's list as read at or after `since` (one the people screen made then counts), else read now: `{at, people}`; null where no read may
 *  be made now (within JOIN_MIN_MS of the last, none left in the store, or the service not reached after an earlier answer); false where
 *  no list is to be had at all (no relay team of this Studio, not signed in, no lead key open, never answered). */
async function joinedFresh(teamId, since) {
  if (!(await relayIdOf(teamId)) || readServiceState().by !== "signin") return false;
  const now = Date.now(), { readsAt } = await deskSeatLib();
  /* A list from after now was read before the clock was set back: how old it is cannot be told. */
  if (joinList.at > now) joinList = Object.assign({}, joinList, { at: 0 });
  if (joinList.people && joinList.at >= since) return joinList;
  joinReads = readsAt(joinReads, now);
  if (now - joinList.at < JOIN_MIN_MS || joinReads.left < 1) return null; /* plant:jd-shell-budget */
  const open = await leadOpen();
  if (!open) return false;
  const at = Date.now();
  joinReads = Object.assign({}, joinReads, { left: joinReads.left - 1 });
  let a = null;
  try { a = await (await licenceClient()).listPeople(wire.licenceRequest, open, at); } catch { a = null; }
  if (a) leaderList(a);
  if (!a || a.ok !== true) return joinList.people ? null : false;
  joinList = { at, people: a.people };
  await moveKept(a, at); /* plant:mv-shell-list */
  return joinList;
}
/** A look at team row `t` set for when the next read of the list may be made: one for every team that waits for a read. */
async function joinRelookFor(t) {
  joinOwed.add(t.team);
  const { readWait } = await deskSeatLib();
  if (joinRelook) return;
  const now = Date.now(), next = Math.max(joinList.at + JOIN_MIN_MS - now, readWait(joinReads, now));
  joinRelook = setTimeout(() => { joinRelook = null; teamWatch(""); }, Math.max(1000, next + 200));
}
async function joinedKept(teamId, people, at) {
  const next = (await deskSeatLib()).joinedPeople(readTeamPeople(), teamId, people, at); /* plant:jd-shell-pass */
  if (next) writeTeamPeople(next);
}
/* An ask lives thirty days at the service (core.mjs ASK_DAYS); when it was made is its end less that. */
const ASK_SHOWN_MS = 30 * 86400000;
/** The service's `left` kept beside the sign-in (src/licence-client.mjs keepWho), as the page reads it: [{key, team}], the key the licence
 *  left and when, the team its admission named or null; none where nobody is signed in. */
function leftNow(st) {
  if (st.by !== "signin" || !Array.isArray(st.signinLeft)) return [];
  return st.signinLeft.filter((x) => x && /^[0-9a-f]{32}$/.test(String(x.licence)) && Number.isSafeInteger(x.at))
    .map((x) => ({ key: x.licence + ":" + x.at, team: TEAM_PLACE.test(String(x.team)) ? x.team : null, why: x.why === "no-seat" ? "no-seat" : "own-licence" }));
}
answer("studio:people-list", async (e, dir) => guard(async () => {
  const st = readServiceState(), project = String(dir == null ? "" : dir);
  if (st.by !== "signin") return { people: [] };
  const teamId = await teamIdOf(project);
  if (!teamId) return { people: [] };
  const open = await leadOpen();
  if (!open) return { people: [] };
  /* Dated from when it was asked, not when the answer came (the test architect's finding 5 on c2ccb0e1). */
  const listAt = Date.now(); /* plant:jd-shell-asked */
  const a = await (await licenceClient()).listPeople(wire.licenceRequest, open, listAt);
  leaderList(a);
  if (a.ok !== true) return { people: [], reason: a.reason };
  /* The read is the watch's too: the Joins it names on this relay team are kept now (joinedFresh). */
  joinList = { at: listAt, people: a.people };
  await moveKept(a, listAt); /* plant:mv-shell-people-list */
  if (await relayIdOf(teamId)) await joinedKept(teamId, a.people, listAt);
  /* Someone already admitted to this team, or whose desk on it holds a seat, is not asked about again; one marked removed is.
     Where a coming seat reduction is known, seated people stay in the list (marked `seated`) so the lead can mark who stays. */
  const people = readTeamPeople(), books = readSeatBooks();
  if (unreadOf(people) || unreadOf(books)) throw unreadOf(people) || unreadOf(books); /* who is on the team is not known: the page keeps what it had */
  const admitted = people[teamId] || {}, book = books[teamId];
  const seated = new Set(Object.values(book && book.desks && typeof book.desks === "object" ? book.desks : {}).map((x) => x && x.seat).filter(Boolean));
  const inTeam = (p) => !!admitted[p] && !Number.isFinite(admitted[p].removed);
  const red = a.reduction || null;
  /* A licence whose seats follow Entra: the role decides the seat, so the list offers nobody to admit; its read still keeps the Joins above. */
  const list = st.signinManaged === true ? [] /* plant:mj-shell-no-admit */
    : red ? a.people : a.people.filter((p) => !inTeam(p.person) && !seated.has(p.person));
  /* No code reaches the page (board 1017): each row by the person's pseudonym, with the name and address the service gives for someone added,
     and whether it is the owner's own, by the pseudonym this Studio's own seat certificate on the licence names it by. */
  const ownP = st.seatCerts && st.seatCerts.studio && typeof st.seatCerts.studio.person === "string" ? st.seatCerts.studio.person : "";
  const rows = list.map((p) => Object.assign({ person: p.person, signedIn: p.signedIn },
    p.name ? { name: p.name } : {}, p.address ? { address: p.address } : {},
    st.signinOwner === true && !!ownP && p.person === ownP ? { owner: true } : {}, /* plant:cr-shell-own */
    p.added === false ? { added: false } : {},
    p.waiting === true ? { waiting: true } : {} /* plant:seat-wait-shell-list */,
    typeof p.stays === "boolean" ? { stays: p.stays } : {},
    red && (inTeam(p.person) || seated.has(p.person)) ? { seated: true } : {}));
  const staysKept = red && Array.isArray(a.staysKept) ? a.staysKept.filter((p) => typeof p === "string" && /^[0-9a-f]{64}$/.test(p)) : []; /* plant:seat-team-shell-kept */
  /* Board 1017's member invitation: the invitations this Studio typed for this team, waiting, with the address typed and when; and the Joins
     on an address nobody vouched (source "unconfirmed") for this team, with whoever left it and asks to join it again (`again`), each with what the provider says of the person. */
  const relayId = await relayIdOf(teamId);
  pruneTyped("desk", a.invites.map((x) => x.invite));
  const typedDesk = readTyped().desk;
  const invites = a.invites.filter((x) => typedDesk[x.invite] && typedDesk[x.invite].team === teamId)
    .map((x) => Object.assign({ invite: x.invite, address: String(typedDesk[x.invite].address || ""), at: Number(typedDesk[x.invite].at) || null, until: x.until, claimed: x.claimed },
      x.mail ? { mail: x.mail, mailAt: x.mailAt } : {}, x.elsewhere === true ? { elsewhere: true } : {}, x.declined === true ? { declined: true } : {}));
  /* A team shows the Joins that came to its own relay id, so a Join that names no team is shown on none. */
  const confirms = a.asks.filter((x) => (x.source === "unconfirmed" || x.again === true) && !!relayId && x.team === relayId) /* plant:confirm-shell-asks */
    .map((x) => Object.assign({ ask: x.ask, person: x.person, name: x.name, address: x.address, provider: x.provider, account: x.account, domain: x.domain,
      claimants: x.claimants, at: x.until ? x.until - ASK_SHOWN_MS : null }, x.again === true ? { again: true } : {}));
  /* Who left this team for a licence of their own (the service's `left`): each by the name, else the address, the list gives them; one it gives
     neither is not said. */
  const named = new Map(a.people.map((p) => [p.person, p.name || p.address || ""]));
  const left = (Array.isArray(a.left) ? a.left : []).filter((x) => x.why !== "no-seat" && x.team === teamId && named.get(x.person)) /* plant:left-shell-team */
    .map((x) => ({ person: x.person, name: named.get(x.person), at: x.at }));
  /* The trial's people this licence had no seat for when it was bought (the service's `left`, "no-seat", the owner's alone): their names, said
     once on every team's screen, since the seats are the licence's; one the service names nothing for is not said. */
  const noSeat = (Array.isArray(a.left) ? a.left : []).filter((x) => x.why === "no-seat" && typeof x.name === "string" && x.name.trim()) /* plant:no-seat-shell */
    .map((x) => x.name.trim());
  /* The addresses of the people on THIS team, admitted or seated and not marked removed, which the list above leaves out: the page tells from them
     who is on the team already. Someone only being put on it again would let back is not among them, so the leader can invite them. */
  const K = await teamStore(), D = await deskSeatLib(), offs = K.removalsAll(K.removedOf(await teamsAt(), teamId));
  const lastOff = (p) => Math.max(0, ...offs.filter((r) => !r.person || r.person === p).map(K.offTime));
  const members = a.people.filter((p) => p.address && ((inTeam(p.person) && (seated.has(p.person) || !D.offSince(p, teamId, admitted[p.person], lastOff(p.person)))) /* plant:members-off */ || (seated.has(p.person) && !(admitted[p.person] && Number.isFinite(admitted[p.person].removed))))).map((p) => p.address);
  /* On the team, admitted here or by the service's own word (joinedKept), with no computer on it: a row of their own, and so a Remove. */
  const relayed = K.relayTeams(await teamsAt()).find((t) => t.team === teamId), bookNow = readSeatBooks();
  const file = relayed ? (await (await teamLib()).heldTeam(relayed.folder, { key: await keyFileNow() }).catch(() => ({ team: null }))).team : null;
  const onDesk = new Set((file ? file.roster : []).map((e) => personOfDesk(teamId, e.desk.id, bookNow)).filter(Boolean));
  /* Not one a removal on record holds off, the leader's other computer's too: by their own record even once the service names them on no team. */
  const ownOff = (p) => Math.max(0, ...offs.filter((r) => r.person === p).map(K.offTime));
  const heldOff = (p) => D.offSince(p, teamId, admitted[p.person], lastOff(p.person)) || D.offSince(Object.assign({}, p, { team: teamId }), teamId, admitted[p.person], ownOff(p.person)); /* plant:away-held-off */
  const awayNow = !file ? [] : a.people.filter((p) => !onDesk.has(p.person) && inTeam(p.person) && !heldOff(p)); /* plant:away-list */
  /* The computers on the team whose person is not known: one of them may be theirs. */
  const unnamed = !file ? [] : file.roster.map((e) => e.desk.id).filter((d) => !personOfDesk(teamId, d, bookNow));
  const facts = awayNow.length ? await removalShown(teamId, [], awayNow.map((p) => p.person)) : {};
  const away = awayNow.map((p) => Object.assign({ person: p.person, name: p.name || "", address: p.address || "" }, facts[p.person] ? { removal: facts[p.person] } : {}));
  return Object.assign({ people: rows, members, away, unnamed, invites, confirms, relay: !!relayId }, st.signinManaged === true ? { managed: true } : {}, a.mailing === true ? { mailing: true } : {}, a.mailFrom ? { mailFrom: a.mailFrom } : {}, red ? { reduction: red } : {}, staysKept.length ? { staysKept } : {}, /* plant:seat-team-shell-list */
    left.length ? { left } : {}, noSeat.length ? { noSeat } : {});
}));
answer("studio:person-admit", async (e, dir, person, from) => guard(async () => {
  const R = await refusal(), C = await licenceClient(), st = readServiceState();
  const project = String(dir == null ? "" : dir), none = "person-lead";
  const refuseFor = (reason) => { const no = R.refuse(licenceSaid(reason)); no.said.why = reason; return no; };
  if (st.by !== "signin") throw refuseFor("person-lead"); /* plant:wf-refuse */
  const teamId = await teamIdOf(project);
  if (!teamId) throw refuseFor("person-lead");
  const open = await leadReady(R);
  /* In turn with any withdrawal under way (withdrawOwed), so the admission is the later of the two at the service and here. */
  const a = await peopleInTurn(async () => {
    /* The page names the person by the pseudonym the list gave, and the service admits by it (board 1017: Studio sends no person's code). */
    const got = await C.admitPerson(wire.licenceRequest, open, String(person == null ? "" : person), Date.now());
    if (!got || got.ok !== true) return got;
    const all = readTeamPeople();
    /* The service's admission is the licence's: admitted again, no other team's removal still owes its withdrawal. */
    for (const id of Object.keys(all)) {
      const e = all[id] && typeof all[id] === "object" ? all[id][got.person] : null;
      if (e && typeof e === "object" && e.withdraw === true) { const kept = Object.assign({}, e); delete kept.withdraw; all[id] = Object.assign({}, all[id], { [got.person]: kept }); }
    }
    const mine = Object.assign({}, all[teamId] || {});
    /* By the service's clock, and after every removal this Studio holds a record of. */
    const K = await teamStore(), gone = K.removalsAll(K.removedOf(await teamsAt(), teamId)).map((r) => K.offTime(r) + 1), now = Date.now();
    mine[got.person] = { via: "admit", at: now, placed: Math.max(wire.serviceTime(now) || 0, ...gone) }; /* plant:cr-shell-kept */
    writeTeamPeople(Object.assign(all, { [teamId]: mine }));
    K.dropRemoval(await teamsAt(), teamId, awayId(got.person)); /* a removal of theirs still waiting is not meant any more */
    return got;
  });
  if (a && a.ok !== true && a.reason === "full") throw fullSaid(R); /* plant:full-admit */
  if (!a || a.ok !== true) throw refuseFor(a && a.reason === "no-seat" ? none : (a && a.reason) || "unreached");
  /* A desk of that person already asking is let in now, not at the next look; not awaited, the watch says its own failures. */
  const watched = (await teamStore()).watchedTeams(await teamsAt()).find((t) => t.team === teamId);
  if (watched) teamWatch(watched.folder);
  return { admitted: a.person, removal: (await removalShown(teamId, [], [a.person]))[a.person] || null };
}));
/* BOARD 1017'S MEMBER INVITATION (a lead invites a member by email address from Studio's roster): the address typed
   goes to the service's invite route with the team's relay id where it has one, and is kept here by the handle; Withdraw by the handle; an
   unvouched Join confirmed (person/admit by ask) or declined (ask/refuse). No mail is sent and no code is shown. */
/* The service's refusals of an invitation said in the invitation's own words (LICENCE_SAID "invite-<reason>"); a lower-case name, so the frame reader takes these as licenceSaid's reason, not as frames. */
const inviteReasons = ["several", "gone", "not-signed-in"];
async function teamActReady(R, dir, act) {
  const st = readServiceState(), none = "person-lead-" + act;
  /* The three acts on a person who waits say which it is: nobody signed in, or a catalog on no team. */
  const no = () => { const x = R.refuse(licenceSaid(none)); if (act !== "invite") x.said.why = st.by === "signin" ? "no-team" : "no-signin"; return x; };
  if (st.by !== "signin") throw no();
  const teamId = await teamIdOf(String(dir == null ? "" : dir));
  if (!teamId) throw no();
  let open = null;
  try { open = await leadReady(R); }
  catch (x) { if (act !== "invite" && x && x.said && x.said.frame === SIGNING_NONE) x.said.why = "no-signing"; throw x; }
  return { teamId, open, relayId: (await relayIdOf(teamId)) || undefined };
}
/* A refusal of an invitation carries `why`, the name of its sentence, so the page lists it by kind and not by wording: "no-relay" where the
   team has no relay, "unknown" where the service gave a reason this table has no sentence for, and the kind's own name otherwise. */
const SIGNING_NONE = "Not sent. This Studio cannot sign on this computer. Sign in again to restore signing.";
function inviteWhy(x, note) {
  if (!x || !x.said || x.said.why) return x;
  if (x.said.frame === SIGNING_NONE) { x.said.why = "no-signing"; return x; }
  const own = Object.keys(LICENCE_SAID).find((k) => LICENCE_SAID[k] === x.said.frame);
  if (own === "unreached" && (note.folder || (note.reason && note.reason !== "unreached"))) x.said.why = note.folder ? "no-relay" : "unknown";
  else if (own) x.said.why = own;
  return x;
}
async function invitePersonAct(dir, address, note, list) {
  const R = await refusal(), C = await licenceClient(), typed = C.addressForm(typeof address === "string" ? address : "");
  const project = String(dir == null ? "" : dir);
  if (!typed) throw R.refuse(licenceSaid("lead-name-address"));
  const { teamId, open, relayId } = await teamActReady(R, project, "invite");
  note.folder = !relayId;
  /* An address is offered on a relay team alone (board 1017, finding B). */
  if (!relayId) throw R.refuse(licenceSaid("unreached")); /* plant:invite-folder */
  /* A removal still owed goes first, so it spends what was sent before it and never this. */
  await withdrawOwed(); /* plant:invite-after-owed */
  /* The email the service sends is in this Studio's language. */
  const a = await C.invitePerson(wire.licenceRequest, open, typed, relayId, Date.now(), undefined, list === true, recoveryLang() === "pl" ? "pl" : "en");
  note.reason = a ? a.reason : null;
  if (a && a.ok !== true && a.reason === "removed" && a.listed === true) throw R.refuse(licenceSaid("removed-listed"));
  if (a && a.ok !== true && a.reason === "already-invited" && a.name) throw R.refuse(licenceSaid("already-invited-named"), { NAME: a.name }); /* plant:invite-held-said */
  if (a && a.ok !== true && a.reason === "domain" && a.domain) throw R.refuse(licenceSaid(a.public ? "invite-public-domain" : "invite-domain"), { DOMAIN: a.domain });
  if (!a || a.ok !== true) throw R.refuse(licenceSaidElse(a && a.reason === "no-seat" ? "person-lead-invite" : a && inviteReasons.includes(a.reason) ? "invite-" + a.reason : a && a.reason));
  keepTyped("desk", a.invite, { address: typed, at: Date.now(), team: teamId }, R);
  return Object.assign({ invite: a.invite }, a.mail ? { mail: a.mail } : {});
}
answer("studio:person-invite", async (e, dir, address, list) => guard(async () => {
  const note = {};
  try { return await invitePersonAct(dir, address, note, list === true); } catch (x) { throw inviteWhy(x, note); }
}));
answer("studio:person-invite-withdraw", async (e, dir, invite) => guard(async () => {
  const R = await refusal(), C = await licenceClient(), h = String(invite == null ? "" : invite);
  const project = String(dir == null ? "" : dir);
  if (!/^[0-9a-f]{32}$/.test(h)) throw R.refuse(licenceSaid("person-lead-withdraw"));
  const { open } = await teamActReady(R, project, "withdraw");
  const a = await C.withdrawInvite(wire.licenceRequest, open, h, Date.now());
  if (!a || a.ok !== true) throw personNo(R, a, "person-lead-withdraw");
  forgetTyped(h);
  return { withdrawn: true };
}));
answer("studio:person-confirm", async (e, dir, ask) => guard(async () => {
  const R = await refusal(), C = await licenceClient(), id = String(ask == null ? "" : ask);
  const project = String(dir == null ? "" : dir);
  if (!/^[0-9a-f]{32}$/.test(id)) throw R.refuse(licenceSaid("person-lead-confirm"));
  const { open, relayId } = await teamActReady(R, project, "confirm");
  const a = await C.admitAsk(wire.licenceRequest, open, id, relayId, Date.now());
  if (a && a.ok !== true && a.reason === "full") throw fullSaid(R); /* plant:full-confirm */
  if (!a || a.ok !== true) throw personNo(R, a, "person-lead-confirm");
  /* The confirm seats the person on this team: the list read before it no longer says so, so the watch's next look reads it afresh (joinedFresh). */
  joinList = Object.assign({}, joinList, { at: 0 }); /* plant:jd-shell-confirm */
  return { confirmed: true };
}));
answer("studio:person-decline", async (e, dir, ask) => guard(async () => {
  const R = await refusal(), C = await licenceClient(), id = String(ask == null ? "" : ask);
  const project = String(dir == null ? "" : dir);
  if (!/^[0-9a-f]{32}$/.test(id)) throw R.refuse(licenceSaid("person-lead-decline"));
  const { open } = await teamActReady(R, project, "decline");
  const a = await C.refuseAsk(wire.licenceRequest, open, id, Date.now());
  if (!a || a.ok !== true) throw personNo(R, a, "person-lead-decline");
  return { declined: true };
}));
answer("studio:seat-stay", async (e, dir, chosen) => guard(async () => {
  const R = await refusal(), C = await licenceClient(), st = readServiceState();
  const project = String(dir == null ? "" : dir);
  if (st.by !== "signin") throw R.refuse(licenceSaid("not-lead"));
  const teamId = await teamIdOf(project);
  if (!teamId) throw R.refuse(licenceSaid("not-lead"));
  if (!Array.isArray(chosen)) throw R.refuse(licenceSaid("stay-none"));
  const open = await leadReady(R);
  const persons = [], seen = new Set();
  for (const raw of chosen) {
    if (typeof raw !== "string") throw R.refuse(licenceSaid("stay-none"));
    const s = raw.trim();
    /* Each by the pseudonym the list gave (board 1017: Studio sends no person's code). */
    const person = s;
    if (!/^[0-9a-f]{64}$/.test(person)) throw R.refuse(licenceSaid("stay-none"));
    if (!seen.has(person)) { seen.add(person); persons.push(person); }
  }
  const a = await C.seatStay(wire.licenceRequest, open, persons, Date.now()); /* plant:stay-shell-persons */
  if (!a || a.ok !== true) throw R.refuse(licenceSaidElse(a && (C.STAY_REFUSED[a.reason] || a.reason))); /* plant:seat-team-shell-stay */
  return { stays: a.stays };
}));
answer("studio:licence-check", async () => guard(async () => {
  const K = await teamStore(), at = await teamsAt();
  for (const t of K.relayTeams(at)) if (t.revoked) K.markRelay(at, t.team, { revokedNone: false }); /* plant:rr-check-fetch */
  const r = await licenceOnce(true);
  if (!(r && r.got && r.got.grant === "kept")) {
    for (const t of K.relayTeams(at)) if (t.revoked) K.markRelay(at, t.team, { revokedNone: true });
  }
  relaySync(true); /* plant:rr-check-ask */
  if (r && r.reason) {
    const refused = (await refusal()).refuse(licenceSaidElse(r.reason));
    refused.said.why = String(r.reason);
    throw refused;
  }
  return licenceNow();
}));
/* THE CUSTOMER'S OWN AI SERVICE (board 992; src/customer-ai.mjs's head carries the words). The person
   chooses a service, an address where it has more than one, a model and a key; their organisation may set any of them in
   Group Policy (src/ai-policy.cjs), and then the policy's stands (default (1), in src/customer-ai.mjs's policyWins). What
   the person chose is in ai-service.json beside Studio's settings, with no key in it; the key is sealed by the operating
   system with the address it was given for (src/customer-ai.mjs, keySealed), and the page is told only whether one is
   kept. The one request any of this makes is aiAskNow's ask, through src/wire.cjs's AI door; the connection test in
   Settings asks it a fixed sentence and no catalog text. "Remove my data" takes these files with it (RESET_KEEP_NAMES does
   not name them).
   ON A MANAGED COMPUTER the organisation's service is asked or none: what the person saved, their key included, is neither used nor
   changed, and only a key the organisation's settings do not give is taken, into ai-key-managed.json. */
const customerAi = lazy("customer-ai.mjs");
const { aiPolicyText, aiPolicyLook, aiPolicyUnread } = require(path.join(ROOT, "src", "ai-policy.cjs"));
/* A MANAGED INSTALLATION (decision 49, held for a ruling): the six values of the same key that say who may sign in here and
   what this computer shows (src/managed-policy.cjs), read as the shell loads and held: no publish starts reg.exe for it
   (tests/leak-hunt.mjs lh2), and a change pushed is taken at the next start. A reading that failed is never no policy: while
   none has succeeded the computer is held as managed, it is read again unasked and at the press that needs it, and no
   sign-in, renewal, AI ask or act such a computer may refuse goes on. */
const managedPolicy = require(path.join(ROOT, "src", "managed-policy.cjs"));
const POLICY_UNREAD = "The organisation's settings could not be read just now. Etiuda Studio will try again.";
const POLICY_THERE = "The organisation's settings for Etiuda could not be read on this computer.";
const POLICY_REFUSED = "Signing in is not possible yet: this Windows account is not allowed to read the organisation's settings for Etiuda. The computer's administrator can allow it.";
/* The key's text is read once and kept for PersonalStore too (leadStorePolicy), so no second reg.exe starts for it. */
let policyTextRead = null, managedRead = managedPolicy.NONE;
const policyWaits = () => policyTextRead === null;
/* Whether signing in and its renewal wait too: not where the policy cannot be read here at all, when a person signs in and everything
   else it could forbid stays held. */
const policyShuts = () => policyWaits() && aiPolicyUnread() !== "missed"; /* plant:mp-missed */
/** Why the page says the settings were not read: "missed" not applied; "refused" or "there", nothing held, so signing in waits; else "unread". */
const policyUnreadShown = () => { const why = aiPolicyUnread(); return !why ? {} : { policyUnread: why === "missed" || (why !== "waits" && policyWaits()) ? why : "unread" }; };
/** `text` as src/ai-policy.cjs answered it; true where it is the first reading that succeeded. */
function policyTaken(text) {
  if (!policyWaits() || typeof text !== "string") return false;
  policyTextRead = text; managedRead = managedPolicy.managedPolicyFrom(text);
  return true;
}
policyTaken(aiPolicyText());
/* What was held back while it was unread is taken now, and the page reads the licence's answer again. */
function policyArrived() {
  noUpdateRead = { at: 0, off: false };
  if (noteTick) noteOnce();
  licenceSignal();
  /* Reached from a timer too, where a throw would end the process. */
  new Promise((done) => done(leadStoreLook(false))).then(() => replaceGoes()).catch((err) => { process.stderr.write("studio  what waited on the policy was not taken up: " + String(err && err.message || err) + "\n"); });
}
/** A press that needs the policy reads it again, and where it still cannot be read is refused and says so. */
async function policyKnown(R, signs) {
  if (!policyWaits()) return;
  if (policyTaken(await new Promise((done) => aiPolicyLook(done)))) policyArrived();
  if (!policyWaits() || (signs === true && !policyShuts())) return;
  const why = aiPolicyUnread(), no = R.refuse(why === "refused" && signs === true ? POLICY_REFUSED : why === "refused" || why === "there" ? POLICY_THERE : POLICY_UNREAD); /* plant:mp-refused-said */
  no.said.why = "policy-unread";
  throw no;
}
function managedNow() { return managedRead; }
/** Whether this computer is managed (Managed set, or the policy unread), and shared (SharedComputer set with it). */
const managedHere = () => policyWaits() || managedNow().managed === true;
const sharedHere = () => managedHere() && managedNow().shared === true;
/** Whether the person signed in here owns the licence, as an act may treat them: never on a managed computer, where every act of
 *  the licence's owner is the organisation's (decision 49). */
const ownerHere = (st) => st.by === "signin" && st.signinOwner === true && !managedHere(); /* plant:mp-owner */
/** The role the person signed in here holds on the licence chosen for Administration ("owner", "coadmin", "directory"), or "". */
const chosenRole = (st) => { const v = administersView(st), on = v.administers.find((x) => x.licence === v.adminLicence); return on && typeof on.role === "string" ? on.role : ""; };
/** Whether this Studio may take the licence's administrative acts the service lets an owner or a co-administrator take: the teams, a
 *  team's leader, a seat freed. The service judges each; a directory's licence is the directory's. */
/** A managed computer refuses the act in the locked row's sentence, so the person is told why. */
async function notManaged(R) {
  await policyKnown(R);
  if (managedHere()) throw R.refuse(licenceSaid("managed-act")); /* plant:mp-refuse */
}
const adminHere = (st) => ownerHere(st) || (st.by === "signin" && !managedHere() && ["owner", "coadmin"].indexOf(chosenRole(st)) >= 0); /* plant:admin-here */
/* What the page is told of the policy: nothing where none is set, so the answer is today's byte for byte. */
function managedShown() {
  const p = managedNow();
  return p.any ? { policy: { any: true, managed: p.managed, shared: p.shared, personal: p.personal, provider: p.provider, tenant: p.tenant,
    closed: p.closed, contact: p.contact } } : {};
}
/* An act a managed computer does not offer, refused here as well as absent from the page (decision 49). */
function aiServiceAt() { return path.join(app.getPath("userData"), "ai-service.json"); }
function aiServiceRead() {
  try { const s = JSON.parse(readOwn(aiServiceAt(), "utf8")); return s && typeof s === "object" && !Array.isArray(s) ? s : {}; }
  catch (e) { return unreadAs({}, e); }
}
/* DEFAULT (2), the chief of staff, for the vendor to confirm or change: the key has a file of its own, ai-key.json
   beside Studio's settings, sealed by the operating system, and not beside the licence's purchase key in
   licence-service.json. To change it, change these two functions. */
function aiKeyAt() { return path.join(app.getPath("userData"), "ai-key.json"); }
/* The key entered on a managed computer has a file apart, the only one read there: a key the person kept may be their own account's. */
function aiKeyOrgAt() { return path.join(app.getPath("userData"), "ai-key-managed.json"); }
function aiKeyRead(at = aiKeyAt()) { try { return JSON.parse(fs.readFileSync(at, "utf8")); } catch { return null; } }
function aiKeyWrite(doc, at = aiKeyAt()) {
  if (!doc) { try { fs.unlinkSync(at); } catch { /* none kept */ } return; }
  fs.mkdirSync(path.dirname(at), { recursive: true });
  writeWhole(at, JSON.stringify(doc, null, 1) + "\n");
}
/* A managed computer's page may say only that no service is there, so each value that cannot be used is named in the log, once and
   without what it holds. */
const aiUnusable = new Set();
function aiLogUnusable(said) {
  said.map((w) => w.said.vars.NAME).filter((n) => !aiUnusable.has(n)).forEach((n) => {
    aiUnusable.add(n);
    process.stderr.write("studio  the organisation's setting " + n + " cannot be used\n");
  });
}
/* A key entered while managed is for one address, and no page offers to forget it once that moves: a reading that names another
   address, or none, takes it. The person's own file is never this one's to take. */
function aiOrgKeySweep(C, named) {
  const doc = aiKeyRead(aiKeyOrgAt()), was = doc && C.keyAddress(vault, doc);
  if (doc && (!named.provider || !named.endpoint || (was !== null && was !== named.endpoint))) aiKeyWrite(null, aiKeyOrgAt()); /* plant:ai-managed-key-gone */
}
/* What is in force now: the policy read again on each ask, so a change an administrator pushes is taken without a restart. Managed is
   taken from that reading as well as from the held one, so no later ask goes to the person's own service. */
async function aiNow() {
  const C = await customerAi();
  const text = aiPolicyText();
  if (policyTaken(text)) policyArrived();
  const unread = text === null ? { message: POLICY_UNREAD, said: { frame: POLICY_UNREAD, vars: {} } } : null;
  const policy = C.aiPolicyFrom(text);
  const org = managedHere() || managedPolicy.managedPolicyFrom(text || "").managed === true; /* plant:ai-managed */
  if (org) aiLogUnusable(policy.said);
  if (!unread) aiOrgKeySweep(C, C.aiConfig({}, policy.got, true)); /* never on a reading that failed */
  const person = org ? {} : aiServiceRead();
  const cfg = C.aiConfig({ provider: person.provider, endpoint: person.endpoint, model: person.model }, policy.got, org);
  const key = org && !cfg.offered ? "" : C.keyFor(policy.got, vault, aiKeyRead(org ? aiKeyOrgAt() : aiKeyAt()), cfg);
  return { C, unread, policy, person, cfg, key };
}
/** WHAT A JOB WOULD SEND AND WHERE (src/customer-ai.mjs, aiSends), for the line the lead reads before it goes: `job` one of
 *  JOBS, `texts` the strings it will send. Sends nothing and holds no key. */
async function aiSendsNow(job, texts) {
  const { C, cfg } = await aiNow();
  return C.aiSends(cfg, job, texts);
}
/** THE ASK A JOB IS HANDED, once the lead has started it (stage 4): {ask, refusal}, `ask` src/customer-ai.mjs's aiAsk for
 *  `job` and what is in force, or null with `refusal` ({message, said}) saying what is missing. Called only from a channel
 *  the page opens on the lead's act, never on a timer or at start (tests/no-model.mjs 14). Every job but the connection test
 *  names what it would send (`shown`, aiShownOf) and the stamp of what the lead was shown: where the two differ there is no ask
 *  and no refusal. Judged here, on the service, the address and the model the request itself is made with, which `went.cfg` takes. */
async function aiAskNow(job, shown, stamp, went) {
  const { C, unread, cfg, key } = await aiNow();
  const no = unread || C.aiReady(cfg);
  if (no) return { ask: null, refusal: no };
  if (job !== "test" && (!shown || aiShownStamp(cfg, shown) !== stamp)) return { ask: null, refusal: null }; /* plant:ai-line-changed */
  if (went) Object.assign(went, { cfg, key });
  return { ask: C.aiAsk({ provider: cfg.provider, endpoint: cfg.endpoint, model: cfg.model, key, keyAway: cfg.keyAway }, wire.customerAiRequest, job), refusal: null };
}
/** An ask's answer as the person hears it: on a managed computer the organisation's own key is not theirs to check. */
const aiHeard = (C, cfg, a) => (cfg.org && cfg.managed.key ? C.orgKeyAnswer(a) : a);
/* What the page may know: never the key, only whether one is kept. */
async function aiShown() {
  const { C, unread, policy, cfg, key } = await aiNow();
  return { provider: cfg.provider, endpoint: cfg.given, address: cfg.endpoint, model: cfg.model, hasKey: !!key,
    managed: cfg.managed, keyNoService: !!cfg.keyNoService, sealable: vault.available(), ready: !unread && !C.aiReady(cfg), said: unread ? [unread] : policy.said,
    providers: Object.keys(C.PROVIDERS).map((id) => ({ id, endpoint: C.PROVIDERS[id].endpoint })),
    ...(cfg.org ? { org: true, offered: cfg.offered && !unread, unread: !!unread } : {}), ...(unread ? { ownKey: !!aiKeyRead() } : {}) };
}
answer("studio:ai-settings", async () => guard(async () => aiShown()));
/* A managed computer saves no service, address or model, whatever the page sends: only the key the person was given, where the
   settings give none, for the address they name; Forget takes that key, where it is for that address, and never the person's own. */
function aiOrgKey(C, R, cfg, unread, want, key, drop) {
  /* With the settings unread, whether this computer is managed is not known: the person may still take their own key away. */
  if (unread && drop && !key) { aiKeyWrite(null); return; } /* plant:ai-unread-forget */
  if (want.provider !== cfg.provider || want.endpoint !== cfg.given || want.model !== cfg.model || (cfg.managed.key && (key || drop))) throw R.refuse(C.SAID.managed); /* plant:ai-managed-save */
  if (!key && !drop) return;
  if (unread) throw R.refuse(unread.said.frame);
  if (!cfg.offered) throw R.refuse(C.SAID.noneOrg);
  try {
    if (drop) { if (C.keyOpened(vault, aiKeyRead(aiKeyOrgAt()), cfg.endpoint)) aiKeyWrite(null, aiKeyOrgAt()); }
    else {
      const sealed = C.keySealed(vault, cfg.endpoint, key);
      if (!sealed) throw R.refuse(noKeyring() ? C.SAID.unsealed : C.SAID.unsealedWindows);
      aiKeyWrite(sealed, aiKeyOrgAt());
    }
  } catch (e) { throw e && e.code ? R.settingFault(e) : e; }
}
/* `provider`, `endpoint` and `model` are the fields as the page holds them, `key` a new key or "" to keep the one kept, and
   `forget` true to forget it. A field the policy set is refused where the page sends another value for it. Where the person
   moves the address and gives no new key, the key kept is sealed again for the new address: the move is theirs. */
answer("studio:ai-save", async (e, provider, endpoint, model, key, forget) => guard(async () => {
  const { C, unread, policy, person, cfg } = await aiNow();
  const R = await refusal();
  const want = { provider: String(provider == null ? "" : provider).trim().slice(0, 40).toLowerCase(),
    endpoint: String(endpoint == null ? "" : endpoint).trim().slice(0, 2000), model: String(model == null ? "" : model).trim().slice(0, 200) };
  const newKey = String(key == null ? "" : key).trim().slice(0, 4000), drop = forget === true;
  if (cfg.org) { aiOrgKey(C, R, cfg, unread, want, newKey, drop); return aiShown(); }
  const moved = (f) => cfg.managed[f] && want[f] !== (f === "endpoint" ? cfg.given : cfg[f]);
  if (moved("provider") || moved("endpoint") || moved("model") || (cfg.managed.key && (newKey || drop))) throw R.refuse(C.SAID.managed);
  if (want.provider && !C.PROVIDERS[want.provider]) throw R.refuse(C.SAID.provider, { NAME: want.provider });
  if (want.endpoint) {
    const shaped = C.endpointShape(want.endpoint, want.provider);
    if (!shaped) throw R.refuse(C.SAID.endpoint, { URL: want.endpoint });
    want.endpoint = shaped;
  }
  const next = C.aiConfig(want, policy.got);
  /* Whether a kept key is forgotten below because the address moved: the answer says so (keyDropped), and the card with it. */
  const dropped = !drop && !newKey && next.endpoint !== cfg.endpoint && !!aiKeyRead();
  let sealed = null;
  if (newKey) { sealed = C.keySealed(vault, next.endpoint, newKey); if (!sealed) throw R.refuse(noKeyring() ? C.SAID.unsealed : C.SAID.unsealedWindows); }
  try {
    mayWrite(aiServiceAt(), person); /* over an unread one, the address compares wrong and the kept key is forgotten */
    fs.mkdirSync(path.dirname(aiServiceAt()), { recursive: true });
    writeWhole(aiServiceAt(), JSON.stringify({ format: 1, kind: "etiuda-studio-ai", provider: want.provider, endpoint: want.endpoint, model: want.model }, null, 1) + "\n");
    if (drop) aiKeyWrite(null);
    else if (sealed) aiKeyWrite(sealed);
    /* A key is used only for the address it was given for (src/customer-ai.mjs), so it never follows a changed address: the
       kept one goes and the lead gives it again (on finding 1 of the 992 review). */
    else if (next.endpoint !== cfg.endpoint) aiKeyWrite(null);
  } catch (e) { throw e && e.code ? R.settingFault(e) : e; }
  return dropped ? Object.assign(await aiShown(), { keyDropped: true }) : aiShown();
}));
/* The connection test: the fixed sentence of src/customer-ai.mjs and nothing of a catalog. Answers {ok, ms}, or the refusal. */
answer("studio:ai-test", async () => guard(async () => {
  const went = {}, got = await aiAskNow("test", null, null, went);
  const R = await refusal(), C = await customerAi();
  if (!got.ask) throw R.refuse(got.refusal.said.frame, got.refusal.said.vars);
  const at = Date.now();
  const a = aiHeard(C, went.cfg, await got.ask({ prompt: C.TEST_PROMPT, body: C.TEST_TEXT }));
  if (!a.ok) throw R.refuse(a.said.frame, a.said.vars);
  return { ok: true, ms: Date.now() - at };
}));

/* THE DRAFTING JOBS (board 992, stage 4): the other language for a card ("language") and a card from a described situation
   ("situation"). The designer's three rules (/role.md): the
   lead starts each send and sees what goes and where before it goes; a model's words are marked until the lead accepts
   them, with a one-press Discard; a model's draft never blocks publishing. So studio:ai-job-line answers the line the lead
   reads (what src/model-drafts.mjs jobParts says goes, counted by aiSendsNow) and sends nothing; studio:ai-job-send, the
   page's Send, builds the same parts again, asks once and keeps the answer as a draft beside the catalog, never in it; and
   Accept and Discard are the lead's. Bringing in old replies ("import") is opened here too, on the Import step's own
   button (the product designer's surfaces.md 1a): its line counts the text the lead pasted or the file they chose, and its
   Send hands the ask to src/import-text.mjs's importText, whose proposal lands in the project's inbox for the review queue,
   each rewording marked and every span with no source refused before review, as that file has always done.
   Each prompt asks for the card's text only, in the language asked for, in the catalog's voice the example cards show, as
   JSON so that title and body come back apart; an answer that is not that is "could not be used", and nothing is kept. */
const AI_PROMPTS = {
  language: "You write one reply a support agent sends to a customer. The message holds"
    + " the reply in {FROM} and, where there are any, replies of the same catalog already written in {TO}, which show the"
    + " catalog's voice. Write this reply in {TO}, in that voice: the same meaning and the same facts, every placeholder in"
    + " curly braces left exactly as it is, and nothing the reply does not say. Answer with the reply's text only, as one JSON"
    + ' object and nothing else: {"title": "the title in {TO}", "body": "the body in {TO}"}',
  situation: "You write one new reply a support agent sends to a customer. The message"
    + " holds what happened and what the team does about it, replies of the catalog's category {CATEGORY} that show the"
    + " catalog's voice, and the names of its categories and scenarios. Write the reply in each of these languages: {LANGS},"
    + " in that voice, saying what the team does and nothing it does not, with no greeting or signature the example replies do"
    + " not have. Choose its category, and any scenarios it answers, from the names given, by name. Answer with the reply's"
    + ' text only, as one JSON object and nothing else: {"title": {"<language code>": "..."}, "body": {"<language code>":'
    + ' "..."}, "category": "a category name", "intents": ["a scenario name"]}',
};
const AI_JOBS_HERE = ["language", "situation", "import"];
/** The prompt and the message a job sends, from jobParts' answer: the message is its texts in order, each under a plain line
 *  saying what it is, so what is counted is what goes. */
function aiJobAsk(job, p) {
  if (job === "language") return {
    prompt: AI_PROMPTS.language.split("{FROM}").join(p.fromName).split("{TO}").join(p.toName),
    body: "The reply, in " + p.fromName + ":\n\n" + p.text
      + (p.examples.length ? "\n\nReplies already written in " + p.toName + ":\n\n" + p.examples.join("\n\n---\n\n") : "") };
  return {
    prompt: AI_PROMPTS.situation.split("{CATEGORY}").join(p.category || "-").split("{LANGS}").join(p.langNames.join(", ")),
    body: "What happened, and what the team does about it:\n\n" + p.text
      + (p.examples.length ? "\n\nReplies of the category " + p.category + ":\n\n" + p.examples.join("\n\n---\n\n") : "")
      + "\n\n" + p.names };
}
/** The model's answer as the draft's fields, or null where it is not a card: one JSON object, perhaps fenced, with a body in
 *  the language asked for (a language job) or in the catalog's first language (a situation). A category or an intent is
 *  taken only where its name is one of the catalog's; otherwise the category the lead chose stands and the intent goes. */
function aiDraftFields(job, text, p) {
  const t = String(text || ""), from = t.indexOf("{"), to = t.lastIndexOf("}");
  let doc = null;
  try { doc = from >= 0 && to > from ? JSON.parse(t.slice(from, to + 1)) : null; } catch { doc = null; }
  if (!doc || typeof doc !== "object" || Array.isArray(doc)) return null;
  const s = (v) => (typeof v === "string" ? v.trim() : "");
  if (job === "language") {
    const body = s(doc.body);
    return body ? { title: { [p.to]: s(doc.title) }, body: { [p.to]: body } } : null;
  }
  const title = {}, body = {};
  p.langs.forEach((l) => { title[l] = s(doc.title && doc.title[l]); body[l] = s(doc.body && doc.body[l]); });
  if (!title[p.langs[0]] || !body[p.langs[0]]) return null;
  const named = (list, name) => (list.find((x) => x.name.toLowerCase() === s(name).toLowerCase()) || {}).id || "";
  const shelf = named(p.shelves, doc.category) || p.shelf;
  const requests = (Array.isArray(doc.intents) ? doc.intents : []).map((n) => named(p.intents, n)).filter((v, i, a) => v && a.indexOf(v) === i);
  return { title, body, shelf, requests };
}
/** Which of the product designer's failure lines a refusal is: "unset" where nothing was sent (no service, no model, an
 *  address refused, the organisation's key kept from a typed address), else what the service or the network did. */
function aiWhy(C, said) {
  const k = Object.keys(C.SAID).find((x) => C.SAID[x] === (said && said.frame)) || "";
  if (k === "unreached" && !AI_UNSENT.test(String((said && said.vars && said.vars.WHY) || ""))) return "dropped";
  return ({ unreached: "unreached", key: "key", keyOrg: "key", busy: "busy", late: "late", failed: "failed", empty: "unusable", cut: "unusable", big: "unusable" })[k] || "unset";
}
/* NOT REACHED IS SAID ONLY WHERE THE REQUEST NEVER LEFT (finding 4 of the 992 review; the copywriter's truth 1). The
   network's word reaches the refusal as Chromium's net::ERR_ name (src/customer-ai.mjs thrownSaid). These are the names it
   gives before a connection carries anything: the name not found, no network, the address refused or not answering the
   connection, a proxy or tunnel that would not open, a certificate or TLS handshake refused, or the request blocked. Any other
   (a connection reset or closed, an empty or cut answer, a network that changed) may come after the text went, so it is
   "dropped": the host was reached, and nothing was drafted. */
const AI_UNSENT = /ERR_NAME_NOT_RESOLVED|ERR_NAME_RESOLUTION_FAILED|ERR_INTERNET_DISCONNECTED|ERR_ADDRESS_UNREACHABLE|ERR_ADDRESS_INVALID|ERR_CONNECTION_REFUSED|ERR_CONNECTION_TIMED_OUT|ERR_CONNECTION_FAILED|ERR_PROXY_|ERR_TUNNEL_CONNECTION_FAILED|ERR_CERT_|ERR_SSL_|ERR_BAD_SSL_|ERR_NETWORK_ACCESS_DENIED|ERR_BLOCKED_BY_/;
/* WHAT IS SHOWN IS WHAT GOES. aiShownOf writes the one instruction and the one message a job's request carries; the line answers both
   whole, the page draws them, and Send hands back the stamp the line came with, which aiShownStamp makes of them, the service, its
   address and the model. Send writes them again from the words and the catalog as they now stand, and makes no request unless the
   stamp is the same; a press with no stamp was shown nothing, so nothing goes. */
function aiShownStamp(cfg, shown) {
  return require("node:crypto").createHash("sha256")
    .update(JSON.stringify([cfg.provider, cfg.endpoint, cfg.model, shown.prompt, shown.body])).digest("hex");
}
/** {prompt, body}: a drafting job's one request; for an import the instruction every part goes with and the whole text the parts are
 *  cut from. Line endings are settled, so the page's box and the request hold the same characters. */
async function aiShownOf(job, p) {
  const settled = (t) => String(t).replace(/\r\n?/g, "\n");
  if (job === "import") return { prompt: (await importTextLib()).promptFor(false, p.known), body: p.text };
  const q = aiJobAsk(job, p);
  return { prompt: settled(q.prompt), body: settled(q.body) };
}
/** What a job would send, for the line: the parts as jobParts read them, what is shown of them and aiSendsNow's account of where they go. */
async function aiJobLine(dir, job, card, lang, text, shelf) {
  /* An import's file is the one the person chose in the picker or dropped (chosen.cjs), never a path the page names. */
  if (job === "import" && card && !chosen.every("import", card)) return { parts: null, line: null, refused: "file" };
  const p = await thread.call("modelJobParts", dir, job, { card, lang, text, shelf });
  if (!p || p.refused) return { parts: null, line: null, refused: p ? p.refused : "job" };
  const shown = await aiShownOf(job, p), now = await aiNow();
  return { parts: p, line: now.C.aiSends(now.cfg, job, p.texts), now, shown, stamp: aiShownStamp(now.cfg, shown) };
}
answer("studio:ai-job-line", async (e, dir, job, card, lang, text, shelf) => guard(async () => {
  const j = String(job || "");
  if (AI_JOBS_HERE.indexOf(j) < 0) return { line: null, refused: "job" };
  const home = projectDir(dir), c = String(card || ""), l0 = String(lang || ""), t0 = String(text || ""), s0 = String(shelf || "");
  const got = await aiJobLine(home, j, c, l0, t0, s0);
  if (!got.line) {
    const chars = got.parts ? got.parts.chars : 0;
    return { line: null, refused: got.refused, chars, max: AI_IMPORT_MAX };
  }
  const l = got.line;
  return { line: { host: l.host, service: l.service, model: got.now.cfg.model, managed: l.managed, chars: got.parts.chars, ...(got.now.cfg.org ? { org: true } : {}),
    parts: got.parts.parts || 1, examples: got.parts.examples.length, category: got.parts.category || "", file: got.parts.file || "", refusal: l.refusal,
    message: got.shown.body, instruction: got.shown.prompt, stamp: got.stamp }, refused: null };
}));
/* THE LEAD'S SEND. The one ask of a drafting job, made here and nowhere else; a failure keeps nothing and leaves the card as
   it was, and says which of the failure lines it is and whether anything left the computer. */
/* An AI ask under way is what a Restart would lose. */
async function aiSendHeld(fn) { aiSending++; try { return await fn(); } finally { aiSending--; } }
answer("studio:ai-job-send", async (e, dir, job, card, lang, text, shelf, stamp) => aiSendHeld(() => guard(async () => {
  const j = String(job || ""), home = projectDir(dir), c = String(card || ""), l0 = String(lang || ""), t0 = String(text || ""), s0 = String(shelf || ""), st0 = String(stamp || "");
  if (AI_JOBS_HERE.indexOf(j) < 0) return { draft: null, failed: { why: "unset", said: null, sent: false } };
  /* Made before the first wait, so a Cancel pressed while the line and the service are still read reaches this run. */
  const run = j === "import" ? aiImportRun(home) : null; /* plant:ai-import-run */
  const got = await aiJobLine(home, j, c, l0, t0, s0);
  if (!got.line) {
    return { draft: null, failed: { why: got.refused || "unusable", said: null, sent: false, refused: got.refused, chars: (got.parts && got.parts.chars) || 0, max: AI_IMPORT_MAX } };
  }
  const C = await customerAi();
  const went = { stamp: st0 }, made = await aiAskNow(j, got.shown, st0, went);
  if (!made.ask) return { draft: null, proposal: null, failed: made.refusal ? { why: "unset", said: made.refusal.said, sent: false, host: got.line.host, ...(got.now.cfg.org ? { org: true } : {}) }
    : { why: "changed", said: null, sent: false, host: got.line.host } };
  if (j === "import") return aiImportSend(home, got, made.ask, C, run, went);
  const a = aiHeard(C, went.cfg, await made.ask(got.shown));
  if (!a.ok) return { draft: null, failed: aiFailed(C, a.said, got.line.host) };
  const fields = aiDraftFields(j, a.text, got.parts);
  if (!fields) return { draft: null, failed: { why: "unusable", said: null, sent: true, host: got.line.host } };
  /* The service and model the request went to, whatever the settings have become since. */
  const kept = await thread.call("modelDraftKeep", home, Object.assign({ job: j, service: went.cfg.provider, model: went.cfg.model,
    host: got.line.host, fields }, j === "language" ? { card: got.parts.card, lang: got.parts.to } : {}));
  return { draft: kept.draft, failed: null };
})));
/** A refusal of the ask as the page's failure: which line it is, whether the text may have left, and the host. A drop names no
 *  cause in its title but the network's own word: "could not be reached" would be untrue there. */
function aiFailed(C, said, host) {
  const why = aiWhy(C, said);
  return { why, said: why === "dropped" ? null : said, code: why === "dropped" ? String((said && said.vars && said.vars.WHY) || "") : "",
    sent: why !== "unset" && why !== "unreached", host };
}
/* BRINGING IN OLD REPLIES, on the lead's Send (board 992, job 1; first version of those three
   jobs). importText asks the ask it is handed, piece by piece for a long text, and keeps only what the text holds; its
   proposal and its report, with the marks and the service and model that wrote it, go into the project's inbox, where the
   review queue offers it card by card. Nothing reaches the catalog until the lead accepts it there. A run that asked and
   kept nothing is "could not be used"; a refusal of the ask is the line it is. AI_IMPORT_PIECE is the lead engineer's
   choice, not measured on a customer's file: a piece small enough for any of the five services to answer whole. */
const importTextLib = lazy("import-text.mjs");
const AI_IMPORT_MAX = 200000;
const AI_IMPORT_PIECE = 20000;
/* ONE RECORD FOR THE LATEST IMPORT SEND OF EACH CATALOG: Cancel marks the one it finds, and a Send pressed later starts a record of
   its own, so a Cancel neither reaches a run begun after it nor is undone by the run it was pressed for. */
const aiImportRuns = new Map();
function aiImportRun(home) { const run = { cancelled: false }; aiImportRuns.set(home, run); return run; }
async function aiImportSend(home, got, ask, C, run, went) {
  if (got.parts && got.parts.chars > AI_IMPORT_MAX) {
    return { draft: null, proposal: null, failed: { why: "ceiling", said: null, sent: false, chars: got.parts.chars, max: AI_IMPORT_MAX, host: got.line.host } };
  }
  const I = await importTextLib();
  const total = (got.parts && got.parts.parts) || I.importPieceCount(got.parts.text, AI_IMPORT_PIECE);
  let asked = 0, unshown = false, moved = false, left = false;
  /* A stop with nothing imported, where some of the text had gone. */
  const none = () => ({ draft: null, proposal: null, failed: { why: "none", said: null, sent: true, host: got.line.host } });
  /* Each part is a stretch of the text shown, with the instruction shown, or it does not go. */
  const counted = async (q) => {
    unshown = q.prompt !== got.shown.prompt || got.shown.body.indexOf(q.body) < 0; /* plant:ai-part-shown */
    if (unshown) throw new Error("a part that was not shown");
    /* The settings are read anew for each part: on a managed computer none goes to a service, or with a key, the Send's was not. */
    const now = await aiNow();
    moved = now.cfg.org === true && (aiShownStamp(now.cfg, got.shown) !== went.stamp || now.key !== went.key); /* plant:ai-part-moved */
    if (moved || run.cancelled) return { stopped: true };
    asked++;
    const heard = aiHeard(C, went.cfg, await ask(q));
    /* A connection never opened took no text with it. */
    if (heard.ok || !["unset", "unreached"].includes(aiWhy(C, heard.said))) left = true;
    return heard;
  };
  let r = null;
  try {
    r = await I.importText({
      text: got.parts.text,
      ask: counted,
      known: got.parts.known,
      chunkChars: AI_IMPORT_PIECE,
      isCancelled: () => run.cancelled,
      onPiece: (p) => { aiImportProgress(p.n, total); },
    });
  }
  catch (err) { if (left && (moved || run.cancelled)) return none(); return { draft: null, proposal: null, failed: { why: asked ? "unusable" : unshown ? "changed" : "unset", said: (err && err.said) || null, sent: asked > 0, host: got.line.host } }; }
  if (!r || !r.catalog) {
    if (left && (moved || run.cancelled)) return none();
    if (moved) return { draft: null, proposal: null, failed: { why: "changed", said: null, sent: false, host: got.line.host } };
    if (r && r.cancelled) return { draft: null, proposal: null, cancelled: true, importedParts: 0, totalParts: total, failed: null };
    const theirs = !!(r && r.said) && Object.keys(C.SAID).some((k) => C.SAID[k] === r.said.frame);
    return { draft: null, proposal: null, failed: theirs ? aiFailed(C, r.said, got.line.host)
      : { why: "unusable", said: (r && r.said) || null, sent: true, host: got.line.host } };
  }
  r.report.model = { service: went.cfg.provider, model: went.cfg.model, host: got.line.host };
  const kept = await thread.call("modelImportKeep", home, r.catalog, r.report);
  const byLang = (r.report && r.report.counts && r.report.counts.byLang) || (r.report && r.report.byLang) || null;
  return { draft: null, proposal: { file: kept.file, name: kept.name, cards: (r.report.counts && r.report.counts.cards) | 0, byLang },
    cancelled: !!r.cancelled, importedParts: r.came, totalParts: total, failed: null, ...(moved ? { moved: true } : {}) };
}
/* The drafts waiting in a project, for the card's marks, the queue's rows and Publishing's line. Reads; sends nothing. */
answer("studio:ai-drafts", async (e, dir) => guard(async () => thread.call("modelDrafts", projectDir(dir))));
/* Accept: the fields as the lead holds them, as lists of strings (the languages, then a title and a body for each), the
   category and the intents; src/studio.mjs modelDraftAccept reads them. LIST is this file's own guard, defined below. */
answer("studio:ai-draft-accept", async (e, dir, id, langs, titles, bodies, shelf, requests, over) => guard(async () =>
  thread.call("modelDraftAccept", projectDir(dir), String(id || ""),
    { langs: LIST(langs), titles: LIST(titles), bodies: LIST(bodies), shelf: String(shelf || ""), requests: LIST(requests), over: String(over || "") }, { by: accountFullName() })));
answer("studio:ai-draft-discard", async (e, dir, id) => guard(async () => thread.call("modelDraftDiscard", projectDir(dir), String(id || ""))));
/* Cancel: stops the pieces of an import not yet sent (board 992). */
answer("studio:ai-job-cancel", async (e, dir, job) => guard(async () => {
  const run = job === "import" ? aiImportRuns.get(projectDir(dir)) : null;
  if (run) run.cancelled = true;
  return { ok: true };
}));
/* Tells the page of an import in parts: one send per piece, inside the AI section after its channels (board 992). */
function aiImportProgress(n, total) {
  const win = typeof theWindow !== "undefined" ? theWindow : null;
  if (win && !win.isDestroyed() && win.webContents && typeof win.webContents.send === "function") {
    win.webContents.send("studio:ai-import-progress", { n, total });
  }
}

/* THE RELAY'S SEAT (the ruling on C1): on a team whose licence follows Entra this Studio's sessions as its team's lead carry its person's
   lead-seat certificate (seatCerts, kept by keepWho). A run-out or refused one is renewed at once, at most once in SEAT_RENEW_MS; the teams whose relay refused are kept, and Account says it in the desk's words (relaySeat in licenceNow). */
const SEAT_RENEW_MS = 60 * 60 * 1000;
let seatRenewAt = 0;
const relaySeatRefused = new Set();
function seatCertNow(which) {
  const st = readServiceState(), c = st.by === "signin" && st.seatCerts ? st.seatCerts[which] : null;
  return c && typeof c === "object" ? c : null;
}
/* The certificate for this Studio's signing key that its lead's hello and each call changing its team carry: the lead certificate on a
   licence that follows Entra, else the Studio's own, which names the same key and licence; none where neither is held. */
function leadSeatNow() {
  if (asLead.getStore()) return formerSeat(asLead.getStore());
  return seatCertNow("lead") || seatCertNow("studio"); /* plant:lead-seat-studio */
}
/* False where this Studio's person administers a managed licence without the Team leader role (its sign-in kept as an administrator's
   card), so a relay's refusal for the seat says the role is what is missing. */
function leadRoleNow() {
  return readServiceState().by !== "admin"; /* plant:lead-role-now */
}
/* `taken`: seatTaken's, past the hour. */
function seatRenewNow(taken) {
  const now = Date.now();
  if (taken !== true && seatRenewAt && now >= seatRenewAt && now - seatRenewAt < SEAT_RENEW_MS) return Promise.resolve(); /* plant:c1-renew-gap */
  seatRenewAt = now;
  return seatRenewStep().catch(() => {});
}
/* A RENEWAL A SIGN-OUT OVERTOOK (the sign-in bug hunt, finding 20): what a quiet renewal leaves is written only where the sign-in it began on
   still stands, by the same way, provider and key; a sign-out, or another account's sign-in, made while it was in flight is left as it is. */
function sameSignIn(was, now) {
  return !!was && !!now && now.by === was.by && now.provider === was.provider && now.lead === was.lead; /* plant:same-signin */
}
async function seatRenewStep() {
  const C = await licenceClient(), st = readServiceState(), open = await leadOpen();
  if (st.by !== "signin" || !open) return;
  /* Made under the new key, its certificate would be kept as the former one's. */
  if (replacingNext()) return;
  const chosen = statsChosen;
  const after = await C.afterCheck(await signInIo(), C.providerOf(st.provider), { ok: true, proof: "due" }, st, open, Date.now);
  if (!sameSignIn(st, readServiceState())) return;
  after.state = chosenKept(after.state, chosen);
  writeServiceState(after.state);
  if (C.signinTurned(st, after.state)) licenceSignal(); /* plant:licence-told */
  if (after.account) await accountRenewed(st.provider, after.account);
}
function relaySeatTold(team, state) {
  const was = relaySeatRefused.has(String(team));
  if (state === "refused") relaySeatRefused.add(String(team)); else relaySeatRefused.delete(String(team)); /* plant:c1-told */
  if (was !== relaySeatRefused.has(String(team))) licenceSignal(); /* plant:c6-signal */
  if (state === "refused" && !was) seatTaken(); /* plant:seat-taken */
}
/* A SEAT TAKEN BACK WHILE ONLINE (Sign out everywhere; the relay answers it as any lapse): a relay that newly refuses this Studio while a
   seat certificate it holds still runs is answered by one renewal at once, past the hour, unless one was asked within SEAT_TAKEN_FRESH_MS.
   At most one in SEAT_RENEW_MS, so a flapping relay cannot hammer the service; one that ends in a sign-in asked counts for nothing. */
const SEAT_TAKEN_FRESH_MS = 30 * 1000;
let seatTakenAt = 0;
function seatTaken() {
  const now = Date.now();
  if (!["lead", "studio"].some((w) => { const c = seatCertNow(w); return !!c && Number.isSafeInteger(c.until) && now < c.until; })) return null;
  if (seatRenewAt && now >= seatRenewAt && now - seatRenewAt < SEAT_TAKEN_FRESH_MS) return null; /* plant:seat-taken-fresh */
  if (seatTakenAt && now >= seatTakenAt && now - seatTakenAt < SEAT_RENEW_MS) return null; /* plant:seat-taken-once */
  seatTakenAt = now;
  return seatRenewNow(true).then(() => { if (readServiceState().signinAsk === true) seatTakenAt = 0; }); /* plant:seat-taken-rearm */
}

/* THE QUIET CHECK. One run at a time; `force` (Check now) skips the schedule's timing and nothing else. Answers {plan} or
   {plan, reason} where the service refused or could not be reached; nothing is changed but `tried` then. */
let licenceRun = null, licenceAgain = null;
function licenceOnce(force) {
  if (!licenceRun) return licenceStart(!!force);
  if (!force) return licenceRun;
  /* A forced ask while a check is out may follow an act that check left before (a seat freed): it runs once more after that one, every
     forced ask meanwhile sharing the one run, or joins a check another ask started since. */
  if (!licenceAgain) licenceAgain = licenceRun.then(() => { licenceAgain = null; return licenceRun || licenceStart(true); }); /* plant:check-again */
  return licenceAgain;
}
function licenceStart(force) {
  licenceRun = licenceStep(force)
    .then((r) => { orgUnheld(); return r; })
    .catch((err) => { process.stderr.write("studio  the licence check stopped: " + String(err && err.message || err) + "\n"); return { plan: "fault", reason: "unreached" }; })
    .finally(() => { licenceRun = null; });
  return licenceRun;
}
async function licenceStep(force) {
  await keyEndOwedStep(); /* plant:key-end-owed-step */
  const C = await licenceClient(), st = readServiceState(), lead = await leadPub(), now = Date.now(), chosen = statsChosen;
  const plan = C.planFor(force ? Object.assign({}, st, { tried: 0, checked: 0 }) : st, lead, now, await revokedSerialNow());
  if (plan === "none" || plan === "ask") return { plan };
  const open = await leadOpen();
  if (!open || open.public !== lead) return { plan, reason: "unreached" };
  writeServiceState(Object.assign({}, readServiceState(), { tried: now }));
  /* An administrator's check (decision 49) asks licence/admin for the card by a refreshed token; there is no licence to take. */
  if (st.by === "admin") { /* plant:admin-step */
    const after = await C.adminCheck(await signInIo(), C.providerOf(st.provider), readServiceState(), open, Date.now);
    if (!sameSignIn(st, readServiceState())) return { plan };
    after.state = chosenKept(after.state, chosen);
    const ok = !!after.answer && after.answer.ok === true;
    writeServiceState(ok ? Object.assign(after.state, { lead: open.public, checked: now, tried: now }) : after.state);
    if (!ok) process.stderr.write("studio  the administrator's check was not answered: " + String(after.answer && after.answer.reason) + "\n");
    return ok ? { plan, got: { admin: "kept" } } : { plan, reason: after.answer && after.answer.reason ? after.answer.reason : "unreached" };
  }
  let a = await C.quietCheck(wire.licenceRequest, open, now); /* plant:s6-check */
  /* A signed-in Studio's proof (decision 15 item 1): "due" renews quietly, "signin" renews or asks the lead in the cover
     (src/licence-client.mjs afterCheck). */
  const was = readServiceState();
  const after = await C.afterCheck(await signInIo(), C.providerOf(st.provider), a, was, open, Date.now);
  if (!sameSignIn(was, readServiceState())) return { plan };
  after.state = chosenKept(after.state, chosen);
  writeServiceState(after.state);
  if (C.signinTurned(was, after.state)) licenceSignal(); /* plant:licence-told-check */
  if (after.account) await accountRenewed(st.provider, after.account); /* plant:st-picture-renew */
  a = after.answer;
  if (!a || a.ok !== true) {
    process.stderr.write("studio  the licence check was not answered: " + String(a && a.reason) + "\n");
    /* A refusal may still carry the root's revoked keys' list (a lapsed sign-in's "signin"): take judges and keeps it alone. */
    if (a && a.revoked !== undefined) { await C.take(a, await licenceCtx(open.public, now)); await keepRevokedSerial(); }
    return { plan, reason: a && a.reason ? a.reason : "unreached" };
  }
  const got = await C.take(a, await licenceCtx(open.public, now));
  writeServiceState(Object.assign({}, readServiceState(), { lead: open.public, checked: now, tried: now }));
  await keepRevokedSerial();
  /* A check that finds the licence running while this Studio's own certificate does not hold (none kept, or one past its end: paid again
     after a paid end, bought during the trial, a yearly renewal, a renewal missed) renews the sign-in at once, so the certificate its gate
     rests on comes back without waiting for the proof's day (review xi; src/licence-client.mjs renewsUnseated). */
  if (C.renewsUnseated(a, readServiceState(), await seatedNow())) await seatRenewNow(); /* plant:seat-renew-missing */
  leadStoreLook(false);
  process.stderr.write("studio  the licence check: licence " + got.licence + ", grant " + got.grant + ", revoked keys " + got.revoked + "\n");
  /* The renewed grant goes to the relay with the next sync, run now (src/relay.mjs owesGrant). A sync already in
     progress posts the grant itself; asking relaySync from inside it would wait on that same sync. */
  if (got.grant === "kept" && !relayBusy) relaySync(); /* plant:g2s-check-sync */
  if (Array.isArray(a.erased)) await erasedStep(a.erased); /* plant:erased-step */
  return { plan, got };
}
/* AN ERASED PERSON'S DESKS (section 13; the ruling): taken off every relay team this Studio leads, with
   nobody pressing, by the removal a lead's Remove makes, once each (src/erased-desks.mjs); the Desks screen says once how many left. */
async function erasedStep(erased) {
  try {
    const E = await erasedLib();
    const r = await E.takeOffErased(erased, { done: readServiceState().erasedDone, teams: erasedTeams,
      remove: (team, dir, member) => asTeamLead(team, () => teamAct(team, () => removeDeskNow(dir, team, member))) });
    writeServiceState(Object.assign({}, readServiceState(), { erasedDone: r.done }));
    if (!Object.keys(r.left).length) return;
    const cur = readStore();
    cur.erasedLeft = E.leftAfter(cur.erasedLeft, r.left); /* plant:erased-kept */
    writeStore(cur);
  } catch (err) { process.stderr.write("studio  an erased person's desks were not taken off: " + String(err && err.message || err) + "\n"); }
}
/* The relay teams this Studio leads as the removal reads them: each held under this Studio's key, with its project's folder, or its own id where
   it has no catalog, and its roster's desks by id and public key. */
async function erasedTeams() {
  const K = await teamStore(), T = await teamLib(), Rl = await relayLib(), at = await teamsAt();
  let projects = [];
  try { const l = await thread.call("listProjects", projectsRoot(), listOpts()); projects = l && Array.isArray(l.projects) ? l.projects : []; } catch { projects = []; }
  const out = [];
  for (const w of K.relayTeams(at)) {
    let held = null;
    try { held = await T.heldTeam(w.folder, { key: await asTeamLead(w.team, keyFileNow) }); } catch { held = null; }
    const team = held && held.team;
    const p = projects.find((x) => x && x.dir && x.folder && pathsSame(x.folder, w.folder));
    if (!team || team.id !== w.team) continue;
    out.push({ team: w.team, folder: p ? p.dir : w.team, roster: Rl.devicesOf(team).map((d) => ({ deskId: d.desk, public: d.pub })) });
  }
  return out;
}
/* While the policy is unread it is looked at again, later each time, holding nothing open. */
const POLICY_LOOK_MS = 5000, POLICY_LOOK_MAX_MS = 60000;
function policyLookAgain(ms) {
  if (!policyWaits()) return;
  const t = setTimeout(() => aiPolicyLook((text) => {
    if (policyTaken(text)) policyArrived();
    else policyLookAgain(Math.min(ms * 2, POLICY_LOOK_MAX_MS));
  }), ms);
  if (t && t.unref) t.unref();
}
policyLookAgain(POLICY_LOOK_MS);
/* Armed once the window is up: a check a minute in, whatever the last one, since Studio checks as it opens and Account has no
   Check now; then a look each hour on the schedule, each timer holding nothing open. */
function armLicenceCheck() {
  if (relayClosed) return;
  const first = setTimeout(() => { licenceOnce(true); }, LICENCE_FIRST_MS);
  if (first && first.unref) first.unref();
  licenceFirst = first;
  const tick = setInterval(() => { licenceOnce(false); }, LICENCE_TICK_MS); /* plant:s6-schedule */
  if (tick && tick.unref) tick.unref();
  licenceTick = tick;
}

/* THE UPDATE (board 991; each program reads a small signed version note from etiuda.dev and updates from it): the Desk's one state
 * machine, the pinned engine's shell/updates/updates.cjs, handed Studio's own things. It looks a minute in and then hourly, whether
 * or not this Studio is activated, keeps update.json beside the store, downloads to a folder in Local, and leaves a Restart to its
 * helper (src/update-run.cjs). The page asks what stands (studio:update-state), presses an act by its name (studio:update-act) and
 * asks for the release page (studio:update-open); it never hands an address, a path or a version. */
const NOTE_FIRST_MS = 60000;
const NOTE_TICK_MS = 3600000;
const UPDATE_ROOM = 1.1 * 1000 * 1000 * 1000;
const PAGE_BUSY_MS = 5000;
let noteFirst = null, noteTick = null, updatesMade = null, updateCore = null, updateBusy = "", aiSending = 0;
/** The running version, as the About and the status bar say it. */
function runningVersion() { return app.getVersion() || require("../package.json").version || ""; }
function updateHelper() {
  return app.isPackaged ? path.join(process.resourcesPath, "update-helper.exe") : path.join(ROOT, "dist", ".update-helper", "update-helper.exe");
}
/* Never the roaming profile; a start aimed at a user-data folder of its own keeps its downloads there too. */
function updateFolder() {
  const ud = app.getPath("userData"), local = process.platform === "win32" && !process.argv.some((a) => /^--user-data-dir(=|$)/.test(String(a))) ? process.env.LOCALAPPDATA : "";
  return local ? path.join(local, path.basename(ud), "updates") : path.join(ud, "updates"); /* plant:update-local */
}
/* A record another program holds is said to be held, so the machine asks again and never writes over it. */
function updateRead(f) {
  try { return readOwn(f, "utf8"); }
  catch (e) { if (heldRead(e)) e.held = true; throw e; } /* plant:update-held */
}
function updateKind() { return process.platform === "win32" ? "win" : process.platform === "linux" ? (process.env.APPIMAGE ? "appimage" : "deb") : ""; }
/* What the helper says in a box of its own where Studio cannot: its file is not there after the setup, or the version just installed,
   or the one it had where nothing was installed, did not start. */
function updateBoxWords(version) {
  const w = trayWords(), close = w.trayBubbleOk, put = (s) => s.split("{VERSION}").join(version).split("{OLD}").join(runningVersion());
  return { missing: { caption: "Etiuda Studio", title: w.updateMissing, text: w.updateMissingText, run: w.updateRunInstaller, close },
    silent: { caption: "Etiuda Studio", title: put(w.updateSilent), text: w.updateSilentText, close },
    back: { caption: "Etiuda Studio", title: put(w.updateBack), text: put(w.updateBackText), close } };
}
/* Machine policy's StudioNoUpdateCheck, read at most once in ten minutes: the state is computed at every tell, and each read
   starts reg.exe. A change of policy is seen within ten minutes; an unread policy turns the look off. */
const NO_UPDATE_READ_MS = 600000;
let noUpdateRead = { at: 0, off: false };
function updateLookOff() {
  const now = Date.now();
  if (!noUpdateRead.at || now - noUpdateRead.at >= NO_UPDATE_READ_MS) noUpdateRead = { at: now, off: policyWaits() || managedPolicy.switchOn(aiPolicyText(), "studionoupdatecheck") }; /* plant:update-policy */
  return noUpdateRead.off;
}
function updates() { return updatesMade || (updatesMade = updatesMake().catch((err) => { updatesMade = null; throw err; })); }
async function updatesMake() {
  const L = await licenceLib();
  const { createUpdates, installKey } = require("../engine/pinned/shell/updates/updates.cjs");
  let pkg = {};
  try { pkg = JSON.parse(fs.readFileSync(path.join(ROOT, "package.json"), "utf8")); } catch { pkg = {}; }
  const want = require(path.join(ROOT, "src", "update-want.cjs")).wantOf({ testService: require(path.join(ROOT, "src", "signin-lab.cjs")).testService === true,
    pkg, vendor: L.noteRootNow(), licenceAt: wire.LICENCE_AT });
  const helper = require(path.join(ROOT, "src", "update-run.cjs"));
  return updateCore = createUpdates({
    app: "studio", service: want.service, root: want.root, noteUrl: want.noteUrl, kind: updateKind(), room: UPDATE_ROOM,
    userData: app.getPath("userData"), updatesDir: updateFolder(), downloadsDir: () => app.getPath("downloads"),
    program: process.env.APPIMAGE || process.execPath, programArgs: ["--after-update"],
    installKey: installKey(pkg.etiudaTestBuild || APP_IDS.studio), helper: updateHelper(),
    version: runningVersion, built: () => String(pkg.released || ""), lookOff: updateLookOff,
    /* While the policy is unread the way to install is not known either, and is asked again at the look that follows its arrival. */
    nonPersistent: () => { if (policyWaits()) throw new Error("the organisation's settings are not read yet"); return managedPolicy.switchOn(policyTextRead, "nonpersistent"); }, /* plant:update-pooled */
    busy: () => !!updateBusy, /* plant:update-busy */
    /* An AI answer being prepared is lost with the program: the page asks before the Restart. */
    wouldLose: () => aiSending > 0, mayLose: () => {}, /* plant:update-lose */
    fetch: (url, init) => wire.updateRequest(url, init),
    ask: (args) => helper.ask(updateHelper(), args), spawn: (file, args, options) => helper.run(file, args[1], options.cwd),
    words: updateBoxWords, read: updateRead, write: (f, text) => writeWhole(f, text),
    showFolder: (f) => shell.showItemInFolder(f),
    tell: (state) => { const win = theWindow; if (win && !win.isDestroyed()) win.webContents.send("studio:update-changed", state); },
  });
}
/* From a Restart to the program's end. */
function updatePreparing() { return !!updateCore && updateCore.state().is === "preparing"; }
const updateFailed = (what) => (err) => { process.stderr.write("studio  " + what + ": " + String(err && err.message || err) + "\n"); };
/* How the last Restart ended, and what it left cleared. */
function startUpdates() { updates().then((U) => U.start()).catch(updateFailed("the last update could not be settled")); }
/** One look at the service; machine policy turns it off, and then the service is never asked. */
async function noteOnce() {
  try { const U = await updates(); if (!updateLookOff()) await U.look(); } /* plant:update-look-off */
  catch (err) { updateFailed("the version note could not be looked at")(err); }
}
/* Never from a harness start, so no leg asks etiuda.dev. */
function armNoteLook() {
  if (relayClosed || harnessLaunch()) return; /* plant:update-harness */
  const first = setTimeout(() => { noteOnce(); }, NOTE_FIRST_MS);
  if (first && first.unref) first.unref();
  noteFirst = first;
  const tick = setInterval(() => { noteOnce(); }, NOTE_TICK_MS);
  if (tick && tick.unref) tick.unref();
  noteTick = tick;
}
/** What the page is still sending, as its own word ("publish", "import", "answers", "invitations"), "" where nothing or no page. */
async function pageBusy() {
  const w = theWindow;
  if (!w || (typeof w.isDestroyed === "function" && w.isDestroyed())) return "";
  const why = await askPage(w, "busy", PAGE_BUSY_MS);
  return typeof why === "string" ? why : "";
}
/* One act by its name, with at most Restart's yes or the step closed. Before a Restart the page says what it is still sending,
   which Restart then answers "busy" for. */
async function updateAct(name, arg) {
  const U = await updates(), { STEPS } = require("../engine/pinned/shell/updates/updates.cjs");
  if (typeof name !== "string" || !(arg === undefined || arg === null || typeof arg === "boolean" || STEPS.includes(arg))) return "no"; /* plant:update-bare */
  if (name === "restart") updateBusy = await pageBusy();
  return U.act(name, arg);
}
/* The page asks once it is up, which is what the helper of a Restart waits to hear. Answered at once with what stands: where an offer
   stands the start asks the helper's program first, and its end is told as a change. */
answer("studio:update-state", async () => {
  try {
    const U = await updates(), state = U.state();
    setImmediate(() => U.opened()); /* plant:update-opened */
    return state;
  } catch (err) { updateFailed("the update's state could not be read")(err); return null; }
});
answer("studio:update-act", async (e, name, arg) => {
  try { return await updateAct(name, arg); }
  catch (err) { updateFailed("the update's " + String(name) + " failed")(err); return "failed"; }
});
hear("studio:update-open", () => { updateOpen(); });
/* BUY (board 1020), asked by name as the release page is: the address is built here from what the service last said of this person's
   payments, never handed by the page. An owner who already pays for a team licence goes to the provider's portal, or nowhere where there
   is none, never to a second checkout; anyone else to the team's order page in the page's language (recoveryLang, the page's own rule)
   with their own code after "#code=" (src/buy-path.cjs). */
hear("studio:buy-open", () => { buyOpen(); });
function buyOpen() {
  try {
    const buy = BUY.buyAddress(readServiceState(), ORDER_ORIGIN, managedHere(), recoveryLang());
    if (buy) shell.openExternal(buy);
  } catch (err) { process.stderr.write("studio  Buy could not be opened: " + String(err && err.message || err) + "\n"); }
}
async function updateOpen() {
  try {
    const page = (await updates()).pageUrl(recoveryLang() === "pl" ? "pl" : "en");
    if (page) shell.openExternal(page);
  } catch (err) { updateFailed("the release page could not be opened")(err); }
}

answer("studio:proposal-revert", async (e, dir, file, reverts) => guard(async () => {
  const home = projectDir(dir);
  return thread.call("revertProposalMarks", home, await proposalFile(home, file, false),
    Array.isArray(reverts) ? reverts : []);
}));

/* THE INTENTS AND THE CATEGORIES. Five verbs, and every one of them is a whole act on the
   draft rather than a path and a payload: the page names a tag and a direction, never a file. */
answer("studio:tag-add", async (e, dir, kind, text, topic) => guard(async () => {
  return thread.call("addTag", projectDir(dir), String(kind || ""), text || {}, topic || null);
}));

answer("studio:tag-rename", async (e, dir, id, text, from) => guard(async () => {
  return thread.call("renameTag", projectDir(dir), String(id || ""), text || {}, from || null);
}));

/* EVERY FIELD OF ONE TAG, the one save verb (board 1018, piece A): src/studio.mjs saveTag reads only the fields it knows,
   each by its type, so the patch is handed on as the page sent it, as save-card's is. */
answer("studio:tag-save", async (e, dir, id, patch, from) => guard(async () => {
  return thread.call("saveTag", projectDir(dir), String(id || ""), patch || {}, from || null);
}));

answer("studio:tag-move", async (e, dir, id, delta) => guard(async () => {
  return thread.call("moveTag", projectDir(dir), String(id || ""), +delta || 0);
}));

/* A scenario or a category deleted is deleteTags of one: the same one change and its Undo as several. */
answer("studio:tags-delete", async (e, dir, ids) => guard(async () => {
  return thread.call("deleteTags", projectDir(dir), LIST(ids));
}));

/* THE LANGUAGES A CATALOG DECLARES (board 579). Four verbs of the tag verbs' shape, and the
   removal takes its confirmation across the wire rather than keeping a flag in the page: a
   renderer that lost its state between the warning and the press would otherwise remove a
   language nobody had agreed to. */
answer("studio:lang-add", async (e, dir, code, label) => guard(async () => {
  return thread.call("addLang", projectDir(dir), String(code || ""), String(label || ""));
}));

answer("studio:lang-move", async (e, dir, code, delta, confirm) => guard(async () => {
  return thread.call("moveLang", projectDir(dir), String(code || ""), +delta || 0,
    { confirm: !!confirm });
}));

answer("studio:lang-remove", async (e, dir, code, confirm) => guard(async () => {
  return thread.call("removeLang", projectDir(dir), String(code || ""), { confirm: !!confirm });
}));

answer("studio:comment-lang", async (e, dir, code) => guard(async () => {
  return thread.call("setCommentLang", projectDir(dir), String(code || ""));
}));

/* THE CATALOG'S QUICK FACTS, one text, as the format carries it. */
answer("studio:facts", async (e, dir, text, from) => guard(async () => {
  return thread.call("saveFacts", projectDir(dir), String(text == null ? "" : text), from == null ? null : String(from));
}));

/* A scenario linked to replies and taken off others, one change (src/studio.mjs linkTag). */
answer("studio:tag-link", async (e, dir, id, what) => guard(async () => {
  const ids = (l) => (Array.isArray(l) ? l.map(String) : []), asked = what && typeof what === "object" ? what : {};
  return thread.call("linkTag", projectDir(dir), String(id || ""), { add: ids(asked.add), drop: ids(asked.drop) });
}));
/* What Save writes for one variable, one deleted, and a name nothing fills given another variable's, each one change (src/studio.mjs
   putVariable, deleteVariable, mendVariableName). */
answer("studio:variable-put", async (e, dir, o) => guard(async () => {
  return thread.call("putVariable", projectDir(dir), o && typeof o === "object" ? JSON.parse(JSON.stringify(o)) : {});
}));
answer("studio:variable-delete", async (e, dir, name) => guard(async () => {
  return thread.call("deleteVariable", projectDir(dir), String(name || ""));
}));
answer("studio:variable-mend", async (e, dir, lost, to) => guard(async () => {
  return thread.call("mendVariableName", projectDir(dir), String(lost || ""), String(to || ""));
}));

/* A FORMAT 1 CATALOG, UPGRADED INTO A PROJECT. Pick the file, see what the conversion would do,
   land it - the same three steps as the import wizard, and the plan writes nothing at all. */
answer("studio:v1-pick", async (e, title, kind) => guard(async () => {
  /* A NATIVE FILE DIALOG CANNOT BE DRIVEN, for the reasons written at the import picker above.
     STUDIO_TEST_V1 answers this one, and it is a second variable rather than a second use of
     STUDIO_TEST_FILE so that a leg can plant a CSV and a format 1 catalog in one run and press
     either. Unset on any desk but a harness's. */
  if (testOnly("STUDIO_TEST_V1")) return { file: chosen.keep("v1", testOnly("STUDIO_TEST_V1")) };
  const win = BrowserWindow.fromWebContents(e.sender);
  const r = await pick("open", win, {
    title: String(title || ""), properties: ["openFile"],
    filters: [{ name: catalogKind(kind), extensions: ["js", "json", "ec"] }],
  });
  return { file: chosen.keep("v1", (r.canceled || !r.filePaths.length) ? null : r.filePaths[0]) };
}));

answer("studio:v1-plan", async (e, file) => !chosen.took("v1", file)
  ? unchosen("studio:v1-plan", file) : guard(async () => {
  holdCheck(projectsRoot());
  return thread.call("upgradePlan", projectsRoot(), String(file || ""));
}));

answer("studio:v1-land", async (e, file, name) => !chosen.took("v1", file)
  ? unchosen("studio:v1-land", file) : guard(async () => {
  holdCheck(projectsRoot());
  const landed = await thread.call("upgradeLand", projectsRoot(), String(file || ""), String(name || ""));
  noteFolder();
  /* A move's newer hand-up landed as a separate catalog: its line goes, and the kept file with it, so it is not added twice. */
  const at = path.resolve(String(file || ""));
  if (path.dirname(path.dirname(at)) === await moveKeptAt("")) { const move = path.basename(path.dirname(at)); await moveNewerGone(move); await moveKeptDrop(move); } /* plant:mv-shell-landed */
  return landed;
}));

/* THE CARDS. Three whole acts, and the page names a card and a category rather than a field
   and a path: a bridge that took a payload could write anything into the draft. A new card's
   reply shape (the New card cover, E2) crosses as one more string, "" where the page names none,
   and src/studio.mjs refuses a word the format has not got. */
answer("studio:card-add", async (e, dir, shelf, title, body, shape, more) => guard(async () => {
  return thread.call("addCard", projectDir(dir), String(shelf || ""), String(title || ""),
    String(body || ""), String(shape || ""), more && Array.isArray(more.requests) ? { requests: more.requests.map(String) } : null);
}));

answer("studio:card-duplicate", async (e, dir, id) => guard(async () => {
  return thread.call("duplicateCard", projectDir(dir), String(id || ""));
}));

answer("studio:card-delete", async (e, dir, id) => guard(async () => {
  return thread.call("deleteCard", projectDir(dir), String(id || ""));
}));

/* RETIRE, RESTORE, UNDO AND THE CARD'S HISTORY (board 834, step 6). The page names a card, an
   edition and a verb, never a payload; Undo names only the project, because the card it puts
   back is the one src/studio.mjs kept when it was deleted. */
answer("studio:card-retire", async (e, dir, id) => guard(async () => {
  return thread.call("retireCard", projectDir(dir), String(id || ""));
}));

answer("studio:card-restore", async (e, dir, id) => guard(async () => {
  return thread.call("restoreCard", projectDir(dir), String(id || ""));
}));

answer("studio:card-undo", async (e, dir) => guard(async () => {
  return thread.call("undoDelete", projectDir(dir));
}));

/* A likely commitment turned down: the project keeps it (src/studio.mjs, dismissLikely), never the catalog. */
answer("studio:card-not-promise", async (e, dir, id, phrase) => guard(async () => {
  return thread.call("dismissLikely", projectDir(dir), String(id || ""), String(phrase || ""));
}));

/* A suggested next reply turned down: the project keeps it (src/studio.mjs, dismissPair), never the catalog. */
answer("studio:pair-not-path", async (e, dir, from, to) => guard(async () => {
  return thread.call("dismissPair", projectDir(dir), String(from || ""), String(to || ""));
}));
answer("studio:pair-back", async (e, dir, from, to) => guard(async () => {
  return thread.call("returnPair", projectDir(dir), String(from || ""), String(to || ""));
}));

/* The next replies of every reply one act touched, all written or none (src/studio.mjs, saveLinks). */
answer("studio:links-save", async (e, dir, changes) => guard(async () => {
  return thread.call("saveLinks", projectDir(dir), Array.isArray(changes) ? changes : []);
}));

/* A finding about a card left as it is: the project keeps it (src/studio.mjs, leaveFinding), never the catalog. */
answer("studio:finding-left", async (e, dir, id, why, reason) => guard(async () => {
  return thread.call("leaveFinding", projectDir(dir), String(id || ""), String(why || ""), reason == null ? null : String(reason)); /* plant:hold-direct */
}));

answer("studio:number-dismiss", async (e, dir, id, key, from) => guard(async () => {
  return thread.call("dismissChangedNumber", projectDir(dir), String(id || ""), String(key || ""), String(from || ""));
}));

answer("studio:card-history", async (e, dir, id) => guard(async () => {
  return thread.call("cardHistory", projectDir(dir), String(id || ""));
}));

/* `shown` is the reply as the page holds it, null where it holds none. One another Studio changed since is not replaced. */
answer("studio:card-restore-text", async (e, dir, id, edition, shown) => guard(async () => {
  return thread.call("restoreText", projectDir(dir), String(id || ""), String(edition || ""), ...(shown === undefined ? [] : [typeof shown === "object" ? shown : null]));
}));

/* FIND AND REPLACE, THE ACTS ON SEVERAL CARDS, AND THE SHEET ROUND TRIP (board 834, step 10, C09). The page names
   cards by id and sends the typed text and the ticks, never a payload of cards; a sheet is read only from the file
   the import picker answered, and the folder the export writes is the one its own picker answered. */
const OPTS = (o) => {
  const q = o && typeof o === "object" ? o : {};
  return { find: String(q.find == null ? "" : q.find),
    replace: String(q.replace == null ? "" : q.replace),
    whole: !(q.whole === false), matchCase: !!q.matchCase };
};
const LIST = (a) => (Array.isArray(a) ? a.map(String) : []);
/* The prints of the rows a replace was shown (src/studio.mjs rowPrint), by row; anything else the page sends as one is no print. */
const PRINTS = (o) => {
  const p = o && typeof o === "object" && o.prints && typeof o.prints === "object" ? o.prints : null;
  return p ? { prints: Object.fromEntries(Object.keys(p).map((k) => [k, typeof p[k] === "string" ? p[k] : ""])) } : {};
};

answer("studio:find-places", async (e, dir, o) => guard(async () => {
  return thread.call("findPlaces", projectDir(dir), OPTS(o));
}));

answer("studio:replace-places", async (e, dir, o, keys) => guard(async () => {
  return thread.call("replacePlaces", projectDir(dir), Object.assign(OPTS(o), PRINTS(o)), LIST(keys));
}));

answer("studio:cards-retire", async (e, dir, ids) => guard(async () => {
  return thread.call("retireCards", projectDir(dir), LIST(ids));
}));

/* `before`, where the page gives it, is the replies' place in the category (src/studio.mjs moveCards); left out, the file's order stands. */
answer("studio:cards-move", async (e, dir, ids, shelf, before) => guard(async () => {
  return before == null ? thread.call("moveCards", projectDir(dir), LIST(ids), String(shelf || ""))
    : thread.call("moveCards", projectDir(dir), LIST(ids), String(shelf || ""), String(before));
}));

answer("studio:cards-delete", async (e, dir, ids) => guard(async () => {
  return thread.call("deleteCards", projectDir(dir), LIST(ids));
}));

answer("studio:cards-undo", async (e, dir) => guard(async () => {
  return thread.call("undoBulk", projectDir(dir));
}));

/* BY KIND (board 862): a kind's ticked findings marked as commitments, and the rest turned down, by card id. */
answer("studio:cards-commit", async (e, dir, ids) => guard(async () => {
  return thread.call("commitCards", projectDir(dir), LIST(ids));
}));

/* SINCE THE LAST EDITION (board 862): the changes the draft keeps, and one of them, or one place of a replace, undone. */
answer("studio:changes", async (e, dir) => guard(async () => {
  return thread.call("changesSince", projectDir(dir));
}));

/* WHAT HAS CHANGED SINCE THE LAST EDITION, entry by entry: the ids of the cards, intents and categories whose
   draft differs from it, read only. The editors' amber mark and the one button's count read it. */
answer("studio:changed-since", async (e, dir) => guard(async () => {
  return thread.call("changedSince", projectDir(dir));
}));

answer("studio:change-undo", async (e, dir, n, spot, sure, print) => guard(async () => {
  return thread.call("undoChange", projectDir(dir), Number(n) | 0, spot == null ? null : spot === "order" ? "order" : Number(spot) | 0,
    ...(sure && typeof sure === "object" ? [{ later: Number(sure.later) | 0, unlisted: sure.unlisted === true }] : typeof print === "string" ? [null] : []),
    ...(typeof print === "string" ? [print] : []));
}));

answer("studio:cards-not-promise", async (e, dir, pairs) => guard(async () => {
  const list = (Array.isArray(pairs) ? pairs : []).map((p) => ({ id: String((p && p.id) || ""), phrase: String((p && p.phrase) || "") }));
  return thread.call("dismissMany", projectDir(dir), list);
}));

answer("studio:csv-pick", async (e, title) => guard(async () => {
  /* A NATIVE FOLDER DIALOG CANNOT BE DRIVEN, for the reasons written at the import picker above.
     STUDIO_TEST_CSV answers it with a folder, a variable of its own so that one leg can pick a
     sheet and a folder in a run. Everything after the pick is the real write. */
  if (testOnly("STUDIO_TEST_CSV")) return { folder: chosen.keep("csv", testOnly("STUDIO_TEST_CSV")) };
  const win = BrowserWindow.fromWebContents(e.sender);
  const r = await pick("open", win, {
    title: String(title || ""), properties: ["openDirectory", "createDirectory"],
  });
  return { folder: chosen.keep("csv", (r.canceled || !r.filePaths.length) ? null : r.filePaths[0]) };
}));

/* `ids` is the ticked cards, or null for every card. */
answer("studio:csv-export", async (e, dir, ids, folder) => !chosen.took("csv", folder, true)
  ? unchosen("studio:csv-export", folder) : guard(async () => {
  return thread.call("exportCards", projectDir(dir), ids == null ? null : LIST(ids), String(folder || ""), listSeparator());
}));

answer("studio:rename", async (e, dir, name, from) => guard(async () => {
  const home = projectDir(dir);
  const r = await thread.call("renameProject", home, String(name || ""), withHere(from == null ? {} : { from: String(from) }));
  if (r && typeof r.dir === "string" && r.dir) placedMove(home, r.dir); /* a catalog pointed at outside the catalogs folder stays recorded under its new folder */
  return r;
}));

/* THE PUBLISHED FILE'S NAME, changed on its own press: the page sends the typed text and src/studio.mjs
   makes the slug and moves the one file. */
answer("studio:file-name", async (e, dir, name, from) => guard(async () => {
  return thread.call("changeFileName", projectDir(dir), String(name == null ? "" : name),
    withHere(Object.assign({ teamKeys: (await teamsNow()).teamKeys }, from == null ? {} : { from: String(from) })));
}));

/* TAKE AS A BASE: a catalog of this leader's own from one somebody else writes on a team led from here, by that team and that catalog's id.
   Made only while the offer stands, asked of the service first, and only of a revision this leader accepted (src/authored.mjs copyable). What it
   was made from is kept in the project's own record and never in the catalog (src/studio.mjs takeBase). */
answer("studio:base-take", async (e, team, catalog) => guard(async () => {
  holdCheck(projectsRoot());
  if (!(await offersHeard(true))) throw (await refusal()).refuse(LICENCE_SAID.unreached); /* plant:au-copy-asked */
  const at = await teamsAt(), key = await keyFileNow(), t = (await teamStore()).relayTeams(at).find((x) => x.team === String(team));
  if (!t) await offerRefused({ reason: "offer" });
  const held = (await (await teamLib()).heldTeam(t.folder, { key }).catch((e) => { if (refusedRead(e)) throw e; return { team: null }; })).team;
  const taken = (await authoredLib()).copyable(at, held, String(catalog), { rt: t.rt, folder: t.folder, keys: ((await teamsNow()).teamKeys || {})[t.team], offers: offersNow && offersNow.got, own: await signingPublicNow() });
  if (taken.why === "offer") await offerRefused({ reason: "offer" });
  return thread.call("takeBase", taken, withHere({ root: projectsRoot(), account: catalogMark() }));
}));

/* WHO SIGNED WHAT ANOTHER COMPUTER PUBLISHED, {key id: full name}: this Studio's own key is the signed-in person's. A key no one is known for is left out. */
async function signersNow() {
  const out = {}, own = accountFullName();
  try { const k = own ? (await signLib()).readKeyFile(await keyFileNow()) : null; if (k && k.keyId) out[k.keyId] = own; } catch { /* no key, or not one that reads */ }
  return out;
}
/* THE ARCHIVE: its list, what each revision changed, a comparison, a copy taken out as a file, and a revision restored to the draft. */
answer("studio:archive", async (e, dir) => guard(async () => {
  /* The keys go with it only so a newer revision the team holds is taken in as the list is read. */
  return thread.call("archiveTimeline", projectDir(dir), withHere({ leadKey: await keyFileNow(), teamKeys: (await teamsNow()).teamKeys, signers: await signersNow() }));
}));

/* What the revisions changed: what is kept beside them, or, for one named, that one read from the catalogs. One revision a call, so a save
   made meanwhile waits for no more than one. */
answer("studio:archive-story", async (e, dir, edition) => guard(async () => {
  return thread.call("archiveStory", projectDir(dir), String(edition || ""));
}));

answer("studio:diff", async (e, dir, a, b) => guard(async () => {
  return thread.call("diffEditions", projectDir(dir), String(a || ""), String(b || ""));
}));

answer("studio:export-pick", async (e, title, name, kind) => guard(async () => {
  /* A NATIVE SAVE DIALOG CANNOT BE DRIVEN, for the reasons written at the import picker above.
     STUDIO_TEST_SAVE answers it with a path; everything after the pick is the real copy. */
  if (testOnly("STUDIO_TEST_SAVE")) return { file: chosen.keep("save", testOnly("STUDIO_TEST_SAVE")) };
  const win = BrowserWindow.fromWebContents(e.sender);
  const r = await pick("save", win, {
    title: String(title || ""), defaultPath: String(name || ""),
    filters: [{ name: catalogKind(kind), extensions: ["ec"] }],
  });
  return { file: chosen.keep("save", (r.canceled || !r.filePath) ? null : r.filePath) };
}));

/* A WHOLE EDITION BACK INTO THE DRAFT, from the Archive: the edition by its name, read from the project's own archive. `shown` is the draft
   as the page holds it: one another Studio wrote since is not replaced. */
answer("studio:edition-restore", async (e, dir, edition, shown) => guard(async () => {
  return thread.call("restoreEdition", projectDir(dir), String(edition || ""), ...(shown && typeof shown === "object" ? [shown] : []));
}));

answer("studio:export-edition", async (e, dir, edition, file) => !chosen.took("save", file, true)
  ? unchosen("studio:export-edition", file) : guard(async () => {
  return thread.call("exportEdition", projectDir(dir), String(edition || ""),
    String(file || ""), withHere());
}));

/* THE CATALOG AS IT STANDS (N14), to the file the same save dialog (studio:export-pick) answered: the draft with the edits made since
   the last edition, unsigned, for any catalog, a never published one too. The published edition as a file stays the Archive's Export. */
answer("studio:export-catalog-file", async (e, dir, file) => !chosen.took("save", file, true)
  ? unchosen("studio:export-catalog-file", file) : guard(async () => {
  return thread.call("exportCatalogFile", projectDir(dir), String(file || ""), withHere());
}));

/* EVERY CATALOG'S DRAFT, IN THE ONE FOLDER csv-pick ANSWERED (the door's way out, src/studio.mjs saveDrafts): a catalog file and its
   sheets for each catalog of the Library, each in a folder of its own. The folder is spent with the act, as an export's is. */
answer("studio:drafts-save", async (e, folder) => !chosen.took("csv", folder, true)
  ? unchosen("studio:drafts-save", folder) : guard(async () => {
  return thread.call("saveDrafts", projectsRoot(), String(folder || ""), withHere(listOpts()));
}));

/* THE AUDIT PACK. One read and one write, and the write is the folder that leaves the building:
   board 606, and the rule is at the head of src/audit.mjs. The signing key is resolved here for
   its PUBLIC half alone, by the same signingNow() the band's Settings row uses, so the page and
   the command line say the same thing about the same key. */
answer("studio:audit", async (e, dir, edition) => guard(async () => {
  return thread.call("auditEdition", projectDir(dir), String(edition || ""),
    await keyFileNow(), withHere());
}));

answer("studio:audit-pack-pick", async (e, title) => guard(async () => {
  /* A NATIVE FOLDER DIALOG CANNOT BE DRIVEN, for the reasons written at the import picker above.
     STUDIO_TEST_PACK answers it with a folder, and it is a variable of its own rather than a
     second use of STUDIO_TEST_FOLDER so that one leg can set a publish folder and write a pack
     in the same run. Everything after the pick is the real write. */
  if (testOnly("STUDIO_TEST_PACK")) return { folder: chosen.keep("pack", testOnly("STUDIO_TEST_PACK")) };
  const win = BrowserWindow.fromWebContents(e.sender);
  const r = await pick("open", win, {
    title: String(title || ""), properties: ["openDirectory", "createDirectory"],
  });
  return { folder: chosen.keep("pack", (r.canceled || !r.filePaths.length) ? null : r.filePaths[0]) };
}));

answer("studio:audit-pack", async (e, dir, edition, folder) => !chosen.took("pack", folder, true)
  ? unchosen("studio:audit-pack", folder) : guard(async () => {
  return thread.call("exportAuditPack", projectDir(dir), String(edition || ""),
    String(folder || ""), await keyFileNow(), withHere({ lang: recoveryLang() }));
}));

answer("studio:publish-plan", async (e, dir) => guard(async () => {
  /* The team keys go with it only so a sealed file in the folder is read for whether it was signed (signedBefore); the plan
     hands back nothing of them. */
  const plan = await thread.call("publishPlan", projectDir(dir),
    withHere({ leadKey: await keyFileNow(), teamKeys: (await teamsNow()).teamKeys }));
  return plan && typeof plan === "object" && !plan.damaged && !plan.studioFault ? Object.assign({}, plan, { signing: await signingPlan(dir) }) : plan;
}));
/* WHETHER WHAT THE VAULT OPENED OPENS THE KEY, tried rather than assumed (the test architect's read of studio-sign): bytes that are
   not the key promised Signed on the cover and then refused the publish whole. Tried here, where the secret already is. */
async function keyOpens(file, secret) {
  if (!secret) return false;
  const S = await signLib();
  try { S.unlockKey(S.readKeyFile(file), secret); return true; } catch { return false; }
}
/* WHAT THE COVER SAYS ABOUT THE SIGNATURE: the key's id and print, whether this computer opens it, and whether its file
   cannot be read at all, which is not the same as having no key (Settings refuses to make one over it); never the key,
   and never the file's problem, whose words and path are the command line's. With no key, `restore` is the print of the key the
   folder's team trusts (K8). */
async function signingPlan(dir) {
  const at = await keyFileNow(), sign = (await studio()).signingKey(at);
  const lead = sign.keyId || sign.problem ? ""
    : await keyToRestore(await thread.call("teamFacts", projectDir(dir), withHere({ key: at })).catch(() => null));
  return { keyId: sign.keyId, print: sign.print, opens: !!sign.keyId && await keyOpens(at, await keySecret("probe")),
           unreadable: !!sign.problem, ...(lead ? { restore: lead } : {}) };
}

/* WHAT THE PAGE MAY SAY ABOUT A PUBLISH IS ITS NOTES, THE LEAD'S NOTE FOR THE EDITION, ITS OVERRIDE AND A FIRST FILE NAME, and nothing else. The
   licence, its file, a key to trust and a release date
   are this process's to decide; a page that could hand in a licence state whole could publish
   past any lock (board 745, sense pass item 31). */
/* Whether the relay holds this publish's edition, its head and the team file's ring, read from the runner and the channel. */
function relayHoldsEdition(runner, team, r) {
  if (!runner || typeof runner.channel !== "function") return false;
  const ch = runner.channel(team.team);
  /* Not ch.online(): it is only whether a session is open now, and one can close after the upload; what the relay holds is `sent`. */
  if (!ch) return false;
  const prog = ch.program;
  if (!prog || typeof prog.state !== "function") return false;
  const st = prog.state();
  if (!st || !st.sent) return false;
  const folder = team.folder;
  if (r && r.ec && fs.existsSync(r.ec)) {
    const ecKey = path.relative(folder, r.ec).split(path.sep).join("/");
    const sentEc = st.sent[ecKey];
    if (!sentEc || sentEc.del || sentEc.owe === true) return false;
    try {
      const ecSha = require("node:crypto").createHash("sha256").update(fs.readFileSync(r.ec)).digest("hex");
      if (sentEc.sha !== ecSha) return false;
    } catch { return false; }
  }
  const headPath = path.join(folder, "etiuda-head.json");
  if (fs.existsSync(headPath)) {
    const sentHead = st.sent["etiuda-head.json"];
    if (!sentHead || sentHead.del || sentHead.owe === true) return false;
    try {
      const headBytes = fs.readFileSync(headPath);
      const headDoc = JSON.parse(headBytes.toString("utf8").replace(/^\uFEFF/, ""));
      const editions = headDoc && Array.isArray(headDoc.editions) ? headDoc.editions : [];
      if (!editions.length || (r && r.edition && !editions.some((e) => e && e.edition === r.edition))) return false;
      const headSha = require("node:crypto").createHash("sha256").update(headBytes).digest("hex");
      if (sentHead.sha !== headSha) return false;
    } catch { return false; }
  }
  const teamPath = path.join(folder, "etiuda-team.json");
  if (fs.existsSync(teamPath)) {
    const sentTeam = st.sent["etiuda-team.json"];
    if (!sentTeam || sentTeam.del || sentTeam.owe === true) return false;
    try {
      const teamSha = require("node:crypto").createHash("sha256").update(readWithin(teamPath, TEAM_READ_MAX)).digest("hex");
      if (sentTeam.sha !== teamSha) return false;
    } catch { return false; }
  }
  return true;
}

/* The ids of the teams the catalog at `home` is on, `home` a projectDir answer. */
const teamsNamed = (home) => OnTeams.teamsOf(projectRecord(home)).map((t) => t.team);
const PUBLISH_SYNC_WAIT_MS = 8000;
/* The catch-up before a publish numbers its edition is waited out this long at most (E1), and never longer than the wait after it. */
const PUBLISH_CATCH_UP_WAIT_MS = 2000;
answer("studio:publish", async (e, dir, o) => guard(async () => {
  const asked = o || {};
  /* Publishing to a team waits for sign-in where the page says so; a catalog with no team publishes as before. */
  if (await signInWaitsNow() && teamsNamed(projectDir(dir)).length) await signInWaits("Publishing to a team waits for sign-in."); /* plant:f5-publish */
  await bringBack(projectDir(dir));
  /* CAUGHT UP BEFORE IT NUMBERS. A computer that already keeps a relay team numbered the
     edition from its own mirror, which can be behind what another computer of the same lead published; its catch-up after the write
     then took the new file for a local edit and sent it up as replacing the newer edition, which the relay stopped serving. So the
     team's channel runs one cycle first, which catches up before it flushes, and the publisher numbers above whatever the mirror
     then holds and says the folder held a newer one (src/publish.mjs revHeld). bringBack already did this for a team this computer
     does not keep yet. The cycle is waited out for a bounded time only (the test architect's E1: a press returns in a bounded time when
     the relay does not answer, board 1019's r2bound). A relay that does not answer inside the bound is not known to hold anything newer,
     so the press goes ahead as it did before this catch-up and says the relay could not be reached (syncPending, below); the cycle runs
     on in the background, as the roster's own catch-up lets one that does not finish run on (src/relay.mjs caughtUp). */
  let caughtLate = false;
  try {
    const on = teamsNamed(projectDir(dir));
    if ((await teamStore()).relayTeams(await teamsAt()).some((w) => on.includes(w.team))) {
      const waitMs = Math.min(PUBLISH_CATCH_UP_WAIT_MS, Number(testOnly("STUDIO_PUBLISH_SYNC_WAIT_MS") || PUBLISH_CATCH_UP_WAIT_MS));
      let timer = null;
      const caught = (async () => { await relaySync(); if (relayRunner) await relayRunner.idle(); })(); /* plant:pm1-catch-up */
      caught.catch((err) => process.stderr.write("studio  the server could not be caught up with before the publish: " + String(err && err.message || err) + "\n"));
      let done = false;
      await Promise.race([caught.then(() => { done = true; }, () => { done = true; }), new Promise((resolve) => { timer = setTimeout(resolve, waitMs); })]); /* plant:pm1-bound */
      caughtLate = !done; /* plant:pm1-late-pending */
      if (timer) clearTimeout(timer);
    }
  } catch (err) {
    process.stderr.write("studio  the server could not be caught up with before the publish: " + String(err && err.message || err) + "\n");
  }
  /* EVERY EDITION FROM THE SCREEN IS SIGNED where this computer opens the key (publish-screen-never-signs), as Settings
     promises; the secret is opened here for this one signature, as keySecret() says, and never reaches the page. */
  const key = await keyFileNow(), secret = await keySecret(), opens = await keyOpens(key, secret);
  /* THE PUBLISH RUNS INSIDE EVERY ONE OF ITS TEAMS' LOCKS (board 962 stage 5, T3, 3.6), so no other team act interleaves with it; the sync after it
     runs outside them. */
  const on = teamsNamed(projectDir(dir));
  const r = await underTeams(on.length ? on : [await teamKeyFor(projectDir(dir))], async () => { /* plant:publish-team-act */
    /* Asked again after the waits above: a sign-out or the certificate's end in them stops the publish before a revision is numbered. */
    if (!(await worksNow())) throw await stoppedRefusal();
    const out = await thread.call("publishProject", projectDir(dir), {
      notes: asked.notes, leadNotes: asked.leadNotes, override: asked.override, fileName: asked.fileName,
      /* Who publishes, kept in the revision's report for the Archive; nothing the desks receive says it. */
      by: accountFullName(),
      /* The press's own name, by which the window knows its revision again after a stop. */
      press: typeof asked.press === "string" ? asked.press.slice(0, 40) : undefined,
      /* The draft's print the cover was painted from (publishPlan's `print`): a draft changed since is refused as "changed". */
      coverShowed: typeof asked.coverShowed === "string" ? asked.coverShowed : undefined,
      /* The place the cover showed (publishPlan's `folder`): a catalog bound elsewhere since is refused as "changed" too. */
      coverFolder: typeof asked.coverFolder === "string" ? asked.coverFolder : undefined,
      /* The team's newest revision the cover named (publishPlan's `newer`), 0 for none: one that came in with the catch-up above is "changed" too. */
      coverNewer: Number.isSafeInteger(asked.coverNewer) ? asked.coverNewer : undefined,
      userData: app.getPath("userData"),
      leadKey: key, ...(await teamsNow()), ...(opens ? { key, passphrase: secret } : {}),
    });
    return out;
  });
  if (!r || typeof r !== "object") return r;
  if (r.refused) return r;
  const written = (r.teams || []).filter((t) => t.written);
  if ((r.teams || []).length > written.length) owedLook = true;
  /* A catalog published again is signed by this lead: it leaves the list a handover kept of those to publish again. */
  try {
    const p = JSON.parse(fs.readFileSync(path.join(projectDir(dir), "project.json"), "utf8"));
    if (p && typeof p.id === "string") for (const t of written) (await teamStore()).dropUnsigned(await teamsAt(), t.team, p.id);
  } catch { /* no project file or no list: nothing to clear */ }
  /* A PUBLISH THAT LANDED ON A RELAY TEAM SYNCS AT ONCE (the test architect's R2): the ring and the signed head go up with the edition, so
     each running desk sees the file now and not at the next focus or the five-minute watch. The sync only starts the channel's upload,
     so the channel is waited out too, and the page is answered once the relay holds them;
     a sync that fails is logged by relaySync and never turns the landed publish into a failure. */
  /* `held`: the servers were asked and have this revision for every team, also where the catch-up before it was late; without it the page says no
     more than sent. Each team's own `state` in `teams`: "sent" the server has it, "waiting" it is still on its way, "failed" the sync ended
     without it, and "kept" where the team's folder here could not take it. A team in a folder has it once it is written. */
  let syncPending = caughtLate, syncFailed = false, held = false;
  const teams = (r.teams || []).map((t) => Object.assign({}, t, { state: t.written ? "sent" : "kept" }));
  try {
    const all = (await teamStore()).relayTeams(await teamsAt()), relayed = teams.filter((t) => t.written && all.some((w) => w.team === t.team));
    const holds = (t) => relayHoldsEdition(relayRunner, all.find((w) => w.team === t.team), { ec: t.ec, edition: r.edition });
    /* The revision is sent whatever becomes of this note, which a later sync makes again. */
    const noted = async (t) => {
      try { await thread.call("publishSent", projectDir(dir), t.team, r.edition); }
      catch (err) { owedLook = true; process.stderr.write("studio  a sent revision could not be noted as sent: " + String(err && err.message || err) + "\n"); }
    };
    if (relayed.length) {
      const waitMs = Number(testOnly("STUDIO_PUBLISH_SYNC_WAIT_MS") || PUBLISH_SYNC_WAIT_MS);
      const syncTask = (async () => {
        try {
          await relaySync(); if (relayRunner) await relayRunner.idle(); /* plant:r2-publish-sync */
        } catch (err) {
          process.stderr.write("studio  the server could not be kept in step after the publish: " + String(err && err.message || err) + "\n");
        }
      })();
      let timer = null;
      const timedOut = await Promise.race([
        syncTask.then(() => false),
        new Promise((resolve) => { timer = setTimeout(() => resolve(true), waitMs); }),
      ]);
      if (timer) clearTimeout(timer);
      for (const t of relayed) {
        if (holds(t)) await noted(t); /* plant:ct-each-state */
        else { t.state = timedOut ? "waiting" : "failed"; owedLook = true; } /* plant:r2-sync-failed */
      }
      const late = relayed.filter((t) => t.state === "waiting");
      if (late.length) {
        syncPending = true;
        /* The press is already answered, so the page is told of a failure too; a success it hears from owedSettled. */
        syncTask.then(() => {
          for (const t of late) if (!holds(t) && theWindow && !theWindow.isDestroyed())
            theWindow.webContents.send("studio:publish-sent", { dir: projectDir(dir), team: t.team, edition: r.edition, sent: false }); /* plant:r2-late-failed */
          return owedSettled();
        });
      }
      syncFailed = relayed.some((t) => t.state === "failed");
      if (syncFailed) for (const t of relayed) if (t.state === "failed") await thread.call("publishKept", projectDir(dir), t.team, "server").catch(() => {});
      held = teams.every((t) => t.state === "sent");
    }
  } catch (err) {
    syncFailed = true;
    process.stderr.write("studio  the server could not be kept in step after the publish: " + String(err && err.message || err) + "\n");
  }
  /* THE TEAMS OF OTHER LEADERS, each its own row: sent straight to them inside the same bound, and what is not there by then goes with a later sync. */
  const others = Array.isArray(r.others) ? r.others : [];
  if (others.length) {
    othersLook = true;
    let timer = null;
    await Promise.race([(async () => { if (!offersNow) await offersHeard(true); await othersGo(); })(), new Promise((resolve) => { timer = setTimeout(resolve, Number(testOnly("STUDIO_PUBLISH_SYNC_WAIT_MS") || PUBLISH_SYNC_WAIT_MS)); })]);
    clearTimeout(timer);
    for (const t of others) {
      const did = othersDid.get(t.offer), mine = did && did.edition === r.edition ? did : null;
      t.state = !mine ? "waiting" : mine.ok ? "sent" : mine.why === "other" || mine.why === "again" ? "kept" : "failed"; /* plant:au-each-state */
      t.why = mine && !mine.ok ? mine.why : "";
    }
    if (others.some((t) => t.state !== "sent")) held = false;
  }
  const out = teams.length || others.length ? Object.assign({}, r, { teams, others }) : r;
  return syncPending || syncFailed
    ? Object.assign({}, out, {
        signing: await signingNow(),
        ...(syncPending && !syncFailed ? { syncPending: true, ...(held ? { held: true } : {}) } : {}),
        ...(syncFailed ? { syncFailed: true } : {}),
      })
    : held ? Object.assign({}, out, { held: true }) : out;
}));

/* The one place Studio hands anything to the rest of the desktop, and it hands it a folder of
   the person's own choosing to look at. No URL ever reaches here. */
/* THE COUNTING PERIOD, rewritten as soon as the lead changes it. The token is whatever the
   pinned spanShape accepts. Anything else, including a hostile value, is the rolling thirty
   days, so the page's value is judged here and never reaches the thread as itself. */
function studioSpanToken(span) {
  if (typeof span !== "string" || !span) return "";
  const rules = require("../src/engine.mjs").statsRules();
  return typeof rules.spanShape === "function" && rules.spanShape(span) ? span : "";
}
answer("studio:stats-span", async (e, dir, span) => guard(async () => {
  const token = studioSpanToken(span) || "rolling-30";
  return thread.call("setStatsSpan", reviewDir(dir), token, withHere({
    key: await keyFileNow(), passphrase: await keySecret(),
  }));
}));

/* READ ONLY, AND THE PAGE NAMES A PROJECT RATHER THAN A FOLDER: what is read is the project's
   own published folder, opened with the lead's box, which this process holds and the page does not. */
/* ONE PERSON'S FIGURES ARE HANDED OUT ONLY WHERE THE ORGANISATION SHOWS THEM (statsPeopleNow), the page's list hidden or not: elsewhere nothing says
   whose a computer is, so the thread has nobody to answer for. Whose each computer is comes from the seat book, as the Team page joins
   them (personOfDesk), and a name and an address from the leader's list (peopleNamed). */
function statsWho(project, who) {
  if (!statsPeopleNow()) return {}; /* plant:sp-shell */
  const books = readSeatBooks(), of = {}, said = {};
  for (const { team } of OnTeams.teamsOf(projectRecord(project))) {
    of[team] = {};
    for (const d of Object.keys((books[team] && books[team].desks) || {})) {
      const p = personOfDesk(team, d, books);
      if (p) { of[team][d] = p; said[p] = { name: peopleNamed.get(p) || "", address: peopleAddressed.get(p) || "" }; }
    }
  }
  return Object.assign({ people: { of, said } }, PERSON_ID.test(String(who || "")) ? { who: String(who) } : {});
}
answer("studio:stats", async (e, dir, who) => guard(async () => {
  await signInWaits("Statistics wait for sign-in."); /* plant:f5-stats */
  const project = reviewDir(dir);
  const facts = await thread.call("statsFor", project, withHere(Object.assign({
    key: await keyFileNow(), passphrase: await keySecret("open"), removed: await removedFor(project),
  }, statsWho(project, who))));
  /* The folder is watched from here too, so an answer that lands repaints the page. */
  if (facts && !facts.refusal) for (const folder of facts.folders || []) await armUseWatch(folder);
  return facts;
}));

/* THE STATISTICS WORKBOOK. The save dialog is this channel's own, so an edition's .ec pick is
   left as it was. The page sends the dialog's words and, as one string, the sheet names and
   the column heads. */
answer("studio:stats-export-pick", async (e, title, name, kind) => guard(async () => {
  if (testOnly("STUDIO_TEST_STATS")) return { file: chosen.keep("stats-xlsx", testOnly("STUDIO_TEST_STATS")) };
  const win = BrowserWindow.fromWebContents(e.sender);
  const r = await pick("save", win, {
    title: String(title || ""),
    defaultPath: String(name || ""),
    filters: [{ name: String(kind || "").slice(0, 60), extensions: ["xlsx"] }],
  });
  return { file: chosen.keep("stats-xlsx", (r.canceled || !r.filePath) ? null : r.filePath) };
}));

answer("studio:stats-export", async (e, dir, file, words, who) => !chosen.took("stats-xlsx", file, true)
  ? unchosen("studio:stats-export", file) : guard(async () => {
  let said = {};
  try {
    const parsed = JSON.parse(String(words || "").slice(0, 4000));
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) said = parsed;
  } catch { said = {}; }
  const cell = (k, n) => String(said[k] == null ? "" : said[k]).slice(0, n);
  return thread.call("exportStatsBook", reviewDir(dir), String(file || ""), {
    cards: cell("cards", 31), searches: cell("searches", 31), intents: cell("intents", 31),
    title: cell("title", 80), category: cell("category", 80), status: cell("status", 80), retired: cell("retired", 80),
    copies: cell("copies", 80),
    copiesLang: cell("copiesLang", 80), count: cell("count", 80), intent: cell("intent", 80),
    times: cell("times", 80), totals: cell("totals", 80), unranked: cell("unranked", 80), lang: cell("lang", 16),
    people: cell("people", 31), name: cell("name", 80), uses: cell("uses", 80), used: cell("used", 80), misses: cell("misses", 80), unnamed: cell("unnamed", 80),
  }, withHere(Object.assign({ key: await keyFileNow(), passphrase: await keySecret("open"), removed: await removedFor(reviewDir(dir)) },
    /* a person asked for stands even where none is given, so the book is refused and never the whole team's under their name */
    who ? { who: String(who) } : {}, statsWho(reviewDir(dir), who))));
}));

/* THE ADMINISTRATION PAGE'S WORKBOOK: the page builds the .xlsx of the people it lists and hands its bytes, a suggested name and the dialog's
   words; this process asks where in its own save dialog, then writes the bytes there whole, so no path crosses to the page. The dialog comes
   first, as every picker's here; what is then written must be a workbook (a zip's first bytes), at most ORG_EXPORT_MAX, to a name ending
   .xlsx. {file} where it was written, {cancelled} where the dialog was. STUDIO_TEST_ORG_EXPORT answers the dialog with a path in a test. */
const ORG_EXPORT_MAX = 20 * 1024 * 1024;
const xlsxName = (n) => (/\.xlsx$/i.test(n) ? n : n + ".xlsx");
answer("studio:org-export", async (e, bytes, name, title, kind) => guard(async () => {
  let file = testOnly("STUDIO_TEST_ORG_EXPORT");
  if (!file) {
    /* the characters a Windows name refuses; the quote is written \x22 so that no reader of this file takes it for a string's start */
    const base = path.basename(String(name == null ? "" : name).slice(0, 400).replace(/[\\/:*?\x22<>|\u0000-\u001f]/g, "")).slice(0, 200);
    const r = await pick("save", BrowserWindow.fromWebContents(e.sender), { title: String(title == null ? "" : title).slice(0, 200), defaultPath: base ? xlsxName(base) : "",
      filters: [{ name: String(kind == null ? "" : kind).slice(0, 60), extensions: ["xlsx"] }] });
    if (r.canceled || !r.filePath) return { cancelled: true };
    file = r.filePath;
  }
  /* the page's bytes are copied into a buffer this process made, of a size it read and bounded, so what is written is its own. Bytes that
     are no workbook are a fault in this program and no refusal a person meets, so the error is a plain one (src/csv.mjs says the rule). */
  if (typeof bytes !== "object" || bytes === null) throw new Error("no workbook to write");
  const view = bytes instanceof Uint8Array ? bytes : bytes instanceof ArrayBuffer ? new Uint8Array(bytes) : null;
  const size = view ? Number(view.byteLength) : 0;
  if (size < 4 || size > ORG_EXPORT_MAX) throw new Error("no workbook to write");
  const buf = Buffer.alloc(size);
  buf.set(view);
  if (buf.readUInt32LE(0) !== 0x04034b50) throw new Error("no workbook to write");
  file = xlsxName(path.resolve(file));
  fs.writeFileSync(file, buf);
  return { file };
}));

answer("studio:reveal", async (e, dir) => guard(async () => {
  const at = shownPath(typeof dir === "string" ? dir : "");
  const p = folderAt(at);         /* a folder only: a file handed to openPath is launched */
  if (!p) throw (await refusal()).refuse("no folder at {P}", { P: at });
  shell.openPath(p);
  return { shown: p };
}));

/* ---- THE OBJECT MENUS' VERBS (board 901) ------------------------------------------------------
 *
 * COPY. The page's own clipboard is refused by the permission handlers at the foot of this file, so a name, a path or a
 * card's text is written from here, as an invitation's blob is. Only text crosses, and only so much of it.
 *
 * SHOW IN EXPLORER. The file manager opens on the item's folder with the item selected. showItemInFolder launches
 * nothing, which is why a file may be named here where Open the folder (studio:reveal) takes only a folder. Either
 * takes a path Studio may show, and a path that is not there any more is still said.
 */
const COPY_MAX = 1000000;
answer("studio:copy", async (e, text) => guard(async () => {
  const said = typeof text === "string" ? String(text) : "";
  if (!said || said.length > COPY_MAX) return { copied: false };
  clipboard.writeText(said); /* plant:txpr-pr12 */
  return { copied: true };
}));

answer("studio:show", async (e, p) => guard(async () => {
  const at = shownPath(typeof p === "string" ? p : "");
  if (!fs.existsSync(at))
    throw (await refusal()).refuse("{P} is not there any more.", { P: at });
  shell.showItemInFolder(at);
  return { shown: at };
}));

/* A PROJECT TO THE RECYCLE BIN (board 901, the sense pass's finding 27). Only a folder directly in the projects folder, or one the
 * lead pointed a catalog at (the store's `placed`; projectPlace takes those and no other), that
 * holds a project, never one reached through a link, and never one that holds a team folder the desks read: this
 * project's own or any other project's, in the projects folder or open in a tab, compared by real path so that a
 * junction, a subst drive or a short name cannot hide one inside it (the test architect's conditions 1 and 2, his read of
 * 2026-10-16). The move takes the project's own folder and nothing outside it.
 *
 * NOTHING IS DELETED OUTRIGHT. Electron 44.4.5's trashItem on Windows (shell/common/platform_util_win.cc,
 * MoveItemToTrashWithError) asks IFileOperation to recycle, and its progress sink answers E_ABORT for an item Windows
 * cannot recycle (PreDeleteItem, lines 106 to 117), so on a volume with no Recycle Bin the promise is refused and the
 * folder stays; on Linux it hands the folder to gio, kioclient or trash-put, never to a delete. Where it refuses, or the
 * folder is still there afterwards, the project stays and the page is told so. The page holds a removed project back
 * until its Undo has gone (ui/app.js, projectRemove), so this verb is the move itself. */
const PROJECT_STAYED = "{NAME} could not be moved to the Recycle Bin, so it stays where it is.";
const PROJECT_OUTSIDE = "{NAME} is not a catalog in Studio's catalogs folder, so it stays where it is.";
const PROJECT_HOLDS_TEAM = "The folder the team reads from is inside {NAME}, so the catalog stays where it is.";
const PROJECT_HOLDS_OTHERS = "The folder the team of {OTHER} reads from is inside {NAME}, so the catalog stays where it is.";
function projectStays(frame, at, more) {
  const vars = Object.assign({ NAME: path.basename(String(at || "")) }, more || {});
  return { removed: false, error: frame.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m)), said: { frame, vars } };
}
/** A path as the disk has it, links and short names followed; one that is not there is taken as written. */
function realOf(p) {
  try { return fs.realpathSync.native(p); } catch { return path.resolve(p); } /* plant:txpr-pr15 */
}
/** Whether `child` is `parent` or inside it, by real paths, in the letter case Windows ignores. */
function within(child, parent) {
  const fold = (s) => (process.platform === "win32" ? s.toLowerCase() : s);
  const rel = path.relative(fold(realOf(parent)), fold(realOf(child)));
  return rel === "" || (rel !== ".." && !rel.startsWith(".." + path.sep) && !path.isAbsolute(rel));
}
/** The folders on this computer of the teams the catalog at `dir` is on, or the one it publishes to where it is on none. A team is read at this
 *  computer's mirror. Nothing where that file will not read. */
async function teamFoldersOf(dir) {
  const p = projectRecord(dir), K = await teamStore(), o = { userData: app.getPath("userData") };
  if (!p) return [];
  const on = K.placesOf(p, o).map((x) => x.folder);
  return (on.length ? on : [K.folderHere(p, o)]).filter(Boolean).map((f) => path.resolve(dir, f));
}
const catalogName = (dir) => { const p = projectRecord(dir); return p ? (typeof p.displayName === "string" && p.displayName ? p.displayName : path.basename(dir)) : ""; };
/** The project whose team folder is `home` or inside it, itself first, then every project in the projects folder and
 *  every one the store keeps open in a tab; null where there is none. */
async function teamInside(home) {
  const root = projectsRoot(), dirs = [home];
  try { for (const n of fs.readdirSync(root)) dirs.push(path.join(root, n)); } catch { /* no folder to read */ } /* plant:txpr-pr14 */
  for (const d of placedDirs()) dirs.push(d); /* a catalog the lead pointed at may hold a team's folder too: plant:point-team-inside */
  const kept = readStore().tabs;
  for (const t of kept && Array.isArray(kept.open) ? kept.open : []) if (t && typeof t.dir === "string" && t.dir) dirs.push(t.dir); /* plant:txpr-pr14-2 */
  for (const d of dirs) {
    if ((await teamFoldersOf(d)).some((f) => within(f, home))) return { dir: d, name: catalogName(d) };
  }
  return null;
}
answer("studio:project-remove", async (e, dir) => guard(async () => {
  /* only a path given as text: any other value made a string names a folder nobody chose ("[object Object]") */
  const asked = typeof dir === "string" ? String(dir) : "";
  const named = path.resolve(asked);
  const home = projectPlace(asked); /* plant:txpr-pr13 */
  if (!home) return projectStays(PROJECT_OUTSIDE, named);
  const gone = folderAt(home);
  if (!gone) return projectStays(PROJECT_OUTSIDE, named);
  let linked = true;
  try { linked = fs.lstatSync(gone).isSymbolicLink(); } catch { linked = true; }
  let holds = fs.existsSync(path.join(gone, "project.json"));
  if (!holds) { try { holds = fs.readdirSync(gone).some((n) => /\.draft\.json$/i.test(n)); } catch { holds = false; } }
  if (linked || !holds) return projectStays(PROJECT_OUTSIDE, gone);
  const team = await teamInside(gone);
  if (team) return pathsSame(team.dir, gone) ? projectStays(PROJECT_HOLDS_TEAM, gone) /* plant:txpr-pr10 */
    : projectStays(PROJECT_HOLDS_OTHERS, gone, { OTHER: team.name });
  /* Only the folder the catalog travels as is its removal: not a second folder of one id, nor another account's catalog. */
  const id = leadStoreMade ? workStoreMade.catalogCounted(gone) : ""; /* plant:ct-removed-counted */
  const ends = endsWith(gone);
  const bin = async () => {
    await shell.trashItem(gone); /* plant:txpr-pr9 */
    if (fs.existsSync(gone)) throw new Error("the folder stayed");
  };
  try { await passedEnds(ends ? offersOf((x) => x.catalog === ends) : [], bin); } /* plant:pa-last-removed */
  catch { return projectStays(PROJECT_STAYED, gone); } /* plant:txpr-pr11 */
  placedDrop((d) => pathsSame(d, gone)); /* plant:point-drop-removed */
  /* Removed with Remove: the removal travels to the person's other computers (THE CATALOGS IN THE ACCOUNT'S COPY). */
  if (id && leadStoreMade) workStoreMade.catalogRemoved(id);
  if (ends) {
    writeStore(Object.assign({}, readStore(), { offersEnding: endsOwed().concat([{ catalog: ends, who: endWho() }]) }));
    await Promise.race([offersEnd(), new Promise((r) => setTimeout(r, 5000))]); /* plant:pa-removed-ends */
  }
  return { removed: true, dir: gone };
}));

/* ---- the launch gate ------------------------------------------------------------------------
 *
 * STUDIO_GATE=1 makes this process into its own probe: launch, paint, close. It waits for the
 * page to say it has drawn, captures the window, counts the pixels that are not the one colour a
 * blank window would be, prints ONE machine-readable line and quits with a verdict. A gate that
 * needs a browser attached to it cannot run where there is no browser, and a window that loaded
 * without painting looks exactly like one that painted, from outside, which is the fault this
 * measures rather than assumes.
 */
/* STUDIO_GATE=spelling is the same gate with one step more, after the paint: spellGate below; STUDIO_GATE=keyring the
   same with keyGate's. */
const GATE_ASKED = process.env.STUDIO_GATE;
const GATE = GATE_ASKED === "1" || GATE_ASKED === "spelling" || (GATE_ASKED === "keyring" && process.platform === "linux");
function gateLine(o) {
  process.stdout.write("studio-launch " + Object.keys(o).map(k => k + "=" + o[k]).join(" ") + "\n");
}
async function runGate(win) {
  const t0 = Date.now();
  const out = { painted: 0, distinct: 0, width: 0, height: 0, rows: 0, none: 0, screen: "", ms: 0,
                ok: 0 };
  /* WHAT THE PAGE SAID, ON STDERR, because the commonest way this gate fails is a page that
     threw before it could report anything, and "the page never reported a rendered screen" on
     its own sends the reader to the wrong half of the program. */
  win.webContents.on("console-message", (e) => {
    const level = e && e.level != null ? e.level : "";
    const message = e && e.message != null ? e.message : "";
    const at = e && e.sourceId ? " (" + e.sourceId + ":" + e.lineNumber + ")" : "";
    process.stderr.write("studio-launch  page[" + level + "] " + message + at + "\n");
  });
  win.webContents.on("preload-error", (e, at, err) => {
    process.stderr.write("studio-launch  preload " + at + ": " + (err && err.message) + "\n");
  });
  try {
    await new Promise((res, rej) => {
      const to = setTimeout(() => rej(new Error("the page never finished loading")), 30000);
      win.webContents.once("did-finish-load", () => { clearTimeout(to); res(); });
    });
    /* The page sets window.STUDIO_READY once it has rendered its first screen. Polled rather
       than raced against a fixed delay: a delay that passes on this desk is a delay that fails
       on a slower one, and the whole point of the gate is that it is the same everywhere. */
    const readyBy = Date.now() + 20000;
    let ready = null;
    while (Date.now() < readyBy) {
      ready = await win.webContents.executeJavaScript(
        "(window.STUDIO_READY ? JSON.stringify(window.STUDIO_READY) : null)");
      if (ready) break;
      await new Promise(r => setTimeout(r, 100));
    }
    if (!ready) throw new Error("the page never reported a rendered screen");
    const r = JSON.parse(ready);
    out.rows = r.rows | 0;
    out.none = r.none | 0;
    out.catalogs = r.catalogs | 0;
    out.screen = String(r.screen || "");

    /* THE PAGE BEING READY IS NOT THE WINDOW HAVING A FRAME. The document can finish its first
       render before the compositor has produced anything for this window at all, and an
       offscreen window is throttled on top of that; capturePage against a window in that state
       either answers an empty image or throws UnknownVizError out of the compositor. Both were
       measured here on 2026-09-17 - the first launch of the gate threw and the second, a few
       hundred milliseconds slower, did not, which is exactly the shape of a race. So the
       capture is retried until it has a frame, and the gate fails only when it never gets one.
       A fixed delay was not used on purpose: one that passes on this desk fails on a slower. */
    let img = null, size = { width: 0, height: 0 }, seen = new Set(), painted = 0;
    const by = Date.now() + 20000;
    while (Date.now() < by) {
      try { img = await win.webContents.capturePage(); }
      catch { img = null; }
      if (img) {
        size = img.getSize();
        if (size.width > 0 && size.height > 0) {
          const buf = img.getBitmap();      /* BGRA, one row after another, no padding */
          seen = new Set(); painted = 0;
          for (let i = 0; i < buf.length; i += 4) {
            if (buf[i + 3] > 8) painted++;
            if (seen.size < 4096) seen.add((buf[i] << 16) | (buf[i + 1] << 8) | buf[i + 2]);
          }
          if (painted > 0 && seen.size > 8) break;
        }
      }
      await new Promise(r => setTimeout(r, 150));
    }
    out.width = size.width; out.height = size.height;
    out.painted = painted;
    out.distinct = seen.size;
    /* A window that painted has most of its pixels opaque and more than a handful of colours:
       a blank one is a single flat fill, and an unshown one is empty. The band's strip is the
       one place nothing is painted, so the floor is well under the whole. */
    const whole = size.width * size.height;
    out.ok = (whole > 0 && painted > whole * 0.5 && seen.size > 8 && (out.rows > 0 || out.catalogs > 0 || out.none > 0))
      ? 1 : 0;
    if (GATE_ASKED === "spelling") await spellGate(win);
    if (GATE_ASKED === "keyring") await keyGate(win);
  } catch (e) {
    out.ok = 0;
    out.screen = out.screen || "";
    process.stderr.write("studio-launch  " + (e && e.message ? e.message : String(e)) + "\n");
  }
  out.ms = Date.now() - t0;
  gateLine(out);
  app.exit(out.ok ? 0 : 1);
}

/* THE SPELLING STEP, asked for by STUDIO_GATE=spelling and by nothing else, so the gate's own run is unchanged. While a
   gate drives the window Studio's own edit menu stays closed, so what a right-click finds is read where Chromium hands
   it over, the context-menu event:
   a field is added to the page, each word typed into it and right-clicked, and the misspelt word and the suggestions
   are printed, one line a word. The words are the gate's own, two misspelt and the same two spelt right as their
   control; tests/linux-studio.mjs reads the lines from the installed package. */
const SPELL_WORDS = ["teh", "dzienkujemy", "the", "dzi\u0119kujemy"];
async function spellGate(win) {
  const wc = win.webContents, wait = ms => new Promise(r => setTimeout(r, ms));
  for (const word of SPELL_WORDS) {
    const at = await wc.executeJavaScript("(() => { let t = document.getElementById('studioSpellProbe');"
      + " if (!t) { t = document.createElement('textarea'); t.id = 'studioSpellProbe'; t.spellcheck = true;"
      + " t.setAttribute('style', 'position:fixed;left:40px;top:40px;width:420px;height:80px;z-index:2147483647;font:20px sans-serif');"
      + " document.body.appendChild(t); }"
      + " t.value = ''; t.focus(); const r = t.getBoundingClientRect(); return { x: Math.round(r.x + 14), y: Math.round(r.y + 16) }; })()");
    wc.insertText(word + " ");
    await wait(1500);
    const p = await new Promise(res => {
      const to = setTimeout(() => res(null), 3000);
      wc.once("context-menu", (e, params) => { clearTimeout(to); res(params); });
      for (const type of ["mouseDown", "mouseUp"]) wc.sendInputEvent({ type, x: at.x, y: at.y, button: "right", clickCount: 1 });
    });
    process.stdout.write("studio-spelling word=" + JSON.stringify(word) + " misspelt=" + JSON.stringify(p ? p.misspelledWord : null)
      + " suggestions=" + JSON.stringify(p ? p.dictionarySuggestions : null) + "\n");
  }
}

/* THE KEYRING STEP, asked for by STUDIO_GATE=keyring and by nothing else. The page presses Make a signing key through its
   own bridge, as a click does, in the gate's own profile, and one line says what the vault answered and whether a key file
   was written, its refusal's words where there was one. Read from the installed package by hand, on Linux alone (the
   keyring's measurement); no gate launches it. */
async function keyGate() {
  let r = null;
  try { await makeKey(); r = await signingNow(); }
  catch (e) { r = { error: e && e.message ? e.message : String(e) }; }
  let file = false;
  try { file = fs.existsSync(await keyFileNow()); } catch { file = false; }
  const b = vaultBackend();
  let on = null;
  try { on = safeStorage.isEncryptionAvailable(); } catch { on = null; }
  process.stdout.write("studio-keyring backend=" + JSON.stringify(b) + " available=" + on + " made=" + !!(r && !r.error && r.keyId)
    + " file=" + file + " refused=" + JSON.stringify(r && r.error ? r.error : null) + "\n");
}

/* THE TRAY, START WITH WINDOWS, CLOSE POLICY, AND JUMP LIST (board 969, run S5). */
const SHELL_TRAY_WORDS = {
  en: {
    trayOpen: "Open Etiuda Studio",
    trayTip: "Etiuda Studio",
    trayQuit: "Quit Etiuda Studio",
    traySettings: "Settings",
    trayNotesOn: "Notifications: on",
    trayNotesOff: "Notifications: off",
    trayRecent: "Recent catalogs",
    trayNewCatalog: "New catalog",
    trayLibrary: "Catalogs",
    trayKeepsRunning: "Etiuda Studio keeps running in the tray",
    trayKeepsBody: "Proposals and requests to join still arrive. The tray icon quits it, and Settings, under General, changes this.",
    trayBubbleBody: "Proposals and requests to join still arrive. To quit, right-click its icon here and choose Quit Etiuda Studio.",
    trayBubbleOff: "Don't show again",
    trayBubbleOk: "Close",
    trayProposalsWaiting: "Proposals waiting: {N}",
    trayRequestsWaiting: "Requests to join waiting: {N}",
    trayTipWaiting: "Etiuda Studio: waiting: {N}",
    updateMissing: "Etiuda Studio could not be opened after the update",
    updateMissingText: "Its data is untouched. Running the installer again puts it right once no other program is using its files.",
    updateRunInstaller: "Run installer",
    updateSilent: "Etiuda Studio {VERSION} did not start",
    updateSilentText: "Installing it did not change its data. An earlier version can be installed by running that version's installer.",
    updateBack: "Etiuda Studio {OLD} did not start",
    updateBackText: "Version {VERSION} was not installed.",
  },
  pl: {
    trayOpen: "Otwórz Etiudę Studio",
    trayTip: "Etiuda Studio",
    trayQuit: "Zakończ Etiudę Studio",
    traySettings: "Ustawienia",
    trayNotesOn: "Powiadomienia: wł.",
    trayNotesOff: "Powiadomienia: wył.",
    trayRecent: "Ostatnie katalogi",
    trayNewCatalog: "Nowy katalog",
    trayLibrary: "Katalogi",
    trayKeepsRunning: "Etiuda Studio działa dalej w zasobniku",
    trayKeepsBody: "Propozycje i prośby o dołączenie wciąż docierają. Program zamyka się z ikony w zasobniku, a to zachowanie zmienia się w Ustawieniach, w części Ogólne.",
    trayBubbleBody: "Propozycje i prośby o dołączenie wciąż docierają. Aby zamknąć program, wystarczy kliknąć tę ikonę prawym przyciskiem i wybrać Zakończ Etiudę Studio.",
    trayBubbleOff: "Nie pokazuj więcej",
    trayBubbleOk: "Zamknij",
    trayProposalsWaiting: "Czekające propozycje: {N}",
    trayRequestsWaiting: "Czekające prośby o dołączenie: {N}",
    trayTipWaiting: "Etiuda Studio: czeka: {N}",
    updateMissing: "Po aktualizacji nie udało się otworzyć Etiudy Studio",
    updateMissingText: "Dane pozostały nienaruszone. Ponowne uruchomienie instalatora przywróci działanie programu, gdy żaden inny program nie będzie używał jego plików.",
    updateRunInstaller: "Uruchom instalator",
    updateSilent: "Etiuda Studio {VERSION} nie uruchomiła się",
    updateSilentText: "Instalacja nie zmieniła danych programu. Można zainstalować wcześniejszą wersję, uruchamiając jej instalator.",
    updateBack: "Etiuda Studio {OLD} nie uruchomiła się",
    updateBackText: "Wersja {VERSION} nie została zainstalowana.",
  },
};

function trayWords() {
  const lang = recoveryLang();
  return SHELL_TRAY_WORDS[lang] || SHELL_TRAY_WORDS.en;
}

function launchHidden() {
  return Array.isArray(process.argv) && process.argv.includes("--hidden")
    && trayHostShown(); /* plant:hidden-tray */
}

let quitOnClose = false;
let quitOnCloseKnown = false;
/* A WINDOW CLOSED INTO THE TRAY MUST BE FOUND THERE AGAIN. On Linux an icon shows only where a StatusNotifier host runs,
   and Electron makes a tray whether or not one does, so there the host's answer decides and no answer is no host: the
   close quits as Quit on close would, a start with --hidden opens its window, and Settings shows Quit. Asked at start and
   again when the tray is made, through src/keyring-bus.cjs trayHostAnswers. */
function trayShown(platform, hostAnswers) {
  if (platform !== "linux") return true; /* plant:tray-shown-platform */
  let shown = false;
  try { shown = hostAnswers() === true; } catch { shown = false; } /* plant:tray-shown-host */
  return shown;
}
let trayHostSeen = null;
function trayHostShown(fresh) {
  if (fresh || trayHostSeen === null) trayHostSeen = trayShown(process.platform, trayHostAnswers);
  return trayHostSeen;
}
function readQuitOnClose() {
  if (!trayHostShown()) return true; /* plant:tray-host-quit */
  if (!quitOnCloseKnown) {
    const s = readStore();
    quitOnClose = !!(s && s.quitOnClose);
    quitOnCloseKnown = true;
  }
  return quitOnClose;
}

function setQuitOnClose(on) {
  quitOnClose = !!on;
  quitOnCloseKnown = true;
}

function storeQuitOnClose(on) {
  const was = readQuitOnClose();
  setQuitOnClose(on);
  const s = readStore() || {};
  if (on) s.quitOnClose = true;
  else delete s.quitOnClose;
  const kept = writeStore(s) !== false;
  if (!kept) setQuitOnClose(was);
  return kept;
}

function notesOn() {
  const s = readStore();
  return !s || s.trayNotes !== false;
}

function setTrayNotes(on) {
  const s = readStore() || {};
  s.trayNotes = !!on;
  const kept = writeStore(s) !== false;
  rebuildTrayMenu();
  return kept;
}

/* On while any value starts this Studio at sign-in, its own or an earlier build's, so the switch shows what the next sign-in
   does (loginItemTo above). */
function loginItemStateNow() {
  let openAtLogin = false;
  if (process.platform === "linux") {
    try { openAtLogin = linuxAutostartOn(); } catch { /* the file could not be read */ }
    return { openAtLogin };
  }
  try {
    const now = loginItemsNow();
    openAtLogin = !!(now && now.any);
  } catch { /* Windows did not answer */ }
  return { openAtLogin };
}

function showStudio(win) {
  const live = (w) => w && typeof w.isDestroyed === "function" && !w.isDestroyed();
  const w = live(win) ? win : (live(theWindow) ? theWindow : null);
  if (!w) return;
  if (w.studioHiddenPending) {
    w.studioHiddenPending = false;
    if (w.studioMaximizeOnShow && typeof w.maximize === "function") {
      w.studioMaximizeOnShow = false;
      try { w.maximize(); } catch { /* left as it is */ }
      /* Electron is not known to fire 'show' for a hidden window that is maximised, so the hold is taken here and not left to the event
         (the test architect's re-read): a Studio on screen is one someone may edit in. */
      try { windowShown(w); } catch { /* the next verb takes it */ } /* plant:hold-max-shown */
      try { if (typeof w.focus === "function") w.focus(); } catch { /* focus stayed */ }
      return;
    }
  }
  try { if (typeof w.isMinimized === "function" && w.isMinimized() && typeof w.restore === "function") w.restore(); } catch { /* left as it is */ }
  try { if (typeof w.show === "function") w.show(); } catch { /* already on screen */ }
  try { if (typeof w.focus === "function") w.focus(); } catch { /* focus stayed */ }
}

function openSettingsFromTray() {
  const win = theWindow;
  showStudio(win);
  try {
    if (win && win.webContents && typeof win.webContents.send === "function") {
      win.webContents.send("studio:tray-go", "settings");
    }
  } catch { /* the page is gone */ }
}

let quitting = false;
function trayQuit() {
  quitting = true;
  try { app.quit(); } catch { /* already leaving */ }
}
/* A WINDOW LEG PRESSES THE TRAY'S QUIT (tests/tray-quit-window.mjs): each new write to the file STUDIO_TEST_TRAY_QUIT names is one
   press. Never in a packaged Studio (testOnly). */
const TRAY_QUIT_TEST = testOnly("STUDIO_TEST_TRAY_QUIT");
if (TRAY_QUIT_TEST) fs.watchFile(TRAY_QUIT_TEST, { interval: 100 }, (now, was) => { if (now.size > 0 && now.mtimeMs !== was.mtimeMs) trayQuit(); });

/* THE INSTALLER'S CLOSE ASKS NOTHING (--update-close). The page sends what waits and hands over what its editors hold (ui/app.js
   STUDIO_HOLD.leave), which is written as for a switch of account before Studio quits. A page that must stay, does not answer within
   HIDE_WAIT_MS or meets a disk that will not take it keeps Studio open, its window shown. The installer closes the window itself at once
   after asking, so for UPDATE_HELD_MS, and while this runs, a close neither hides the window nor asks its question. */
const UPDATE_HELD_MS = 5000;
let updateGoing = false, updateHeldUntil = 0;
const updateHolds = (win) => !quitting && !(win && win.etiudaSessionEnd) && (updateGoing || Date.now() < updateHeldUntil); /* plant:up-holds */
async function updateCloses(asked) {
  /* Refused where the setup works on and nobody is left to open Studio again (updates.cjs); only the setup's own request (`asked`) counts there. */
  if (updateCore && updateCore.refuses(asked === true)) return; /* plant:update-close-refused */
  const w = theWindow, wc = w && !(typeof w.isDestroyed === "function" && w.isDestroyed()) && w.webContents;
  /* a page still loading has nothing to hand over, and a crashed one cannot answer */
  if (!wc || (typeof wc.isLoading === "function" && wc.isLoading()) || (typeof wc.isCrashed === "function" && wc.isCrashed())) return trayQuit(); /* plant:up-starting */
  if (updateGoing) return;
  updateGoing = true;
  updateHeldUntil = Date.now() + UPDATE_HELD_MS;
  const until = Date.now() + HIDE_WAIT_MS, ask = (what) => askPage(w, what, Math.max(1, until - Date.now()));
  try {
    const held = await ask("leave");
    /* true where the page has not put its hooks up yet */
    if (held === true || held === "starting") return trayQuit();
    if (Array.isArray(held) && typingKept.put(keptPicks(held), true) && (await ask("go")) === true) return trayQuit(); /* plant:up-written */
    askPage(w, "stays", HIDE_WAIT_MS); /* plant:up-stays */
    showStudio(w);
  } finally { updateGoing = false; }
}

let lastWaiting = {
  proposalsWaiting: 0,
  requestsWaiting: 0,
  totalWaiting: 0,
  firstProposalTarget: null,
  firstRequestTarget: null,
};

/* ON LINUX THE TRAY IS A PNG. Electron 44 reads an .ico as an empty image there, so the tray never
   appears and a close quits. The badge PNGs already sit beside the .ico files. The base is
   packaging/tray/base.png, the icon's own 32px frame (tools/tray-base.mjs). Windows keeps the
   .ico files, and uses a badge PNG only where that .ico comes out empty. */
function trayPng(badge) {
  const name = badge ? path.join("tray", "tray-" + badge + ".png") : path.join("tray", "base.png");
  const p = path.join(__dirname, "..", "packaging", name);
  if (!fs.existsSync(p)) return null;
  const img = nativeImage.createFromPath(p);
  if (img && typeof img.isEmpty === "function" && img.isEmpty()) return null;
  return img || null;
}
function trayIcon(badge) {
  try {
    if (!nativeImage || typeof nativeImage.createFromPath !== "function") return null;
    if (process.platform === "linux") return trayPng(badge); /* plant:tray-platform */
    if (badge) {
      const p = path.join(__dirname, "..", "packaging", "tray", "tray-" + badge + ".ico");
      if (fs.existsSync(p)) {
        const bImg = nativeImage.createFromPath(p);
        if (bImg && typeof bImg.isEmpty === "function" && !bImg.isEmpty()) return bImg;
      }
      const pngPath = path.join(__dirname, "..", "packaging", "tray", "tray-" + badge + ".png");
      if (fs.existsSync(pngPath)) {
        const bPng = nativeImage.createFromPath(pngPath);
        if (bPng && typeof bPng.isEmpty === "function" && !bPng.isEmpty()) return bPng;
      }
    }
    const p = path.join(__dirname, "..", "packaging", "etiuda-studio.ico");
    const img = nativeImage.createFromPath(p);
    if (img && typeof img.isEmpty === "function" && img.isEmpty()) return null;
    return img || null;
  } catch {
    return null;
  }
}

function openWaitingFromTray(where) {
  const win = theWindow;
  showStudio(win);
  try {
    if (win && win.webContents && typeof win.webContents.send === "function") {
      const target = where === "proposals" ? lastWaiting.firstProposalTarget : lastWaiting.firstRequestTarget;
      win.webContents.send("studio:tray-go", { where, dir: target ? target.dir : "" });
    }
  } catch { /* the page is gone */ }
}

function trayMenuItems() {
  const w = trayWords();
  const items = [];
  if (lastWaiting.proposalsWaiting > 0) {
    items.push({
      label: formatWaitingWord("trayProposalsWaiting", recoveryLang(), { N: lastWaiting.proposalsWaiting }),
      click: () => openWaitingFromTray("proposals"),
    });
  }
  if (lastWaiting.requestsWaiting > 0) {
    items.push({
      label: formatWaitingWord("trayRequestsWaiting", recoveryLang(), { N: lastWaiting.requestsWaiting }),
      click: () => openWaitingFromTray("desks"),
    });
  }
  items.push({ label: notesOn() ? w.trayNotesOn : w.trayNotesOff, click: () => setTrayNotes(!notesOn()) });
  items.push({ label: w.traySettings, click: () => openSettingsFromTray() });
  return items;
}

let studioTray = null;
function rebuildTrayMenu() {
  if (!studioTray || typeof studioTray.setContextMenu !== "function" || !Menu || typeof Menu.buildFromTemplate !== "function") return;
  const w = trayWords();
  try {
    const tpl = buildTrayMenuTemplate({
      openLabel: w.trayOpen,
      onOpen: () => showStudio(theWindow),
      items: trayMenuItems(),
      quitLabel: w.trayQuit,
      onQuit: () => { trayQuit(); },
    });
    studioTray.setContextMenu(Menu.buildFromTemplate(tpl));
    const tip = (lastWaiting.totalWaiting > 0)
      ? formatWaitingWord("trayTipWaiting", recoveryLang(), { N: lastWaiting.totalWaiting })
      : w.trayTip;
    if (typeof studioTray.setToolTip === "function") studioTray.setToolTip(tip);

    const icon = trayIcon(pickBadge(lastWaiting.totalWaiting));
    if (icon && typeof studioTray.setImage === "function") studioTray.setImage(icon);
  } catch (e) {
    console.error("studio: the tray menu could not be rebuilt - " + e.message);
  }
}

function ensureTray() {
  if (studioTray) return studioTray;
  if (typeof Tray !== "function") return null;
  const icon = trayIcon();
  if (!icon) return null;
  const w = trayWords();
  try {
    studioTray = createTray({
      electronTray: Tray,
      electronMenu: Menu,
      icon: icon,
      tooltip: w.trayTip,
      onClick: () => showStudio(theWindow),
      openLabel: w.trayOpen,
      onOpen: () => showStudio(theWindow),
      quitLabel: w.trayQuit,
      onQuit: () => { trayQuit(); },
      items: trayMenuItems(),
    });
    trayHostShown(true);
    if (typeof rebuildTrayMenu === "function") rebuildTrayMenu();
  } catch (e) {
    console.error("studio: the tray could not be created - " + e.message);
    studioTray = null;
  }
  return studioTray;
}

/* The check now running, or null. It reads the teams, which raises their rev floor on disk, so whoever moves this folder's work waits for it (endRelay). */
let waitingRun = null;
let waitingMore = false;
async function checkWaitingSafe() {
  if (relayClosed) return;
  if (waitingRun) { waitingMore = true; return; }
  waitingRun = waitingChecks();
  try { await waitingRun; } finally { waitingRun = null; }
}
async function waitingChecks() {
  try {
    do {
      waitingMore = false;
      await runWaitingCheck();
    } while (waitingMore && !relayClosed);
  } catch (err) {
    process.stderr.write("studio  waiting check could not be completed: " + String(err && err.message || err) + "\n");
  }
}

/* The signed-in account's full name, "" where none is kept or an address stands in its place. */
function accountFullName() {
  const st = readServiceState() || {};
  return (st.by === "signin" || st.by === "admin") ? fullName(st.signinName) : "";
}

/* The sign-in's email address, "" where none is kept or it does not open here; written into a team this Studio makes (keepMade). */
function signInAddress() {
  const st = readServiceState() || {};
  if ((st.by !== "signin" && st.by !== "admin") || typeof st.signinAddress !== "string") return "";
  try { return String(vault.open(Buffer.from(st.signinAddress, "base64"))); } catch { return ""; }
}

/* THE WAITING CHECK IS A READER. It counts proposals and requests and, where Studio still holds its own saved data and
   a signing key, records the told set. Where a newer Studio's file stands, or no key is held yet, it writes nothing:
   not the told set, and not a key, a grant or a rev floor (desksNow's read of a team this Studio leads raises that floor).
   A Studio that does not work runs no check at all. */
async function runWaitingCheck() {
  if (!(await worksNow())) return; /* plant:s1b-waiting */
  if ((await savedNewerNow()) || (await keyNone())) return;

  let projects = [];
  try {
    const S = await studio();
    const l = S.listProjects(projectsRoot(), listOpts());
    projects = (l && Array.isArray(l.projects)) ? l.projects : [];
  } catch {
    projects = [];
  }

  const s = readStore() || {};
  const winState = {
    isVisible: !!(theWindow && typeof theWindow.isVisible === "function" && theWindow.isVisible()),
    isMinimized: !!(theWindow && typeof theWindow.isMinimized === "function" && theWindow.isMinimized()),
    isFocused: !!(theWindow && typeof theWindow.isFocused === "function" && theWindow.isFocused()),
  };

  let toaster = Notification;
  if (harnessLaunch()) toaster = null; /* plant:harness-waiting */
  const res = await checkWaiting({
    electron: { app, Notification: toaster },
    appId: APP_IDS.studio,
    projects,
    listProposals: async (dir) => {
      return thread.call("listProposals", projectDir(dir), withHere({
        teamKeys: (await teamsNow()).teamKeys,
        removed: await removedFor(projectDir(dir)),
        key: await keyFileNow(),
      }));
    },
    desksFor: async (dir) => desksNow(projectDir(dir)),
    readStore: () => readStore(),
    store: readStore() || {},
    writeStore: (next) => {
      const cur = readStore() || {};
      const told = (next && Array.isArray(next.told)) ? next.told : [];
      return writeStore(Object.assign({}, cur, { told }));
    },
    windowState: winState,
    onOpenItem: (target) => {
      const win = theWindow;
      showStudio(win);
      try {
        if (win && win.webContents && typeof win.webContents.send === "function") {
          win.webContents.send("studio:tray-go", target);
        }
      } catch {}
    },
    lang: recoveryLang(),
    /* A team never renamed is named in the toast by the default drawn from this Studio's account (src/waiting.mjs teamDefaultName). */
    leadName: accountFullName(), /* plant:st-toast-first */
    hidden: requestHidden,
    genitive: (n) => require("../src/engine.mjs").polishRules().plGenitive(n),
  });

  if (res && res.counts) {
    let firstProp = null;
    let firstReq = null;
    for (const proj of projects) {
      const props = res.counts.proposalsByProject.get(proj.dir);
      if (!firstProp && props && props.length > 0) firstProp = proj;
      const reqData = res.counts.requestsByProject.get(proj.dir);
      if (!firstReq && reqData && reqData.requests && reqData.requests.length > 0) firstReq = proj;
    }
    lastWaiting = {
      proposalsWaiting: res.counts.proposalsWaiting,
      requestsWaiting: res.counts.requestsWaiting,
      totalWaiting: res.counts.totalWaiting,
      firstProposalTarget: firstProp,
      firstRequestTarget: firstReq,
    };
    rebuildTrayMenu();
  }
}

let trayToldThisRun = false;

function maybeFirstClose(win, traced) {
  if (harnessLaunch()) return; /* plant:harness-toast */
  const w = trayWords();
  return notifyFirstClose({
    electron: traced || { Notification: Notification, app: app },
    appId: APP_IDS.studio,
    title: w.trayKeepsRunning,
    body: w.trayKeepsBody,
    told: trayToldThisRun === true,
    setTold: () => {
      trayToldThisRun = true;
    },
    onClick: () => showStudio(win),
  });
}

/* Each first-close attempt through maybeFirstClose as before, with its trace line; once told, no attempt and no line. */
function firstCloseTraced(win) {
  if (trayToldThisRun === true) return maybeFirstClose(win);
  let t = null;
  try {
    let name = "";
    try { name = String(app.getName() || ""); } catch { name = ""; }
    t = trayToastTrace({ Notification: Notification, app: app, harness: harnessLaunch(), defaultAumid: "electron.app." + name,
      state: trayTraceState, write: trayTraceWrite });
  } catch { t = null; }
  if (!t) return maybeFirstClose(win);
  let got;
  try { got = maybeFirstClose(win, t.electron); } catch (e) { t.end(null, e); throw e; } /* plant:trace-caught */
  t.end(got, null);
  return got;
}
/* THE TRAY BUBBLE: at the first close of a start Studio's own violet bubble, the family's shape, stands over the tray icon in place of
   Windows's notification. Once a start; Don't show again writes trayBubble false to the store, which Settings reads and writes too. */
const BUBBLE_W = 360, BUBBLE_PAD = 20, BUBBLE_MS = 9000;
let bubbleWin = null, bubbleTimer = null, bubbleSized = null, bubbleDesk = null;
function bubbleOn() {
  const s = readStore();
  return !s || s.trayBubble !== false; /* plant:bubble-key */
}
function setTrayBubble(on) {
  const s = readStore() || {};
  s.trayBubble = !!on;
  return writeStore(s) !== false;
}
function bubbleAct(go) {
  if (go !== "ok" && go !== "off" && go !== "open") return;
  if (go === "off") setTrayBubble(false); /* plant:bubble-off-write */
  hideTrayBubble();
  if (go === "open") showStudio(theWindow);
}
function hideTrayBubble() {
  clearTimeout(bubbleTimer);
  bubbleSized = null;
  if (bubbleDesk) { try { bubbleDesk.win.removeListener("show", bubbleDesk.fn); } catch { /* the window is gone */ } bubbleDesk = null; }
  const win = bubbleWin;
  bubbleWin = null;
  if (win && !win.isDestroyed()) { try { win.close(); } catch { /* closed already */ } }
}
/* A press in the bubble is a link to bubble:<word>, caught as a navigation and never followed: the page holds no script and the
   window no preload, so nothing it holds reaches the shell but one of these three words. */
function bubbleGo(url) {
  const m = /^bubble:(ok|off|open)$/.exec(String(url || ""));
  return m ? m[1] : "";
}
/* The bubble's document: the family's bubble as the desk draws it, in Studio's violet (the fill ui/index.html's --bub holds for Studio: the title
   band's violet in the light theme, the lighter violet in the dark one, each with its glow in its own hue), its pointer on the tray icon where there is one, the quiet button on the left and OK filled on the right. */
function bubbleDoc(w, side, tip, dark) {
  let fill = "#5729a6", glow = "rgba(87,41,166,.32)";
  if (dark) { fill = "#6d3fc4"; glow = "rgba(124,58,237,.30)"; } /* plant:bubble-dark */
  const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  return '<!DOCTYPE html>\n<html lang="en">\n<meta charset="utf-8">\n'
    + '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'">\n'
    + '<title>Etiuda Studio</title>\n<style>\n'
    + ':root{color-scheme:light;--bub:' + fill + ';--bub-ink:#fff;--bub-dim:rgba(255,255,255,.92);--bub-shadow:' + glow + ';--radius-sm:8px;'
    + '--sans:"Segoe UI Variable Text","Segoe UI",system-ui,sans-serif}\n'
    + 'html,body{margin:0;height:100%;overflow:hidden;background:transparent}\n'
    + 'body{font:14px/1.35 var(--sans);cursor:default;user-select:none;-webkit-user-select:none}\n'
    + '.bub{position:fixed;left:' + BUBBLE_PAD + 'px;top:' + BUBBLE_PAD + 'px;box-sizing:border-box;width:' + BUBBLE_W + 'px;overflow:visible;padding:12px 14px;'
    + 'background:var(--bub);color:var(--bub-ink);border-radius:14px;line-height:1.5;filter:drop-shadow(0 10px 22px var(--bub-shadow))}\n'
    + '.bub-tip{position:absolute;width:12px;height:12px;margin-left:-6px;background:var(--bub);transform:rotate(45deg);border-radius:2px;pointer-events:none}\n'
    + '.bub[data-side=above]>.bub-tip{bottom:-6px}\n.bub[data-side=below]>.bub-tip{top:-6px}\n.bub[data-side=none]>.bub-tip{display:none}\n'
    + 'h3{margin:0 0 6px;font:700 15.5px/1.3 var(--sans);letter-spacing:-.2px}\n'
    + 'p{margin:0 0 10px;font-size:13.5px;line-height:1.5;color:var(--bub-dim);text-wrap:balance}\n'
    + '.acts{display:flex;gap:8px;justify-content:flex-end;align-items:center;margin-top:2px;padding-top:10px;border-top:1px solid rgba(255,255,255,.24)}\n'
    + 'a{color:inherit;text-decoration:none}.bub-text{display:block}\n'
    + '.btn{display:inline-block;padding:7px 11px;border:1px solid transparent;border-radius:var(--radius-sm);background:rgba(0,0,0,.14);color:#fff;'
    + 'font:600 13px var(--sans);cursor:default;white-space:nowrap;outline:none}\n'
    + '.btn:hover{background:rgba(0,0,0,.26)}\n'
    + '.btn.primary{background:#fff;border-color:#fff;color:var(--bub)}\n.btn.primary:hover{background:#fff;filter:brightness(.94)}\n'
    + '.off{margin-right:auto}\n'
    + '</style>\n<body><div class="bub" role="status" data-side="' + side + '">'
    + '<a class="bub-text" href="bubble:open" draggable="false"><h3>' + esc(w.trayKeepsRunning) + '</h3><p>' + esc(w.trayBubbleBody) + '</p></a>'
    + '<div class="acts"><a role="button" class="btn off" href="bubble:off" draggable="false">' + esc(w.trayBubbleOff) + '</a>'
    + '<a role="button" class="btn primary" href="bubble:ok" draggable="false">' + esc(w.trayBubbleOk) + '</a></div>'
    + '<i class="bub-tip" aria-hidden="true" style="left:' + (tip == null ? 0 : tip) + 'px"></i></div>\n'
    + '\n';
}
/* Made only here, shown without focus: the window under it keeps both the focus and the keyboard. No global shortcut is held, so Esc stays
   with the program in front. Returns whether a window was made; the placing waits for the page's height (studio:bubble-size). */
function showTrayBubble(win) {
  if (typeof BrowserWindow !== "function" || !screen) return false;
  hideTrayBubble();
  const w = trayWords();
  let bounds = null;
  try { bounds = studioTray && typeof studioTray.getBounds === "function" ? studioTray.getBounds() : null; } catch { bounds = null; }
  const real = !!bounds && Number.isFinite(bounds.x) && Number.isFinite(bounds.y) && bounds.width > 0 && bounds.height > 0;
  let d;
  try { d = real ? screen.getDisplayNearestPoint({ x: Math.round(bounds.x + bounds.width / 2), y: Math.round(bounds.y + bounds.height / 2) }) : screen.getPrimaryDisplay(); }
  catch { d = screen.getPrimaryDisplay(); }
  const bwid = sizePx(BUBBLE_W), pad = sizePx(BUBBLE_PAD);
  const place = (h) => bubblePlace({ bounds: bounds, display: { bounds: d.bounds, workArea: d.workArea }, size: { width: bwid, height: sizePx(h) } });
  const first = place(160);
  let dark = false;
  try { dark = !!nativeTheme.shouldUseDarkColors; } catch { dark = false; }
  const bw = new BrowserWindow({
    width: bwid + 2 * pad, height: sizePx(160) + 2 * pad, show: false, frame: false, resizable: false, focusable: false,
    transparent: true, alwaysOnTop: true, skipTaskbar: true, minimizable: false, maximizable: false, fullscreenable: false, hasShadow: false,
    title: "Etiuda Studio", webPreferences: { sandbox: true, contextIsolation: true, nodeIntegration: false, webviewTag: false, webSecurity: true, spellcheck: false },
  });
  bubbleWin = bw;
  bw.webContents.setWindowOpenHandler(() => ({ action: "deny" }));
  bw.webContents.on("will-navigate", (e, url) => { e.preventDefault(); bubbleAct(bubbleGo(url || e.url)); });
  bw.on("closed", () => { if (bubbleWin === bw) hideTrayBubble(); });
  bubbleSized = (h) => {
    bubbleSized = null;
    if (bw.isDestroyed() || bubbleWin !== bw) return;
    const hh = Math.max(60, Math.min(400, Math.round(Number(h) || 160)));
    const at = place(hh);
    bw.setBounds({ x: at.x - pad, y: at.y - pad, width: bwid + 2 * pad, height: sizePx(hh) + 2 * pad });
    bw.setAlwaysOnTop(true, "pop-up-menu");
    bw.showInactive();
    if (win && typeof win.isDestroyed === "function" && !win.isDestroyed()) { bubbleDesk = { win: win, fn: hideTrayBubble }; win.once("show", hideTrayBubble); }
    bubbleTimer = setTimeout(hideTrayBubble, BUBBLE_MS);
  };
  setTimeout(() => { if (bubbleSized && bubbleWin === bw) bubbleSized(160); }, 800);
  bw.webContents.on("dom-ready", () => { sizeApply(bw.webContents); }); /* plant:size-bubble */
  bw.webContents.once("did-finish-load", () => {
    sizeApply(bw.webContents);
    bw.webContents.executeJavaScript("(function(){var e=document.querySelector('.bub');return e?Math.ceil(e.getBoundingClientRect().height):0})()")
      .then((h) => { if (bubbleSized && bubbleWin === bw) bubbleSized(h); }, () => {});
  });
  bw.loadURL("data:text/html;charset=utf-8," + encodeURIComponent(bubbleDoc(w, first.side, first.tip == null ? first.tip : Math.round(first.tip * 100 / sizeNow()), dark)));
  return true;
}
/* The close's note: the bubble where it can be made and the person has not turned it off, else the Windows notification as before. */
function firstCloseNote(win) {
  if (trayToldThisRun === true) return null; /* plant:bubble-once */
  if (!bubbleOn()) { trayToldThisRun = true; return null; } /* plant:bubble-off */
  if (!harnessLaunch()) {
    try { if (showTrayBubble(win)) { trayToldThisRun = true; return { shown: true, bubble: true }; } } catch { /* the notification stands in */ }
  }
  return firstCloseTraced(win);
}
/* THE FIRST-CLOSE TRACE: each attempt at the first-close toast appends one line to tray-trace.txt in the user-data folder,
   naming what Notification.isSupported() answered, the app user model id in force, harnessLaunch() and the outcome, and
   Windows's own answer on a line of its own when it comes. The attempt is made exactly as it is without the trace. */
const TRAY_TRACE_FILE = "tray-trace.txt", TRAY_TRACE_MAX_BYTES = 64 * 1024, TRAY_TRACE_RUN_LINES = 6;
const trayTraceState = { aumid: "", lines: 0 };
function trayTraceWrite(line) {
  if (trayTraceState.lines >= TRAY_TRACE_RUN_LINES) return;
  trayTraceState.lines++;
  try {
    const at = path.join(app.getPath("userData"), TRAY_TRACE_FILE);
    let size = 0;
    try { size = fs.statSync(at).size; } catch { size = 0; }
    if (size > TRAY_TRACE_MAX_BYTES) {
      const text = fs.readFileSync(at, "utf8"), cut = text.indexOf("\n", text.length - TRAY_TRACE_MAX_BYTES / 2);
      fs.writeFileSync(at, cut < 0 ? "" : text.slice(cut + 1));
    }
    fs.appendFileSync(at, line + "\n");
  } catch { /* an unwritten line costs only itself */ }
}
/* Stand-ins for Electron's Notification and app around one attempt, each passing every call through unchanged; end(got, err)
   writes the attempt's line. o: { Notification, app, harness, defaultAumid, state, write }. */
function trayToastTrace(o) {
  const Real = o.Notification, seen = { supported: "", aumid: "", error: "" };
  const first = e => String(e && e.message || e).split("\n")[0].replace(/[A-Za-z]:\\Users\\[^\\\s"']+/gi, "%USERPROFILE%").slice(0, 200);
  const stamp = () => new Date().toISOString();
  let Stand = Real;
  if (typeof Real === "function") {
    Stand = function (opts) {
      let n;
      try { n = new Real(opts); } catch (e) { seen.error = first(e); throw e; }
      const show = n.show;
      try { n.show = function () { try { return show.apply(n, arguments); } catch (e) { seen.error = first(e); throw e; } }; }
      catch { /* Electron's own show stays */ }
      try {
        n.on("show", () => o.write(stamp() + " first close, Windows: shown"));
        n.on("failed", (ev, err) => o.write(stamp() + " first close, Windows: failed: " + first(err)));
      } catch { /* no events: the attempt's line stands alone */ }
      return n;
    };
    if (typeof Real.isSupported === "function") Stand.isSupported = function () {
      try { const r = Real.isSupported(); seen.supported = String(r); return r; }
      catch (e) { seen.supported = "threw: " + first(e); throw e; }
    };
  }
  const realApp = o.app;
  const standApp = realApp ? new Proxy(realApp, { get(t, k) {
    if (k === "setAppUserModelId" && typeof t.setAppUserModelId === "function") {
      return id => { t.setAppUserModelId(id); seen.aumid = o.state.aumid = String(id); };
    }
    const v = t[k];
    return typeof v === "function" ? v.bind(t) : v;
  } }) : realApp;
  function end(got, err) {
    try {
      let outcome;
      if (err) outcome = "thrown: " + first(err);
      else if (got) outcome = "shown"; /* plant:trace-shown */
      else if (o.harness) outcome = "not attempted (harnessLaunch)";
      else if (seen.error) outcome = "thrown: " + seen.error; /* plant:trace-thrown */
      else if (seen.supported === "false") outcome = "not supported"; /* plant:trace-unsupported */
      else if (typeof Real !== "function") outcome = "not attempted (no Notification)";
      else outcome = "not shown (no reason seen)";
      const aumid = seen.aumid ? seen.aumid + " (this attempt set it)"
        : o.state.aumid ? o.state.aumid + " (an earlier first close set it)"
        : o.defaultAumid + " (Electron's default, unless another toast set one)";
      o.write(stamp() + " first close: isSupported=" + (seen.supported || "not asked") + " aumid=" + aumid
        + " harnessLaunch=" + !!o.harness + " outcome=" + outcome);
    } catch { /* the trace never stands in the close's way */ }
  }
  return { electron: { Notification: Stand, app: standApp }, end };
}

function closeHeld(win, e) {
  let decision = "quit";
  try {
    decision = decideClose({
      stayInTray: !readQuitOnClose(),
      etiudaInstallerClose: !!(win && win.etiudaInstallerClose),
      sessionEnd: !!(win && win.etiudaSessionEnd),
      quitting: !!quitting,
      refusalClose: !!(win && (win.etiudaRefusalClose || win.etiudaCloseOk)),
      placedWindow: false,
    });
  } catch (err) {
    console.error("studio: the close could not be decided - " + err.message);
    decision = "quit";
  }
  if (decision === "hide" && ensureTray()) {
    try { if (e && typeof e.preventDefault === "function") e.preventDefault(); } catch { /* already held */ }
    /* A HIDE IS NOT A CLOSE: the page goes on with its editors as they stand, so nothing is asked. A quit asks. */
    hideToTray(win);
    return true;
  }
  return false;
}
/** The window hidden to the tray, the first close's note, the folder let go; the page told, so a close it was let through is asked again. */
function hideToTray(win) {
  try { if (win && typeof win.hide === "function") win.hide(); } catch { /* this window cannot hide */ }
  try { firstCloseNote(win); } catch { /* the note is a courtesy */ }
  try { goAway(win); } catch { /* the hold is then let go at quit, as it was */ }
  try { askPage(win, "hidden", 2000); } catch { /* the page is gone */ } /* plant:es-hidden-reset */
}

async function isOpenedRecently(dir) {
  if (!dir || typeof dir !== "string") return false;
  try {
    const S = await studio();
    const root = projectsRoot();
    const l = S.listProjects(root, listOpts());
    const projects = l && Array.isArray(l.projects) ? l.projects : [];
    const recentCleared = readStore().recentCleared || null;
    const target = path.resolve(dir);
    return projects.some((p) => {
      if (!p || !p.opened) return false;
      if (recentCleared && p.opened <= recentCleared) return false;
      const pDir = p.dir ? path.resolve(p.dir) : "";
      const pFolders = [p.folder].concat((p.teams || []).map((t) => t.folder)).filter(Boolean).map((f) => path.resolve(f));
      return pDir === target || pFolders.includes(target);
    });
  } catch {
    return false;
  }
}

/* A HARNESS LAUNCH WRITES NO JUMP LIST AND SHOWS NO TOAST, which Windows keeps per account (a toast's app id under HKCU)
   outside any lab. Every harness launch carries a
   user-data folder of its own (the door refuses one without) or a test variable; a customer's start carries neither. */
function harnessLaunch() {
  const argv = Array.isArray(process.argv) ? process.argv : [];
  return argv.some(a => /^--user-data-dir(=|$)/.test(String(a)))
    || ["STUDIO_GATE", "STUDIO_TEST_OFFSCREEN", "ETIUDA_TEST_DOCUMENTS"].some(k => process.env[k] !== undefined);
}
async function updateJumpList() {
  try {
    if (typeof app.setJumpList !== "function") return;
    if (harnessLaunch()) return; /* plant:harness-jump */
    const w = trayWords();
    const S = await studio();
    const root = projectsRoot();
    const l = S.listProjects(root, listOpts());
    const projects = l && Array.isArray(l.projects) ? l.projects : [];
    const recentCleared = readStore().recentCleared || null;
    const recent = projects
      .filter((p) => p && p.opened && (!recentCleared || p.opened > recentCleared))
      .sort((a, b) => String(b.opened).localeCompare(String(a.opened)))
      .slice(0, 5)
      .map((p) => ({
        title: p.name || path.basename(p.dir),
        args: `--open "${p.dir}"`,
        description: p.dir,
      }));

    const tasks = [
      {
        title: w.trayNewCatalog,
        args: "--new-catalog",
        description: w.trayNewCatalog,
      },
      {
        title: w.trayLibrary,
        args: "--library",
        description: w.trayLibrary,
      },
      {
        title: w.traySettings,
        args: "--settings",
        description: w.traySettings,
      },
    ];

    setJumpList(app, {
      tasks,
      recent,
      recentCategoryName: w.trayRecent,
    });
  } catch {
    /* jump list is a courtesy */
  }
}

function parseOpenArg(argv) {
  const args = Array.isArray(argv) ? argv : [];
  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--open" && i + 1 < args.length) {
      return args[i + 1];
    }
    if (typeof args[i] === "string" && args[i].startsWith("--open=")) {
      return args[i].slice("--open=".length);
    }
  }
  return null;
}

function parseTaskArg(argv) {
  const args = Array.isArray(argv) ? argv : [];
  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--task" && i + 1 < args.length) {
      return args[i + 1];
    }
    if (typeof args[i] === "string" && args[i].startsWith("--task=")) {
      return args[i].slice("--task=".length);
    }
    if (args[i] === "--new-catalog") return "new-catalog";
    if (args[i] === "--library") return "library";
    if (args[i] === "--settings") return "settings";
  }
  return null;
}

async function onSecondInstance(argv) {
  const args = Array.isArray(argv) ? argv : [];
  if (updateClose(args)) return updateCloses(true); /* plant:update-close-asked */
  const dir = parseOpenArg(args);
  if (dir) {
    if (await isOpenedRecently(dir)) {
      showStudio(theWindow);
      if (theWindow && theWindow.webContents) {
        theWindow.webContents.send("studio:open-dir", dir);
      }
    } else {
      console.error("studio: refused --open for folder not in Opened recently: " + dir);
    }
    return;
  }
  const task = parseTaskArg(args);
  if (task) {
    showStudio(theWindow);
    if (theWindow && theWindow.webContents) {
      theWindow.webContents.send("studio:task", task);
    }
    return;
  }
  if (args.includes("--hidden")) return;
  showStudio(theWindow);
}

/* ONE STUDIO PER PROFILE, the engine's own arrangement: two copies over one studio.json and one
   projects folder write over each other's saves. The second brings the first forward and exits;
   the lock is keyed on the user-data folder, so a gate's lab of its own is unaffected. */
const theOnlyOne = app.requestSingleInstanceLock();
/* THE INSTALLER'S --update-close (the pin's customCheckAppRunning, engine A7): Studio has no tabs to seal, so a first copy started
   by it exits with no window, and a running copy, the one hidden in the tray included, quits (updateCloses), so the installer can
   replace it (board 969, S5). */
const updateClose = (argv) => Array.isArray(argv) && argv.includes("--update-close");
const studioRuns = theOnlyOne && !updateClose(process.argv);
if (!studioRuns) {
  app.quit();
} else {
  try {
    const ud = app.getPath("userData");
    if (ud) performPendingReset(ud);
    /* A store's mirror an older build left holding a key in the clear goes before the store runs (src/lead-store.cjs sweepPlain). */
    if (ud) leadStoreLib.sweepPlain(ud, (at, text) => writeWhole(at, text, { mode: OWNER_ONLY })); /* plant:ls-sweep-start */
    /* After the sweep, so nothing is set aside holding a key in the clear. */
    if (ud) workMoverOf(ud).settle(); /* plant:kw-settle */
    if (ud) sweepWork(ud, app.getPath("temp"));
  } catch {}
  app.on("second-instance", (e, argv) => { onSecondInstance(argv); });
}

if (studioRuns) app.whenReady().then(async () => {
  applyTheme(themeNow());
  /* Studio needs no camera, microphone, location, notification, device or clipboard grant, so
     every request and every check is refused, before the page can make one. */
  session.defaultSession.setPermissionRequestHandler((wc, name, done) => done(false));
  session.defaultSession.setPermissionCheckHandler(() => false);
  session.defaultSession.setDevicePermissionHandler(() => false);
  if (SPELLING) spellingFromPackage(session.defaultSession);
  trayHostShown(true);
  const win = createWindow();
  const asideAt = app.isPackaged ? setTimeout(dropSetAside, 10000) : null; /* only a packaged build has a copy aside to drop */
  if (asideAt && asideAt.unref) asideAt.unref();
  try { ensureTray(); } catch {}
  try { updateJumpList(); } catch {}
  try { checkWaitingSafe(); } catch {}
  dropLeftoverMove();
  try { pictureSweep(); } catch { /* the next list and the next start try again */ }
  const firstDir = parseOpenArg(process.argv);
  const firstTask = parseTaskArg(process.argv);
  /* What the person's other computers sent while this one was closed is asked for once the page is up to be told of it, not at the first
     licence check a minute in. */
  win.webContents.once("did-finish-load", () => { leadStoreLook(false); }); /* plant:ls-start-look */
  if (firstDir || firstTask) {
    win.webContents.on("did-finish-load", async () => {
      if (firstDir && await isOpenedRecently(firstDir)) {
        setTimeout(() => {
          try { if (!win.isDestroyed()) win.webContents.send("studio:open-dir", firstDir); } catch {}
        }, 150);
      }
      if (firstTask) {
        setTimeout(() => {
          try { if (!win.isDestroyed()) win.webContents.send("studio:task", firstTask); } catch {}
        }, 150);
      }
    });
  }
  if (GATE) runGate(win);
  /* The team watch every five minutes besides, holding nothing open (board 885, S2). */
  teamWatchLib().then((W) => {
    if (relayClosed) return;
    watchTimer = setInterval(() => { if (!relayClosed) { teamWatch(""); offersTick().catch(() => {}); } }, W.WATCH_MS);
    if (watchTimer && watchTimer.unref) watchTimer.unref();
  });
  armCatalogWatches();
  await resumeHandover();
  relaySync();
  replaceGoes();
  armLicenceCheck();
  startUpdates();
  armNoteLook();
});

/* A stand-in timer from a test has no hasRef, and clearTimeout would throw on it. A real timer does. */
function clearArmed(timer, clear) {
  if (!timer || typeof timer.hasRef !== "function") return;
  try { clear(timer); } catch { /* already gone */ }
}
function closeUseWatchers() {
  for (const w of useWatchers.values()) { try { w.close(); } catch { /* already gone */ } }
  useWatchers.clear();
}
/* Quit stops the relay for good. The watch and the licence timers are cleared at once and nothing may arm the runner again;
   the promise endRelay returns waits out a sync already running and then stops the runner. Electron does not await a
   will-quit listener's promise, so that relay wait does not hold the installed app, since a sync stuck on an unreachable
   relay would otherwise hold the user's quit. The promise is for the harness (tests/relay-studio.mjs), which waits on it
   before judging a leg. */
function endRelay() {
  if (relayEnding) return relayEnding;
  relayClosed = true;
  clearArmed(watchTimer, clearInterval); watchTimer = null;
  for (const team of Array.from(gathers.keys())) gatherEnd(team);
  clearArmed(licenceFirst, clearTimeout); licenceFirst = null;
  clearArmed(licenceTick, clearInterval); licenceTick = null;
  clearArmed(noteFirst, clearTimeout); noteFirst = null;
  clearArmed(noteTick, clearInterval); noteTick = null;
  clearArmed(leadStoreBeat, clearInterval); leadStoreBeat = null; /* plant:ls-beat-quit */
  relayEnding = (async () => {
    try { if (watchRun) await watchRun; } catch { /* the watch already said why */ }
    try { if (relayBusy) await relayBusy; } catch { /* the sync already said why */ }
    if (waitingRun) await waitingRun; /* it says its own fault; a sync starts one as it ends */
    for (const run of [offersAsk, othersBusy]) if (run) await run; /* each says its own fault */
    closeUseWatchers();
    if (relayRunner) {
      const running = relayRunner;
      relayRunner = null;
      try { await running.stop(); } catch { /* the runner is already down */ }
    }
  })();
  return relayEnding;
}
app.on("will-quit", () => {
  holdQuitting = true;
  typingKept.quitting();
  try { holdLetGo(); } catch {}
  try { if (studioTray && typeof studioTray.destroy === "function") studioTray.destroy(); } catch {}
  closeUseWatchers();
  if (leadStoreMade) { leadStoreMade.stop(); workStoreMade.stop(); if (visitMade) visitMade.store.stop(); }
  return endRelay();
});
app.on("window-all-closed", () => { app.quit(); });
app.on("activate", () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    /* The person's store, for tests/lead-store.mjs. */
    relayRows, replaceGoes, replaceRunNow: () => replaceRun(), replacingNow, formersNow, asTeamLead,
    pictureShared, pictureSweep, leadStoreLook, leadStoreShown, leadStoreOf, workStoreOf, WORK_NAMES, WORK_FIELDS, workMoverOf, catalogTrashable, leadStoreCatalogs,
    /* Whether the key here has signed, as the store's adoption reads it, for tests/key-keep.mjs. */
    leadStoreHere, keySecret, leadStoreRows, leadStoreAdopt,
    RESET_KEEP_NAMES,
    sweepWork,
    WORK_NAME,
    isResetStudioKept,
    resetStudioUserData,
    performPendingReset,
    readResetMarker,
    resetStudioNow,
    resetNoticeNow: () => resetNotice,
    retryPendingReset,
    stopPendingReset,
    relaySync,
    relayRunnerNow: () => relayRunner,
    teamWatchNow: () => watchRun,
    withdrawNow: () => withdrawRun, keyEndSaid, erasedStep, readServiceState,
    adminRefusedShown,
    adminRefusedTell,
    serviceDoorsSet,
    /* The stores of Studio's own folder, for tests/settings-prefs.mjs. */
    writeServiceState, peopleBack, forgetAdmitted, readTyped, keepTyped, readMoveBook, moveBookKept, readOrders, ordersKept,
    forgetTyped, catalogTheirs, othersCatalogs, teamPersons, replaceKey, signOutHere, readLanded, writeLanded, computerFor, computerKeep, workOwned, signInKeyFor,
    teamKeysNow: () => teamKeysRun,
    noteOnce,
    startUpdates, updates,
    signinsOlderGone,
    signInLandingHtml,
    signInLanding,
    removalShownNow: (teamId, roster) => removalShown(teamId, roster),
    seatsShownNow: (teamId) => seatsShown(teamId),
    teamWatch: (force) => teamWatch(force),
    holdBlocks: (root) => holdBlocks(root),
    resumeWhenHeld: () => resumeWhenHeld(),
    resumeLastNow: () => resumeLast,
    watchOnce: (force) => watchOnce(force),
    endRelay,
    findOldKey,
    setKeyAsideAndMakeNew,
    runHandover,
    resumeHandover,
    teamAct,
    checkWaitingSafe: () => checkWaitingSafe(),
    teamKeyFor,
    runnerTeamAct,
    lendingTo,
    relayOnceLent,
    outsideActs,
    makeKey: async () => { await makeKey(); return signingNow(); },
    leadReady,
    signingNow,
    refusal,
    createWindow
  };
}
