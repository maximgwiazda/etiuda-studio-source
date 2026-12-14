"use strict";
/* START ON SIGNING IN, LINUX: one XDG autostart file, named for the program and nothing else's. Every input is injectable
   (platform, env, home, fs), so a test points XDG_CONFIG_HOME at a scratch folder. Off Linux nothing is read or written.
   The program is the AppImage when APPIMAGE names it, otherwise the running executable; the --hidden start is the one Windows writes. */
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const AUTOSTART_FILE = "etiuda-studio.desktop";
function autostartParts(opts) {
  const o = opts || {};
  const env = o.env || process.env;
  const x = env.XDG_CONFIG_HOME;
  const base = x && path.isAbsolute(x) ? x : path.join(o.home || os.homedir(), ".config");
  const exe = env.APPIMAGE || o.execPath || process.execPath; /* plant:autostart-appimage */
  const args = Array.isArray(o.args) ? o.args : ["--hidden"];
  return { dir: path.join(base, "autostart"), fileName: AUTOSTART_FILE, exe, args, name: o.name || "Etiuda Studio", fsys: o.fs || fs };
}
/* One Exec argument as the desktop-entry rules read it: quoted when it holds anything but plain characters, with the four
   characters that stay special inside quotes escaped, and a percent doubled so no field code is read in a path. */
function execArg(a) {
  const s = String(a);
  if (/[\r\n]/.test(s)) throw new Error("autostart: a line break in the program's path");
  const pct = s.replace(/%/g, "%%");
  return /^[A-Za-z0-9_\-.\/:@+,=%]+$/.test(pct) ? pct : '"' + pct.replace(/(["`$\\])/g, (m) => (m === "\\" ? "\\\\\\\\" : "\\" + m)) + '"';
}
function autostartExec(exe, args) {
  return [exe].concat(args).map(execArg).join(" ");
}
function buildAutostartFile(parts) {
  return "[Desktop Entry]\nType=Application\nName=" + parts.name + "\nExec=" + autostartExec(parts.exe, parts.args)
    + "\nX-GNOME-Autostart-enabled=true\n";
}
/** Write (on) or remove (off) this program's autostart file. Returns the file's path, or null off Linux. */
function setLinuxAutostart(on, opts) {
  if (((opts && opts.platform) || process.platform) !== "linux") return null; /* plant:autostart-platform */
  const p = autostartParts(opts);
  const file = path.join(p.dir, p.fileName);
  if (on) {
    p.fsys.mkdirSync(p.dir, { recursive: true });
    p.fsys.writeFileSync(file, buildAutostartFile(p), "utf8"); /* plant:autostart-write */
  } else {
    try { p.fsys.unlinkSync(file); } catch (err) { if (!err || err.code !== "ENOENT") throw err; } /* plant:autostart-remove */
  }
  return file;
}
/** On while the file exists and its Exec line starts this program the way it is started now. */
function linuxAutostartOn(opts) {
  if (((opts && opts.platform) || process.platform) !== "linux") return false;
  const p = autostartParts(opts);
  let text = "";
  try { text = String(p.fsys.readFileSync(path.join(p.dir, p.fileName), "utf8")); } catch { return false; }
  return text.split(/\r?\n/).indexOf("Exec=" + autostartExec(p.exe, p.args)) >= 0; /* plant:autostart-state */
}

module.exports = { AUTOSTART_FILE, buildAutostartFile, setLinuxAutostart, linuxAutostartOn };
