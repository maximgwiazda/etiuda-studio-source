/* THE TRAY HELPER, CLOSE POLICY, UPDATE CLOSE, FIRST CLOSE, AND JUMP LIST FOR STUDIO.
 *
 *   node tests/tray-studio.mjs
 *
 * Runs in bare node with Electron stand-ins.
 * British English, no em or en dashes.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { uiCode, UI_TABLE } from "./ui-code.mjs";
import { copyPlants } from "./plant-copy.mjs";

const PLANTS_OFF = process.env.ETIUDA_PLANTS === "off";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
/* The string table's pairs (ui/lang.js, its PL block): a settled sentence is found by its key, whole or by its opening words,
   and its Polish read beside it, so a change of wording needs no second copy here. */
const TABLE = (() => {
  const t = fs.readFileSync(path.join(ROOT, "ui", "lang.js"), "utf8"), a = t.indexOf("const PL = {"), b = t.indexOf("const PL_FEW = {");
  return new Map([...t.slice(a, b).matchAll(/^ {4}("(?:[^"\\\n]|\\.)*"):\s*\n?\s*("(?:[^"\\]|\\.)*")/gm)].map((m) => [JSON.parse(m[1]), JSON.parse(m[2])]));
})();
const tableSaid = (start, vars) => {
  const k = TABLE.has(start) ? [start] : [...TABLE.keys()].filter((x) => x.startsWith(start));
  if (k.length !== 1) throw new Error("tests/tray-studio.mjs: " + k.length + " keys of the table open with " + JSON.stringify(start));
  const fill = (t) => Object.keys(vars || {}).reduce((a, n) => a.split("{" + n + "}").join(vars[n]), t);
  return { en: fill(k[0]), pl: fill(TABLE.get(k[0])) };
};
const PINNED_TRAY = path.join(ROOT, "engine", "pinned", "shell", "tray.cjs");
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

function extractFunction(src, name) {
  const at = src.indexOf("function " + name + "(");
  if (at < 0) return null;
  let depth = 0;
  for (let k = src.indexOf("{", at); k < src.length; k++) {
    if (src[k] === "{") depth++;
    else if (src[k] === "}" && !--depth) return src.slice(at, k + 1);
  }
  return null;
}

function makeFakeElectron() {
  const fakeApp = {
    _appUserModelId: null,
    _loginItemSettings: null,
    _jumpList: null,
    _quitCalled: false,
    setAppUserModelId(id) {
      this._appUserModelId = id;
    },
    setLoginItemSettings(settings) {
      this._loginItemSettings = settings;
    },
    setJumpList(categories) {
      this._jumpList = categories;
    },
    quit() {
      this._quitCalled = true;
    },
  };

  class FakeNotification {
    constructor(opts) {
      this.opts = opts;
      this.shown = false;
      this._handlers = {};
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

  const FakeMenu = {
    buildFromTemplate(template) {
      return { template, items: template };
    },
  };

  class FakeTray {
    constructor(icon) {
      this.icon = icon;
      this.toolTip = null;
      this.contextMenu = null;
      this._handlers = {};
    }
    setToolTip(tip) {
      this.toolTip = tip;
    }
    setContextMenu(menu) {
      this.contextMenu = menu;
    }
    on(event, handler) {
      this._handlers[event] = handler;
      return this;
    }
    click() {
      if (this._handlers.click) this._handlers.click();
    }
  }

  return {
    app: fakeApp,
    Notification: FakeNotification,
    Menu: FakeMenu,
    Tray: FakeTray,
  };
}

async function run() {
  /* Leg 5: packaged files include engine/pinned/shell/tray.cjs */
  const modulesTxt = fs.readFileSync(path.join(ROOT, "tools", "engine-modules.txt"), "utf8");
  check(modulesTxt.split("\n").some((l) => l.trim() === "shell/tray.cjs"),
    "ts5a tools/engine-modules.txt lists shell/tray.cjs");

  const trayPinnedExists = fs.existsSync(PINNED_TRAY);
  check(trayPinnedExists, "ts5b engine/pinned/shell/tray.cjs is fetched and exists");

  const shippedModule = await import("./shell-shipped.mjs");
  const shippedList = shippedModule.SHELL_SHIPPED || [];
  check(shippedList.some((s) => s.file === "engine/pinned/shell/tray.cjs"),
    "ts5c tests/shell-shipped.mjs lists engine/pinned/shell/tray.cjs");

  const builderText = fs.readFileSync(path.join(ROOT, "electron-builder.js"), "utf8");
  check(!builderText.includes("!engine/pinned/shell/tray.cjs"),
    "ts5d electron-builder.js does not exclude engine/pinned/shell/tray.cjs");

  if (!trayPinnedExists) {
    console.log("  FAIL remaining checks blocked: engine/pinned/shell/tray.cjs does not exist yet");
    console.log("\n#counts checks=" + checks + " failures=" + (failed + 4));
    process.exit(1);
  }

  const trayMod = nodeRequire(PINNED_TRAY);
  const {
    decideClose,
    APP_IDS,
    notifyFirstClose,
    buildLoginItemSettings,
    buildTrayMenuTemplate,
    createTray,
    buildJumpList,
    setJumpList,
  } = trayMod;

  /* Leg 1: close hides, Quit quits through the folder flush */
  check(decideClose({ stayInTray: true }) === "hide", "ts1a close policy: stayInTray true hides");
  check(decideClose({ stayInTray: false }) === "quit", "ts1b close policy: stayInTray false quits");
  check(decideClose({ stayInTray: true, etiudaInstallerClose: true }) === "quit",
    "ts1c close policy: etiudaInstallerClose quits with stayInTray on");
  check(decideClose({ stayInTray: true, sessionEnd: true }) === "quit",
    "ts1d close policy: sessionEnd quits with stayInTray on");
  check(decideClose({ stayInTray: true, quitting: true }) === "quit",
    "ts1e close policy: quitting quits with stayInTray on");
  check(decideClose({ stayInTray: true, refusalClose: true }) === "quit",
    "ts1f close policy: refusalClose quits with stayInTray on");
  check(decideClose({ stayInTray: true, placedWindow: true }) === "quit",
    "ts1g close policy: placedWindow quits with stayInTray on");

  const mainPath = process.env.TRAY_MAIN ? path.resolve(process.env.TRAY_MAIN) : path.join(ROOT, "shell", "main.js");
  const mainText = fs.readFileSync(mainPath, "utf8");
  check(mainText.includes('require("../engine/pinned/shell/tray.cjs")'),
    "ts1h shell/main.js requires pinned shell/tray.cjs");
  check(mainText.includes("decideClose(") && mainText.includes("closeHeld("),
    "ts1i shell/main.js wires closeHeld using decideClose");

  class ThrowingTray {
    constructor() {
      throw new Error("tray creation made to throw");
    }
  }
  const ensureTraySrc = extractFunction(mainText, "ensureTray");
  const closeHeldSrc = extractFunction(mainText, "closeHeld");
  const fakeElec = makeFakeElectron();
  const makeCloseHeld = (trayClass) => new Function(
    "decideClose",
    "createTray",
    "Tray",
    "Menu",
    "trayIcon",
    "trayWords",
    "trayMenuItems",
    "showStudio",
    "theWindow",
    "trayQuit",
    "readQuitOnClose",
    "quitting",
    "maybeFirstClose",
    "console",
    [
      "let studioTray = null;",
      "function trayHostShown() { return true; }",
      ensureTraySrc,
      closeHeldSrc,
      "return (win, e) => closeHeld(win, e);",
    ].join("\n")
  )(
    decideClose,
    createTray,
    trayClass,
    fakeElec.Menu,
    () => ({ isEmpty: () => false }),
    () => ({ trayOpen: "Open", trayTip: "Tip", trayQuit: "Quit" }),
    () => [],
    () => {},
    {},
    () => {},
    () => false,
    false,
    () => {},
    { error() {}, log() {}, warn() {} }
  );

  let prevented = false;
  let hidden = false;
  const fakeWin = { hide() { hidden = true; } };
  const fakeEvent = { preventDefault() { prevented = true; } };
  const heldWithThrow = makeCloseHeld(ThrowingTray)(fakeWin, fakeEvent);
  check(heldWithThrow === false && !prevented && !hidden,
    "ts1j closeHeld: tray creation made to throw, close is not hidden");

  /* Leg 1k: A HIDE TO THE TRAY IS NOT A CLOSE (shell/main.js closeHeld, hideToTray): with a working tray the window hides at once and the
     page is asked nothing, only told that it hid, whether or not an editor holds changes. */
  const hideSrc = extractFunction(mainText, "hideToTray");
  const heldWith = (asked) => new Function(
    "decideClose", "createTray", "Tray", "Menu", "trayIcon", "trayWords", "trayMenuItems", "showStudio", "theWindow", "trayQuit",
    "readQuitOnClose", "quitting", "maybeFirstClose", "console", "askPage", "HIDE_WAIT_MS", "firstCloseNote", "goAway",
    ["let studioTray = null;", "function trayHostShown() { return true; }", ensureTraySrc, closeHeldSrc, hideSrc || "",
      "return (win, e) => closeHeld(win, e);"].join("\n")
  )(decideClose, createTray, fakeElec.Tray, fakeElec.Menu, () => ({ isEmpty: () => false }),
    () => ({ trayOpen: "Open", trayTip: "Tip", trayQuit: "Quit" }), () => [], () => {}, {}, () => {}, () => false, false, () => {},
    { error() {}, log() {}, warn() {} },
    (win, what, ms, arg) => { asked.push(what + (arg ? ":" + arg : "")); return Promise.resolve(true); },
    15000, () => {}, () => {});
  const trayClose = async (unsaved) => {
    const asked = [], seen = { prevented: false, hidden: false };
    const win = { etiudaEditorsUnsaved: unsaved, hide() { seen.hidden = true; } };
    const kept = heldWith(asked)(win, { preventDefault() { seen.prevented = true; } });
    await new Promise((r) => setTimeout(r, 0));
    return { kept, prevented: seen.prevented, hidden: seen.hidden, asked };
  };
  const hid1 = await trayClose(true), hid2 = await trayClose(false);
  check(!!hideSrc && [hid1, hid2].every((x) => x.kept && x.prevented && x.hidden && JSON.stringify(x.asked) === JSON.stringify(["hidden"])),
    "ts1k the tray's hide asks nothing, over editors holding changes as over none: the window hides and the page is told it hid: " + JSON.stringify({ hid1, hid2 }));

  /* Leg 1l: THE PAGE'S QUESTION CONFIRMED (shell/main.js, the studio:window acts): close-quit quits whatever reset `quitting` while it
     asked; the editors' state is kept on the window for a switch of account. */
  const winActs = (() => {
    const at = mainText.indexOf('hear("studio:window", ');
    const end = at < 0 ? -1 : mainText.indexOf("\n});", at);
    return at < 0 || end < 0 ? "" : mainText.slice(at + 'hear("studio:window", '.length, end + 2).replace(/\)\s*;?\s*$/, "");
  })();
  const actsRun = (() => {
    const out = { quitting: false, quit: 0, goes: 0, dropped: [] };
    const app = { quit() { out.quit++; } };
    const fw = { isDestroyed: () => false, close() {}, minimize() {}, maximize() {}, isMaximized: () => false, unmaximize() {} };
    let fn = null;
    try {
      fn = new Function("BrowserWindow", "app", "out", "switchGoes", "typingKept", "let quitting = false; const f = " + winActs
        + "; return (act) => { f({ sender: null }, act); out.quitting = quitting; };")(
        { fromWebContents: () => fw }, app, out, () => { out.goes++; }, { closing: () => out.dropped.push("closing") });
    } catch (e) { return { error: e.message }; }
    fn("unsaved"); const unsaved = fw.etiudaEditorsUnsaved, early = out.goes;
    fn("saved"); const saved = fw.etiudaEditorsUnsaved, goes = early === 0 && out.goes === 1, keeps = out.dropped.length === 0;
    fn("close-quit");
    return { unsaved, saved, goes, quitting: out.quitting, quit: out.quit, closeOk: !!fw.etiudaCloseOk, drops: keeps && JSON.stringify(out.dropped) === '["closing"]' };
  })();
  check(actsRun.unsaved === true && actsRun.saved === false && actsRun.goes && actsRun.quitting && actsRun.quit === 1 && actsRun.closeOk && actsRun.drops,
    "ts1l the page's close question confirmed: close-quit quits, lets the close through and drops the typing kept of the editors (typingKept.closing), whose state"
    + " is kept on the window until then, a waiting switch of account told once they are saved: " + JSON.stringify(actsRun));

  /* Leg 1m: THE MENU'S QUIT (ui/app.js, the quit act) sends close-quit, the act the close question's Confirm sends, so it goes the one way
     Studio quits: with the tray setting on or off the window that is then closed is not hidden, and the program quits. The X, with the
     setting on and before any quit, still hides. */
  const quitUnder = (stay) => {
    const out = { quit: 0, hidden: 0, prevented: 0 };
    const win = { isDestroyed: () => false, close() {}, minimize() {}, maximize() {}, isMaximized: () => false, unmaximize() {},
      hide() { out.hidden++; } };
    const api = new Function("BrowserWindow", "app", "decideClose", "createTray", "Tray", "Menu", "trayIcon", "trayWords", "trayMenuItems",
      "showStudio", "theWindow", "trayQuit", "readQuitOnClose", "maybeFirstClose", "console", "askPage", "HIDE_WAIT_MS", "firstCloseNote", "goAway", "typingKept",
      ["let quitting = false;", "let studioTray = null;", "function trayHostShown() { return true; }", ensureTraySrc, closeHeldSrc, hideSrc || "",
        "const f = " + winActs + ";",
        "return { act: (a) => f({ sender: null }, a), close: (w, e) => closeHeld(w, e) };"].join("\n")
    )({ fromWebContents: () => win }, { quit() { out.quit++; } }, decideClose, createTray, fakeElec.Tray, fakeElec.Menu,
      () => ({ isEmpty: () => false }), () => ({ trayOpen: "Open", trayTip: "Tip", trayQuit: "Quit" }), () => [], () => {}, {}, () => {},
      () => !stay, () => {}, { error() {}, log() {}, warn() {} }, () => Promise.resolve("none"), 15000, () => {}, () => {}, { closing() {} });
    const ev = { preventDefault() { out.prevented++; } };
    const before = api.close(win, ev), hidBefore = out.hidden;
    out.hidden = 0; out.prevented = 0;
    api.act("close-quit");
    const after = api.close(win, ev);
    return { before, hidBefore, after, quit: out.quit, hiddenAfter: out.hidden, preventedAfter: out.prevented };
  };
  const qOn = quitUnder(true), qOff = quitUnder(false);
  check(qOn.before === true && qOn.hidBefore === 1 && qOn.after === false && qOn.quit === 1 && qOn.hiddenAfter === 0 && qOn.preventedAfter === 0
        && qOff.before === false && qOff.hidBefore === 0 && qOff.after === false && qOff.quit === 1 && qOff.hiddenAfter === 0 && qOff.preventedAfter === 0,
    "ts1m the Menu's quit (close-quit) ends Studio with the tray setting on or off and hides nothing; the X before it hides with the setting on and quits with it off: "
    + JSON.stringify({ qOn, qOff }));

  /* Leg 2: --update-close with the window hidden ends the process */
  check(/app\.on\("second-instance", \(e, argv\) => \{ onSecondInstance\(argv\); \}\);/.test(mainText)
        && /if \(updateClose\(args\)\) return updateCloses\(true\);/.test(mainText),
    "ts2a the second-instance handler hands --update-close to updateCloses");

  /* Leg 2b on: THE INSTALLER'S CLOSE (shell/main.js updateCloses) over the real askPage, closeHeld, window close listener and typing
     record, the page a stand-in whose hooks answer as each case says. */
  {
    const nodeTyping = nodeRequire("../src/typing-kept.cjs");
    const from = mainText.indexOf("const UPDATE_HELD_MS"), fnAt = mainText.indexOf("async function updateCloses(asked)", from);
    const updateSrc = from < 0 || fnAt < 0 ? "" : mainText.slice(from, mainText.indexOf("\n}", fnAt) + 2);
    const listenAt = mainText.indexOf('win.on("close", (e) => {');
    const listenSrc = listenAt < 0 ? "" : mainText.slice(listenAt, mainText.indexOf("\n  });", listenAt) + 6);
    const ENTRY = { dir: "catalog", w: { kind: "card", staged: { body: "Typed just now." } } };
    /* `page`: the hooks, or null for a page with none yet; `how`: what else is so of the window and the disk */
    const studio = (page, how) => {
      const o = how || {}, ud = fs.mkdtempSync(path.join(os.tmpdir(), "etiuda-up-close-")), file = path.join(ud, nodeTyping.FILE_NAME);
      const out = { log: [], quit: 0, shown: 0, hidden: 0, clock: 0, written: () => (fs.existsSync(file) ? fs.readFileSync(file, "utf8") : "") };
      const kept = nodeTyping.typingKept({ dir: () => ud, write: (at, text) => { if (o.diskRefuses) throw Object.assign(new Error("held"), { code: "EBUSY" }); fs.writeFileSync(at, text); out.log.push("written"); } });
      const hooks = page && Object.fromEntries(Object.keys(page).map((k) => [k, () => { out.log.push(k); return page[k](); }]));
      const win = { isDestroyed: () => !!o.destroyed, hide() { out.hidden++; },
        webContents: { isLoading: () => !!o.loading, isCrashed: () => !!o.crashed, executeJavaScript: async (src) => new Function("window", "return (" + src + ");")(hooks ? { STUDIO_HOLD: hooks } : {}) } };
      let listener = null;
      const api = new Function("theWindow", "app", "showStudio", "typingKept", "keptPicks", "HIDE_WAIT_MS", "Date", "decideClose", "createTray",
        "Tray", "Menu", "trayIcon", "trayWords", "trayMenuItems", "maybeFirstClose", "readQuitOnClose", "console", "hideToTray", "savePlaceNow", "win", [
          "let quitting = false;", "let studioTray = null;", "function trayHostShown() { return true; }", ensureTraySrc, closeHeldSrc,
          "const updateCore = null, updatePreparing = () => false;", extractFunction(mainText, "trayQuit"), "async " + extractFunction(mainText, "askPage"), updateSrc,
          listenSrc,
          "return { close: () => updateCloses(), second: () => updateCloses(true), quitting: () => quitting };"].join("\n"));
      const made = api(o.none ? null : win, { quit() { out.quit++; out.log.push("quit"); } }, () => { out.shown++; }, kept, (x) => x, 150,
        { now: () => Date.now() + out.clock }, decideClose, createTray, fakeElec.Tray, fakeElec.Menu, () => ({ isEmpty: () => false }),
        () => ({ trayOpen: "Open", trayTip: "Tip", trayQuit: "Quit" }), () => [], () => {}, () => false, { error() {}, log() {}, warn() {} },
        (w) => { w.hide(); }, () => {}, Object.assign(win, { on: (_t, f) => { listener = f; } }));
      /* a close of the window as the installer's taskkill or a person's X makes it: whether it was held, and whether it hid */
      out.windowClose = () => { let held = false; const before = out.hidden; if (listener) listener({ preventDefault() { held = true; } }); return { held, hid: out.hidden > before }; };
      return Object.assign(out, made, { win });
    };
    const good = () => ({ leave: () => [ENTRY], go: () => true, stays: () => true });
    let a = null, why = "";
    try {
      a = studio(good());
      await a.close();
      a.after = a.windowClose();
    } catch (e) { why = e.message; }
    check(!!a && a.log.join() === "leave,written,go,quit" && a.quit === 1 && a.quitting() === true && a.shown === 0 && a.written().indexOf("Typed just now.") >= 0
          && !a.after.held && !a.after.hid,
      "ts9a --update-close: the page is asked, what its editors hold is on disk before the window is let go, then Studio quits; the window"
      + " closed after that neither hides to the tray nor is held: " + JSON.stringify({ why, log: a && a.log, after: a && a.after }));

    /* askPage's own timer keeps no process alive, as in the program, where the app does */
    const alive = setInterval(() => {}, 1000);
    const stays = {};
    const cases = {
      pageStays: [Object.assign(good(), { leave: () => false }), {}],
      noAnswer: [Object.assign(good(), { leave: () => new Promise(() => {}) }), {}],
      pageGone: [Object.assign(good(), { leave: () => Promise.reject(new Error("gone")) }), {}],
      diskRefuses: [good(), { diskRefuses: true }],
      goRefused: [Object.assign(good(), { go: () => false }), {}],
    };
    for (const name of Object.keys(cases)) {
      try {
        const x = studio(cases[name][0], cases[name][1]);
        await x.close();
        stays[name] = { quit: x.quit, quitting: x.quitting(), shown: x.shown, told: x.log.indexOf("stays") >= 0, gone: x.log.indexOf("go") >= 0 };
      } catch (e) { stays[name] = { why: e.message }; }
    }
    check(Object.entries(stays).every(([n, x]) => x.quit === 0 && x.quitting === false && x.shown === 1 && x.told && x.gone === (n === "goRefused")),
      "ts9b a page that must stay, gives no answer or is gone, a record the disk will not take and a window not let go: Studio does not quit,"
      + " is left not quitting, tells the page and shows its window: " + JSON.stringify(stays));

    const early = {};
    const starts = { noWindow: [good(), { none: true }], destroyed: [good(), { destroyed: true }], loading: [good(), { loading: true }],
      noHooks: [null, {}], crashed: [Object.assign(good(), { leave: () => new Promise(() => {}) }), { crashed: true }], notStarted: [Object.assign(good(), { leave: () => "starting" }), {}] };
    for (const name of Object.keys(starts)) {
      try {
        const x = studio(starts[name][0], starts[name][1]);
        await x.close();
        early[name] = { quit: x.quit, shown: x.shown, written: x.written(), go: x.log.indexOf("go") >= 0 };
      } catch (e) { early[name] = { why: e.message }; }
    }
    check(Object.values(early).every((x) => x.quit === 1 && x.shown === 0 && x.written === "" && !x.go),
      "ts9c with no window, a window gone, loading or crashed, or a page not yet started, Studio quits at once and writes nothing: " + JSON.stringify(early));

    let d = null;
    try {
      let answer = null;
      const x = studio(Object.assign(good(), { leave: () => new Promise((r) => { answer = r; }) }));
      const going = x.close();
      await new Promise((r) => setTimeout(r, 10));
      const during = x.windowClose();
      await x.second();
      answer(false);
      await going;
      const just = x.windowClose();
      x.clock += 4000; const within = x.windowClose();
      x.clock += 1500; const later = x.windowClose();
      const y = studio(Object.assign(good(), { leave: () => false }));
      await y.close();
      y.win.etiudaSessionEnd = true;
      d = { during, just, within, later, ending: y.windowClose(), asked: x.log.filter((l) => l === "leave").length };
    } catch (e) { d = { why: e.message }; }
    const held = (w) => !!w && w.held === true && w.hid === false;
    clearInterval(alive);
    check(held(d.during) && held(d.just) && held(d.within) && d.later && d.later.hid && d.ending && !d.ending.held && d.asked === 1,
      "ts9d the window closed while --update-close is at work, or within five seconds of it, is neither closed nor hidden; after that, and at"
      + " Windows' end, a close is a close again, and a second request while one is at work asks the page nothing more: " + JSON.stringify(d));
  }

  /* Leg 3: first-close told once */
  const clearedKeysMatch = /const CLEARED_KEYS\s*=\s*\[([^\]]+)\];/.exec(mainText);
  const clearedKeys = clearedKeysMatch ? clearedKeysMatch[1] : "";
  check(!clearedKeys.includes("trayTold"),
    "ts3a trayTold is not among CLEARED_KEYS");

  let toldVal = false;
  let clickFired = false;
  const res1 = notifyFirstClose({
    electron: fakeElec,
    appId: APP_IDS.studio,
    told: toldVal,
    setTold: (v) => { toldVal = v; },
    title: "Etiuda Studio keeps running in the tray",
    body: "Proposals and requests to join still arrive. The tray icon quits it, and Settings, under General, changes this.",
    onClick: () => { clickFired = true; },
  });
  check(res1 && res1.shown === true && toldVal === true,
    "ts3b first-close shows toast when told is false and records told");
  res1.notification.click();
  check(clickFired === true, "ts3c first-close click handler fires");

  const res2 = notifyFirstClose({
    electron: fakeElec,
    appId: APP_IDS.studio,
    told: toldVal,
    setTold: () => {},
    title: "Etiuda Studio keeps running in the tray",
    body: "Proposals and requests to join still arrive. The tray icon quits it, and Settings, under General, changes this.",
  });
  check(res2 === null || (res2 && res2.shown === false),
    "ts3d first-close does not show again when told is true");

  /* Leg 3e: THE LIVED SEQUENCE (the test architect's hold of 982 misc). Each boot evaluates, fresh, as a new
     process would, the shell's own store functions, the module-level lines just above maybeFirstClose and maybeFirstClose
     itself, over one userData folder: start, close (told), close again (not), the next start, close (told again), and
     studio.json holds no trayTold. A told kept in the store, or anywhere a restart reads, goes red here. */
  {
    const ud = fs.mkdtempSync(path.join(os.tmpdir(), "etiuda-tray-first-close-"));
    const shown = [];
    class CountingNotification extends fakeElec.Notification {
      show() { super.show(); shown.push(this.opts && this.opts.title); }
    }
    const Saved = nodeRequire(path.join(ROOT, "src", "saved-format.cjs"));
    const { writeWhole } = nodeRequire(path.join(ROOT, "src", "whole-write.cjs"));
    const at = mainText.indexOf("function maybeFirstClose(");
    const above = at < 0 ? "" : mainText.slice(0, at).split("\n").slice(-4)
      .filter((l) => /^let [A-Za-z_$][\w$]* = (false|true|null|0);$/.test(l.trim())).join("\n");
    const sliceSrc = [extractFunction(mainText, "storeAt"), extractFunction(mainText, "readStore"),
      extractFunction(mainText, "writeStore"), above, extractFunction(mainText, "maybeFirstClose"),
      /* a customer's start: the harness guard is tests/harness-writes.mjs's subject, not this leg's */
      "function harnessLaunch() { return false; }",
      "return (win) => maybeFirstClose(win);"].join("\n");
    const app = { getPath: () => ud, getVersion: () => "0.0.0", setAppUserModelId() {} };
    const boot = () => new Function("path", "fs", "app", "Saved", "writeWhole", "Notification", "APP_IDS",
      "notifyFirstClose", "trayWords", "showStudio", sliceSrc)(
      path, fs, app, Saved, writeWhole, CountingNotification, APP_IDS, notifyFirstClose,
      () => ({ trayKeepsRunning: "Etiuda Studio keeps running in the tray", trayKeepsBody: "Proposals still arrive." }), () => {});
    const seq = [];
    let stored = "unread", why = "";
    try {
      const first = boot();
      first({}); seq.push(shown.length);
      first({}); seq.push(shown.length);
      const next = boot();
      next({}); seq.push(shown.length);
      const doc = Saved.readSaved(path.join(ud, "studio.json")).doc;
      stored = doc && Object.prototype.hasOwnProperty.call(doc, "trayTold") ? doc.trayTold : "absent";
    } catch (e) {
      why = String(e && e.message || e).split("\n")[0];
    } finally {
      fs.rmSync(ud, { recursive: true, force: true });
    }
    check(seq.join(",") === "1,1,2" && stored === "absent",
      "ts3e start, close: told; close again: not; the next start, close: told again; the store holds no trayTold (notices "
      + seq.join(",") + ", store trayTold " + JSON.stringify(stored) + (why ? ", " + why : "") + ")");
  }

  /* Leg 4: --open refuses a folder not in Opened recently */
  check(mainText.includes("--open") && mainText.includes("isOpenedRecently"),
    "ts4a shell/main.js validates --open argument against Opened recently");

  /* Leg 6: electron-builder.js files allowlist includes tray icon and badges */
  const builderMod = nodeRequire(path.join(ROOT, "electron-builder.js"));
  const allowlist = builderMod.files || [];
  const matchesGlob = (pat, file) => {
    if (pat === file) return true;
    if (pat.endsWith("/**")) {
      const pfx = pat.slice(0, -3);
      return file === pfx || file.startsWith(pfx + "/");
    }
    if (pat.endsWith("/*")) {
      const pfx = pat.slice(0, -2);
      return file.startsWith(pfx + "/") && !file.slice(pfx.length + 1).includes("/");
    }
    return false;
  };
  const isAllowed = (file) => allowlist.some((p) => !p.startsWith("!") && matchesGlob(p, file));

  check(isAllowed("packaging/etiuda-studio.ico"),
    "ts6a electron-builder.js files list includes packaging/etiuda-studio.ico for trayIcon");

  const badges = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "9+"];
  const badgesAllowed = badges.every((b) =>
    isAllowed("packaging/tray/tray-" + b + ".ico") && isAllowed("packaging/tray/tray-" + b + ".png")
  );
  check(badgesAllowed,
    "ts6b electron-builder.js files list includes packaging/tray badge icons and pngs");

  /* Leg 7: THE FIRST-CLOSE TRACE (shell/main.js firstCloseTraced, trayToastTrace, trayTraceWrite), read from main.js and run
     with the pinned tray.cjs and stand-ins for Electron's Notification, each boot a fresh process over a scratch user-data folder:
     one line per attempt naming each outcome, and the same calls reaching Electron as the untraced close makes. Each outcome's
     line carrying a plant tag is cut in memory and the same reading made again. */
  {
    const fnOf = (src, name) => {
      const at = src.search(new RegExp("^function " + name + "\\(", "m"));
      const end = at < 0 ? -1 : src.indexOf("\n}", at);
      return end < 0 ? "" : src.slice(at, end + 2);
    };
    const SHOW_ERR = "the toast could not be made\nsecond line", SHOW_REFUSED = "show refused: C:\\Users\\Someone\\AppData\\icon.png", WINDOWS_SAID = "0x80070490 element not found";
    /* kind: shows, unsupported, ctor-throws, show-throws, words-throw; harness: the marker's answer; closes: how many */
    const boot = (src, kind, harness, closes, traced) => {
      const ud = fs.mkdtempSync(path.join(os.tmpdir(), "etiuda-tray-trace-"));
      const rec = { supportedAsked: 0, aumid: [], made: [], shown: 0, clicks: 0, told: false, threw: [] };
      let lastNote = null;
      class FakeNote {
        constructor(opts) {
          if (kind === "ctor-throws") throw new Error(SHOW_ERR);
          rec.made.push(JSON.stringify(opts));
          this.handlers = {};
          lastNote = this;
        }
        static isSupported() { rec.supportedAsked++; return kind !== "unsupported"; }
        on(ev, fn) { (this.handlers[ev] = this.handlers[ev] || []).push(fn); if (ev === "click") rec.clicks++; return this; }
        emit(ev, ...a) { for (const fn of this.handlers[ev] || []) fn(...a); }
        show() { if (kind === "show-throws") throw new Error(SHOW_REFUSED); rec.shown++; }
      }
      const fakeApp = { getPath: () => ud, getName: () => "etiuda-studio", setAppUserModelId: (id) => { rec.aumid.push(id); } };
      const consts = (src.match(/^const TRAY_TRACE_FILE[^\n]*\n^const trayTraceState[^\n]*$/m) || [""])[0];
      const body = [consts, "let trayToldThisRun = false;",
        fnOf(src, "maybeFirstClose"), fnOf(src, "firstCloseTraced"), fnOf(src, "trayToastTrace"), fnOf(src, "trayTraceWrite"),
        "return { close: " + (traced ? "firstCloseTraced" : "maybeFirstClose") + ", told: () => trayToldThisRun };"].join("\n");
      let lines = [], why = "";
      try {
        const made = new Function("fs", "path", "app", "Notification", "harnessLaunch", "notifyFirstClose", "trayWords", "showStudio",
          "APP_IDS", body)(fs, path, fakeApp, FakeNote, () => harness, notifyFirstClose,
          () => { if (kind === "words-throw") throw new Error("words unread"); return { trayKeepsRunning: "Title", trayKeepsBody: "Body" }; },
          () => {}, APP_IDS);
        for (let i = 0; i < closes; i++) {
          try { made.close({}); } catch (e) { rec.threw.push(e.message); }
          if (i === 0 && lastNote && kind === "shows") lastNote.emit("failed", {}, WINDOWS_SAID);
          if (i === 0 && lastNote && kind === "shows-ok") lastNote.emit("show", {});
        }
        rec.told = made.told();
        const at = path.join(ud, "tray-trace.txt");
        lines = fs.existsSync(at) ? fs.readFileSync(at, "utf8").split("\n").filter(Boolean) : [];
      } catch (e) {
        why = String(e && e.message || e).split("\n")[0];
      } finally {
        fs.rmSync(ud, { recursive: true, force: true });
      }
      return { rec, lines, why };
    };
    const STAMP = "^\\d{4}-\\d\\d-\\d\\dT\\d\\d:\\d\\d:\\d\\d\\.\\d{3}Z first close: ";
    const reads = (src) => ({
      shows: boot(src, "shows", false, 2, true),
      showsOk: boot(src, "shows-ok", false, 1, true),
      unsupported: boot(src, "unsupported", false, 1, true),
      ctorThrows: boot(src, "ctor-throws", false, 1, true),
      showThrows: boot(src, "show-throws", false, 1, true),
      harness: boot(src, "shows", true, 1, true),
      wordsThrow: boot(src, "words-throw", false, 1, true),
      capped: boot(src, "unsupported", false, 10, true),
    });
    const r = reads(mainText);
    const say = (x) => JSON.stringify(x.lines) + (x.why ? " (" + x.why + ")" : "");
    check(r.shows.lines.length === 2
      && new RegExp(STAMP + "isSupported=true aumid=app\\.etiuda\\.studio \\(this attempt set it\\) harnessLaunch=false outcome=shown$").test(r.shows.lines[0])
      && /Z first close, Windows: failed: 0x80070490 element not found$/.test(r.shows.lines[1]) && r.shows.rec.shown === 1 && r.shows.rec.told
      && r.showsOk.lines.length === 2 && /Z first close, Windows: shown$/.test(r.showsOk.lines[1]),
      "ft1 a toast that shows: one line naming isSupported=true, the app id this attempt set, harnessLaunch=false and outcome=shown; "
      + "Windows's failed or shown event on a line of its own; the second close, told, writes nothing: " + say(r.shows) + " " + say(r.showsOk));
    check(r.unsupported.lines.length === 1
      && new RegExp(STAMP + "isSupported=false aumid=electron\\.app\\.etiuda-studio \\(Electron's default, unless another toast set one\\) harnessLaunch=false outcome=not supported$").test(r.unsupported.lines[0]),
      "ft2 Notification.isSupported() false: the line says not supported and the app id in force is Electron's default: " + say(r.unsupported));
    check(r.ctorThrows.lines.length === 1
      && new RegExp(STAMP + "isSupported=true aumid=app\\.etiuda\\.studio \\(this attempt set it\\) harnessLaunch=false outcome=thrown: the toast could not be made$").test(r.ctorThrows.lines[0]),
      "ft3 the Notification made to throw: the line says thrown with the message's first line, which tray.cjs swallows: " + say(r.ctorThrows));
    check(r.showThrows.lines.length === 1 && /outcome=thrown: show refused: %USERPROFILE%\\AppData\\icon\.png$/.test(r.showThrows.lines[0]),
      "ft4 show() made to throw: the line says thrown with its message, the user's own folder named %USERPROFILE%: " + say(r.showThrows));
    check(r.harness.lines.length === 1 && r.harness.rec.made.length === 0
      && new RegExp(STAMP + "isSupported=not asked aumid=electron\\.app\\.etiuda-studio .* harnessLaunch=true outcome=not attempted \\(harnessLaunch\\)$").test(r.harness.lines[0]),
      "ft5 a harness launch: no toast made and nothing asked of Notification, and the line says harnessLaunch=true, not attempted: " + say(r.harness));
    check(r.wordsThrow.lines.length === 1 && /outcome=thrown: words unread$/.test(r.wordsThrow.lines[0])
      && r.wordsThrow.rec.threw.join() === "words unread",
      "ft6 a throw before tray.cjs is reached: the line says thrown: words unread, and the throw still reaches the close as before: " + say(r.wordsThrow));
    check(r.capped.lines.length === 6, "ft7 ten closes that never show write six lines a run, no more: " + r.capped.lines.length);
    /* the control: the same calls reach Electron with the trace and without it */
    const diffs = (src) => { const same = [];
    for (const [kind, harness, closes] of [["shows", false, 2], ["unsupported", false, 1], ["ctor-throws", false, 1], ["show-throws", false, 1],
      ["shows", true, 1], ["words-throw", false, 1]]) {
      const a = boot(src, kind, harness, closes, true).rec, b = boot(src, kind, harness, closes, false).rec;
      const key = (x) => JSON.stringify([x.supportedAsked, x.aumid, x.made, x.shown, x.clicks, x.told, x.threw]);
      if (key(a) !== key(b)) same.push(kind + (harness ? " (harness)" : "") + ": traced " + key(a) + " untraced " + key(b));
    }
    return same; };
    const same = diffs(mainText);
    check(same.length === 0, "ft8 no change of behaviour: isSupported asked, the app id set, the toast made, shown, its click wired, told "
      + "and any throw are the same with the trace and without it, in all six cases" + (same.length ? ": " + same.join("; ") : ""));
    /* The inline plant proofs ft9 to ft13 honour ETIUDA_PLANTS=off (plant-hold's pk-off), named as not run. */
    if (PLANTS_OFF) console.log("  NOT RUN ft9 to ft13, the trace's plant proofs (ETIUDA_PLANTS=off)");
    else {
      for (const [tag, id, pick, was] of [["trace-shown", "ft9", "shows", /outcome=shown$/], ["trace-unsupported", "ft10", "unsupported", /outcome=not supported$/],
        ["trace-thrown", "ft11", "ctorThrows", /outcome=thrown: the toast could not be made$/], ["trace-caught", "ft12", "wordsThrow", /outcome=thrown: words unread$/]]) {
        const cut = mainText.split("\n").filter((l) => l.indexOf("plant:" + tag) < 0).join("\n");
        const lifted = reads(cut)[pick];
        check(mainText.indexOf("plant:" + tag) > -1 && !(lifted.lines[0] && was.test(lifted.lines[0])),
          id + " control: cutting plant:" + tag + " takes that outcome from the line: " + say(lifted));
      }
      const swallowed = mainText.replace("return show.apply(n, arguments);", "return undefined;");
      const seenBroken = swallowed !== mainText ? diffs(swallowed) : [];
      check(seenBroken.length > 0, "ft13 control: a stand-in whose show() no longer reaches Electron's is caught by ft8: " + seenBroken.length + " case(s) differ");
    }
  }

  /* 14. THE TRAY BUBBLE (board 1016 (10)), Studio's own: the family's blue bubble at the first close of a start, in place of
     Windows's notification. Its place is the pure bubblePlace in src/tray-bubble.cjs (Studio's own copy: the pinned engine's
     tray.cjs does not carry it); once per start, the Off the bubble's own button sets, the window that takes no focus and the
     Settings row are read from shell/main.js, the page and the preload. */
  {
    const bp = nodeRequire(path.join(ROOT, "src", "tray-bubble.cjs")).bubblePlace;
    const disp = { bounds: { x: 0, y: 0, width: 1920, height: 1080 }, workArea: { x: 0, y: 0, width: 1920, height: 1040 } };
    const size = { width: 360, height: 150 };
    const at = (bounds) => (typeof bp === "function" ? bp({ bounds: bounds, display: disp, size: size }) : null);
    const a = at({ x: 1700, y: 1040, width: 24, height: 40 });
    check(!!a && a.side === "above" && a.x === 1532 && a.y === 880 && a.tip === 180,
      "tbs1 a tray icon on the bottom taskbar: the bubble stands just above it, centred on the icon, its pointer on the icon: " + JSON.stringify(a));
    const e = at({ x: 1900, y: 1040, width: 24, height: 40 });
    check(!!e && e.side === "above" && e.x === 1552 && e.tip === 340,
      "tbs2 an icon at the screen's edge: the bubble keeps 8 px inside the work area and the pointer stays on the bubble's own edge: " + JSON.stringify(e));
    const none = [["zero bounds", { x: 0, y: 0, width: 0, height: 0 }], ["no bounds", undefined], ["empty object", {}], ["not a number", { x: NaN, y: 1, width: 24, height: 24 }],
      ["overflow flyout, inside the work area", { x: 1600, y: 900, width: 24, height: 24 }]].map(([n, b]) => [n, at(b)]);
    check(none.every(([, r]) => r && r.side === "none" && r.tip === null && r.x === 1548 && r.y === 878),
      "tbs3 bounds empty, zero, unreadable or in the hidden overflow: the bubble stands at the bottom corner by the notification area, with no pointer: "
      + JSON.stringify(none));

    const fnOf = (src, name) => extractFunction(src, name) || "";
    const noteRun = (src, kind, harness, closes) => {
      const log = { bubble: 0, traced: 0 };
      const body = ["let trayToldThisRun = false;", fnOf(src, "firstCloseNote"),
        "return { close: firstCloseNote, told: () => trayToldThisRun };"].join("\n");
      let made, why = "";
      try {
        made = new Function("bubbleOn", "harnessLaunch", "showTrayBubble", "firstCloseTraced", body)(
          () => kind !== "off", () => harness,
          () => { log.bubble++; if (kind === "bubble-throws") throw new Error("no window"); return kind !== "bubble-false"; },
          () => { log.traced++; return null; });
        for (let i = 0; i < closes; i++) made.close({});
      } catch (err) { why = String(err && err.message || err); }
      return { log: log, told: made ? made.told() : null, why: why };
    };
    const noteReads = (src) => ({
      on: noteRun(src, "on", false, 3), off: noteRun(src, "off", false, 2), no: noteRun(src, "bubble-false", false, 1),
      throws: noteRun(src, "bubble-throws", false, 1), harness: noteRun(src, "on", true, 1),
    });
    const n = noteReads(mainText);
    const nsay = (x) => JSON.stringify(x);
    check(n.on.log.bubble === 1 && n.on.log.traced === 0 && n.on.told === true,
      "tbs4 three closes in one start: the bubble is shown once, Windows's notification never, and the start is told: " + nsay(n.on));
    check(n.off.log.bubble === 0 && n.off.log.traced === 0 && n.off.told === true,
      "tbs5 with the first-close notice Off, nothing is shown at the close, bubble or Windows notification: " + nsay(n.off));
    check(n.no.log.bubble === 1 && n.no.log.traced === 1 && n.throws.log.traced === 1 && n.throws.why === "",
      "tbs6 a bubble that cannot be made (answers false or throws) leaves the close to the Windows notification once: " + nsay([n.no, n.throws]));
    check(n.harness.log.bubble === 0 && n.harness.log.traced === 1,
      "tbs7 a harness launch makes no bubble window: " + nsay(n.harness));

    /* The setting and the bubble's own buttons: the store is the one file studio.json holds, the key trayBubble */
    const actRun = (src, go, store) => {
      const writes = [], shown = [], hid = [];
      const body = [fnOf(src, "bubbleOn"), fnOf(src, "setTrayBubble"), fnOf(src, "bubbleAct"), "return { on: bubbleOn, act: bubbleAct };"].join("\n");
      let made;
      try {
        made = new Function("readStore", "writeStore", "showStudio", "hideTrayBubble", "theWindow", body)(
          () => store, (s) => { writes.push(JSON.stringify(s)); return true; }, () => shown.push(1), () => hid.push(1), null);
      } catch (err) { return { on: null, writes: [], shown: 0, hid: 0, why: String(err && err.message || err) }; }
      if (go) made.act(go);
      return { on: made.on(), writes: writes, shown: shown.length, hid: hid.length };
    };
    const ar = (src) => ({ none: actRun(src, "", {}), offKey: actRun(src, "", { trayBubble: false, trayNotes: false }), ok: actRun(src, "ok", {}), off: actRun(src, "off", {}),
      open: actRun(src, "open", {}), junk: actRun(src, "later", {}) });
    const r = ar(mainText);
    check(r.none.on === true && r.offKey.on === false,
      "tbs8 the bubble is on by default and off only where the store says trayBubble false, whatever the notifications' master switch holds: " + nsay([r.none, r.offKey]));
    check(r.ok.writes.length === 0 && r.ok.hid === 1 && r.ok.shown === 0
      && r.off.writes.join() === '{"trayBubble":false}' && r.off.hid === 1 && r.off.shown === 0
      && r.open.writes.length === 0 && r.open.hid === 1 && r.open.shown === 1 && r.junk.hid === 0 && r.junk.writes.length === 0,
      "tbs9 OK closes it and writes nothing; Don't show again writes trayBubble false and closes it; its text opens Studio; any other word does nothing: " + nsay(r));

    const sb = fnOf(mainText, "showTrayBubble");
    check(sb.length > 0 && /focusable:\s*false/.test(sb) && /showInactive\(\)/.test(sb) && !/\.focus\(/.test(sb) && !/\.show\(\)/.test(sb)
      && /getBounds\(/.test(sb) && !/globalShortcut/.test(sb) && !/globalShortcut/.test(fnOf(mainText, "hideTrayBubble")) && /setTimeout\(/.test(sb),
      "tbs10 the bubble's window is not focusable and is shown inactive, never focused; it reads the tray's bounds, registers no global shortcut, so Esc stays with the program in front, and closes by itself");

    const appSrc = uiCode(ROOT, { except: [UI_TABLE] });
    const langSrc = fs.readFileSync(path.join(ROOT, "ui", "lang.js"), "utf8");
    const preloadSrc = fs.readFileSync(path.join(ROOT, "shell", "preload.js"), "utf8");
    const rowLabel = tableSaid("Show a notice at the first close"), bubLine = tableSaid("After each start, a bubble over the tray icon");
    check(appSrc.includes('sxRow("firstclose"') && appSrc.includes('T("' + rowLabel.en + '")') && appSrc.includes('T("' + bubLine.en + '")')
      && appSrc.includes('"set-tray-bubble"') && appSrc.includes("setTrayBubble") && appSrc.includes("S.trayBubble")
      && langSrc.includes(JSON.stringify(rowLabel.pl)) && langSrc.includes(JSON.stringify(bubLine.pl))
      && /setTrayBubble:[^\n]*studio:tray-bubble-set/.test(preloadSrc)
      && /answer\("studio:tray-bubble-set"/.test(mainText) && mainText.includes("trayBubble: s.trayBubble !== false"),
      "tbs11 Settings, General has the first-close notice row (On or Off) in both languages, wired through the preload to the store and back into the host's state");
    const wordsEn = ["Proposals and requests to join still arrive. To quit, right-click its icon here and choose Quit Etiuda Studio.", "Don't show again"];
    const wordsPl = ["Propozycje i prośby o dołączenie wciąż docierają. Aby zamknąć program, wystarczy kliknąć tę ikonę prawym przyciskiem i wybrać Zakończ Etiudę Studio.", "Nie pokazuj więcej"];
    check(wordsEn.every(w => mainText.includes('"' + w + '"')) && wordsPl.every(w => mainText.includes('"' + w + '"'))
      && /RESET_WHITELIST = \[[^\]]*"trayBubble"/.test(mainText),
      "tbs13 the bubble's body and its quiet button are the copywriter's words, English and Polish; Reset defaults puts the bubble back On");

    const goOf = (src) => { try { return new Function(fnOf(src, "bubbleGo") + "\nreturn bubbleGo;")(); } catch (err) { return () => "threw: " + err.message; } };
    const go = goOf(mainText);
    const gos = ["bubble:ok", "bubble:off", "bubble:open", "bubble:evil", "bubble:ok ", "https://example.com/", "file:///c:/x", "", undefined, "BUBBLE:OK"].map((u) => go(u));
    check(JSON.stringify(gos) === JSON.stringify(["ok", "off", "open", "", "", "", "", "", "", ""]),
      "tbs18 a press in the bubble is a link that is caught and never followed: only bubble:ok, bubble:off and bubble:open mean anything, any other address means nothing: " + JSON.stringify(gos));
    const doc = fnOf(mainText, "bubbleDoc");
    check(doc.length > 0 && !/<script/i.test(doc) && /href=\\?"bubble:off/.test(doc) && /href=\\?"bubble:ok/.test(doc) && /href=\\?"bubble:open/.test(doc)
      && !/preload/.test(sb) && /will-navigate/.test(sb) && /bubbleGo\(/.test(sb),
      "tbs19 the bubble's page holds no script and its window no preload: its three presses are links the shell catches on navigation (the Don't show again button, OK, and the text)");

    /* The bubble is Studio's own, so it is violet as every other bubble in Studio is (ui/index.html's --bub): the light theme's #5729a6, the dark
       theme's lighter #6d3fc4, each with its glow in its own hue; the desk's blue #2563eb appears nowhere in its page. */
    const docOf = (src, dark) => { try { return new Function("BUBBLE_W", "BUBBLE_PAD", fnOf(src, "bubbleDoc") + "\nreturn bubbleDoc;")(360, 20)(
      { trayKeepsRunning: "k", trayBubbleBody: "b", trayBubbleOff: "o", trayBubbleOk: "ok" }, "above", 40, dark); } catch (err) { return "threw: " + err.message; } };
    const fillOf = (d) => { const m = /--bub:(#[0-9a-f]{6});/i.exec(d); return m ? m[1].toLowerCase() : "none"; };
    const glowOf = (d) => { const m = /--bub-shadow:(rgba\([^)]*\))/.exec(d); return m ? m[1] : "none"; };
    const vl = docOf(mainText, false), vd = docOf(mainText, true);
    check(fillOf(vl) === "#5729a6" && glowOf(vl) === "rgba(87,41,166,.32)" && fillOf(vd) === "#6d3fc4" && glowOf(vd) === "rgba(124,58,237,.30)"
      && !/2563eb|37,99,235/i.test(vl + vd),
      "tbs20 the tray bubble is violet, Studio's own: the light theme's fill #5729a6 with its glow, the dark theme's lighter #6d3fc4 with its glow, and the desk's blue nowhere in its page: "
      + JSON.stringify([fillOf(vl), glowOf(vl), fillOf(vd), glowOf(vd)]));
    check(/nativeTheme\.shouldUseDarkColors/.test(fnOf(mainText, "showTrayBubble")) && /bubbleDoc\(w, first\.side, [^;]*, dark\)/.test(fnOf(mainText, "showTrayBubble")),
      /* MOVED with the size of everything: was the literal bubbleDoc(w, first.side, first.tip, dark); the tip is now scaled to the size. */
      "tbs21 the bubble is drawn in the theme Studio shows (the dark flag is read from nativeTheme where the window is made and passed to the document, beside the tip scaled to the size)");

    if (PLANTS_OFF) console.log("  NOT RUN tbs14 to tbs17, the bubble's plant proofs (ETIUDA_PLANTS=off)");
    else {
      const cutOf = (tag) => mainText.split("\n").filter((l) => l.indexOf("plant:" + tag) < 0).join("\n");
      const p1 = noteReads(cutOf("bubble-off")), p2 = noteReads(cutOf("bubble-once")), p3 = ar(cutOf("bubble-key")), p4 = ar(cutOf("bubble-off-write"));
      check(mainText.includes("plant:bubble-off") && p1.off.log.bubble > 0, "tbs14 control: cutting plant:bubble-off shows the bubble with the setting Off: " + nsay(p1.off));
      check(mainText.includes("plant:bubble-once") && p2.on.log.bubble > 1, "tbs15 control: cutting plant:bubble-once shows it at every close: " + nsay(p2.on));
      check(mainText.includes("plant:bubble-key") && p3.offKey.on !== false, "tbs16 control: cutting plant:bubble-key leaves the bubble on after Off is written: " + nsay(p3.offKey));
      check(mainText.includes("plant:bubble-off-write") && p4.off.writes.join() !== '{"trayBubble":false}', "tbs17 control: cutting plant:bubble-off-write leaves Don't show again writing nothing: " + nsay(p4.off));
      check(mainText.includes("plant:bubble-dark") && fillOf(docOf(cutOf("bubble-dark"), true)) !== "#6d3fc4", "tbs22 control: cutting plant:bubble-dark leaves the dark theme's bubble in the light violet: " + fillOf(docOf(cutOf("bubble-dark"), true)));
    }
  }

  /* THE TRAY THAT IS NOT SHOWN: on Linux an icon shows only where a StatusNotifier host runs, and Electron makes a tray
     whether or not one does, so a close into it could strand the person. The shell's own trayShown, trayHostShown and
     readQuitOnClose, run with the platform and the bus's answer stood in, then decideClose: Linux with no host, or no
     answer to be had, quits; Linux with a host stays; Windows stays and asks nothing. Settings reads the same answer. */
  {
    const fnOf = (src, name) => extractFunction(src, name) || "";
    const NO_BUS = new Error("no session bus");
    const closeOf = (src, platform, answer) => {
      let asked = 0;
      try {
        const read = new Function("process", "trayHostAnswers", "readStore", [
          "let quitOnClose = false;", "let quitOnCloseKnown = false;", "let trayHostSeen = null;",
          fnOf(src, "trayShown"), fnOf(src, "trayHostShown"), fnOf(src, "readQuitOnClose"), "return readQuitOnClose;"].join("\n"))(
          { platform }, () => { asked++; if (answer === NO_BUS) throw NO_BUS; return answer; }, () => ({}));
        return { decision: decideClose({ stayInTray: !read() }), asked };
      } catch (err) { return { decision: "threw: " + err.message, asked }; }
    };
    const say = (r) => JSON.stringify(r);
    const lin0 = closeOf(mainText, "linux", false), lin1 = closeOf(mainText, "linux", true), linX = closeOf(mainText, "linux", NO_BUS);
    const win = closeOf(mainText, "win32", false);
    check(lin0.decision === "quit" && lin0.asked === 1, "tsh1 on Linux with no tray host on the session bus a close quits, as Quit on close would: " + say(lin0));
    check(lin1.decision === "hide" && lin1.asked === 1, "tsh2 on Linux with a tray host a close stays in the tray, as today: " + say(lin1));
    check(linX.decision === "quit", "tsh3 on Linux where the bus cannot be asked a close quits: " + say(linX));
    check(win.decision === "hide" && win.asked === 0, "tsh4 CONTROL: on Windows a close stays in the tray and the bus is asked nothing: " + say(win));
    check(/studioTray = createTray\([\s\S]*?\);\s*trayHostShown\(true\);/.test(fnOf(mainText, "ensureTray")) && /trayHostShown\(true\);\s*const win = createWindow\(\);/.test(mainText)
      && (mainText.match(/quitOnClose: readQuitOnClose\(\)/g) || []).length === 3,
      "tsh5 the host is asked at start and again when the tray is made, and Settings' row reads the close as it will happen, at boot and after a change");
    /* A start with --hidden (the login item's) shows no window only where the tray shows; with no host it opens visible. */
    const hiddenOf = (src, platform, answer) => {
      let asked = 0;
      try {
        const hid = new Function("process", "trayHostAnswers", ["let trayHostSeen = null;",
          fnOf(src, "trayShown"), fnOf(src, "trayHostShown"), fnOf(src, "launchHidden"), "return launchHidden;"].join("\n"))(
          { platform, argv: ["studio", "--hidden"] }, () => { asked++; return answer; });
        return { hidden: hid(), asked };
      } catch (err) { return { hidden: "threw: " + err.message, asked }; }
    };
    const hid0 = hiddenOf(mainText, "linux", false), hid1 = hiddenOf(mainText, "linux", true), hidW = hiddenOf(mainText, "win32", false);
    check(hid0.hidden === false, "tsh9 on Linux with no tray host a start with --hidden opens its window: " + say(hid0));
    check(hid1.hidden === true, "tsh10 on Linux with a tray host a start with --hidden stays hidden: " + say(hid1));
    check(hidW.hidden === true && hidW.asked === 0, "tsh11 CONTROL: on Windows a start with --hidden stays hidden and the bus is asked nothing: " + say(hidW));
    check(/const \{ keyringAnswers, trayHostAnswers \} = require\(path\.join\(ROOT, "src", "keyring-bus\.cjs"\)\);/.test(mainText) && !/function trayHostAnswers\(/.test(mainText),
      "tsh12 the shell's answer is src/keyring-bus.cjs trayHostAnswers, the fourth ruled question to the session bus");
    /* src/keyring-bus.cjs trayHostAnswers over a stand-in dbus-send: a watcher with an owner, none, a failed or absent tool. */
    const busAnswer = (platform, reply) => {
      const cp = nodeRequire("node:child_process"), was = cp.execFileSync, pw = Object.getOwnPropertyDescriptor(process, "platform");
      const BUS = path.join(ROOT, "src", "keyring-bus.cjs"), calls = [];
      cp.execFileSync = (file, argv) => { calls.push([file, ...argv].join(" ")); if (reply instanceof Error) throw reply; return reply; };
      Object.defineProperty(process, "platform", { value: platform, configurable: true });
      try { delete nodeRequire.cache[nodeRequire.resolve(BUS)]; return { answer: nodeRequire(BUS).trayHostAnswers(), calls }; }
      catch (err) { return { answer: "threw: " + err.message, calls }; }
      finally { cp.execFileSync = was; Object.defineProperty(process, "platform", pw); delete nodeRequire.cache[nodeRequire.resolve(BUS)]; }
    };
    const b1 = busAnswer("linux", "   boolean true\n"), b0 = busAnswer("linux", "   boolean false\n"), bX = busAnswer("linux", new Error("ENOENT")), bW = busAnswer("win32", "   boolean true\n");
    check(b1.answer === true && b0.answer === false && bX.answer === false && bW.answer === false && bW.calls.length === 0
      && b1.calls.length === 1 && b1.calls[0] === "/usr/bin/dbus-send --session --print-reply=literal --reply-timeout=1500 --dest=org.freedesktop.DBus /org/freedesktop/DBus org.freedesktop.DBus.NameHasOwner string:org.kde.StatusNotifierWatcher",
      "tsh14 src/keyring-bus.cjs trayHostAnswers: an owner is a host; none, or a dbus-send that fails or is not there, is no host; off Linux nothing is asked: "
      + say([b1.answer, b0.answer, bX.answer, bW.answer, bW.calls.length]));
    if (!PLANTS_OFF) {
      const cutH =mainText.split("\n").filter((l) => l.indexOf("plant:hidden-tray") < 0).join("\n"), p4 = hiddenOf(cutH, "linux", false);
      check(mainText.includes("plant:hidden-tray") && p4.hidden === true, "tsh13 control: cutting plant:hidden-tray starts hidden into a tray Linux does not show: " + say(p4));
    }
    if (PLANTS_OFF) console.log("  NOT RUN tsh6 to tsh8 and tsh13, the tray host's plant proofs (ETIUDA_PLANTS=off)");
    else {
      const cutOf = (tag) => mainText.split("\n").filter((l) => l.indexOf("plant:" + tag) < 0).join("\n");
      const p1 = closeOf(cutOf("tray-host-quit"), "linux", false), p2 = closeOf(cutOf("tray-shown-host"), "linux", true), p3 = closeOf(cutOf("tray-shown-platform"), "win32", false);
      check(mainText.includes("plant:tray-host-quit") && p1.decision === "hide", "tsh6 control: cutting plant:tray-host-quit hides into a tray Linux does not show: " + say(p1));
      check(mainText.includes("plant:tray-shown-host") && p2.decision === "quit", "tsh7 control: cutting plant:tray-shown-host quits where a host answers: " + say(p2));
      check(mainText.includes("plant:tray-shown-platform") && (p3.decision !== "hide" || p3.asked > 0), "tsh8 control: cutting plant:tray-shown-platform asks the bus on Windows: " + say(p3));
    }
  }

  /* Leg 8: THE JUMP LIST HOLDS NO ACT TO CHANGE THE CATALOGS FOLDER: that act stays in Settings, General, and on the page of a catalog
     whose folder is gone. updateJumpList is run with its names stood in and the tasks it hands Windows are read; the start-up
     switch and the page's task handler no longer know it, and the tray's words carry no name for it. */
  {
    const fnOf = (src, name) => {
      const at = src.search(new RegExp("^(async )?function " + name + "\\(", "m"));
      const end = at < 0 ? -1 : src.indexOf("\n}", at);
      return end < 0 ? "" : src.slice(at, end + 2);
    };
    let handed = null;
    const said = new Proxy({}, { get: (_t, k) => String(k) });
    const list = new Function("app", "trayWords", "studio", "projectsRoot", "readStore", "path", "setJumpList", "harnessLaunch", "listOpts",
      fnOf(mainText, "updateJumpList") + "\nreturn updateJumpList;")({ setJumpList() {}, getPath: () => "C:\\lab" }, () => said,
      async () => ({ listProjects: () => ({ projects: [] }) }), () => "C:\\lab\\projects", () => ({}), path, (_app, l) => { handed = l; }, () => false, () => ({}));
    await list();
    const tasks = handed ? handed.tasks.map((t) => t.title + " " + t.args) : null;
    check(!!tasks && tasks.join() === "trayNewCatalog --new-catalog,trayLibrary --library,traySettings --settings",
      "ts8a the jump list's tasks are New catalog, Catalogs and Settings, and none changes the catalogs folder: " + JSON.stringify(tasks));
    const parse = new Function(fnOf(mainText, "parseTaskArg") + "\nreturn parseTaskArg;")();
    check(parse(["--open-folder"]) === null && parse(["--library"]) === "library" && !/trayOpenFolder/.test(mainText),
      "ts8b the start-up switch --open-folder is no task, --library still is, and the tray's words name no folder act");
    check(!/["']open-folder["']/.test(uiCode(ROOT)), "ts8c the page's task handler knows no open-folder task");
  }

  /* the editors' close marks, each put wrong in a scratch copy of the tree, turn ts1k or ts1l red */
  if (!process.env.TRAY_MAIN) copyPlants({
    root: ROOT, self: fileURLToPath(import.meta.url), label: "tray-studio", onlyVar: "TRAY_STUDIO_ONLY", check,
    skip: (line) => console.log("  NOT RUN " + line),
    plants: [
      { mark: "es-hidden-reset", leg: "ts1k", rel: "shell/main.js", line: "  void 0;" },
      { mark: "up-written", leg: "ts9b", rel: "shell/main.js", line: "    if (Array.isArray(held) && (typingKept.put(keptPicks(held), true), true) && (await ask(\"go\")) === true) return trayQuit();" },
      { mark: "up-stays", leg: "ts9b", rel: "shell/main.js", line: "    void 0;" },
      { mark: "up-starting", leg: "ts9c", rel: "shell/main.js", line: "  if (!wc) return trayQuit();" },
      { mark: "up-holds", leg: "ts9d", rel: "shell/main.js", line: "const updateHolds = () => false;" },
      { mark: "es-close-quit", leg: "ts1l", rel: "shell/main.js", line: "  else if (act === \"close-quit\") { if (!win.isDestroyed()) win.close(); }" },
    ],
  });

  console.log("\n#counts checks=" + checks + " failures=" + failed);
  process.exit(failed ? 1 : 0);
}

run().catch((err) => {
  console.error("tray-studio error: " + (err && err.message));
  process.exit(1);
});
