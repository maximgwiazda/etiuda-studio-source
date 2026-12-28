/* STUDIO'S HALF OF THE ENGINE'S INSTALLER MENDS (engine 22d3af9c), held without makensis or a window: electron-builder.js,
 * shell/main.js, packaging/installer-pages.nsh and packaging/installer/allusers-folder.nsh, read as text, and the pieces that run
 * replayed in memory or over a temporary folder. The swap, the stage's judge and the walks are the pinned engine's own NSIS, cut
 * into engine/pinned/.installer-hooks.nsh; the engine's tests/installer-mends.mjs replays them. What this leg holds is what Studio
 * must carry for them: the list they read, the words they say, the start that clears the copy set aside, and Studio's own copies.
 *
 *   node tests/studio-installer-mends.mjs     no fixtures, nothing installed or run; exit code is the number of failed checks
 *
 *   sm1 THE INSTALL'S OWN LIST (etiuda-files.ini), which the pinned installer reads from engine 22d3af9c on
 *       a  electron-builder.js writes it after packing and again after signing, Windows only, exactly where the pinned installer
 *          reads it, and what it writes is whole by the pinned engine's own model
 *       b  installList, sliced and run over temporary folders: the pinned writer's list; a pin whose installer reads the list with
 *          no writer fetched refuses the build; a pin that predates the list writes nothing; another platform writes nothing
 *       c  the module list fetches the writer wherever the pinned installer reads the list, and the package leaves it out
 *   sm2 THE COPY SET ASIDE GOES ONCE THE NEW COPY HAS STARTED
 *       a  setAsideDrop, sliced out of shell/main.js and run over a folder in memory: its list's files and the folders they empty
 *          go; a person's file and a junction stay; a folder without the program is not ours
 *       b  it runs once the window is made, after ten seconds, packaged on Windows alone, walked with original-fs
 *       c  it is the pinned engine's byte for byte wherever the pin's shell/main.js carries it
 *   sm3 THE WORDS THE PINNED INSTALLER SAYS: every etiuda* language string the cut or Studio's include names is defined in Polish
 *       and in English for the installer pass, and the two new ones are the copywriter's words, with Etiuda Studio for the program
 *   sm4 AN ALL-USERS INSTALL STARTED ELEVATED
 *       a  Studio's own copy of etiudaOldUserCopy (compiled only while the cut lacks one) leaves the per-user copy to its own
 *          uninstaller at that account's next sign-in, /currentuser /S /KEEP_APP_DATA, and runs nothing of that account's
 *       b  Studio's uninstaller run silent keeps the person's data: only the page's box removes it
 *   sm5 THE ALL-USERS FOLDER WARNING resolves ".." before it trusts a Program Files prefix
 *   sm6 THE ACCOUNT TEST OF tools/patch-nsis.cjs FIX 5 RUNS: its whoami | findstr line, through cmd.exe as nsExec passes it, hands
 *       whoami's output to findstr (Windows alone, else not run)
 *   sm7 ONE SETUP AT A TIME writes the failure log through the pinned etiudaFailLog macro on refusal, never a copy of its body; a cut without the macro reads red
 *   sm8 A RUN NSIS ITSELF ENDS IS CAUGHT by the pin's catch-all (the engine's installer-mends im18), in Studio's installer too:
 *       .onInstFailed and etiudaUserAbort, compiled once, by the pin's customHeader in the installer pass, Cancel chained to etiudaUserAbort,
 *       28 boxed, Cancel (29, the person's choice) boxed nowhere, nor by the outer copy (tools/patch-nsis.cjs fix 1, applied to a copy),
 *       and the codes 28 and 29 used nowhere else and listed in docs/silent-install.md
 *   sm9 EACH PICTURE IS A STILL, shown by NSIS itself (the engine's installer-mends im20): electron-builder.js names the sidebar and
 *       header bitmaps, and neither Studio's include nor the cut starts a timer or loads a picture by hand
 *   sm10 THE PATCHED TEMPLATE'S cmd.exe LINE CARRIES /D, so an account's own AutoRun command never runs with administrator rights
 *       (the engine's installer-mends im22), and the tool takes either earlier form of it to the current one, once
 *   sm11 THE SETUP LEAVES NO COPY OF ITSELF in the person's folder (im24): the patched template has no such step
 *   sm12 ONE SETUP AT A TIME ON THE WHOLE COMPUTER (im25): the mutex is Global\, and another account's refusal reads as running
 *   sm13 A CUT OF AN ENGINE SCRIPT WITH NOTHING TO CLEAN AFTER THE SETUP'S COPY is taken (src/engine.mjs installerHooksFrom)
 *   sm14 THE PIN'S HOOKS CARRY THE SAME MENDS into Studio's installer: a code of its own for a copy open in another person's session,
 *       listed in docs/silent-install.md, /D on every cmd.exe line, the account named as Windows gives it, the filter made at each look, nothing cleaned after a copy
 * Each check is followed by its controls: one deciding line changed in memory, which must read red alone. */
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(import.meta.url);
let failed = 0, asserted = 0;
function check(ok, line, detail) {
  asserted++;
  if (ok) console.log("  ok   " + line);
  else { failed++; console.log("  FAIL " + line + (detail ? "\n       " + detail : "")); }
}
const read = rel => { try { return fs.readFileSync(path.join(ROOT, rel), "utf8").replace(/\r\n/g, "\n"); } catch (e) { return ""; } };
const CFG = read("electron-builder.js"), MAIN = read("shell/main.js"), PAGES = read("packaging/installer-pages.nsh");
const FOLDER = read("packaging/installer/allusers-folder.nsh"), MODULES = read("tools/engine-modules.txt");
const CUT = read("engine/pinned/.installer-hooks.nsh"), PIN_MAIN = read("engine/pinned/shell/main.js");
const PIN_WRITER = path.join(ROOT, "engine", "pinned", "shell", "install-files.cjs");
const LIST = "etiuda-files.ini";
const readsList = cut => String(cut).indexOf(LIST) > -1;

const macro = (text, name) => (new RegExp("\\n!macro " + name + "(?: [^\\n]*)?\\n([\\s\\S]*?)\\n!macroend").exec("\n" + text) || [])[1] || "";
const code = text => String(text).split("\n").map(l => l.trim()).filter(l => l && !/^[#;]/.test(l));
const lab = fs.mkdtempSync(path.join(os.tmpdir(), "studio-installer-mends-"));
let labN = 0;
const freshDir = () => { const d = path.join(lab, String(labN++)); fs.mkdirSync(d, { recursive: true }); return d; };
/* A small packed folder: the program, a resource and a locale. */
const packed = () => {
  const d = freshDir();
  fs.mkdirSync(path.join(d, "resources")); fs.mkdirSync(path.join(d, "locales"));
  fs.writeFileSync(path.join(d, "Etiuda Studio.exe"), Buffer.alloc(40, 1));
  fs.writeFileSync(path.join(d, "resources", "app.asar"), Buffer.alloc(25, 2));
  fs.writeFileSync(path.join(d, "locales", "pl.pak"), Buffer.alloc(7, 3));
  return d;
};
/* The pinned model, where the pin carries it; otherwise none, and a list is then judged by its own count line alone. */
let MODEL = null;
try { if (fs.existsSync(PIN_WRITER)) MODEL = require(PIN_WRITER); } catch (e) { MODEL = null; }
const sizeIn = root => rel => { try { return fs.statSync(path.join(root, ...rel.split("\\"))).size; } catch (e) { return null; } };

try {
  /* ---- sm1a: the hooks, as electron-builder calls them ---- */
  const hooked = cfgText => /\n\s*afterPack: async context => installList\(context\),\n/.test(cfgText)
    && /\n\s*afterSign: async context => installList\(context\),\n/.test(cfgText);
  let ran = { ok: false };
  try {
    const cfg = require(path.join(ROOT, "electron-builder.js"));
    const linux = packed(), win = packed(), win2 = packed();
    await cfg.afterPack({ electronPlatformName: "linux", appOutDir: linux });
    await cfg.afterPack({ electronPlatformName: "win32", appOutDir: win });
    await cfg.afterSign({ electronPlatformName: "win32", appOutDir: win2 });
    const wrote = d => fs.existsSync(path.join(d, LIST));
    const whole = d => !wrote(d) || (MODEL ? MODEL.stageProblems(fs.readFileSync(path.join(d, LIST), "utf8"), sizeIn(d)).length === 0 : false);
    const want = readsList(CUT);
    ran = { ok: !wrote(linux) && wrote(win) === want && wrote(win2) === want && whole(win) && whole(win2), linux: wrote(linux),
      afterPack: wrote(win), afterSign: wrote(win2), want, whole: whole(win) && whole(win2) };
  } catch (e) { ran = { ok: false, why: e.message }; }
  check(hooked(CFG) && ran.ok, "sm1a electron-builder.js writes " + LIST + " after packing and again after signing, Windows only, wherever"
    + " the pinned installer reads it (" + (readsList(CUT) ? "this pin does, and the list is whole by the pin's own model" : "this pin"
    + " predates it, so nothing is written") + ")", JSON.stringify(ran));
  check(!hooked(CFG.replace(/\n\s*afterSign: async context => installList\(context\),\n/, "\n")),
    "sm1a control: the list written before signing alone, its sizes then stale once the program is signed, reads red");

  /* ---- sm1b: installList itself, over temporary folders ---- */
  const sliceList = cfgText => (/\nfunction installList\(context, pinned\) \{\n[\s\S]*?\n\}\n/.exec(cfgText) || [""])[0];
  const lists = cfgText => {
    const src = sliceList(cfgText);
    if (!src) return { ok: false, why: "no installList" };
    const name = (/\nconst LIST_NAME = "([^"]+)";\n/.exec(cfgText) || [])[1];
    if (name !== LIST) return { ok: false, why: "LIST_NAME is " + JSON.stringify(name) };
    const installList = new Function("fs", "path", "require", "__dirname", "LIST_NAME", src + "\nreturn installList;")(fs, path, require, ROOT, name);
    const pinned = (writer, cutText) => {
      const d = freshDir();
      fs.mkdirSync(path.join(d, "shell"));
      if (writer) fs.writeFileSync(path.join(d, "shell", "install-files.cjs"), writer);
      fs.writeFileSync(path.join(d, ".installer-hooks.nsh"), cutText);
      return d;
    };
    const STAND_IN = "module.exports = { writeManifest: root => { require('node:fs').writeFileSync(require('node:path').join(root, '"
      + LIST + "'), 'count=3\\r\\n'); return 3; } };\n";
    const out = {};
    const a = packed();
    out.writer = installList({ electronPlatformName: "win32", appOutDir: a }, pinned(STAND_IN, "!define ETIUDA_FILES \"" + LIST + "\"\n")) === 3
      && fs.readFileSync(path.join(a, LIST), "utf8") === "count=3\r\n";
    if (MODEL) {
      const r = packed();
      installList({ electronPlatformName: "win32", appOutDir: r }, path.join(ROOT, "engine", "pinned"));
      const text = fs.readFileSync(path.join(r, LIST), "utf8");
      fs.unlinkSync(path.join(r, "locales", "pl.pak"));
      out.real = MODEL.stageProblems(text, sizeIn(r)).length === 1;
    } else out.real = true;
    const b = packed();
    try { installList({ electronPlatformName: "win32", appOutDir: b }, pinned("", "  !define ETIUDA_FILES \"" + LIST + "\"\n")); out.refused = false; }
    catch (e) { out.refused = /tools\/engine-modules\.txt/.test(e.message) && !fs.existsSync(path.join(b, LIST)); }
    const c = packed();
    out.predates = !installList({ electronPlatformName: "win32", appOutDir: c }, pinned("", "!define ETIUDA_ASIDE_SUFFIX \".setup-previous\"\n"))
      && !fs.existsSync(path.join(c, LIST));
    const e = packed();
    out.linux = !installList({ electronPlatformName: "linux", appOutDir: e }, pinned(STAND_IN, LIST)) && !fs.existsSync(path.join(e, LIST));
    return { ok: out.writer && out.real && out.refused && out.predates && out.linux, ...out };
  };
  /* A throw where none is wanted reads as a case that did not hold, never as the leg's end. */
  const listsOr = cfgText => { try { return lists(cfgText); } catch (e) { return { ok: false, why: e.message }; } };
  const l1 = listsOr(CFG);
  check(l1.ok, "sm1b installList writes the pinned writer's list" + (MODEL ? " (this pin's own, whose model then misses a file taken out)" : "")
    + "; a pin whose installer reads the list with no writer fetched refuses the build, naming the module list; a pin that predates the"
    + " list, or another platform, writes nothing", JSON.stringify(l1));
  check(!listsOr(CFG.replace(/throw new Error\(LIST_NAME \+ ": the pinned installer reads it/, "return \"\"; if (false) throw new Error(LIST_NAME + \": the pinned installer reads it")).ok,
    "sm1b control: a pin whose installer reads the list, built with no list, as every update would then be refused as short, reads red");
  check(!listsOr(CFG.replace("  if (context.electronPlatformName !== \"win32\") return \"\";\n", "")).ok,
    "sm1b control: the list written into a Linux package reads red");

  /* ---- sm1c: the writer is fetched wherever the pinned installer reads the list, and never shipped ---- */
  const fetchedAndKept = (cut, modules, cfgText) => {
    const listed = modules.split("\n").map(l => l.trim()).indexOf("shell/install-files.cjs") > -1;
    const out = /\n\s*"!engine\/pinned\/shell\/install-files\.cjs",\n/.test(cfgText);
    return { ok: (!readsList(cut) || listed) && out, listed, out };
  };
  const f1 = fetchedAndKept(CUT, MODULES, CFG);
  check(f1.ok, "sm1c tools/engine-modules.txt fetches shell/install-files.cjs wherever the pinned installer reads " + LIST + " ("
    + (readsList(CUT) ? "this pin does" : "this pin does not, so the line joins the list with the pin that does") + "), and the package"
    + " leaves the build's writer out of the asar", JSON.stringify(f1));
  check(!fetchedAndKept("Var etiudaWalkIni\n!define ETIUDA_FILES \"" + LIST + "\"\n", MODULES.split("shell/install-files.cjs").join("# gone"), CFG).ok,
    "sm1c control: a pin whose installer reads the list, with the writer not fetched, reads red");
  check(!fetchedAndKept(CUT, MODULES, CFG.replace(/\n\s*"!engine\/pinned\/shell\/install-files\.cjs",/, "")).ok,
    "sm1c control: the writer packed into the asar a customer installs reads red");

  /* ---- sm2: the copy set aside, dropped by its list once Studio has started ---- */
  const sliceDrop = main => (/\nasync function setAsideDrop\(fsp, join, aside, own, exe\) \{\n[\s\S]*?\n\}\n/.exec(main) || [""])[0];
  function memFs(files, dirs, links) {
    const W = path.win32, fail = () => Promise.reject(Object.assign(new Error("ENOENT"), { code: "ENOENT" }));
    const thru = p => { for (const [l, t] of links) if (p.startsWith(l + "\\")) return t + p.slice(l.length); return p; };
    const under = q => [...dirs, ...files.keys(), ...links.keys()].filter(x => W.dirname(x) === q);
    return {
      lstat: async p => { if (links.has(p)) return { isDirectory: () => false, isSymbolicLink: () => true }; const q = thru(p);
        if (dirs.has(q)) return { isDirectory: () => true, isSymbolicLink: () => false };
        if (files.has(q)) return { isDirectory: () => false, isSymbolicLink: () => false }; return fail(); },
      readFile: async p => { const q = thru(p); return files.has(q) ? files.get(q) : fail(); },
      readdir: async p => { const q = links.has(p) ? links.get(p) : thru(p); if (!dirs.has(q)) return fail(); return under(q).map(x => W.basename(x)); },
      unlink: async p => { const q = thru(p); if (!files.has(q)) return fail(); files.delete(q); },
      rmdir: async p => { const q = thru(p); if (!dirs.has(q) || under(q).length) return fail(); dirs.delete(q); },
    };
  }
  const ini = (files, dirs, extra) => ["[files]", ...Object.entries(files).map(([k, v]) => k + "=" + v), ...(extra || []), "[dirs]",
    ...dirs.map(d => d + "=1"), "[list]", ...Object.keys(files).map((k, i) => i + "=" + k), "[end]", "count=" + Object.keys(files).length, ""].join("\r\n");
  const EXE = "Etiuda Studio.exe", A = "C:\\S.setup-previous", O = "C:\\S";
  const OLD_LIST = ini({ [EXE]: 9, "resources\\app.asar": 5, "locales\\pl.pak": 2, "kit\\a.dll": 4 }, ["kit", "locales", "resources"],
    ["Uninstall Etiuda Studio.exe=installer", LIST + "=installer"]);
  const NEW_LIST = ini({ [EXE]: 10, "resources\\app.asar": 6, "locales\\pl.pak": 3, "collide.txt": 7 }, ["locales", "resources"]);
  const drops = async main => {
    const src = sliceDrop(main);
    if (!src) return { ok: false, why: "no setAsideDrop" };
    const drop = new Function(src + "\nreturn setAsideDrop;")();
    const W = path.win32;
    const files = new Map([[A + "\\" + EXE, ""], [A + "\\" + LIST, OLD_LIST], [A + "\\resources\\app.asar", ""], [A + "\\locales\\pl.pak", ""],
      [A + "\\collide.txt", ""], [A + "\\Uninstall Etiuda Studio.exe", ""], ["C:\\X\\a.dll", ""], [O + "\\" + LIST, NEW_LIST]]);
    const dirs = new Set([A, A + "\\resources", A + "\\locales", "C:\\X", O]);
    const links = new Map([[A + "\\kit", "C:\\X"]]);
    const said = await drop(memFs(files, dirs, links), W.join, A, O, EXE);
    const gone = [EXE, LIST, "resources\\app.asar", "locales\\pl.pak", "Uninstall Etiuda Studio.exe"].every(r => !files.has(A + "\\" + r))
      && !dirs.has(A + "\\locales") && !dirs.has(A + "\\resources");
    const kept = files.has(A + "\\collide.txt") && files.has("C:\\X\\a.dll") && links.has(A + "\\kit") && said === "kept";
    const f2 = new Map([[A + "\\" + EXE, ""], [A + "\\resources\\old.bin", ""], [A + "\\mine.txt", ""], [O + "\\" + LIST, NEW_LIST]]);
    const said2 = await drop(memFs(f2, new Set([A, A + "\\resources", O]), new Map()), W.join, A, O, EXE);
    const wide = said2 === "kept" && !f2.has(A + "\\" + EXE) && !f2.has(A + "\\resources\\old.bin") && f2.has(A + "\\mine.txt");
    const f3 = new Map([[A + "\\mine.txt", ""], [O + "\\" + LIST, NEW_LIST]]);
    const said3 = await drop(memFs(f3, new Set([A, O]), new Map()), W.join, A, O, EXE);
    const notOurs = said3 === "none" && f3.has(A + "\\mine.txt");
    const f4 = new Map([[A + "\\" + EXE, ""], [A + "\\" + LIST, OLD_LIST]]);
    const said4 = await drop(memFs(f4, new Set([A, O]), new Map()), W.join, A, O, EXE);
    return { ok: gone && kept && wide && notOurs && said4 === "gone", gone, kept, wide, notOurs, all: said4 };
  };
  const d1 = await drops(MAIN).catch(e => ({ ok: false, why: e.message }));
  check(d1.ok, "sm2a Studio's start drops the copy set aside by its own list, or the newer list with resources and locales whole: listed"
    + " files and the folders they empty go, a person's file and a junction (its target untouched) stay, and a folder without the"
    + " program is not ours", JSON.stringify(d1));
  const d2 = await drops(MAIN.replace(" || !(await fsp.lstat(join(aside, exe)).catch(() => null))) return \"none\";", ") return \"none\";")).catch(() => ({ ok: false }));
  check(!d2.ok, "sm2a control: a folder of that name without the program taken as ours reads red");
  const d3 = await drops(MAIN.replace("else if (listed.files.has(key) || whole(key)) await fsp.unlink(p)", "else await fsp.unlink(p)")).catch(() => ({ ok: false }));
  check(!d3.ok, "sm2a control: every file in the copy set aside deleted, a sweep, reads red");

  const armed = main => /\n\s*const win = createWindow\(\);\n\s*const asideAt = app\.isPackaged \? setTimeout\(dropSetAside, 10000\) : null;[^\n]*\n\s*if \(asideAt && asideAt\.unref\) asideAt\.unref\(\);\n/.test(main)
    && /\nfunction dropSetAside\(\) \{\n\s*if \(process\.platform !== "win32" \|\| !app\.isPackaged\) return;\n\s*const own = path\.dirname\(process\.execPath\);\n(?:\s*\/\*[\s\S]*?\*\/\n)?\s*let ofs = fs;\n\s*try \{ ofs = require\("original-fs"\); \} catch \{ ofs = fs; \}\n\s*setAsideDrop\(ofs\.promises, path\.join, own \+ "\.setup-previous", own, path\.basename\(process\.execPath\)\)\.catch\(\(\) => \{\}\);\n\}\n/.test(main);
  check(armed(MAIN), "sm2b it runs ten seconds after the window is made, packaged on Windows alone, over <folder>.setup-previous beside"
    + " the running program, walked with original-fs, which sees resources\\app.asar as the file it is, and a failure is silent");
  check(!armed(MAIN.replace("if (process.platform !== \"win32\" || !app.isPackaged) return;", "if (process.platform !== \"win32\") return;")),
    "sm2b control: a run from the tree, beside the developer's own checkout, dropping a folder there reads red");
  check(!armed(MAIN.replace("setAsideDrop(ofs.promises, path.join", "setAsideDrop(fs.promises, path.join")),
    "sm2b control: the walk with Electron's node:fs, which reads app.asar as a folder and never unlinks it, keeping the copy aside for good, reads red");

  const heldToPin = (studio, pinned) => !pinned ? { ok: !!studio, held: false } : { ok: studio === pinned, held: true };
  const h1 = heldToPin(sliceDrop(MAIN), sliceDrop(PIN_MAIN));
  check(h1.ok, "sm2c setAsideDrop is the pinned engine's byte for byte wherever the pin's shell/main.js carries it ("
    + (h1.held ? "this pin does" : "this pin predates it, so Studio's stands alone until it does") + ")", JSON.stringify(h1));
  const one = sliceDrop(MAIN).replace("return \"none\";", "return \"nonE\";");
  check(!heldToPin(sliceDrop(MAIN), one).ok, "sm2c control: a pinned function one character apart reads red");

  /* ---- sm3: the words ---- */
  const langOf = nsh => (/\n!macro etiudaLang ID\n([\s\S]*?)\n!macroend/.exec("\n" + nsh) || [])[1] || "";
  const defined = (nsh, branch) => {
    const lang = langOf(nsh), pl = lang.indexOf("!if ${ID} == 1045"), other = lang.indexOf("\n  !else\n", pl);
    const part = branch === "pl" ? lang.slice(pl, other) : lang.slice(other);
    const names = new Map();
    let guard = "";
    for (const raw of part.split("\n")) {
      const l = raw.trim();
      if (/^!ifndef BUILD_UNINSTALLER$/.test(l)) guard = "installer";
      else if (/^!ifdef BUILD_UNINSTALLER$/.test(l)) guard = "uninstaller";
      else if (/^!endif$/.test(l)) guard = "";
      const m = /^LangString (\w+) \$\{ID\} "([^"\n]*)"(.*)$/.exec(l);
      if (m && guard !== "uninstaller") names.set(m[1], { text: m[2], tail: m[3].trim() });
    }
    return names;
  };
  const named = text => [...new Set((String(text).match(/\$\((etiuda\w+)\)/g) || []).map(s => s.slice(2, -1)))];
  /* The copywriter's words, with Etiuda Studio for the program; the Polish puts „program” before the name, so it takes no
     ending. */
  const WORDS_TAIL = "; the copywriter's words";
  const NEW_WORDS = {
    etiudaOldCopyGoes: {
      pl: "Program Etiuda Studio jest zainstalowany dla wszystkich użytkowników. Wcześniejsza kopia tylko dla tego konta zostanie usunięta przy jego następnym logowaniu do Windows; dane konta zostają.",
      en: "Etiuda Studio is installed for all users. The copy installed earlier for this account alone is removed at its next Windows sign-in; the account's data stays." },
    etiudaFolderNotOurs: {
      pl: "Nie zainstalowano programu Etiuda Studio: w folderze $etiudaBase są już inne pliki. Program instaluje się tylko w pustym folderze albo w miejsce swojej wcześniejszej kopii, więc wystarczy uruchomić instalator ponownie i wybrać inny folder.",
      en: "Etiuda Studio was not installed: $etiudaBase already holds other files. It installs only into an empty folder or over an earlier copy of itself, so run the installer again and choose another folder." },
  };
  const says = (nsh, cut) => {
    const pl = defined(nsh, "pl"), en = defined(nsh, "en");
    const wanted = [...new Set(named(cut).concat(named(nsh)).concat(Object.keys(NEW_WORDS)))];
    const missing = wanted.filter(n => !pl.has(n) || !en.has(n));
    const wrong = Object.entries(NEW_WORDS).filter(([n, w]) => !pl.has(n) || !en.has(n) || pl.get(n).text !== w.pl || en.get(n).text !== w.en
      || pl.get(n).tail !== WORDS_TAIL || en.get(n).tail !== WORDS_TAIL).map(([n]) => n);
    return { ok: !missing.length && !wrong.length, missing, wrong, wanted: wanted.length };
  };
  const s1 = says(PAGES, CUT);
  check(s1.ok, "sm3a every etiuda* language string the pinned cut or Studio's include names is defined in Polish and in English for the"
    + " installer pass, and etiudaOldCopyGoes and etiudaFolderNotOurs are the copywriter's words with Etiuda Studio for the program, each marked as hers",
    JSON.stringify(s1));
  check(!says(PAGES.replace(/\n\s*LangString etiudaFolderNotOurs \$\{ID\} "Nie zainstalowano[^\n]*/, ""), CUT).ok,
    "sm3a control: the Polish refusal gone, makensis then failing on a pin that names it, reads red");
  check(!says(PAGES.split("Etiuda Studio was not installed").join("Etiuda was not installed"), CUT).ok,
    "sm3a control: the desk's sentence in place of Studio's reads red");
  check(!says(PAGES, CUT + "\n    MessageBox MB_OK \"$(etiudaSomethingNew)\"\n").ok,
    "sm3a control: a pin naming a string Studio does not define reads red");

  /* ---- sm4a: Studio's own copy of etiudaOldUserCopy ---- */
  const RUNONCE = "WriteRegStr HKCU \"Software\\Microsoft\\Windows\\CurrentVersion\\RunOnce\" \"${APP_ID}.per-user-copy\" \"$R9 /currentuser /S /KEEP_APP_DATA\"";
  const leftToItsOwner = nsh => {
    const m = code(macro(nsh, "etiudaOldUserCopy"));
    const rest = m.slice(m.lastIndexOf("${Else}"));
    const cond = rest.indexOf("${If} $R9 != \"\""), w = rest.indexOf(RUNONCE);
    const said = rest.indexOf("StrCpy $etiudaFinishText \"$(etiudaOldCopyGoes)\"");
    const runsNothing = rest.length > 0 && !rest.some(l => /uninstallOldVersion|ExecWait|\bExec\b|ExecShell|nsExec/.test(l));
    return { ok: m.length > 0 && cond > -1 && w > cond && said > cond && runsNothing, cond, w, said, runsNothing };
  };
  const o1 = leftToItsOwner(PAGES);
  check(o1.ok, "sm4a Studio's own etiudaOldUserCopy, started elevated, leaves the per-user copy HKCU names to its own uninstaller at that"
    + " account's next sign-in (HKCU RunOnce, /currentuser /S /KEEP_APP_DATA), runs nothing of that account's, and the finish page says so",
    JSON.stringify(o1));
  check(!leftToItsOwner(PAGES.replace(/\n\s*WriteRegStr HKCU "Software\\Microsoft\\Windows\\CurrentVersion\\RunOnce"[^\n]*/, "")).ok,
    "sm4a control: the copy left registered with nothing to remove it, as before, reads red");
  check(!leftToItsOwner(PAGES.replace("$R9 /currentuser /S /KEEP_APP_DATA", "$R9 /S /KEEP_APP_DATA")).ok,
    "sm4a control: the line without /currentuser, which beside the new all-users copy takes the all-users branch and asks to elevate, reads red");

  /* ---- sm4b: the silent uninstall keeps the data ---- */
  const keeps = nsh => {
    const init = code(macro(nsh, "customUnInit")), sec = code(macro(nsh, "studioRemoveUserDataSection"));
    /* The box's "1", and --delete-app-data's in customUnInit, which a silent run without it never reaches. */
    const ones = (nsh.match(/StrCpy \$UnRemoveData "1"/g) || []).length - (macro(nsh, "customUnInit").split("StrCpy $UnRemoveData \"1\"").length === 2 ? 1 : 0);
    const box = /\n\s*SendMessage \$UnRemoveCheckbox 0x00F0 0 0 \$0 # BM_GETCHECK\n\s*\$\{If\} \$0 == 1\n\s*StrCpy \$UnRemoveData "1"\n/.test(nsh);
    return { ok: init.indexOf("StrCpy $UnRemoveData \"0\"") > -1 && ones === 1 && box && sec.indexOf("${If} $UnRemoveData == \"1\"") > -1, ones, box };
  };
  const k1 = keeps(PAGES);
  check(k1.ok, "sm4b Studio's uninstaller run silent, as the sign-in's line runs it, keeps the person's data: the data step runs only on"
    + " the page's box, never by default", JSON.stringify(k1));
  check(!keeps(PAGES.replace("StrCpy $UnRemoveData \"0\"", "StrCpy $UnRemoveData \"1\"")).ok,
    "sm4b control: the data removed by default, a silent uninstall then taking it, reads red");

  /* ---- sm5: ".." resolved before the Program Files prefix ---- */
  /* The reading is etiudaFolderJudge, which the page calls once the product's name is on the path and a silent run calls with its
     folder (allusers-folder af8). */
  const resolvesFirst = text => {
    const leave = code((/Function etiudaFolderLeave\n([\s\S]*?)FunctionEnd/.exec(text) || [])[1] || "");
    const judge = code((/Function etiudaFolderJudge\n([\s\S]*?)FunctionEnd/.exec(text) || [])[1] || "");
    const full = judge.indexOf("System::Call 'kernel32::GetFullPathNameW(w r0, i ${NSIS_MAX_STRLEN}, w .r1, i 0) i .r2'");
    const take = judge.indexOf("StrCpy $0 $1", full), prefix = judge.indexOf("StrLen $3 $PROGRAMFILES64");
    const guard = full > -1 && judge[full + 1] === "${If} $2 > 0" && judge[full + 2] === "${AndIf} $2 < ${NSIS_MAX_STRLEN}" && judge[full + 3] === "StrCpy $0 $1";
    const named = leave.indexOf("StrCpy $0 \"$0\\${APP_FILENAME}\""), call = leave.indexOf("Call etiudaFolderJudge");
    return { ok: call > named && named > -1 && judge[0] === "Exch $0" && guard && take > full && prefix > take, full, take, prefix, guard, call };
  };
  const pf = "C:\\Program Files", given = "C:\\Program Files\\..\\Users\\Public\\Etiuda Studio", resolved = path.win32.resolve(given);
  const why = given.startsWith(pf + "\\") && !resolved.startsWith(pf + "\\");
  const r5 = resolvesFirst(FOLDER);
  check(r5.ok && why, "sm5a the all-users folder warning resolves the path as Windows will (GetFullPathNameW) before the Program Files"
    + " prefix is trusted: " + JSON.stringify(given) + " resolves to " + JSON.stringify(resolved) + ", outside it", JSON.stringify(r5));
  check(!resolvesFirst(FOLDER.replace(/\n\s*System::Call 'kernel32::GetFullPathNameW[^\n]*/, "")).ok,
    "sm5a control: the raw string's prefix trusted again reads red");
} catch (e) {
  check(false, "the leg ran to its end", e && e.stack || String(e));
} finally {
  fs.rmSync(lab, { recursive: true, force: true });
}

/* ---- sm6: tools/patch-nsis.cjs fix 5's account test, run as nsExec runs it (the engine's installer-mends im10) ----
   With this account's own SID in the system account's place the line finds it, and S-9-9-9 not, which tells a whoami that ran from
   a line cmd.exe could not parse: it strips the first and last quote after /C, so the line needs one more pair around the rest. */
let notRun = 0;
const SYS = path.join(process.env.SystemRoot || "C:\\Windows", "System32");
const PATCH = read("tools/patch-nsis.cjs");
const whoamiOf = text => {
  const src = String(text).split("\n").find(l => l.indexOf("whoami.exe") > -1 && /^\s*"/.test(l)) || "";
  let s = ""; try { s = JSON.parse(src.trim().replace(/\s*\/\*[^*]*\*\/$/, "").replace(/,$/, "")); } catch (e) { s = ""; }
  return (/^\s*nsExec::Exec `(.*)`$/.exec(s) || [])[1] || "";
};
const viaCmd = line => {
  const full = line.split("$SYSDIR").join(SYS), exe = full.slice(1, full.indexOf("\"", 1)), rest = full.slice(full.indexOf("\"", 1) + 2);
  const r = spawnSync(exe, [rest], { windowsVerbatimArguments: true, encoding: "utf8", windowsHide: true, timeout: 30000 });
  return { exit: r.status, out: String(r.stdout || "") + String(r.stderr || "") };
};
const whoamiRuns = text => {
  const line = whoamiOf(text);
  if (!line || line.indexOf("S-1-5-18") < 0) return { ok: false, line };
  const me = spawnSync(path.join(SYS, "whoami.exe"), ["/user", "/FO", "CSV", "/NH"], { encoding: "utf8", windowsHide: true });
  const sid = (/"(S-1-[0-9-]+)"/.exec(String(me.stdout || "")) || [])[1] || "";
  if (!sid) return { ok: false, why: "whoami gave no SID of its own" };
  const any = viaCmd(line.split("S-1-5-18").join(sid)), none = viaCmd(line.split("S-1-5-18").join("S-9-9-9"));
  return { ok: any.exit === 0 && none.exit === 1, any: any.exit, none: none.exit, said: any.out.trim().slice(0, 80) };
};
if (process.platform !== "win32") { notRun += 2; console.log("  --   sm6 not run: cmd.exe and whoami are Windows's"); }
else {
  const w6 = whoamiRuns(PATCH);
  check(w6.ok, "sm6 tools/patch-nsis.cjs fix 5's account test, run through cmd.exe as nsExec passes it, hands whoami's SID to findstr:"
    + " this account's SID put in the system account's place is found, and one nobody holds is not", JSON.stringify(w6));
  const bare = PATCH.replace(/(nsExec::Exec `\\"\$SYSDIR\\\\cmd\.exe\\" \/D \/C )\\"(\\"\$SYSDIR\\\\whoami\.exe[^`]*)\\"`/, "$1$2`");
  check(bare !== PATCH && !whoamiRuns(bare).ok, "sm6 control: the line without the outer pair of quotes cmd.exe takes away reads red");
}

/* ---- sm7: a refused second Studio setup writes the failure log through the pinned etiudaFailLog ---- */
const oneSetupLogs = (nsh, cut) => {
  const hasLogMacro = /\n!macro etiudaFailLog CODE WHAT WIN\n[\s\S]*?FileWrite \$R0 "time:[^\n]*\n\s*FileWrite \$R0 "code:[^\n]*\n\s*FileWrite \$R0 "step:[^\n]*\n\s*FileWrite \$R0 "windows:/m.test("\n" + cut)
    && /\n!define ETIUDA_FAIL_LOG "etiuda-setup-failure\.log"\n/.test("\n" + cut);
  const incAt = nsh.indexOf('\\engine\\pinned\\.installer-hooks.nsh"');
  const oneAt = nsh.indexOf("!macro etiudaOneSetup");
  const m = code(macro(nsh, "etiudaOneSetup"));
  const loopAt = m.indexOf("${Loop}");
  const call = '!insertmacro etiudaFailLog 1618 "another Setup of this product is already running" "none"';
  const logAt = m.findIndex(l => l.replace(/\s+#.*$/, "") === call);
  const errAt = m.indexOf("SetErrorLevel 1618");
  const quitAt = m.findIndex(l => /^Quit\b/.test(l));
  /* The one other naming of the file is the uninstaller pass's, where the cut's define is not compiled, for un.etiudaLogLine (uninstaller-page uw8). */
  const unPassName = /\n!ifdef BUILD_UNINSTALLER\n[ \t]*!ifndef ETIUDA_FAIL_LOG\n[ \t]*!define ETIUDA_FAIL_LOG "etiuda-setup-failure\.log"\n[ \t]*!endif\n!endif\n/;
  const noOwnBody = !/!macro[ \t]+etiudaFailLog\b/.test(nsh) && !/etiuda-setup-failure\.log/.test(("\n" + nsh).replace(unPassName, "\n"));
  const guardedOk = logAt > -1 && m[logAt - 1] !== "!ifmacrondef etiudaFailLog";
  return {
    ok: hasLogMacro && incAt > -1 && oneAt > incAt && loopAt > -1 && logAt > loopAt && guardedOk && errAt > logAt && quitAt > errAt && noOwnBody,
    hasLogMacro, reachable: incAt > -1 && oneAt > incAt, loopAt, logAt, errAt, quitAt, noOwnBody,
  };
};
const o7 = oneSetupLogs(PAGES, CUT);
check(o7.ok, "sm7 a second Studio setup refused by etiudaOneSetup writes the failure log through the pinned etiudaFailLog"
  + " (1618, another Setup of this product is already running, none), never a copy of its body", JSON.stringify(o7));
{
  const noMacro = CUT.replace("\n!macro etiudaFailLog CODE WHAT WIN\n", "\n!macro etiudaFailLogGone CODE WHAT WIN\n");
  check(noMacro !== CUT && !oneSetupLogs(PAGES, noMacro).ok,
    "sm7 control: a pinned cut that no longer carries etiudaFailLog reads red, never a silent pass");
}
if (process.env.ETIUDA_PLANTS === "off") {
  notRun++;
  console.log("  --   sm7 control not run (ETIUDA_PLANTS=off)");
} else {
  const bare = PAGES.replace(/\n[^\n]*# plant:one-setup-log[^\n]*/, "");
  check(bare !== PAGES && !oneSetupLogs(bare, CUT).ok,
    "sm7 control: the failure log call taken out of etiudaOneSetup reads red");
}

/* ---- sm8: the pin's catch-all in Studio's installer ---- */
const SILENT_DOC = read("docs/silent-install.md");
const CATCH = { failed: { fn: ".onInstFailed", code: "28" }, cancel: { fn: "etiudaUserAbort", code: "29" } };
const catchAllOwn = (pages, doc, cut = CUT) => {
  const unplant = l => l.replace(/\s+[#;] ?plant:\S+$/, "");
  const body = macro(cut, "etiudaCatchAllFunctions");
  const fnBody = name => (new RegExp("\\n[ \\t]*Function " + name.replace(/\./g, "\\.") + "\\n([\\s\\S]*?)\\n[ \\t]*FunctionEnd").exec("\n" + body) || [])[1] || "";
  /* As the engine's installer-mends im18: the log, the stage taken back, its empty folder removed
     under the stage's guard, the box after that guard (for Cancel none at all), the code set last. */
  const shape = (ls, c, boxed) => {
    const at = x => ls.indexOf(x);
    const log = ls.findIndex(l => l.startsWith("!insertmacro etiudaFailLog " + c + " "));
    const abort = at("!insertmacro etiudaStageAbort"), guard = at("${If} $etiudaStage != \"\""), rm = at("RMDir \"$etiudaStage\"");
    const box = at("!insertmacro etiudaFailBox " + c), end = guard > -1 ? ls.indexOf("${EndIf}", guard) : -1;
    const inGuard = k => guard > -1 && k > guard && k < end;
    const boxes = ls.filter(l => /^!insertmacro etiudaFailBox\b/.test(l)).length;
    return log > -1 && abort > log && rm > abort && inGuard(rm) && (boxed ? box > end && boxes === 1 : boxes === 0)
      && ls[ls.length - 1] === "SetErrorLevel " + c && ls.filter(l => /^SetErrorLevel /.test(l)).length === 1;
  };
  const failed = code(fnBody(CATCH.failed.fn)).map(unplant), cancel = code(fnBody(CATCH.cancel.fn)).map(unplant);
  const shaped = shape(failed, "28", true) && shape(cancel, "29", false);
  /* Compiled once, by the cut's customHeader in the installer pass, and no copy of Studio's beside it. */
  const top = code(pages).map(unplant).join("\n");
  const own = !/etiudaCatchAllFunctions/.test(pages.replace(/^[ \t]*#.*$/gm, ""));
  const header = code(macro(cut, "customHeader")).join("\n");
  const compiled = /\n!ifndef BUILD_UNINSTALLER\n(?:(?!\n!ifn?def ).)*\n!ifmacrodef etiudaCatchAllFunctions\n!insertmacro etiudaCatchAllFunctions\n!endif\n/s.test("\n" + header + "\n");
  const chained = /\n!ifndef BUILD_UNINSTALLER\n!define MUI_CUSTOMFUNCTION_ABORT etiudaUserAbort\n!endif\n/.test("\n" + top + "\n");
  const defs = (text, n) => (text.match(new RegExp("^[ \\t]*Function " + n.replace(/\./g, "\\.") + "\\s*$", "gm")) || []).length;
  const all = pages + "\n" + FOLDER + "\n" + cut;
  const once = defs(all, ".onUserAbort") === 0 && defs(all, ".onInstFailed") === 1 && defs(all, "etiudaUserAbort") === 1;
  const studioCodes = new Set(((pages + "\n" + FOLDER + "\n" + cut.replace(body, "") + "\n" + read("tools/patch-nsis.cjs"))
    .match(/(?:SetErrorLevel|etiudaFailLog|etiudaFailBox) \d+|etiudaWholeCode "\d+"/g) || []).map(m => m.replace(/\D+/g, "")));
  const unique = !studioCodes.has("28") && !studioCodes.has("29") && studioCodes.size >= 8;
  const listed = ["28", "29"].every(c => new RegExp("^\\| " + c + " \\| [^|\\n]+\\| [^|\\n]+\\|$", "m").test(doc));
  return { ok: shaped && own && compiled && chained && once && unique && listed, shaped, own, compiled, chained, once, unique, listed };
};
const c8 = catchAllOwn(PAGES, SILENT_DOC);
check(c8.ok, "sm8 the pin's catch-all in Studio's installer: a section's abort ends 28 (.onInstFailed) and Cancel 29"
  + " (etiudaUserAbort, chained through MUI_CUSTOMFUNCTION_ABORT), each logged, the stage taken back and its folder"
  + " removed where empty, the code set last, 28 with the box and Cancel with none; compiled once, by the pin's"
  + " customHeader; both codes used nowhere else and listed in docs/silent-install.md", JSON.stringify(c8));
/* The outer copy as tools/patch-nsis.cjs fix 1 leaves multiUserUi.nsh, applied to a copy of node_modules' template in whichever state it is
   in: the elevated child's code read, 0 quitting, and the did-not-finish box for every other code but 0x666666 and Cancel's 29. */
const outerOf = () => {
  const outerLab = fs.mkdtempSync(path.join(os.tmpdir(), "studio-installer-mends-outer-"));
  try {
    const tool = require(path.join(ROOT, "tools", "patch-nsis.cjs")), from = tool.getPaths(ROOT), to = tool.getPaths(outerLab);
    fs.mkdirSync(path.dirname(to.multiUserUi), { recursive: true });
    fs.copyFileSync(from.multiUserUi, to.multiUserUi);
    fs.copyFileSync(from.installSection, to.installSection);
    tool.applyNsisPatches(outerLab);
    return fs.readFileSync(to.multiUserUi, "utf8").replace(/\r\n/g, "\n");
  } catch (e) { return ""; } finally { fs.rmSync(outerLab, { recursive: true, force: true }); }
};
const outerSkips = ui => /\n\$\{If\} \$1 = 1\n\$\{If\} \$2 = 0\nQuit\b[^\n]*\n\$\{ElseIf\} \$2 <> 0x666666\n\$\{AndIf\} \$2 <> 29\nMessageBox [^\n]*"\$\(etiudaSetupNotFinished\)"[^\n]*\n\$\{EndIf\}\n/
  .test("\n" + code(ui).join("\n") + "\n");
const OUTER = outerOf();
check(outerSkips(OUTER), "sm8 the outer copy of an elevated run shows its did-not-finish box for the child's code, except 0 (it quits), 0x666666"
  + " (the template's own) and 29, a Cancel the person chose", OUTER ? "" : "the patched copy could not be read");
{
  const ctl = (pages, doc, what, cut = CUT) => check((pages !== PAGES || doc !== SILENT_DOC || cut !== CUT) && !catchAllOwn(pages, doc, cut).ok, "sm8 control: " + what + " reads red");
  ctl(PAGES + "\n!macro etiudaCatchAllFunctions\n!macroend\n", SILENT_DOC, "a copy of Studio's own beside the pin's");
  ctl(PAGES, SILENT_DOC, "the catch-all never compiled", CUT.replace("    !insertmacro etiudaCatchAllFunctions\n", ""));
  ctl(PAGES.replace("!define MUI_CUSTOMFUNCTION_ABORT etiudaUserAbort", "!define MUI_CUSTOMFUNCTION_ABORT skipLicenseIfInner"), SILENT_DOC, "Cancel chained elsewhere, the catch-all left out");
  ctl(PAGES, SILENT_DOC, "the section's abort left at NSIS's own 2", CUT.replace("SetErrorLevel 28 # plant:code-inst-failed", "SetErrorLevel 2"));
  ctl(PAGES, SILENT_DOC, "Cancel showing the box",
    CUT.replace("  SetErrorLevel 29 # plant:code-user-abort\n", "  !insertmacro etiudaFailBox 29\n  SetErrorLevel 29 # plant:code-user-abort\n"));
  ctl(PAGES, SILENT_DOC.replace(/^\| 28 \|[^\n]*\n/m, ""), "28 missing from docs/silent-install.md");
  const boxed29 = OUTER.replace(/\n[ \t]*\$\{AndIf\} \$2 <> 29\r?\n/, "\n");
  check(boxed29 !== OUTER && !outerSkips(boxed29), "sm8 control: the outer copy's box shown for 29 reads red");
}

/* ---- sm9: each picture is a still, shown by NSIS itself ---- */
const stills = (pages, cfg) => {
  const named = ["installerSidebar", "uninstallerSidebar", "installerHeader"]
    .filter(k => !(cfg && cfg.nsis && cfg.nsis[k] && fs.existsSync(path.join(ROOT, cfg.directories.buildResources, cfg.nsis[k]))));
  const byHand = code(pages + "\n" + CUT + "\n" + FOLDER)
    .filter(l => /nsDialogs::CreateTimer|SetTimer|LoadImage|LoadAndSetImage|NSD_Set(Stretched)?(Image|Bitmap)|SetBrandingImage|onGUIEnd|\b0x0?172\b/i.test(l));
  return { ok: named.length === 0 && byHand.length === 0, unnamed: named, byHand: byHand.slice(0, 4) };
};
let BUILD = null;
try { BUILD = require(path.join(ROOT, "electron-builder.js")); } catch (e) { BUILD = null; }
const st = stills(PAGES, BUILD);
check(st.ok, "sm9 the sidebar and header are electron-builder's three still pictures, and no script starts a timer or loads a picture by hand",
  JSON.stringify(st));
check(!stills(PAGES + "\nnsDialogs::CreateTimer $0 33\n", BUILD).ok, "sm9 control: a script that starts a timer reads red");
check(!stills(PAGES, BUILD && { ...BUILD, nsis: { ...BUILD.nsis, installerHeader: undefined } }).ok, "sm9 control: no header picture named reads red");

/* ---- sm10 to sm13: the setup's own mends, in Studio's half (the engine's installer-mends im22, im24, im25) ---- */
const CMD_LINES = text => String(text).split("\n").filter(l => /cmd\.exe/.test(l) && /nsExec::|\bExec(?:Wait|Shell)?\b/.test(l) && !/^\s*[#;]/.test(l));
const TOOL = require(path.join(ROOT, "tools", "patch-nsis.cjs"));
/* A copy of node_modules' templates in a folder of its own, `before` run on it and the tool applied; `file` read back. */
const patchedCopy = (file, before) => {
  const copyLab = fs.mkdtempSync(path.join(os.tmpdir(), "studio-installer-mends-copy-"));
  try {
    const dir = path.dirname(TOOL.getPaths(copyLab).multiUserUi);
    fs.cpSync(path.dirname(TOOL.getPaths(ROOT).multiUserUi), dir, { recursive: true });
    TOOL.applyNsisPatches(copyLab);
    if (before) before(dir);
    const unapplied = TOOL.verifyNsisPatches(copyLab).applied, state = TOOL.applyNsisPatches(copyLab);
    return { unapplied, state, text: fs.readFileSync(path.join(dir, file), "utf8").replace(/\r\n/g, "\n") };
  } catch (e) { return { why: e.message, state: {}, text: "" }; } finally { fs.rmSync(copyLab, { recursive: true, force: true }); }
};
const swapText = (file, to) => dir => { const p = path.join(dir, file); fs.writeFileSync(p, to(fs.readFileSync(p, "utf8")), "utf8"); };
const patchNoAutoRun = patch => {
  /* The tool's earlier forms of the line (WHOAMI_WAS) are read to be replaced, never written. */
  const wrote = CMD_LINES(patch.replace(/\nconst WHOAMI_WAS = \[[\s\S]*?\];\n/, "\n"));
  return { ok: wrote.length === 1 && /cmd\.exe\\" \/D \/C /.test(wrote[0]) && CMD_LINES(PAGES + "\n" + FOLDER).length === 0, wrote: wrote.length };
};
check(patchNoAutoRun(PATCH).ok, "sm10a the one cmd.exe line the patch tool writes carries /D before /C, and Studio's own scripts have none", JSON.stringify(patchNoAutoRun(PATCH)));
{
  const p = PATCH.replace(/(\n[^\n]*cmd\.exe\\" )\/D (\/C [^\n]*plant:patch-whoami-runs)/, "$1$2");
  check(p !== PATCH && !patchNoAutoRun(p).ok, "sm10a control: /D taken out reads red");
  const forms = { first: l => l.replace("/D /C \"\"", "/C \"").replace(/""`$/, "\"`"), second: l => l.replace("/D /C ", "/C ") };
  const got = Object.entries(forms).map(([k, was]) => {
    const r = patchedCopy("assistedInstaller.nsh", swapText("assistedInstaller.nsh", t => t.replace(/nsExec::Exec `[^`]*whoami\.exe[^`]*`/, was)));
    const said = r.text.match(/nsExec::Exec `[^`]*whoami\.exe[^`]*`/g) || [];
    return { k, ok: r.unapplied === false && r.state.applied === true && said.length === 1 && /cmd\.exe" \/D \/C ""/.test(said[0]), was: r.unapplied, lines: said.length, why: r.why };
  });
  check(got.every(g => g.ok), "sm10b a template patched with either earlier form of the account test takes the current line in its place, once", JSON.stringify(got));
}
const noSetupCopy = r => {
  const c = code(r.text), copies = c.filter(l => /\$LOCALAPPDATA|\$EXEPATH|SetShellVarContext/.test(l));
  return { ok: copies.length === 0 && c.filter(l => l === "!insertmacro extractEmbeddedAppPackage").length === 1 && r.state.applied === true && r.state.setupCopyGone === true,
    copies, applied: r.state.applied, why: r.why };
};
const nc = noSetupCopy(patchedCopy("include/installer.nsh"));
check(nc.ok, "sm11 the patched template unpacks the program and copies the setup nowhere, with no switch of context left behind", JSON.stringify(nc));
{
  const COPY_LINE = "      !insertmacro copyFile \"$EXEPATH\" \"$LOCALAPPDATA\\${APP_INSTALLER_STORE_FILE}\"\n";
  const back = patchedCopy("include/installer.nsh", swapText("include/installer.nsh", t => t.replace(/(!insertmacro extractEmbeddedAppPackage\r?\n)/, "$1" + COPY_LINE)));
  check(back.unapplied === false && back.state.applied === false && !noSetupCopy(back).ok,
    "sm11 control: a template that copies the setup in a shape the tool does not know is refused, so the build stops", JSON.stringify({ was: back.unapplied, now: back.state.applied, why: back.why }));
}
const oneOnComputer = nsh => {
  const m = code(macro(nsh, "etiudaOneSetup")).map(l => l.replace(/\s+[#;] ?plant:\S+$/, ""));
  const at = m.indexOf("System::Call 'kernel32::CreateMutex(p 0, i 0, t \"Global\\${APP_GUID}.etiuda-setup\") p .r1 ?e'");
  return at > -1 && m.slice(at + 1, at + 4).join("\n") === "Pop $0\n${If} $0 = 183\n${OrIf} $0 = 5" && m.slice(at).join("\n").includes("SetErrorLevel 1618\nQuit\n${EndIf}")
    && (nsh.match(/CreateMutex/g) || []).length === 1;
};
check(oneOnComputer(PAGES), "sm12 the guard against a second Studio setup names its mutex for the whole computer, not one session, and reads another account's"
  + " refusal (error 5) as running");
check(!oneOnComputer(PAGES.replace("t \"Global\\${APP_GUID}.etiuda-setup\"", "t \"${APP_GUID}.etiuda-setup\"")), "sm12 control: a mutex of one session reads red");
check(!oneOnComputer(PAGES.replace(/\n[^\n]*# plant:one-setup-denied/, "")), "sm12 control: error 5 let through reads red");
{
  const PIN_NSH = read("engine/pinned/shell/installer.nsh");
  const { installerHooksFrom } = await import("../src/engine.mjs");
  const cutOf = src => { try { return installerHooksFrom(src, "a pin"); } catch (e) { return "refused: " + e.message; } };
  /* The engine's script with and without the clean-up of the setup's copy, whose define stood between the hooks. */
  const without = PIN_NSH.replace(/\n!searchreplace UPDATER_CACHE_DIR [\s\S]*?\n!endif\n/, "\n").split("\n").filter(l => !/UPDATER_CACHE_DIR|APP_INSTALLER_STORE_FILE/.test(l)).join("\n");
  const kept = t => /^!define ETIUDA_FILES "/m.test(t) && !/^refused/.test(t);
  check(PIN_NSH !== "" && kept(cutOf(PIN_NSH)) && kept(cutOf(without)), "sm13 the cut is taken from an engine script with or without the clean-up of the setup's copy, the lines"
    + " between its macros kept", cutOf(without).slice(0, 120));
  check(/^refused/.test(cutOf(PIN_NSH.replace(/\n!define ETIUDA_FILES "[^\n]*/, ""))), "sm13 control: a cut that lost the install's own list between the macros is refused");
}

/* ---- sm14: the pin's hooks, as Studio's installer compiles them; the engine's installer-mends im21 to im24 run them ---- */
const pinMends = (cut, doc) => {
  const m = code(macro(cut, "customCheckAppRunning")).join("\n"), row = c => (new RegExp("^\\| " + c + " \\|([^\\n]*)$", "m").exec(doc) || [])[1] || "";
  const out = {
    code: /\nSetErrorLevel 30\b[^\n]*\nQuit\n/.test(m) && /\nSetErrorLevel 31\b[^\n]*\nQuit\b/.test(m),
    listed: /another person's session/.test(row(30)) && /Retry later/.test(row(30)) && /still open/.test(row(31)) && /Retry later/.test(row(31)) && !/another person's session|still open/.test(row(1618)) && /\b1618, 30 and 31 to a\s+retry\b/.test(doc),
    autoRun: CMD_LINES(cut).length === 4 && CMD_LINES(cut).every(l => /cmd\.exe" \/D \/C /.test(l)),
    filter: /\n\$\{Do\}\nStrCpy \$R5 `\/FI "USERNAME eq \$etiudaAccount" `\n\$\{If\} \$installMode == "all"\n\$\{OrIf\} \$etiudaAccount == ""\nStrCpy \$R5 ""\n\$\{EndIf\}\nnsExec::Exec /.test(m),
    account: /GetUserNameW/.test(m) && !/%USERNAME%/.test(m) && /^Var etiudaAccount$/m.test(cut),
    noCopy: !code(cut).some(l => /UPDATER_CACHE_DIR|APP_INSTALLER_STORE_FILE/.test(l) || (/\$LOCALAPPDATA/.test(l) && !/^\s*(Push "[^"]*\\updates"|RMDir "\$LOCALAPPDATA\\\$\{APP_PACKAGE_NAME\}")$/.test(l))),
    /* The uninstaller takes the downloaded update too, unless it runs for an update; an all-users one from the person's own instance. */
    updates: /\$\{IfNot\} \$\{isUpdated\}[^\n]*\n\$\{If\} \$installMode == "all"\nPush \$R9\n!insertmacro etiudaAsUser etiudaUpdatesRun\nPop \$R9\n\$\{Else\}\n!insertmacro etiudaUpdatesClear\n/
      .test(code(macro(cut, "customUnInstall")).join("\n"))
      && code(macro(cut, "etiudaUpdatesClear")).slice(0, 2).join("\n") === "Push \"$LOCALAPPDATA\\${APP_PACKAGE_NAME}\\updates\"\nCall un.etiudaRemoveTree"
      && code(macro(cut, "etiudaUpdatesRun")).slice(0, 2).join("\n") === "SetShellVarContext current\n!insertmacro etiudaUpdatesClear",
  };
  return Object.assign({ ok: Object.values(out).every(Boolean) }, out);
};
const pm = pinMends(CUT, SILENT_DOC);
check(pm.ok, "sm14 the pin's hooks end an all-users run at a copy open in another person's session with 30, listed in docs/silent-install.md as retry"
  + " later, run no AutoRun command, name the account as Windows gives it, make the user-name filter at each look, clean after no copy of the setup and clear a downloaded update at an uninstall that is no update's", JSON.stringify(pm));
{
  const ctl = (cut, doc, what) => check((cut !== CUT || doc !== SILENT_DOC) && !pinMends(cut, doc).ok, "sm14 control: " + what + " reads red");
  ctl(CUT.replace("SetErrorLevel 30 # plant:other-person-code", "SetErrorLevel 1618"), SILENT_DOC, "another person's copy ending 1618");
  ctl(CUT.replace("SetErrorLevel 31 # plant:not-closed-code", "SetErrorLevel 1618"), SILENT_DOC, "this account's open copy ending 1618");
  ctl(CUT.replace("Push \"$LOCALAPPDATA\\${APP_PACKAGE_NAME}\\updates\"", "Push \"$LOCALAPPDATA\\${APP_PACKAGE_NAME}\""), SILENT_DOC, "the updates folder left to stand");
  ctl(CUT.replace("!insertmacro etiudaAsUser etiudaUpdatesRun", "!insertmacro etiudaUpdatesClear"), SILENT_DOC, "an all-users uninstall clearing it with administrator rights");
  ctl(CUT, SILENT_DOC.replace(/^\| 30 \|[^\n]*\n/m, ""), "30 missing from docs/silent-install.md");
  ctl(CUT.replace("cmd.exe\" /D /C ", "cmd.exe\" /C "), SILENT_DOC, "one cmd.exe line without /D");
  ctl(CUT.replace(/(\n  \$\{Do\}\n)([\s\S]*?)(\n    StrCpy \$R5 `[^\n]*\n)/, "$3$1$2\n"), SILENT_DOC, "the filter made once, before the first look");
  ctl(CUT.replace(/(taskkill\.exe" [^\n]*USERNAME eq )\$etiudaAccount/, "$1%USERNAME%"), SILENT_DOC, "one line naming the account from the environment");
}

const EXPECTED = 63 - notRun;
if (asserted !== EXPECTED) { failed++; console.log("  FAIL ran " + asserted + " checks, expected " + EXPECTED); }
console.log("\n#counts checks=" + asserted + " failed=" + failed + " notRun=" + notRun);
console.log("studio-installer-mends " + (failed ? failed + " failure(s)" : "passed " + asserted + " check(s)"));
process.exit(Math.min(failed, 63));
