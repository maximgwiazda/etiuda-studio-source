/* LINUX STUDIO, BOARD 973: the tray's pictures, Start with Windows and Start on signing in (the autostart file), the pinned
 * shell the package names.
 *
 *     node tests/linux-973.mjs
 *
 * No window and no package build. process.platform is stubbed around the tray and the login act.
 * Plants, removed in a scratch copy (tests/plant-copy.mjs): the Linux tray's choice of PNG (tray-platform) reddens
 * lnx973-tray-linux; each deciding line of the autostart file and of the packaged guard reddens its start leg. ETIUDA_PLANTS=off skips it and counts it.
 *
 * Node only. Exit 0 when every check holds, 1 when any fails.
 */
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { loadPage } from "./page-stand-in.mjs";
import { copyPlants } from "./plant-copy.mjs";
import { filesAdmit, pinnedShellHolds, shellNamedBy } from "./linux-studio.mjs";
import { trayBaseBytes } from "../tools/tray-base.mjs";
import { icoPngs } from "../tools/ico-png.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const SELF = fileURLToPath(import.meta.url);
const require = createRequire(import.meta.url);
const EXPECTED = 19; /* 12 less lnx973-folder-now and its plant, retired with the chosen folder; plus lnx973-start-file and its eight plants */
const PLANTS_OFF = process.env.ETIUDA_PLANTS === "off";
const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const BADGES = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "9+"];
const NEW_FOLDER = "D:/shared-folder/team";
const OLD_FOLDER = "C:/relay-mirror/team";

let skipped = 0;
function skip(line) {
  skipped++;
  process.stdout.write("  SKIP  " + line + "\n");
}
let asserted = 0, failed = 0;
function check(ok, line) {
  asserted++;
  if (ok) process.stdout.write("  ok   " + line + "\n");
  else { failed++; process.stdout.write("  FAIL " + line + "\n"); }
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

function builderFiles() {
  const at = require.resolve("../electron-builder.js");
  delete require.cache[at];
  return require(at).files;
}

function loadTray(platform) {
  const main = fs.readFileSync(path.join(ROOT, "shell", "main.js"), "utf8");
  const trayPng = extractFunction(main, "trayPng");
  const trayIcon = extractFunction(main, "trayIcon");
  const ensureTray = extractFunction(main, "ensureTray");
  if (!trayPng || !trayIcon || !ensureTray) return { missing: !trayPng ? "trayPng" : (!trayIcon ? "trayIcon" : "ensureTray") };
  const asked = [];
  const nativeImage = {
    createFromPath(p) {
      asked.push(String(p).replace(/\\/g, "/"));
      const png = String(p).toLowerCase().endsWith(".png");
      const empty = platform === "linux" ? !png : false;
      return { isEmpty() { return empty; }, path: p };
    },
  };
  const fsStub = { existsSync() { return true; } };
  let made = null;
  const createTray = () => {
    made = { id: "tray" };
    return { setContextMenu() {}, setToolTip() {}, setImage() {} };
  };
  const api = new Function(
    "nativeImage", "fs", "path", "__dirname", "process", "Tray", "Menu", "createTray", "console",
    [
      "let studioTray = null;",
      "const theWindow = {};",
      "function trayWords() { return { trayTip: 'Tip', trayOpen: 'Open', trayQuit: 'Quit' }; }",
      "function trayMenuItems() { return []; }",
      "function showStudio() {}",
      "function rebuildTrayMenu() {}",
      "function trayHostShown() { return true; }",
      trayPng,
      trayIcon,
      ensureTray,
      "return { trayIcon, ensureTray };",
    ].join("\n")
  )(nativeImage, fsStub, path, path.join(ROOT, "shell"), { platform }, function Tray() {}, { buildFromTemplate() { return {}; } }, createTray, console);
  return { api, asked, made: () => made };
}

const linuxTray = loadTray("linux");
const winTray = loadTray("win32");
let linuxPaths = [], linuxTrayOk = false, linuxErr = linuxTray.missing || "";
if (!linuxErr) {
  try {
    linuxTray.asked.length = 0;
    linuxTray.api.trayIcon();
    linuxTray.api.trayIcon("3");
    const tray = linuxTray.api.ensureTray();
    linuxPaths = linuxTray.asked.slice();
    linuxTrayOk = !!tray && linuxPaths.length > 0 && linuxPaths.every((p) => p.endsWith(".png"))
      && linuxPaths.some((p) => p.endsWith("packaging/tray/base.png"))
      && linuxPaths.some((p) => p.endsWith("packaging/tray/tray-3.png"));
  } catch (e) { linuxErr = String(e && e.message || e); }
}
check(!linuxErr && linuxTrayOk, "lnx973-tray-linux with platform linux the tray is built from PNGs and ensureTray answers a tray: "
  + (linuxErr || JSON.stringify(linuxPaths.map((p) => p.slice(p.indexOf("packaging"))))) + " tray=" + linuxTrayOk);

let winPaths = [], winTrayOk = false, winErr = winTray.missing || "";
if (!winErr) {
  try {
    winTray.asked.length = 0;
    winTray.api.trayIcon();
    winTray.api.trayIcon("3");
    const tray = winTray.api.ensureTray();
    winPaths = winTray.asked.slice();
    winTrayOk = !!tray && winPaths.some((p) => p.endsWith("packaging/etiuda-studio.ico"))
      && winPaths.some((p) => p.endsWith("packaging/tray/tray-3.ico"))
      && !winPaths.some((p) => p.endsWith(".png"));
  } catch (e) { winErr = String(e && e.message || e); }
}
check(!winErr && winTrayOk, "lnx973-tray-win with platform win32 the tray is built from the ico files: "
  + (winErr || JSON.stringify(winPaths.map((p) => p.slice(p.indexOf("packaging"))))) + " tray=" + winTrayOk);

const namedPngs = ["packaging/tray/base.png"].concat(BADGES.map((b) => "packaging/tray/tray-" + b + ".png"));
const mainText = fs.readFileSync(path.join(ROOT, "shell", "main.js"), "utf8");
const trayPngSrc = extractFunction(mainText, "trayPng") || "";
const files = builderFiles();
const pngBad = [];
for (const rel of namedPngs) {
  const abs = path.join(ROOT, rel);
  let why = "";
  if (!fs.existsSync(abs)) why = "missing";
  else {
    const buf = fs.readFileSync(abs);
    if (!buf.subarray(0, 8).equals(PNG_MAGIC)) why = "not a png";
    else if (!filesAdmit(files, rel)) why = "not in the package list";
  }
  if (why) pngBad.push(rel + " " + why);
}
let baseSame = false, base32 = false;
try {
  const ico = fs.readFileSync(path.join(ROOT, "packaging", "etiuda-studio.ico"));
  const frame = icoPngs(ico).find((p) => p.size === 32);
  const got = fs.readFileSync(path.join(ROOT, "packaging", "tray", "base.png"));
  baseSame = !!frame && got.equals(frame.bytes) && got.equals(trayBaseBytes(ico));
  base32 = got.readUInt32BE(16) === 32 && got.readUInt32BE(20) === 32;
} catch { baseSame = false; }
const namesCode = trayPngSrc.indexOf('path.join("tray", "base.png")') >= 0
  && trayPngSrc.indexOf('"tray-" + badge + ".png"') >= 0;
check(pngBad.length === 0 && baseSame && base32 && namesCode,
  "lnx973-png every PNG the Linux tray names is a real PNG in the package list, and base.png is the icon's 32px frame: "
  + (pngBad.length ? pngBad.join(", ") : "the eleven") + " base=" + baseSame + " code=" + namesCode);

function settingsHtml(platform, lang) {
  const { page, node } = loadPage({ api: {}, uiLang: lang || "en" });
  page.S.host = { platform, loginItem: { openAtLogin: false } };
  page.S.screen = "settings";
  page.S.sx.sec = "general";
  page.S.sx.q = "";
  const html = page.sxPageHtml();
  if (node) { /* the stand-in is loaded so the page's own painters run */ }
  return html;
}
let rowLinux = "", rowLinuxPl = "", rowWin = "", rowErr = "";
try {
  rowLinux = settingsHtml("linux");
  rowLinuxPl = settingsHtml("linux", "pl");
  rowWin = settingsHtml("win32");
} catch (e) { rowErr = String(e && e.message || e); }
const linuxRow = rowLinux.indexOf('data-row="startwin"') >= 0 && rowLinux.indexOf("Start on signing in") >= 0
  && rowLinux.indexOf("Etiuda Studio opens each time this account signs in to the desktop.") >= 0
  && rowLinux.indexOf("Start with Windows") < 0 && rowLinux.indexOf("Windows account") < 0;
const linuxRowPl = rowLinuxPl.indexOf('data-row="startwin"') >= 0 && rowLinuxPl.indexOf("Uruchamiaj po zalogowaniu") >= 0
  && rowLinuxPl.indexOf("Etiuda Studio otwiera się przy każdym logowaniu na to konto.") >= 0 && rowLinuxPl.indexOf("Windows") < 0;
const winRowThere = rowWin.indexOf("Start with Windows") >= 0 && rowWin.indexOf('data-row="startwin"') >= 0
  && rowWin.indexOf("Start on signing in") < 0;
const hostGives = /\n {2}platform: process\.platform,?\n/.test(mainText);
check(!rowErr && linuxRow && linuxRowPl && winRowThere && hostGives,
  "lnx973-start-row Start on signing in is drawn on linux in both languages and Start with Windows on win32 alone, from the host's platform: "
  + (rowErr || "linux=" + linuxRow + " pl=" + linuxRowPl + " win=" + winRowThere + " host=" + hostGives));

function extractHandler(src) {
  const key = 'answer("studio:login-item-set", async (e, on) => {';
  const at = src.indexOf(key);
  if (at < 0) return null;
  let depth = 0;
  const start = src.indexOf("{", at);
  for (let k = start; k < src.length; k++) {
    if (src[k] === "{") depth++;
    else if (src[k] === "}" && !--depth) return src.slice(start + 1, k);
  }
  return null;
}
const handlerBody = extractHandler(mainText);
const loginItemSrc = extractFunction(mainText, "loginItemTo");
const stateSrc = extractFunction(mainText, "loginItemStateNow");
let act = null, actErr = "";
try {
  const run = async (platform) => {
    const calls = [];
    const fn = new Function("process", "loginItemTo", "return async function(e, on) {" + handlerBody + "\n};")(
      { platform }, (on) => { calls.push(on); return true; });
    return { answer: await fn(null, true), calls };
  };
  const door = (platform, packaged) => {
    const wrote = [], logins = [];
    const f = new Function("process", "app", "setLoginItemSettings", "setLinuxAutostart", "APP_IDS", loginItemSrc + "\nreturn loginItemTo;")(
      { platform }, { isPackaged: packaged, getLoginItemSettings() { return { openAtLogin: false, launchItems: [] }; } },
      (app, on) => { logins.push(on); }, (on) => { wrote.push(on); }, { studio: "app.etiuda.studio" });
    const a = f(true), b = f(false);
    return { wrote, logins, a, b };
  };
  const stateOf = (platform, fileOn) => new Function("process", "app", "linuxAutostartOn", "APP_IDS", "loginItemOn",
    stateSrc + "\nreturn loginItemStateNow;")({ platform }, { getLoginItemSettings() { return { launchItems: [] }; } },
    () => fileOn, { studio: "app.etiuda.studio" }, () => false)();
  act = {
    linux: await run("linux"), win: await run("win32"), mac: await run("darwin"),
    onLinux: door("linux", true), loose: door("linux", false), onWin: door("win32", true),
    stateOn: stateOf("linux", true), stateOff: stateOf("linux", false),
  };
} catch (e) { actErr = String(e && e.message || e); }
const wroteFile = !!act && act.onLinux.wrote.join() === "true,false" && act.onLinux.logins.length === 0 && act.onLinux.a === true;
const looseNothing = !!act && act.loose.wrote.length === 0 && act.loose.logins.length === 0;
const answers = !!act && act.linux.answer.ok === true && act.linux.calls.join() === "true"
  && act.win.answer.ok === true && act.win.calls.join() === "true" && act.mac.answer.ok === false && act.mac.calls.length === 0;
const winLogin = !!act && act.onWin.wrote.length === 0 && act.onWin.logins.length > 0;
const stateReads = !!act && act.stateOn.openAtLogin === true && act.stateOff.openAtLogin === false;
check(!actErr && !!handlerBody && !!loginItemSrc && !!stateSrc && wroteFile && looseNothing && answers && winLogin && stateReads,
  "lnx973-start-act on linux the act writes and removes the autostart file for a packaged Studio only, and the state reads it; win32 still writes the login item and no file; any other platform is refused: "
  + (actErr || JSON.stringify({ wroteFile, looseNothing, answers, winLogin, stateReads })));

/* The file itself, from the module and a scratch XDG folder under this tree: the real home is never named. */
{
  const { setLinuxAutostart, linuxAutostartOn, buildAutostartFile } = require("../src/linux-autostart.cjs");
  fs.mkdirSync(path.join(ROOT, "scratch"), { recursive: true });
  const mk = (l) => fs.mkdtempSync(path.join(ROOT, "scratch", "autostart-" + l + "-"));
  const x = mk("xdg"), home = mk("home");
  const dir = path.join(x, "autostart"), file = path.join(dir, "etiuda-studio.desktop");
  const base = { platform: "linux", env: { XDG_CONFIG_HOME: x }, home, execPath: "/opt/Etiuda Studio/etiuda-studio" };
  const WANT = "[Desktop Entry]\nType=Application\nName=Etiuda Studio\nExec=\"/opt/Etiuda Studio/etiuda-studio\" --hidden\nX-GNOME-Autostart-enabled=true\n";
  const guard = (f) => { try { return f() === true; } catch { return false; } };
  const legs = {};
  legs.on = guard(() => { setLinuxAutostart(true, base); return fs.readFileSync(file, "utf8") === WANT; });
  legs.state = guard(() => linuxAutostartOn(base) === true
    && linuxAutostartOn(Object.assign({}, base, { execPath: "/opt/Elsewhere/etiuda-studio" })) === false);
  legs.off = guard(() => {
    const desk = path.join(dir, "etiuda.desktop");
    fs.writeFileSync(desk, "[Desktop Entry]\nName=Etiuda\n");
    setLinuxAutostart(false, base);
    const gone = !fs.existsSync(file) && fs.existsSync(desk) && linuxAutostartOn(base) === false;
    setLinuxAutostart(false, base);
    return gone;
  });
  legs.other = guard(() => {
    const theirs = "[Desktop Entry]\nType=Application\nName=Etiuda Studio\nExec=/usr/bin/etiuda-studio --hidden\nX-GNOME-Autostart-enabled=true\n";
    fs.writeFileSync(file, theirs);
    setLinuxAutostart(false, base);
    return fs.readFileSync(file, "utf8") === theirs && linuxAutostartOn(base) === false;
  });
  legs.disabled = guard(() => {
    const ours = (extra) => WANT.replace("X-GNOME-Autostart-enabled=true", extra);
    const reads = [ours("Hidden=true"), ours("X-GNOME-Autostart-enabled=false"), WANT + "Hidden=true\n"].map((t) => {
      fs.writeFileSync(file, t);
      return linuxAutostartOn(base);
    });
    fs.writeFileSync(file, WANT + "Hidden=true\n");
    setLinuxAutostart(true, base);
    return reads.every((r) => r === false) && fs.readFileSync(file, "utf8") === WANT && linuxAutostartOn(base) === true;
  });
  legs.appimage = guard(() => {
    const env = { XDG_CONFIG_HOME: x, APPIMAGE: "/home/me/Etiuda-Studio-1.AppImage" };
    setLinuxAutostart(true, Object.assign({}, base, { env }));
    return fs.readFileSync(file, "utf8").split("\n").includes("Exec=/home/me/Etiuda-Studio-1.AppImage --hidden")
      && linuxAutostartOn(Object.assign({}, base, { env })) === true;
  });
  legs.platform = guard(() => {
    const y = mk("xdgwin");
    return setLinuxAutostart(true, { platform: "win32", env: { XDG_CONFIG_HOME: y }, home, execPath: "C:\\Etiuda Studio.exe" }) === null
      && !fs.existsSync(path.join(y, "autostart")) && linuxAutostartOn({ platform: "win32", env: { XDG_CONFIG_HOME: x }, home, execPath: base.execPath }) === false;
  });
  legs.fallback = guard(() => {
    setLinuxAutostart(true, { platform: "linux", env: {}, home, execPath: "/opt/Etiuda Studio/etiuda-studio" });
    return fs.readFileSync(path.join(home, ".config", "autostart", "etiuda-studio.desktop"), "utf8") === WANT;
  });
  legs.quoted = buildAutostartFile({ name: "N", exe: "/opt/a b/$x\"y%z", args: ["--hidden"] }).includes('Exec="/opt/a b/\\$x\\"y%%z" --hidden\n');
  check(Object.values(legs).every(Boolean),
    "lnx973-start-file the autostart file is written with Type, Name, Exec and X-GNOME-Autostart-enabled, read back (off when the file names another program or is disabled), removed alone and only when it is this program's, takes the AppImage path, is not made off linux, and falls back to home/.config: "
    + JSON.stringify(legs));
}

const realFiles = builderFiles();
const named = shellNamedBy(realFiles, ROOT);
const held = pinnedShellHolds(realFiles, ROOT);
check(held && named.indexOf("engine/pinned/shell/tray.cjs") >= 0
  && named.indexOf("engine/pinned/shell/main.js") < 0
  && named.indexOf("engine/pinned/shell/page-watch.cjs") >= 0,
  "lnx973-shell-hold 4a passes on the real package config: " + named.length + " pinned shell file(s), holds=" + held);
const dropped = realFiles.concat(["!engine/pinned/shell/tray.cjs"]);
const droppedNamed = shellNamedBy(dropped, ROOT);
check(pinnedShellHolds(realFiles, ROOT) === true && pinnedShellHolds(dropped, ROOT) === false
  && droppedNamed.indexOf("engine/pinned/shell/tray.cjs") < 0,
  "lnx973-shell-drop 4a fails if a pinned file is dropped from the packaging config: tray still named="
  + (droppedNamed.indexOf("engine/pinned/shell/tray.cjs") >= 0) + " holds=" + pinnedShellHolds(dropped, ROOT));

/* lnx973-folder-now retired with the folder a person chose for a team to read from (by ruling): it held that the Team pane
   showed the chosen folder straight after the choice, and its plant folder-shown stood on the repaint. */

copyPlants({
  root: ROOT, self: SELF, label: "linux-973", onlyVar: "LINUX973_ONLY", check, skip,
  plants: [
    { mark: "tray-platform", leg: "lnx973-tray-linux", rel: "shell/main.js",
      line: '    if (false) return trayPng(badge); /* plant:tray-platform */' },
    { mark: "login-packaged-linux", leg: "lnx973-start-act", rel: "shell/main.js", line: "    if (false) return false;" },
    { mark: "autostart-write", leg: "lnx973-start-file", rel: "src/linux-autostart.cjs", line: "    void 0;" },
    { mark: "autostart-remove", leg: "lnx973-start-file", rel: "src/linux-autostart.cjs", line: "    void 0;" },
    { mark: "autostart-own", leg: "lnx973-start-file", rel: "src/linux-autostart.cjs", line: "    void 0;" },
    { mark: "autostart-disabled", leg: "lnx973-start-file", rel: "src/linux-autostart.cjs", line: "  return true;" },
    { mark: "autostart-state", leg: "lnx973-start-file", rel: "src/linux-autostart.cjs", line: "  return false;" },
    { mark: "autostart-appimage", leg: "lnx973-start-file", rel: "src/linux-autostart.cjs", line: "  const exe = o.execPath || process.execPath;" },
    { mark: "autostart-platform", leg: "lnx973-start-file", rel: "src/linux-autostart.cjs", line: "  if (false) return null;" },
  ],
});

check(asserted + skipped + 1 === EXPECTED,
  "lnx973-count every leg ran: " + (asserted + skipped + 1) + " of " + EXPECTED + (skipped ? ", " + skipped + " skipped" : ""));
process.stdout.write("linux-973: " + asserted + " assertion(s), " + skipped + " skipped, " + failed + " failure(s)"
  + (PLANTS_OFF ? " (ETIUDA_PLANTS=off)" : "") + "\n");
process.stdout.write("#counts checks=" + asserted + " skipped=" + skipped + " failed=" + failed + " expected=" + EXPECTED + "\n");
process.exit(failed ? 1 : 0);
