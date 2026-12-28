/* THE NOTIFICATIONS, WAITING PROPOSALS AND REQUESTS, BADGE, AND TRAY ROWS FOR STUDIO.
 *
 * gate-kind: node
 *
 *   node tests/waiting-studio.mjs
 *
 * Runs in bare node with Electron stand-ins.
 * British English, no em or en dashes.
 */
import { quietSync } from "./reg-stand-on.mjs";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { clearScratch, dropScratch } from "./scratch.mjs";
import { uiCode } from "./ui-code.mjs";
import { cacheMark, dropSince } from "./cache-drop.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const nodeRequire = createRequire(import.meta.url);

let checks = 0, failed = 0;
function check(ok, what) {
  checks++;
  if (ok) {
    console.log("  ok   " + what);
  } else {
    failed++;
    console.log("  FAIL " + what);
  }
}

function makeFakeElectron() {
  const notifications = [];
  class FakeNotification {
    constructor(opts) {
      this.opts = opts;
      this.shown = false;
      this._handlers = {};
      notifications.push(this);
    }
    on(event, handler) {
      this._handlers[event] = handler;
      return this;
    }
    show() {
      this.shown = true;
    }
    click() {
      if (this._handlers.click) this._handlers.click();
    }
  }

  const fakeApp = {
    _appUserModelId: null,
    setAppUserModelId(id) {
      this._appUserModelId = id;
    },
  };

  return {
    app: fakeApp,
    Notification: FakeNotification,
    _notifications: notifications,
  };
}

/* Every file under `root`, by sha256. A new file and a changed file both show. */
function treeBytes(root) {
  const out = {};
  const walk = (dir) => {
    let entries = [];
    try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; }
    for (const ent of entries) {
      const at = path.join(dir, ent.name);
      const rel = path.relative(root, at).split(path.sep).join("/");
      if (ent.isDirectory()) walk(at);
      else if (ent.isFile()) out[rel] = crypto.createHash("sha256").update(fs.readFileSync(at)).digest("hex");
    }
  };
  walk(root);
  return out;
}

/* The shell, with the single-instance lock refused so whenReady does not run. The leg calls the waiting check itself. */
function loadWaitingShell(ud, projectsDir) {
  const Module = nodeRequire("node:module");
  const main = path.join(ROOT, "shell", "main.js");
  const noop = () => {};
  const electron = {
    app: {
      commandLine: { appendSwitch() {}, hasSwitch: () => false, removeSwitch() {} },
      getPath: () => ud,
      getVersion: () => "0.0.0",
      getLocale: () => "en-GB",
      requestSingleInstanceLock: () => false,
      whenReady: () => new Promise(noop),
      on() {},
      quit() {},
      exit() {},
    },
    BrowserWindow: function Win() {},
    Menu: { setApplicationMenu() {}, buildFromTemplate: () => ({ popup() {} }) },
    Notification: function Note() {},
    Tray: function T() {},
    clipboard: { writeText() {} },
    dialog: {},
    nativeImage: { createFromPath: () => null },
    nativeTheme: { themeSource: "system", shouldUseDarkColors: false },
    safeStorage: {
      isEncryptionAvailable: () => true,
      encryptString: (s) => Buffer.from(String(s)),
      decryptString: (b) => Buffer.from(b).toString("utf8"),
    },
    screen: { getAllDisplays: () => [], getPrimaryDisplay: () => ({}), on() {}, removeListener() {} },
    session: { defaultSession: { setPermissionRequestHandler() {}, setPermissionCheckHandler() {}, setDevicePermissionHandler() {},
      setSpellCheckerLanguages() {}, setSpellCheckerDictionaryDownloadURL() {}, setSpellCheckerEnabled() {} } },
    shell: { openPath: () => Promise.resolve(""), trashItem: () => Promise.resolve() },
    ipcMain: { handle() {}, on() {} },
  };
  const quiet = { on() {}, unref() {}, kill() {}, pid: 0, stdout: { on() {} }, stderr: { on() {} }, stdin: { end() {}, write() {} } };
  const cp = {
    execFileSync: quietSync, execSync: () => "", spawnSync: () => ({ status: 0, stdout: "", stderr: "" }),
    execFile: () => quiet, spawn: () => quiet, exec: () => quiet, fork: () => quiet,
  };
  const env = {
    STUDIO_NO_PROXY_SERVER: "off",
    STUDIO_TEST_OFFSCREEN: "1",
    STUDIO_PROJECTS: projectsDir,
  };
  const was = {};
  for (const k of Object.keys(env)) { was[k] = process.env[k]; process.env[k] = env[k]; }
  const load = Module._load;
  const before = cacheMark();
  Module._load = function (req) {
    if (req === "electron") return electron;
    if (req === "node:child_process" || req === "child_process") return cp;
    return load.apply(this, arguments);
  };
  const dropCache = () => dropSince(before, main);
  const restore = () => {
    Module._load = load;
    dropCache();
    for (const k of Object.keys(was)) {
      if (was[k] === undefined) delete process.env[k];
      else process.env[k] = was[k];
    }
  };
  let mod = null;
  try {
    dropCache();
    mod = nodeRequire(main);
  } catch (e) {
    restore();
    throw e;
  }
  return {
    check: () => (mod && typeof mod.checkWaitingSafe === "function" ? mod.checkWaitingSafe() : Promise.reject(new Error("no waiting check"))),
    done: async () => {
      try { if (mod && typeof mod.endRelay === "function") await mod.endRelay(); } catch { /* already down */ }
      restore();
    },
  };
}

async function run() {
  /* ws1: src/waiting.mjs exists and exports waiting helpers */
  const waitingPath = path.join(ROOT, "src", "waiting.mjs");
  const waitingExists = fs.existsSync(waitingPath);
  check(waitingExists, "ws1a src/waiting.mjs exists");

  if (!waitingExists) {
    console.log("  FAIL remaining checks blocked: src/waiting.mjs does not exist yet");
    console.log("\n#counts checks=" + checks + " failures=" + (failed + 18));
    process.exit(1);
  }

  const waitingMod = await import("../src/waiting.mjs");
  const {
    countWaiting,
    checkWaiting,
    formatWaitingWord,
    WAITING_WORDS,
  } = waitingMod;

  check(typeof countWaiting === "function", "ws1b countWaiting is exported as a function");
  check(typeof checkWaiting === "function", "ws1c checkWaiting is exported as a function");

  /* Mock data for catalogs, proposals, and requests */
  const catalog1 = { dir: "/catalogs/cat1", name: "Harbourlight Insurance" };
  const catalog2 = { dir: "/catalogs/cat2", name: "Northwind Bikes" };
  const projects = [catalog1, catalog2];

  const proposalsFor = {
    "/catalogs/cat1": {
      inbox: "/catalogs/cat1/inbox",
      proposals: [
        {
          file: "/catalogs/cat1/inbox/p1.ec",
          name: "Anna",
          ok: true,
          pending: 3,
          desk: { id: "desk-anna", name: "Anna" },
          waits: { changed: 3, added: 1, keys: ["card:c-1:body.en"] },
        },
      ],
    },
    "/catalogs/cat2": {
      inbox: "/catalogs/cat2/inbox",
      proposals: [
        {
          file: "/catalogs/cat2/inbox/p2.ec",
          name: "Marta",
          ok: true,
          pending: 1,
          desk: { id: "desk-marta", name: "Marta" },
          waits: { changed: 0, added: 2, keys: ["card:c-1:body.en"] },
        },
        {
          file: "/catalogs/cat2/inbox/p3-decided.ec",
          name: "Piotr",
          ok: true,
          pending: 0,
          desk: { id: "desk-piotr", name: "Piotr" },
          waits: { changed: 1, added: 0, keys: ["card:c-1:body.en"] },
        },
      ],
    },
  };

  const desksForMap = {
    "/catalogs/cat1": {
      team: {
        id: "team-alpha",
        name: "Harbourlight Team",
        roster: [
          { desk: { id: "desk-anna", name: "Anna" }, name: "Anna", id: "desk-anna", rosterName: "Anna" },
        ],
      },
      requests: [
        { id: "desk-req-1", name: "Tomasz", state: "asks" },
      ],
    },
    "/catalogs/cat2": {
      team: {
        id: "team-beta",
        name: "Northwind Team",
        roster: [
          { desk: { id: "desk-marta", name: "Marta" }, name: "Marta", id: "desk-marta", rosterName: "Marta" },
          { desk: { id: "desk-piotr", name: "Piotr" }, name: "Piotr", id: "desk-piotr", rosterName: "Piotr" },
        ],
      },
      requests: [],
    },
  };

  const listProposals = async (dir) => proposalsFor[dir] || { inbox: "", proposals: [] };
  const desksFor = async (dir) => desksForMap[dir] || { team: null, requests: [] };

  /* Leg 4: the badge count equals the Proposals and Team screens counts */
  const counts = await countWaiting({ projects, listProposals, desksFor });
  check(counts.proposalsWaiting === 2, "ws4a proposals count matches waiting proposals with pending > 0 (2)");
  check(counts.requestsWaiting === 1, "ws4b requests count matches waiting requests (1)");
  check(counts.totalWaiting === 3, "ws4c total badge count equals proposals plus requests (3)");

  /* Leg 1: a new proposal toasts once, across a restart too */
  const fakeElec1 = makeFakeElectron();
  let savedStore = { told: [] };
  const writeStore = (s) => { savedStore = JSON.parse(JSON.stringify(s)); };

  const res1 = await checkWaiting({
    electron: fakeElec1,
    projects: [catalog1],
    listProposals,
    desksFor: async () => ({ team: desksForMap["/catalogs/cat1"].team, requests: [] }),
    store: savedStore,
    writeStore,
    windowState: { isVisible: true, isMinimized: false, isFocused: false },
    lang: "en",
  });

  check(fakeElec1._notifications.length === 1, "ws1d new proposal toasts once");
  const notif1 = fakeElec1._notifications[0];
  check(notif1.opts.title === "Anna sent a proposal", "ws1e proposal toast title matches row 184");
  check(notif1.opts.body === "Harbourlight Insurance. Changed replies: 3 · new replies: 1.",
    "ws1f proposal toast body matches row 185");
  check(Array.isArray(savedStore.told) && savedStore.told.some((t) => t.indexOf("/catalogs/cat1/inbox/p1.ec") === 0),
    "ws1g proposal id is recorded in store");

  /* Second run: proposal is already told, should not toast again */
  const fakeElec1b = makeFakeElectron();
  await checkWaiting({
    electron: fakeElec1b,
    projects: [catalog1],
    listProposals,
    desksFor: async () => ({ team: null, requests: [] }),
    store: savedStore,
    writeStore,
    windowState: { isVisible: true, isMinimized: false, isFocused: false },
    lang: "en",
  });
  check(fakeElec1b._notifications.length === 0, "ws1h proposal does not toast again on second run");

  /* A person's later suggestions are told of too, each once, whatever became of the first. */
  const toldOf = async (steps) => {
    let kept = { told: [] };
    const out = [];
    for (const [waits, row, lang] of steps) {
      const e = makeFakeElectron();
      await checkWaiting({ electron: e, projects: [catalog1], listProposals: async () => ({ proposals: row === null ? [] : [Object.assign({}, proposalsFor["/catalogs/cat1"].proposals[0],
        { pending: waits && waits.keys ? waits.keys.length : 0, waits }, row)] }), desksFor: async () => ({ team: desksForMap["/catalogs/cat1"].team, requests: [] }),
        store: kept, writeStore: (s) => { kept = JSON.parse(JSON.stringify(s)); }, windowState: {}, lang: lang || "en" });
      out.push(e._notifications.map((n) => n.opts.title + " | " + n.opts.body.replace("Harbourlight Insurance. ", "")).join());
    }
    return out;
  };
  const one = { changed: 1, keys: ["card:c-1:body.en"] }, two = { changed: 1, removed: 1, keys: ["card:c-1:body.en", "card-:c-2"] }, none = { keys: [] };
  const later = await toldOf([[one], [two], [two], [null, { ok: false }], [two], [none], [one]]);
  check(JSON.stringify(later) === JSON.stringify(["Anna sent a proposal | Changed replies: 1.", "Anna sent a proposal | Changed replies: 1 · removed replies: 1.", "", "", "", "",
    "Anna sent a proposal | Changed replies: 1."]), "ws1j what comes after the first is told of once, while that waits and after it is answered; a file that could not be read tells nothing twice: " + JSON.stringify(later));
  const flag = { flagged: 2, keys: ["flag:a", "flag:b"] };
  const worded = await toldOf([[flag], [none], [Object.assign({}, flag, { other: 1 }), null], [Object.assign({ other: 1 }, flag), {}, "pl"], [none], [flag, {}, "pl"], [none], [{ changed: 4 }]]);
  check(JSON.stringify(worded) === JSON.stringify(["Anna reports an issue with a reply | Reported replies: 2.", "", "", "Propozycja od członka zespołu: Anna | Zgłoszone odpowiedzi: 2 · inne zmiany: 1.", "",
    "Zgłoszenie od członka zespołu: Anna | Zgłoszone odpowiedzi: 2.", "", ""]), "ws1k flags alone are said as flags, only what there is is counted, and the leader's own import is told of by nobody: " + JSON.stringify(worded));

  /* Across restart: fresh store object with the saved told array */
  const restartStore = JSON.parse(JSON.stringify(savedStore));
  const fakeElecRestart = makeFakeElectron();
  await checkWaiting({
    electron: fakeElecRestart,
    projects: [catalog1],
    listProposals,
    desksFor: async () => ({ team: null, requests: [] }),
    store: restartStore,
    writeStore,
    windowState: { isVisible: true, isMinimized: false, isFocused: false },
    lang: "en",
  });
  check(fakeElecRestart._notifications.length === 0, "ws1i proposal does not toast again across restart");

  /* Leg 2: a new request the same (toasts once, across restart too) */
  const fakeElec2 = makeFakeElectron();
  let savedStore2 = { told: [] };
  const writeStore2 = (s) => { savedStore2 = JSON.parse(JSON.stringify(s)); };

  await checkWaiting({
    electron: fakeElec2,
    projects: [catalog1],
    listProposals: async () => ({ inbox: "", proposals: [] }),
    desksFor,
    store: savedStore2,
    writeStore: writeStore2,
    windowState: { isVisible: true, isMinimized: false, isFocused: false },
    lang: "en",
  });

  check(fakeElec2._notifications.length === 1, "ws2a new request toasts once");
  const notif2 = fakeElec2._notifications[0];
  check(notif2.opts.title === "Tomasz requests to join Harbourlight Team", "ws2b request toast title matches row 186");
  check(notif2.opts.body === "It waits on the Team page.", "ws2c request toast body matches row 187");
  check(savedStore2.told.some((id) => id.includes("desk-req-1")), "ws2d request id is recorded in store");

  const fakeElec2b = makeFakeElectron();
  await checkWaiting({
    electron: fakeElec2b,
    projects: [catalog1],
    listProposals: async () => ({ inbox: "", proposals: [] }),
    desksFor,
    store: savedStore2,
    writeStore: writeStore2,
    windowState: { isVisible: true, isMinimized: false, isFocused: false },
    lang: "en",
  });
  check(fakeElec2b._notifications.length === 0, "ws2e request does not toast again on second run");

  /* Leg 3: each switch silences its kind */
  const fakeElecSilenced = makeFakeElectron();
  await checkWaiting({
    electron: fakeElecSilenced,
    projects,
    listProposals,
    desksFor,
    store: { trayNotes: false, told: [] },
    writeStore: () => {},
    windowState: { isVisible: true, isMinimized: false, isFocused: false },
    lang: "en",
  });
  check(fakeElecSilenced._notifications.length === 0, "ws3a trayNotes=false silences all notifications");

  const fakeElecNoProp = makeFakeElectron();
  await checkWaiting({
    electron: fakeElecNoProp,
    projects,
    listProposals,
    desksFor,
    store: { notifyProposals: false, notifyRequests: true, told: [] },
    writeStore: () => {},
    windowState: { isVisible: true, isMinimized: false, isFocused: false },
    lang: "en",
  });
  check(fakeElecNoProp._notifications.length === 1 && fakeElecNoProp._notifications[0].opts.title.includes("requests to join"),
    "ws3b notifyProposals=false silences proposals while request toasts");

  const fakeElecNoReq = makeFakeElectron();
  await checkWaiting({
    electron: fakeElecNoReq,
    projects,
    listProposals,
    desksFor,
    store: { notifyProposals: true, notifyRequests: false, told: [] },
    writeStore: () => {},
    windowState: { isVisible: true, isMinimized: false, isFocused: false },
    lang: "en",
  });
  check(fakeElecNoReq._notifications.length === 2 && fakeElecNoReq._notifications.every((n) => n.opts.title.includes("sent a proposal")),
    "ws3c notifyRequests=false silences requests while proposals toast");

  /* Leg 6: a click opens the item */
  let openTarget = null;
  const fakeElecClick = makeFakeElectron();
  await checkWaiting({
    electron: fakeElecClick,
    projects: [catalog1],
    listProposals,
    desksFor: async () => ({ team: null, requests: [] }),
    store: { told: [] },
    writeStore: () => {},
    windowState: { isVisible: true, isMinimized: false, isFocused: false },
    onOpenItem: (target) => { openTarget = target; },
    lang: "en",
  });
  check(fakeElecClick._notifications.length === 1, "ws6a notification created for click test");
  fakeElecClick._notifications[0].click();
  check(openTarget && openTarget.where === "proposals" && openTarget.dir === catalog1.dir,
    "ws6b proposal click opens proposals for that catalog");

  let openTargetReq = null;
  const fakeElecClickReq = makeFakeElectron();
  await checkWaiting({
    electron: fakeElecClickReq,
    projects: [catalog1],
    listProposals: async () => ({ inbox: "", proposals: [] }),
    desksFor,
    store: { told: [] },
    writeStore: () => {},
    windowState: { isVisible: true, isMinimized: false, isFocused: false },
    onOpenItem: (target) => { openTargetReq = target; },
    lang: "en",
  });
  check(fakeElecClickReq._notifications.length === 1, "ws6c request notification created for click test");
  fakeElecClickReq._notifications[0].click();
  check(openTargetReq && openTargetReq.where === "desks" && openTargetReq.dir === catalog1.dir,
    "ws6d request click opens desks (Team screen) for that catalog");

  /* Leg 7: pre-rendered tray badge icons committed under packaging/tray/ */
  const trayBadgesScript = path.join(ROOT, "tools", "tray-badges.mjs");
  check(fs.existsSync(trayBadgesScript), "ws7a tools/tray-badges.mjs exists beside ico-png.mjs");

  const badgeLabels = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "9+"];
  for (const label of badgeLabels) {
    const icoPath = path.join(ROOT, "packaging", "tray", `tray-${label}.ico`);
    const pngPath = path.join(ROOT, "packaging", "tray", `tray-${label}.png`);
    check(fs.existsSync(icoPath) && fs.existsSync(pngPath),
      `ws7b pre-rendered badge ${label} exists as .ico and .png in packaging/tray/`);
  }
  /* The badges' own encoder writes one IDAT and no row filter, so the pixels are read as they lie. */
  const edges = badgeLabels.map((label) => {
    const png = fs.readFileSync(path.join(ROOT, "packaging", "tray", `tray-${label}.png`)), w = png.readUInt32BE(16), h = png.readUInt32BE(20), at = png.indexOf("IDAT");
    const raw = zlib.inflateSync(png.subarray(at + 4, at + 4 + png.readUInt32BE(at - 4)));
    const ink = (x, y) => { const i = y * (1 + w * 4) + 1 + x * 4; return raw[i + 3] < 255 ? "" : raw[i] > 240 && raw[i + 1] > 240 ? "digit" : raw[i] > 150 && raw[i + 1] < 90 ? "badge" : ""; };
    let digits = 0, loose = 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (ink(x, y) === "digit") { digits++; if (![[1, 0], [-1, 0], [0, 1], [0, -1]].every(([dx, dy]) => ink(x + dx, y + dy))) loose++; }
    return [label, digits > 0, loose];
  });
  check(edges.every((e) => e[1] && e[2] === 0), "ws7c every digit stands wholly on its badge, no pixel of it at the badge's edge: " + JSON.stringify(edges.filter((e) => !e[1] || e[2])));

  /* Polish words check */
  const langText = fs.readFileSync(path.join(ROOT, "ui", "lang.js"), "utf8");
  check(langText.includes("Powiadomienia od Etiudy Studio, także gdy okno programu jest zamknięte."),
    "ws8a ui/lang.js contains Notifications hint in Polish");
  check(langText.includes("Powiadamiaj, gdy"),
    "ws8d ui/lang.js contains Tell me when in Polish");
  check(langText.includes("Członek zespołu wysyła propozycję"),
    "ws8e ui/lang.js contains proposal switch in Polish");
  check(langText.includes("Ktoś prosi o dołączenie do zespołu"),
    "ws8f ui/lang.js contains request switch in Polish");
  check(langText.includes("Czekające propozycje: {N}"),
    "ws8g ui/lang.js contains tray proposals waiting in Polish");
  check(langText.includes("Czekające prośby o dołączenie: {N}"),
    "ws8h ui/lang.js contains tray requests waiting in Polish");
  check(langText.includes("Etiuda Studio: czeka: {N}"),
    "ws8i ui/lang.js contains tray tooltip waiting in Polish");
  check(langText.includes("Propozycja od członka zespołu: {NAME}"),
    "ws8j ui/lang.js contains proposal notification title in Polish");
  check(langText.includes("Prośba o dołączenie do zespołu {TEAM}: {NAME}"),
    "ws8l ui/lang.js contains request notification title in Polish");
  check(langText.includes("Czeka na stronie Zespół."),
    "ws8m ui/lang.js contains request notification body in Polish");
  check(langText.includes("Nowa propozycja od członka zespołu"),
    "ws8n ui/lang.js contains nameless proposal toast title in Polish");

  /* Settings UI check */
  const appText = uiCode(ROOT);
  check(appText.includes("set-notifications") && !appText.includes("set-tray-badge")
    && appText.includes("set-notify-proposals") && appText.includes("set-notify-requests"),
    "ws9a ui/app.js handles the 3 notification toggle actions, and no tray count switch");

  /* Leg 10: a proposal from a verified desk whose roster name is X toasts X even when the file's own origin names something else */
  const fakeElecLeg1 = makeFakeElectron();
  await checkWaiting({
    electron: fakeElecLeg1,
    projects: [catalog1],
    listProposals: async () => ({
      inbox: "/catalogs/cat1/inbox",
      proposals: [
        {
          file: "/catalogs/cat1/desks/desk-anna/p-origin-other.ec",
          name: "OriginOther.ec",
          ok: true,
          pending: 1,
          desk: { id: "desk-anna", name: "Something Else Entirely" },
          waits: { changed: 1, added: 0, keys: ["card:c-1:body.en"] },
        },
      ],
    }),
    desksFor: async () => ({
      team: {
        id: "team-alpha",
        name: "Harbourlight Team",
        roster: [
          { desk: { id: "desk-anna", name: "Something Else Entirely" }, name: "Anna Roster", id: "desk-anna", rosterName: "Anna Roster" },
        ],
      },
      requests: [],
    }),
    store: { told: [] },
    writeStore: () => {},
    windowState: { isVisible: true, isMinimized: false, isFocused: false },
    lang: "en",
  });
  check(fakeElecLeg1._notifications.length === 1 && fakeElecLeg1._notifications[0].opts.title === "Anna Roster sent a proposal",
    "ws10a verified desk toasts roster name X even when file origin names something else");

  /* Leg 11: an unverified inbox file whose name and origin carry any text toasts the nameless title and none of that text */
  const fakeElecLeg2 = makeFakeElectron();
  await checkWaiting({
    electron: fakeElecLeg2,
    projects: [catalog1],
    listProposals: async () => ({
      inbox: "/catalogs/cat1/inbox",
      proposals: [
        {
          file: "/catalogs/cat1/inbox/unverified-inbox-file.ec",
          name: "Attacker Injected Name",
          ok: true,
          pending: 1,
          desk: null,
          waits: { changed: 2, added: 0, keys: ["card:c-1:body.en"] },
        },
      ],
    }),
    desksFor: async () => ({
      team: {
        id: "team-alpha",
        name: "Harbourlight Team",
        roster: [],
      },
      requests: [],
    }),
    store: { told: [] },
    writeStore: () => {},
    windowState: { isVisible: true, isMinimized: false, isFocused: false },
    lang: "en",
  });
  check(fakeElecLeg2._notifications.length === 1
    && fakeElecLeg2._notifications[0].opts.title === "A team member sent a proposal"
    && !fakeElecLeg2._notifications[0].opts.title.includes("Attacker Injected Name")
    && !fakeElecLeg2._notifications[0].opts.body.includes("Attacker Injected Name"),
    "ws11a unverified inbox file toasts nameless title and none of the text it brought");

  const fakeElecLeg2Pl = makeFakeElectron();
  await checkWaiting({
    electron: fakeElecLeg2Pl,
    projects: [catalog1],
    listProposals: async () => ({
      inbox: "/catalogs/cat1/inbox",
      proposals: [
        {
          file: "/catalogs/cat1/inbox/unverified-inbox-file.ec",
          name: "Injected Text",
          ok: true,
          pending: 1,
          desk: null,
          waits: { changed: 1, added: 0, keys: ["card:c-1:body.en"] },
        },
      ],
    }),
    desksFor: async () => ({
      team: { id: "team-alpha", name: "Harbourlight Team", roster: [] },
      requests: [],
    }),
    store: { told: [] },
    writeStore: () => {},
    windowState: { isVisible: true, isMinimized: false, isFocused: false },
    lang: "pl",
  });
  check(fakeElecLeg2Pl._notifications.length === 1
    && fakeElecLeg2Pl._notifications[0].opts.title === "Nowa propozycja od członka zespołu",
    "ws11b unverified inbox file toasts nameless title in Polish");

  /* Leg 12: a verified desk the roster does not name toasts the nameless title */
  const fakeElecLeg3 = makeFakeElectron();
  await checkWaiting({
    electron: fakeElecLeg3,
    projects: [catalog1],
    listProposals: async () => ({
      inbox: "/catalogs/cat1/inbox",
      proposals: [
        {
          file: "/catalogs/cat1/desks/desk-anon/p-anon.ec",
          name: "Anonymous Desk Proposal",
          ok: true,
          pending: 1,
          desk: { id: "desk-anon", name: "Desk Anon Self Name" },
          waits: { changed: 1, added: 0, keys: ["card:c-1:body.en"] },
        },
      ],
    }),
    desksFor: async () => ({
      team: {
        id: "team-alpha",
        name: "Harbourlight Team",
        roster: [
          { desk: { id: "desk-anon", name: "Desk Anon Self Name" }, name: "", id: "desk-anon", rosterName: "" },
        ],
      },
      requests: [],
    }),
    store: { told: [] },
    writeStore: () => {},
    windowState: { isVisible: true, isMinimized: false, isFocused: false },
    lang: "en",
  });
  check(fakeElecLeg3._notifications.length === 1 && fakeElecLeg3._notifications[0].opts.title === "A team member sent a proposal",
    "ws12a verified desk without roster name toasts nameless title");

  /* ws13: a newer Studio's teams.json and no signing key. The waiting check is a reader here and leaves every file. */
  {
    const scratch = path.join(ROOT, "scratch", "waiting-studio-ws13");
    const ud = path.join(scratch, "ud");
    const projectsDir = path.join(scratch, "projects");
    clearScratch(scratch);
    fs.mkdirSync(ud, { recursive: true });
    fs.mkdirSync(projectsDir, { recursive: true });
    const teams = { format: 2, writtenBy: "2.3.0", kind: "etiuda-studio-teams", teams: {} };
    fs.writeFileSync(path.join(ud, "teams.json"), JSON.stringify(teams, null, 1) + "\n");
    const before = treeBytes(ud);
    let sh = null;
    let threw = "";
    try {
      sh = loadWaitingShell(ud, projectsDir);
      await sh.check();
    } catch (e) {
      threw = String(e && e.message || e);
    } finally {
      if (sh) await sh.done();
    }
    const after = treeBytes(ud);
    const same = JSON.stringify(before) === JSON.stringify(after);
    check(same && !threw, "ws13 a waiting check on a newer teams.json and no key leaves every file byte for byte"
      + (threw ? " threw " + threw.slice(0, 160) : "")
      + (same ? "" : " " + JSON.stringify(before) + " -> " + JSON.stringify(after)));
    dropScratch(scratch, "waiting-studio");
  }

  /* Leg 14: an arrival while focused is not marked told and toasts once unfocused */
  {
    const fakeElec14 = makeFakeElectron();
    let savedStore14 = { told: [] };
    const writeStore14 = (s) => { savedStore14 = JSON.parse(JSON.stringify(s)); };
    await checkWaiting({
      electron: fakeElec14,
      projects: [catalog1],
      listProposals,
      desksFor: async () => ({ team: desksForMap["/catalogs/cat1"].team, requests: [] }),
      store: savedStore14,
      writeStore: writeStore14,
      windowState: { isVisible: true, isMinimized: false, isFocused: true },
      lang: "en",
    });
    check(fakeElec14._notifications.length === 0, "ws14a no toast while focused in front");
    check(!savedStore14.told.some((t) => t.indexOf("/catalogs/cat1/inbox/p1.ec") === 0), "ws14b arrival while focused is not marked told");

    const fakeElec14b = makeFakeElectron();
    await checkWaiting({
      electron: fakeElec14b,
      projects: [catalog1],
      listProposals,
      desksFor: async () => ({ team: desksForMap["/catalogs/cat1"].team, requests: [] }),
      store: savedStore14,
      writeStore: writeStore14,
      windowState: { isVisible: true, isMinimized: false, isFocused: false },
      lang: "en",
    });
    check(fakeElec14b._notifications.length === 1, "ws14c arrival toasts once window is no longer in front");
    check(savedStore14.told.some((t) => t.indexOf("/catalogs/cat1/inbox/p1.ec") === 0), "ws14d arrival is marked told after being toasted");
  }

  /* Leg 15: store save made while check awaited is not overwritten */
  {
    let liveStore = { theme: "light", told: [] };
    const fakeElec15 = makeFakeElectron();
    await checkWaiting({
      electron: fakeElec15,
      projects: [catalog1],
      listProposals: async (dir) => {
        liveStore.theme = "dark";
        return proposalsFor[dir];
      },
      desksFor: async () => ({ team: null, requests: [] }),
      readStore: () => liveStore,
      store: liveStore,
      writeStore: (next) => {
        liveStore = Object.assign({}, liveStore, { told: next.told });
      },
      windowState: { isVisible: true, isMinimized: false, isFocused: false },
      lang: "en",
    });
    check(liveStore.theme === "dark", "ws15a store save made during await is not overwritten by waiting check");
  }

  console.log("\n#counts checks=" + checks + " failures=" + failed);
  process.exit(failed ? 1 : 0);
}

run().catch((err) => {
  console.error("waiting-studio error: " + (err && err.message));
  process.exit(1);
});
