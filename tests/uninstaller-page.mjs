/* THE UNINSTALLER'S "REMOVE MY DATA" PAGE: where the choice and its note stand, held without makensis or a window.
 *
 *   node tests/uninstaller-page.mjs     nothing installed or run; exit code is the number of failed checks
 *
 * THE DESK ASKS ON A PAGE OF ITS OWN, straight after Welcome (shell/installer.nsh: UninstPage custom un.RemoveDataCreate
 * un.RemoveDataLeave; nsDialogs::Create 1018; the box at 0 0, 100% by 12u, its note at 0 18u, 100% by 60u; skipped when silent).
 * Studio's uninstaller asks the same at the same stage, in its own words and with its own keep-list data step: the Welcome page
 * is the template's, its text at its normal size, and carries no control.
 *
 *   uw1 THE CHOICE IS ON A PAGE OF ITS OWN, an UninstPage custom registered after MUI_UNPAGE_WELCOME in customUnWelcomePage, made by
 *       nsDialogs (not CreateWindowEx or FindWindow), under the header "$(TurnUnWelcomeTitle)" with "$(RemoveDataCheckbox)" beneath it
 *   uw2 ITS CONTROLS STAND WHERE THE DESK'S DO: the box at 0 0 100% 12u, the note at 0 18u 100% 60u, the note at the page's full width
 *   uw3 THE WELCOME PAGE HOLDS NO CHECKBOX AND NO NOTE, and its text label is left at MUI's own size (no MapDialogRect or MoveWindow
 *       shortening it, no leave function of its own)
 *   uw3b THE PAGE IS SKIPPED WHEN SILENT: its create function aborts first when ${Silent}
 *   uw4 THE LEAVE STILL READS THE BOX BY BM_GETCHECK, and the data step's only "1" is that (the silent default stays "0", sm4b)
 *   uw5 THE DATA STEP ACTS ON THIS BUILD'S OWN FOLDER AND NO OTHER (a test build must never be able to remove a
 *       shipped Studio's data): every folder the section and its walk (studioDataClear) name is $APPDATA\${APP_PACKAGE_NAME}, which
 *       electron-builder sets from the build's own package name (etiuda-studio, or etiuda-studio-qa for the test build), and no line
 *       spells a shipped folder out
 *   uw6 WHAT THE WALK COULD NOT TAKE IS NAMED, AND THE EMPTIED FOLDER GOES: after each removal an entry still there is handed to
 *       un.etiudaLeftLog, and after the search the folder is removed by a plain RMDir, which takes it only when nothing is left
 *   uw7 THE PERSON'S OWN PROFILE: where an administrator of another account answered the elevation prompt, the data step clears once,
 *       in the person's own instance (etiudaAsUser studioDataRun), never in the administrator's profile; the same account, a per-user
 *       uninstall and a run with no person's instance clear in place once, as before
 *   uw8 un.etiudaLeftLog run: the failure log in the temp folder, appended, one block an entry, under "<product> uninstall left data"
 *   uw9 THE DEFAULT LIBRARY FOLDER, Documents\Etiuda Studio, goes with the data, first and in the same profile: never where it is a link,
 *       never where studio.json names a folder ("root") or a catalog pointed at ("placed"), only in the shipped Studio's uninstaller; what stays is named
 *   uw10 --DELETE-APP-DATA ASKS FOR WHAT THE BOX ASKS: customUnInit, run over command lines, sets the data step on that switch whole and
 *       outside quotes alone, never on "=false", any other value or a longer name, and the page is then not shown
 *   uw12 THE WALK KEEPS NO ENTRY BY NAME: it tells only "." and ".." from the rest
 *   uw13 AN UPDATE OR A REINSTALL KEEPS EVERYTHING, AND A PER-USER UNINSTALL CLEARS ONLY ITS OWN ACCOUNT'S: the section's $CMDLINE
 *       scan and un.etiudaOwnInstall run before the data step, and own means that the folder the uninstaller was started from is the one
 *       the running account's own registration names, whole, whatever drive it is on; the folder is kept before the template replaces $INSTDIR
 *   uw15 A SETTINGS FILE THAT CANNOT BE READ KEEPS THE LIBRARY FOLDER: un.etiudaAllRead run over a map of files
 *   uw16 A SETTINGS FILE LOCKED WHILE FINDSTR SEARCHES KEEPS IT TOO: un.ClearStudioDocs run, studio.json read before findstr and after;
 *       studio.json as Studio writes it with a "placed" map and no "root" keeps the folder, and one with neither lets it go
 *   uw17 THE FINDSTR LINE ITSELF, run as nsExec passes it over files Studio's own writer wrote (Windows alone, else not run)
 *   uw18 THE RUNNING CHECK COMES BEFORE ANY CLEAR: un.RemoveUserData opens with the template's un.checkAppRunning unless silent (a silent
 *       run has checked in un.onInit), so Cancel there, which quits, ends the uninstall with nothing cleared and nothing uninstalled
 *   uw19 A DATA FOLDER THAT IS ITSELF A LINK STAYS, AND NOTHING IS READ THROUGH IT: studioDataClear looks at the folder before anything else;
 *       a link is named in the failure log and left with what it leads to, and the library folder stays too
 *   uw20 REMOVE MY DATA TAKES EVERY KEY, AND NOTHING ELSEWHERE: the section run whole over a map of files, with the pin's own walk. With the
 *       choice made, the signing key, retired keys, keys set aside under any account, backups and the rest of Studio's folder go, and a link
 *       inside goes as itself; a key file saved elsewhere, a catalog in a chosen folder, the desk's folder, a test build's and another
 *       Windows user's stay. With it not made, every file stays. One that cannot be removed is named
 *   uw22 AN ALL-USERS UNINSTALL STARTED ALREADY ELEVATED CLEARS ONLY THE SIGNED-IN ACCOUNT'S DATA: un.etiudaOwnSession run over the two
 *       account names; another account, nobody signed in or no answer keeps the data and names it
 *   uw23 BACK CAN TAKE THE TICK OFF: the page's functions run as a person drives them; shown again after Back, the box stands as it was
 *       last left and unticked there it holds. Only the --delete-app-data switch skips the page
 *   uw24 THE LAST PAGE SAYS THE DATA STAYED, where ticked data was kept for an account or a failed hand-off; the reason only for another account
 *   uw25 THE LIBRARY FOLDER LEFT IS NAMED: logged and handed to the last page where it is left with something in it, nothing where empty
 *       or not there; handed back from the person's instance, never over a stronger note
 *   uw26 THE LAST PAGE WRAPS A LONG PATH inside its label and shows an &
 * Each check is followed by its control: one deciding line changed in memory, which must read red alone.
 * ETIUDA_PLANTS=off skips the controls. */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PLANTS = process.env.ETIUDA_PLANTS !== "off";
let failed = 0, asserted = 0;
function check(ok, line, detail) {
  asserted++;
  if (ok) console.log("  ok   " + line);
  else { failed++; console.log("  FAIL " + line + (detail ? "\n       " + detail : "")); }
}
const read = rel => { try { return fs.readFileSync(path.join(ROOT, rel), "utf8").replace(/\r\n/g, "\n"); } catch (e) { return ""; } };
const PAGES = read("packaging/installer-pages.nsh");
const require = createRequire(import.meta.url);
const Saved = require("../src/saved-format.cjs");
const template = name => { try { return fs.readFileSync(path.join(path.dirname(require.resolve("app-builder-lib/package.json", { paths: [ROOT] })), "templates", "nsis", name), "utf8").replace(/\r\n/g, "\n"); } catch (e) { return ""; } };
const TEMPLATE_UN = template("uninstaller.nsh"), TEMPLATE_MODE = template("multiUser.nsh");
const code = text => String(text).split("\n").map(l => l.trim()).filter(l => l && !/^[#;]/.test(l));

/* The desk's page, in dialog units: the box and the note, the note at the page's full width. */
const DESK = { box: { l: 0, t: 0, w: "100%", h: 12 }, note: { l: 0, t: 18, w: "100%", h: 60 } };

const fn = (nsh, name) => {
  const m = new RegExp("\\n\\s*Function " + name.replace(/\./g, "\\.") + "\\n([\\s\\S]*?)\\n\\s*FunctionEnd\\n").exec("\n" + nsh);
  return m ? code(m[1]).join("\n") : "";
};
const macroBody = (nsh, name) => code((new RegExp("\\n!macro " + name + "\\n([\\s\\S]*?)\\n!macroend").exec("\n" + nsh) || [])[1] || "").join("\n");
const rect = (body, macro, into) => {
  const m = new RegExp("\\$\\{NSD_Create" + macro + "\\} (\\d+) (\\d+)u? (\\d+%?)u? (\\d+)u \"\\$\\(RemoveData\\w+\\)\"\\n\\s*Pop \\$" + into + "\\b").exec(body);
  return m ? { l: +m[1], t: +m[2], w: m[3], h: +m[4] } : null;
};
const same = (a, b) => !!a && a.l === b.l && a.t === b.t && a.w === b.w && a.h === b.h;

function model(nsh) {
  const un = macroBody(nsh, "customUnWelcomePage"), create = fn(nsh, "un.RemoveDataCreate");
  const welcomeAt = un.indexOf("!insertmacro MUI_UNPAGE_WELCOME"), pageAt = un.search(/^UninstPage custom un\.RemoveDataCreate un\.RemoveDataLeave$/m);
  /* The label's note is made with Pop \$0 (the desk's); the box is kept for the leave. */
  const note = (/\$\{NSD_CreateLabel\} (\d+) (\d+)u? (\d+%?)u? (\d+)u "\$\(RemoveDataSubtext\)"\n\s*Pop \$0\b/.exec(create) || []);
  return {
    un, create, welcomeAt, pageAt,
    box: rect(create, "Checkbox", "UnRemoveCheckbox"),
    note: note.length ? { l: +note[1], t: +note[2], w: note[3], h: +note[4] } : null,
    header: /!insertmacro MUI_HEADER_TEXT "\$\(TurnUnWelcomeTitle\)" "\$\(RemoveDataCheckbox\)"/.test(create),
    nsd: /nsDialogs::Create 1018\n\s*Pop \$0/.test(create) && /nsDialogs::Show$/.test(create),
    raw: /CreateWindowEx|FindWindow/.test(create),
    show: fn(nsh, "un.TurnUnWelcomeShow"),
  };
}

const base = model(PAGES);
/* uw1 */
const ownPage = m => m.welcomeAt > -1 && m.pageAt > m.welcomeAt && m.header && m.nsd && !m.raw && !!m.box && !!m.note;
check(ownPage(base), "uw1 the choice is an UninstPage custom of its own, registered after MUI_UNPAGE_WELCOME, made by nsDialogs under the header"
  + " \"$(TurnUnWelcomeTitle)\" with \"$(RemoveDataCheckbox)\" beneath it", JSON.stringify({ welcomeAt: base.welcomeAt, pageAt: base.pageAt, header: base.header, nsd: base.nsd, raw: base.raw }));
/* uw2 */
const placedLikeDesk = m => same(m.box, DESK.box) && same(m.note, DESK.note);
check(placedLikeDesk(base), "uw2 the box stands at 0 0, 100% by 12u, and the note at 0 18u, 100% by 60u: the desk's positions, the note at the page's full width",
  JSON.stringify({ box: base.box, note: base.note }));
/* uw3 */
const welcomeBare = m => m.show !== "" && !/NSD_Create|CreateWindowEx|MapDialogRect|MoveWindow|RemoveData|UnRemove/.test(m.show)
  && !/MUI_PAGE_CUSTOMFUNCTION_LEAVE/.test(m.un.slice(0, m.welcomeAt + 40));
check(welcomeBare(base), "uw3 the Welcome page holds no checkbox or note, its text label is not resized, and the page has no leave function of its own", base.show);
/* uw3b */
const silentSkips = m => /^\$\{If\} \$\{Silent\}\nAbort\n\$\{EndIf\}/.test(m.create);
check(silentSkips(base), "uw3b the page is skipped when silent: its create function aborts first on ${Silent}");
/* uw4 */
const leaves = nsh => {
  const read = fn(nsh, "un.RemoveDataRead"), leave = /^Call un\.RemoveDataRead$/m.test(fn(nsh, "un.RemoveDataLeave")) ? read : "";
  const ones = (nsh.match(/StrCpy \$UnRemoveData "1"/g) || []).length - (macroBody(nsh, "customUnInit").split("StrCpy $UnRemoveData \"1\"").length === 2 ? 1 : 0);
  return leave.indexOf("SendMessage $UnRemoveCheckbox 0x00F0 0 0 $0 # BM_GETCHECK") > -1 && ones === 1;
};
check(leaves(PAGES), "uw4 the page's leave reads the box with BM_GETCHECK, and that is the only place the data step is set to 1");

/* uw5 */
const ownFolder = nsh => {
  const sec = ["studioRemoveUserDataSection", "studioDataClear", "studioDataRun"].map(n => macroBody(nsh, n)).join("\n");
  const all = (sec.match(/\$APPDATA\\/g) || []).length;
  const own = (sec.match(/\$APPDATA\\\$\{APP_PACKAGE_NAME\}(?:\\|")/g) || []).length;
  const literal = (sec.match(/\$APPDATA\\[A-Za-z]/g) || []).length;
  return { ok: own === all && own === 8 && literal === 0, own, all, literal };
};
check(ownFolder(PAGES).ok, "uw5 the Remove my data step reaches only $APPDATA\\${APP_PACKAGE_NAME} (eight places, no shipped folder spelled out), so a test build's"
  + " uninstaller never touches a shipped Studio's data", JSON.stringify(ownFolder(PAGES)));

/* uw6 */
const namesAndEmpties = nsh => {
  const w = macroBody(nsh, "studioDataClear").split("\n");
  const removedAt = w.lastIndexOf("Delete \"$APPDATA\\${APP_PACKAGE_NAME}\\$R2\"");
  const tail = w.slice(removedAt + 1, removedAt + 6).join("\n");
  const named = removedAt > -1 && tail === "${EndIf}\n${If} ${FileExists} \"$APPDATA\\${APP_PACKAGE_NAME}\\$R2\"\nPush \"$APPDATA\\${APP_PACKAGE_NAME}\\$R2\"\nCall un.etiudaLeftLog\n${EndIf}";
  const close = w.indexOf("FindClose $R1");
  const empties = close > -1 && w[close + 1] === "RMDir \"$APPDATA\\${APP_PACKAGE_NAME}\"" && !w.some(l => /^RMDir \/r/i.test(l));
  return { ok: named && empties, named, empties };
};
check(namesAndEmpties(PAGES).ok, "uw6 an entry the walk could not take is handed to un.etiudaLeftLog, and after the search the folder is removed by a plain RMDir,"
  + " which takes it only once nothing is left", JSON.stringify(namesAndEmpties(PAGES)));

/* uw7: the section's data step and its run macro, read as they run: the elevated instance's $APPDATA handed over in $R8; etiudaAsUser
   runs RUN in the person's instance where there is one, else leaves $R9 "unreached". */
const clearedWhere = (nsh, c) => {
  const sec = macroBody(nsh, "studioRemoveUserDataSection").split("\n");
  const from = sec.indexOf("${If} $UnRemoveData == \"1\""), body = from < 0 ? [] : sec.slice(from + 1);
  const out = [];
  const exec = (lines, env) => {
    const open = [];
    for (const l of lines) {
      let m;
      if ((m = /^\$\{If\} (\S+) (==|!=) (\S+)$/.exec(l))) { const a = env.val(m[1]), b = env.val(m[3]); open.push(m[2] === "==" ? a === b : a !== b); continue; }
      if (l === "${OrIfNot} ${UAC_IsInnerInstance}") { open.push(open.pop() || !c.inner); continue; }
      if (l === "${Else}") { open.push(!open.pop()); continue; }
      if (l === "${EndIf}") { if (!open.length) return; open.pop(); continue; }
      if (!open.every(Boolean)) continue;
      if ((m = /^StrCpy (\$R\d|\$etiudaKeptFolder) (\S+)$/.exec(l))) env.R[m[1]] = env.val(m[2]);
      else if ((m = /^Push (\$R\d)$/.exec(l))) env.stack.push(env.R[m[1]]);
      else if ((m = /^Pop (\$R\d)$/.exec(l))) env.R[m[1]] = env.stack.pop();
      else if ((m = /^Push "([^"$]*)"$/.exec(l))) env.stack.push(m[1]);
      else if (l === "Call un.etiudaLeftLog") out.push({ by: env.who, logged: env.stack.pop() });
      else if ((m = /^StrCpy \$etiudaKeptNote "(.*)"$/.exec(l))) env.note = m[1].replace("$etiudaKeptFolder", () => env.val("$etiudaKeptFolder"));
      else if (l === "SetShellVarContext current") env.ctx = "current";
      else if (l === "SetShellVarContext all") env.ctx = "all";
      else if (l === "!insertmacro studioDataClear") { out.push({ by: env.who, at: env.appdata() }); env.R.$etiudaKeptFolder = c.left || ""; }
      else if ((m = /^!insertmacro etiudaAsUser (\w+)$/.exec(l))) {
        env.R.$R9 = "unreached";
        if (c.inner && c.outerAppdata) {
          const outer = { who: "person", ctx: "all", R: Object.assign({}, env.R), stack: [], appdata() { return this.ctx === "current" ? c.outerAppdata : "ProgramData"; } };
          delete outer.R.$etiudaKeptFolder;
          outer.val = s => valIn(outer, s);
          exec(macroBody(nsh, m[1]).split("\n"), outer);
          for (const k of Object.keys(outer.R)) if (/^\$R\d$/.test(k)) env.R[k] = outer.R[k];
          env.outerCtx = outer.ctx;
        }
      }
    }
  };
  const valIn = (e, s) => s === "$installMode" ? c.mode : /^\$R\d$/.test(s) ? e.R[s] : s === "$APPDATA" ? e.appdata()
    : s === "$etiudaKeptFolder" ? e.R[s] || "" : s === "$etiudaKeptNote" ? e.note || "" : s.replace(/^"(.*)"$/, "$1");
  const env = { who: c.inner ? "elevated" : "person", ctx: c.mode === "all" ? "all" : "current", R: { $R8: "r8", $R9: "r9" }, stack: [], note: c.note,
    appdata() { return this.ctx === "current" ? c.ownAppdata : "ProgramData"; } };
  env.val = s => valIn(env, s);
  exec(body, env);
  return { out, note: env.note, kept: env.R.$R8 === "r8" && env.R.$R9 === "r9" && !env.stack.length, ctx: env.ctx, outerCtx: env.outerCtx };
};
const placeHolds = nsh => {
  const same = (got, want) => JSON.stringify(got.out) === JSON.stringify(want) && got.kept;
  const perUser = clearedWhere(nsh, { mode: "user", inner: false, ownAppdata: "P" });
  const sameAdmin = clearedWhere(nsh, { mode: "all", inner: true, ownAppdata: "P", outerAppdata: "P" });
  const otherAdmin = clearedWhere(nsh, { mode: "all", inner: true, ownAppdata: "A", outerAppdata: "P" });
  const noOuter = clearedWhere(nsh, { mode: "all", inner: false, ownAppdata: "A" });
  const unreached = clearedWhere(nsh, { mode: "all", inner: true, ownAppdata: "A" });
  const ok = same(perUser, [{ by: "person", at: "P" }]) && same(sameAdmin, [{ by: "elevated", at: "P" }]) && same(otherAdmin, [{ by: "person", at: "P" }])
    && same(noOuter, [{ by: "person", at: "A" }]) && otherAdmin.ctx === "all" && otherAdmin.outerCtx === "all"
    && same(unreached, [{ by: "elevated", logged: "the data of the Windows account that started the uninstall" }]);
  return { ok, why: JSON.stringify({ perUser, sameAdmin, otherAdmin, noOuter, unreached }) };
};
check(placeHolds(PAGES).ok, "uw7 Remove my data clears the profile of the person who ran the uninstall: where an administrator of another account answered the"
  + " elevation prompt, once, in the person's own instance and never in the administrator's profile; the same account, a per-user uninstall and a"
  + " run that was never elevated from the person's in place once, as before; an elevated run whose hand-off to the person's instance failed"
  + " clears nothing and names it in the failure log; $R8, $R9 and both contexts come back as they were", placeHolds(PAGES).why);

/* uw9 */
const docsHold = nsh => {
  const clear = macroBody(nsh, "studioDataClear").split("\n");
  const at = clear.indexOf("Call un.ClearStudioDocs"), first = at > 0 && clear[at - 1] === "!if \"${APP_ID}\" == \"app.etiuda.studio\"" && clear[at + 1] === "!endif"
    && at < clear.findIndex(l => /^FindFirst\b/.test(l));
  const guarded = /\n[ \t]*!if "\$\{APP_ID\}" == "app\.etiuda\.studio"\n[ \t]*Function un\.ClearStudioDocs\n/.test("\n" + nsh);
  const body = fn(nsh, "un.ClearStudioDocs");
  const want = ["Push $R0", "Push $R1", "StrCpy $R0 \"$DOCUMENTS\\Etiuda Studio\"", "System::Call 'kernel32::GetFileAttributesW(w R0) i .R1'",
    "IntCmp $R1 -1 unStudioDocsDone", "IntOp $R1 $R1 & 0x410", "IntCmp $R1 0x10 0 unStudioDocsKept unStudioDocsKept",
    "Push \"$APPDATA\\${APP_PACKAGE_NAME}\"", "Push \"studio.json\"", "Call un.etiudaAllRead", "Pop $R1", "StrCmp $R1 \"read\" 0 unStudioDocsKept",
    "nsExec::Exec `\"$SYSDIR\\findstr.exe\" /M /C:root /C:\"\\\"placed\\\"\" \"$APPDATA\\${APP_PACKAGE_NAME}\\studio.json\"`", "Pop $R1",
    "StrCmp $R1 \"1\" 0 unStudioDocsKept", "Push \"$APPDATA\\${APP_PACKAGE_NAME}\"", "Push \"studio.json\"", "Call un.etiudaAllRead", "Pop $R1",
    "StrCmp $R1 \"read\" 0 unStudioDocsKept", "Push $R0", "Call un.etiudaRemoveTree", "IfFileExists $R0 0 unStudioDocsDone", "Push $R0",
    "Call un.etiudaLeftLog", "Push $R0", "Call un.etiudaCatalogIn", "Pop $R1", "StrCmp $R1 \"1\" 0 unStudioDocsDone", "StrCpy $etiudaKeptFolder $R0",
    "Goto unStudioDocsDone", "unStudioDocsKept:", "Call un.StudioDocsKept", "unStudioDocsDone:", "Pop $R1", "Pop $R0"].join("\n");
  return { ok: first && guarded && body === want, first, guarded, body: body === want };
};
check(docsHold(PAGES).ok, "uw9 the default library folder, Documents\\Etiuda Studio, goes first, in the data step's own profile: a real folder only, never a"
  + " link, and only where studio.json, if there, can be read (un.etiudaAllRead) before findstr and after it, and findstr finds neither \"root\" nor the \"placed\" key in it (found, or a search that"
  + " cannot run, keeps it); what stays is named; the"
  + " shipped Studio's uninstaller alone", JSON.stringify(docsHold(PAGES)));

/* uw8: un.etiudaLeftLog run over a map of files, the time read as 1999-03-04 05:06:07. */
function runLeftLog(nsh, entry, files, name) {
  const first = name || "un.etiudaLeftLog";
  if (!fn(nsh, first)) return null;
  const V = { $TEMP: "T", $R0: "r0", $R1: "r1", $R7: "r7" }, stack = [entry], handles = [];
  let errors = false;
  const DEF = { ETIUDA_FAIL_LOG: "etiuda-setup-failure.log", PRODUCT_NAME: "Etiuda Studio" };
  const val = s => String(s).replace(/^"(.*)"$/, "$1").replace(/\$\{(\w+)\}/g, (m, d) => DEF[d] !== undefined ? DEF[d] : m)
    .replace(/\$\\r/g, "\r").replace(/\$\\n/g, "\n").replace(/\$(R\d|TEMP)/g, (m, v) => V["$" + v] !== undefined ? V["$" + v] : m);
  const run = f => { const lines = fn(nsh, f).split("\n").filter(Boolean); if (!lines.length) throw new Error("no function " + f);
  for (let pc = 0; pc < lines.length; pc++) {
    const raw = lines[pc], tk = raw.match(/"[^"]*"|'[^']*'|\S+/g), op = tk[0];
    if (/^\w+:$/.test(op)) continue;
    if (op === "Exch") { const top = stack.pop(); stack.push(V[tk[1]]); V[tk[1]] = top; }
    else if (op === "Push") stack.push(/^"/.test(tk[1]) ? val(tk[1]) : V[tk[1]]);
    else if (op === "Call") run(tk[1]);
    else if (op === "Pop") V[tk[1]] = stack.pop();
    else if (op === "System::Alloc") stack.push("mem");
    else if (op === "System::Call") {
      if (/^'\*\$R7\(/.test(tk[1])) Object.assign(V, { $R1: "1999", $R2: "3", $R3: "4", $R4: "5", $R5: "6", $R6: "7" });
      else if (tk[1] !== "'kernel32::GetLocalTime(p R7)'") throw new Error("the log's reader does not know " + raw);
    }
    else if (op === "System::Free") { /* nothing held */ }
    else if (op === "IntFmt") V[tk[1]] = String(Number(val(tk[3]))).padStart(2, "0");
    else if (op === "ClearErrors") errors = false;
    else if (op === "FileOpen") {
      if (tk[3] !== "a") throw new Error("the log opens with " + tk[3]);
      if (files.locked) { errors = true; continue; }
      const p = val(tk[2]); if (!files.map.has(p)) files.map.set(p, "");
      handles.push(p); V[tk[1]] = "h" + (handles.length - 1);
    }
    else if (op === "IfErrors") { if (errors) { const at = lines.indexOf(tk[1] + ":"); if (at < 0) throw new Error("no label " + tk[1]); pc = at; } }
    else if (op === "FileSeek") { /* append: the end */ }
    else if (op === "FileWrite") { const p = handles[+V[tk[1]].slice(1)]; files.map.set(p, files.map.get(p) + val(tk[2])); }
    else if (op === "FileClose") { /* nothing held */ }
    else throw new Error("the log's reader does not know " + raw);
  } };
  run(first);
  return { stack, V };
}
const leftLogHolds = nsh => {
  let r1 = null, r2 = null, quiet = false;
  const files = { map: new Map([["T\\etiuda-setup-failure.log", "earlier\r\n\r\n"]]) };
  try { r1 = runLeftLog(nsh, "P\\etiuda-studio\\Cache", files); r2 = runLeftLog(nsh, "P\\Etiuda Studio", files, "un.etiudaKeptLog"); } catch (e) { r1 = null; }
  const text = files.map.get("T\\etiuda-setup-failure.log") || "";
  const block = line => "Etiuda Studio uninstall left data\r\ntime: 1999-03-04 05:06:07\r\ncode: 0\r\n" + line + "\r\nwindows: none\r\n\r\n";
  const wrote = !!r1 && !!r2 && text === "earlier\r\n\r\n" + block("step: P\\etiuda-studio\\Cache could not be removed") + block("was kept: P\\Etiuda Studio")
    && files.map.size === 1;
  const kept = [r1, r2].every(r => !!r && r.stack.length === 0 && r.V.$R0 === "r0" && r.V.$R1 === "r1" && r.V.$R7 === "r7");
  const held = { map: new Map(), locked: true };
  try { quiet = !!runLeftLog(nsh, "P\\x", held) && held.map.size === 0; } catch (e) { quiet = false; }
  const defined = /\n!ifdef BUILD_UNINSTALLER\n\s*!ifndef ETIUDA_FAIL_LOG\n\s*!define ETIUDA_FAIL_LOG "etiuda-setup-failure\.log"\n\s*!endif\n!endif\n/.test("\n" + nsh);
  return { ok: wrote && kept && quiet && defined, wrote, kept, quiet, defined };
};
check(leftLogHolds(PAGES).ok, "uw8 what Remove my data left is appended to the failure log in the temp folder, one block an entry, its time, code 0 and the"
  + " entry's path, as one that could not be removed or one that was kept, under \"<product> uninstall left data\", the file defined for the uninstaller's pass; a log that cannot be opened ends nothing", JSON.stringify(leftLogHolds(PAGES)));

/* LogicLib's blocks as labels and jumps, for nsisRun: "@unless" goes to its label where the condition after it does not hold. */
function lower(lines) {
  const out = [], open = [], fresh = () => "logic" + (lower.n = (lower.n || 0) + 1);
  for (const raw of lines) {
    const l = raw.replace(/\s*\/\*.*?\*\/\s*$/, ""), m = /^\$\{(If|IfNot|AndIf|AndIfNot|OrIf|OrIfNot|ElseIf|Else|EndIf|Do|DoWhile|ExitDo|Loop)\}\s*(.*)$/.exec(l), b = open[open.length - 1];
    if (!m) { out.push(l); continue; }
    const not = /Not$/.test(m[1]) ? "not " : "", unless = to => out.push("@unless " + to + " " + not + m[2]);
    if (/^If/.test(m[1])) { const n = fresh(); open.push({ next: n, end: fresh() }); unless(n); }
    else if (/^And/.test(m[1])) unless(b.next);
    else if (/^Or/.test(m[1])) { const body = fresh(), n = fresh(); out.push("Goto " + body, b.next + ":"); b.next = n; unless(n); out.push(body + ":"); }
    else if (m[1] === "ElseIf") { const n = fresh(); out.push("Goto " + b.end, b.next + ":"); b.next = n; unless(n); }
    else if (m[1] === "Else") { out.push("Goto " + b.end, b.next + ":"); b.next = ""; }
    else if (m[1] === "EndIf") { if (b.next) out.push(b.next + ":"); out.push(b.end + ":"); open.pop(); }
    else if (m[1] === "Do" || m[1] === "DoWhile") { const top = fresh(), done = fresh(); open.push({ top, done }); out.push(top + ":"); if (m[2]) unless(done); }
    else if (m[1] === "ExitDo") out.push("Goto " + open.filter(x => x.done).pop().done);
    else { out.push("Goto " + b.top, b.done + ":"); open.pop(); }
  }
  if (open.length) throw new Error("a block is left open");
  return out;
}

/* A function's or a block's lines run over a map of files (path to text) and a set of folders; "A" stands for $APPDATA. o.links maps a
   link to the folder it leads to, o.locked names what cannot be removed. Knows only the instructions these steps use, and throws on any
   other. */
function nsisRun(lines, o) {
  const V = Object.assign({}, o.V), stack = (o.stack || []).slice(), handles = [], finds = [];
  const files = o.files || {}, dirs = o.dirs instanceof Set ? o.dirs : new Set(o.dirs || []), links = o.links || {}, locked = o.locked || [], unread = new Set(o.unread || []);
  const DEF = Object.assign({ APP_PACKAGE_NAME: "etiuda-studio" }, o.DEF || {});
  let errors = false, steps = 0;
  const val = s => String(s).replace(/^"(.*)"$/, "$1").replace(/^'(.*)'$/, "$1").replace(/\$\{(\w+)\}/g, (m, d) => DEF[d] !== undefined ? DEF[d] : m)
    .replace(/\$(R\d|APPDATA|CMDLINE|UnRemoveData|UninstallerFrom|OUTDIR|installMode|INSTDIR|PROFILE|etiudaKeptNote|etiudaKeptFolder|etiudaDepth)/g,
      (m, v) => v === "APPDATA" ? "A" : V["$" + v] !== undefined ? V["$" + v] : /^etiuda/.test(v) ? "" : m);
  const labels = {};
  lines.forEach((l, i) => { if (/^\w+:$/.test(l)) labels[l.slice(0, -1)] = i; });
  /* A path as it stands on disk: one through a link is the place the link leads to. */
  const real = p => { const l = Object.keys(links).find(x => p.startsWith(x + "\\")); return l ? links[l] + p.slice(l.length) : p; };
  const within = p => dirs.has(p) || links[p] !== undefined;
  const thereIs = p => /\\\*\.\*$/.test(p) ? within(real(p.slice(0, -4))) : files[real(p)] !== undefined || within(real(p));
  const holds = c => {
    const m = /^(not )?(.*)$/.exec(c), q = m[2].match(/"[^"]*"|\S+/g) || [], a = val(q[0]), b = val(q[2]), n = s => parseInt(s, 0) || 0;
    const r = m[2] === "${UAC_IsInnerInstance}" ? !!o.inner : /^\$\{(Silent|isUpdated)\}$/.test(m[2]) ? false : q[0] === "${FileExists}" ? thereIs(val(q[1]))
      : q[1] === "==" ? a.toLowerCase() === b.toLowerCase() : q[1] === "!=" ? a.toLowerCase() !== b.toLowerCase()
      : q[1] === "=" ? n(a) === n(b) : q[1] === "<>" ? n(a) !== n(b) : q[1] === "<" ? n(a) < n(b) : null;
    if (r === null) throw new Error("the run does not know the condition " + c);
    return m[1] ? !r : r;
  };
  const kids = d => Object.keys(files).concat([...dirs], Object.keys(links)).filter(p => p.startsWith(d + "\\") && p.slice(d.length + 1).indexOf("\\") < 0)
    .map(p => p.slice(d.length + 1)).sort();
  for (let pc = 0; pc < lines.length; pc++) {
    if (++steps > 20000) throw new Error("the run did not end");
    const raw = lines[pc], tk = raw.match(/"[^"]*"|'[^']*'|`[^`]*`|\S+/g) || [], op = tk[0];
    const go = label => { if (label === undefined || label === "0") return; if (/^\+\d+$/.test(label)) { pc += Number(label) - 1; return; } if (!(label in labels)) throw new Error("no label " + label); pc = labels[label]; };
    if (/^\w+:$/.test(op)) continue;
    if (op === "@unless") { if (!holds(raw.split(" ").slice(2).join(" "))) go(tk[1]); }
    else if (op === "SetShellVarContext") { /* the run knows one account's folders */ }
    else if (op === "Delete") { const p = real(val(tk[1])); if (files[p] !== undefined && locked.indexOf(p) < 0) delete files[p]; else errors = true; }
    else if (op === "RMDir") {
      if (tk.length !== 2) throw new Error("the run does not know " + raw);
      const p = real(val(tk[1]));
      if (links[p] !== undefined) delete links[p]; else if (dirs.has(p) && !kids(p).length) dirs.delete(p); else errors = true;
    }
    else if (op === "Exch" && tk.length === 1) { const top = stack.pop(), next = stack.pop(); stack.push(top, next); }
    else if (op === "Exch") { const top = stack.pop(); stack.push(V[tk[1]]); V[tk[1]] = top; }
    else if (op === "Push") stack.push(val(tk[1]));
    else if (op === "Pop") { if (!stack.length) throw new Error("pop of an empty stack"); V[tk[1]] = stack.pop(); }
    else if (op === "StrCpy") {
      const s = val(tk[2]);
      if (tk.length === 3) V[tk[1]] = s;
      else { const len = val(tk[3]), off = tk[4] === undefined ? 0 : Number(val(tk[4])), from = s.slice(off < 0 ? Math.max(0, s.length + off) : off);
        V[tk[1]] = len === "" ? from : Number(len) < 0 ? from.slice(0, Number(len)) : from.slice(0, Number(len)); }
    }
    else if (op === "StrLen") V[tk[1]] = String(val(tk[2]).length);
    else if (op === "StrCmp" || op === "StrCmpS") {
      const a = val(tk[1]), b = val(tk[2]), eq = op === "StrCmpS" ? a === b : a.toLowerCase() === b.toLowerCase();
      go(eq ? tk[3] : tk[4]);
    }
    else if (op === "IntCmp") { const a = parseInt(val(tk[1]), 0) || 0, b = parseInt(val(tk[2]), 0) || 0; go(a === b ? tk[3] : a < b ? tk[4] : tk[5]); }
    else if (op === "Goto") go(tk[1]);
    else if (op === "ClearErrors") errors = false;
    else if (op === "IfErrors") { const was = errors; errors = false; go(was ? tk[1] : tk[2]); }
    else if (op === "IfFileExists") {
      go(thereIs(val(tk[1])) ? tk[2] : tk[3]);
    }
    /* FileFunc's GetOptions: any option that begins with the name is taken, the rest of it handed back. */
    else if (op === "${GetOptions}") { const p = val(tk[1]).replace(/"[^"]*"/g, ""), i = p.toLowerCase().indexOf(val(tk[2]).toLowerCase());
      errors = i < 0; V[tk[3]] = i < 0 ? "" : p.slice(i + val(tk[2]).length); }
    /* o.reg: what the running account's own registration names, under the key electron-builder writes. */
    else if (op === "ReadRegStr") {
      if (tk.slice(2).join(" ") !== "HKCU \"${INSTALL_REGISTRY_KEY}\" InstallLocation") throw new Error("the registration read is " + raw);
      V[tk[1]] = o.reg || "";
      if (!o.reg) errors = true;
    }
    else if (op === "FileOpen") {
      if (tk[3] !== "r") throw new Error("a file opened with " + tk[3]);
      const p = val(tk[2]);
      if (files[p] === undefined || unread.has(p)) { errors = true; V[tk[1]] = ""; continue; }
      handles.push({ text: files[p], at: 0 }); V[tk[1]] = "h" + (handles.length - 1);
    }
    else if (op === "FileClose" || op === "FindClose") { /* nothing held */ }
    else if (op === "FindFirst") {
      const p = val(tk[3]), cut = p.lastIndexOf("\\"), dir = real(p.slice(0, cut) + "\\").slice(0, -1), mask = p.slice(cut + 1);
      const re = new RegExp("^" + mask.replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*").replace(/\?/g, ".") + "$", "i");
      const all = dirs.has(dir) && !(o.unlisted && o.unlisted.indexOf(dir) > -1) ? (mask === "*.*" ? [".", ".."] : []).concat(kids(dir).filter(n => mask === "*.*" || re.test(n))) : []; /* Windows reads "*.*" as every name */
      finds.push(all); V[tk[1]] = String(finds.length - 1); V[tk[2]] = all.shift() || "";
      if (!V[tk[2]]) errors = true;
    }
    else if (op === "FindNext") V[tk[2]] = finds[+V[tk[1]]].shift() || "";
    else if (op === "Call" && o.stubs && o.stubs[tk[1]]) o.stubs[tk[1]](stack, V);
    else if (op === "Call" && o.fns && o.fns[tk[1]]) {
      const r = nsisRun(o.fns[tk[1]], Object.assign({}, o, { V, stack, dirs }));
      stack.length = 0; stack.push(...r.stack); Object.assign(V, r.V);
    }
    else if (op === "System::Call" && /^'kernel32::GetFileAttributesW\(w (R\d)\) i \.(R\d)'$/.test(tk[1])) {
      const m = /\(w (R\d)\) i \.(R\d)/.exec(tk[1]), at = V["$" + m[1]];
      V["$" + m[2]] = links[at] !== undefined ? "1040" : dirs.has(real(at)) ? "16" : files[real(at)] !== undefined ? "32" : "-1";
    }
    /* A folder opened through its link: Windows' code where nothing is there (2) or this account is barred (5). */
    else if (op === "System::Call" && /^'kernel32::CreateFileW\(w R0, i 0, i 7, p 0, i 3, i 0x02000000, p 0\) i \.R2 \?e'$/.test(tk[1])) {
      const at = real(V.$R0 + "\\").slice(0, -1), barred = (o.barred || []).indexOf(at) > -1;
      V.$R2 = dirs.has(at) && !barred ? "1" : "-1"; stack.push(barred ? "5" : dirs.has(at) ? "0" : "2");
    }
    else if (op === "System::Call" && /^'kernel32::CloseHandle\(i R2\)'$/.test(tk[1])) { /* nothing held */ }
    /* o.sys answers a System::Call of the function's own. */
    else if (op === "System::Call" && o.sys) o.sys(raw, V);
    else if (op === "IntOp" && /^[&+-]$/.test(tk[3])) { const a = parseInt(val(tk[2]), 0) || 0, b = parseInt(val(tk[4]), 0) || 0;
      V[tk[1]] = String(tk[3] === "&" ? a & b : tk[3] === "+" ? a + b : a - b); }
    /* findstr: o.exec its exit code, "1" for not found, or a function given its line; o.onExec(o) acts while it runs. */
    else if (op === "nsExec::Exec") { if (o.onExec) o.onExec(o);
      stack.push(String(typeof o.exec === "function" ? o.exec(val(" " + tk[1].slice(1, -1)), files) : o.exec === undefined ? "1" : o.exec)); }
    else throw new Error("the run does not know " + raw);
  }
  return { stack, V };
}
const fnLines = (nsh, name) => fn(nsh, name).split("\n").filter(Boolean);
/* The two functions that name a library folder left, beside those given. */
const keptFns = (nsh, more) => Object.assign({ "un.StudioDocsKept": fnLines(nsh, "un.StudioDocsKept"), "un.etiudaHolds": fnLines(nsh, "un.etiudaHolds"),
  "un.etiudaCatalogIn": fnLines(nsh, "un.etiudaCatalogIn") }, more);
const REGS = ["$R0", "$R1", "$R2", "$R3", "$R4", "$R5", "$R6", "$R7"];
const regsIn = () => Object.fromEntries(REGS.map(r => [r, r.slice(1).toLowerCase()]));
const regsBack = V => REGS.every(r => V[r] === r.slice(1).toLowerCase());

/* uw10 */
const flagHolds = nsh => {
  const skips = /\$\{If\} \$UnRemoveAsked == "1"\nAbort\n\$\{EndIf\}/.test(fn(nsh, "un.RemoveDataCreate"));
  const init = macroBody(nsh, "customUnInit").split("\n"), end = init.indexOf("${IfNot} ${Silent}");
  const lines = init.slice(0, end < 0 ? 0 : end).map(l => l.replace("${GetParameters} $R0", "StrCpy $R0 $CMDLINE").replace(/\$\\t/g, "\t")
    .replace(/^\$\{IfNot\} \$\{Errors\}$/, "IfErrors unLogicEnd").replace(/^\$\{EndIf\}$/, "unLogicEnd:"));
  const asks = params => { try { const r = nsisRun(lines, { V: Object.assign(regsIn(), { $CMDLINE: params, $UnRemoveData: "was", $OUTDIR: "I" }) });
    if ((r.V.$UnRemoveAsked === "1") !== (r.V.$UnRemoveData === "1")) return "the page's skip and the data step disagree";
    return r.stack.length === 0 && regsBack(r.V) ? r.V.$UnRemoveData : "regs"; } catch (e) { return e.message; } };
  const F = "--delete-app-data", wrong = [];
  for (const p of [F, "/S " + F, F + " /S", "/S " + F + " /currentuser", "/S\t" + F + "\t/currentuser", "/S  " + F + "  ", "\"/X=a b\" " + F, F + "=false " + F])
    if (asks(p) !== "1") wrong.push("not asked: " + p + " -> " + asks(p));
  for (const p of ["", "/S", "/S /currentuser", F + "=false", F + "=true", F + "=0 /S", "/S " + F + "=false /currentuser", F + "-later", F + "s", "/S " + F + "base /currentuser",
    "x" + F, "/S no-" + F, "\"" + F + "\"", "\"/X=a " + F + " b\"", F + "\""]) if (asks(p) !== "0") wrong.push("asked: " + p + " -> " + asks(p));
  return { ok: wrong.length === 0 && skips, wrong, skips };
};
check(flagHolds(PAGES).ok, "uw10 an uninstall given --delete-app-data, whole and wherever it stands, clears as a ticked Remove my data does and does not ask;"
  + " =false, =true, any other value, a longer name or the name inside quotes asks for nothing (the template's"
  + " own reading of the flag is held off by tools/patch-nsis.cjs, install-plan-selftest 14f)", JSON.stringify(flagHolds(PAGES)));

/* uw23 the page's own functions run as a person drives them: shown, ticked or unticked, left by Next or by Back, and shown again.
   Silent is false; the box is the one control. */
const pageDrive = nsh => {
  const V = {}, box = { state: 0 };
  let back = "";
  const val = s => String(s).replace(/^"(.*)"$/, "$1").replace(/\$\{BST_CHECKED\}/g, "1").replace(/\$[A-Za-z0-9]+/g, m => (V[m] !== undefined ? V[m] : m));
  const run = name => {
    const lines = fn(nsh, name).split("\n").filter(Boolean).map(l => l.replace(/\s+#.*$/, "")), open = [];
    if (!lines.length) throw new Error("no function " + name);
    for (const l of lines) {
      let m;
      if ((m = /^\$\{If\} (\S+) == (\S+)$/.exec(l))) { open.push(val(m[1]) === val(m[2])); continue; }
      if (l === "${If} ${Silent}") { open.push(false); continue; }
      if (l === "${Else}") { open.push(!open.pop()); continue; }
      if (l === "${EndIf}") { open.pop(); continue; }
      if (!open.every(Boolean)) continue;
      if (l === "Abort") return "skipped";
      if (/^\$\{NSD_CreateCheckbox\}/.test(l)) box.state = 0;
      else if (l === "${NSD_Check} $UnRemoveCheckbox") box.state = 1;
      else if ((m = /^\$\{NSD_OnBack\} (\S+)$/.exec(l))) back = m[1];
      else if (l === "${NSD_GetState} $UnRemoveCheckbox $0" || l === "SendMessage $UnRemoveCheckbox 0x00F0 0 0 $0") V.$0 = String(box.state);
      else if ((m = /^StrCpy (\$\w+) (\S+)$/.exec(l))) V[m[1]] = val(m[2]);
      else if ((m = /^Call (un\.RemoveData\w*)$/.exec(l))) run(m[1]);
    }
    return "shown";
  };
  const walk = (asked, steps) => {
    V.$UnRemoveData = asked ? "1" : "0"; V.$UnRemoveAsked = asked ? "1" : "0"; box.state = 0;
    const seen = [];
    for (const step of steps) {
      back = "";
      if (run("un.RemoveDataCreate") === "skipped") { seen.push("skipped"); continue; }
      const was = box.state;
      if (step.tick !== undefined) box.state = step.tick;
      if (step.by === "next") run("un.RemoveDataLeave"); else if (back) run(back);
      seen.push(was + ">" + V.$UnRemoveData);
    }
    return seen.join(" ");
  };
  try {
    const out = {
      /* Next, then Back from the page after: shown again ticked, and unticked holds. */
      unticked: walk(false, [{ tick: 1, by: "next" }, { tick: 0, by: "next" }]),
      kept: walk(false, [{ tick: 1, by: "next" }, { by: "next" }]),
      /* Left by Back, to Welcome: what was shown last is what comes back. */
      back: walk(false, [{ tick: 1, by: "next" }, { tick: 0, by: "back" }, { by: "next" }]),
      tickedThenBack: walk(false, [{ tick: 1, by: "back" }, { by: "next" }]),
      asked: walk(true, [{ by: "next" }]) };
    const ok = out.unticked === "0>1 1>0" && out.kept === "0>1 1>1" && out.back === "0>1 1>0 0>0" && out.tickedThenBack === "0>1 1>1" && out.asked === "skipped";
    return { ok, out };
  } catch (e) { return { ok: false, out: e.message }; }
};
check(pageDrive(PAGES).ok, "uw23 the Remove my data box is shown again after Back as it was last left, ticked or not, and unticked there it holds; only the"
  + " --delete-app-data switch skips the page", JSON.stringify(pageDrive(PAGES).out));
/* uw12: the walk's own comparisons: the end of the search, "." and "..". */
const walkHolds = nsh => {
  const w = macroBody(nsh, "studioDataClear").split("\n"), from = w.findIndex(l => /^FindFirst \$R1 \$R2 /.test(l)), to = w.indexOf("FindClose $R1");
  const asks = from > -1 && to > from ? w.slice(from, to).filter(l => /^(StrCmpS?|StrCpy|\$\{(If|IfNot|AndIf|AndIfNot|OrIf|OrIfNot|ElseIf|Else|Switch|Case)\})/.test(l) && !/\$\{FileExists\}/.test(l) && l !== "${Else}") : ["no walk"];
  return { ok: JSON.stringify(asks) === JSON.stringify(["StrCmp $R2 \"\" 0 +2", "${If} $R2 != \".\"", "${AndIf} $R2 != \"..\""]), asks };
};
check(walkHolds(PAGES).ok, "uw12 the walk keeps no entry of Studio's folder by its name: it tells only \".\" and \"..\" from the rest", JSON.stringify(walkHolds(PAGES)));

/* uw13: an update's or a reinstall's uninstall (the template passes /KEEP_APP_DATA, and --delete-app-data where the installer was given
   it) keeps everything: the section reads $CMDLINE before it reads $UnRemoveData. */
const scanLines = nsh => {
  const sec = macroBody(nsh, "studioRemoveUserDataSection").split("\n");
  const from = sec.indexOf("StrCpy $R0 $CMDLINE"), test = sec.indexOf("${If} $UnRemoveData == \"1\"");
  return from > 0 && test > from ? { lines: sec.slice(from - 3, test), guarded: sec.slice(0, from).some(l => l.startsWith("${IfNot} ${isUpdated}")) } : null;
};
const scanHolds = nsh => {
  const s = scanLines(nsh);
  if (!s) return { ok: false, found: false };
  const logged = [];
  const after = (cmd, was, where, reg) => { try { const r = nsisRun(s.lines, { V: Object.assign(regsIn(), { $CMDLINE: cmd, $UnRemoveData: was },
    where || { $installMode: "all", $INSTDIR: "C:\\Program Files\\Etiuda Studio", $UninstallerFrom: "C:\\Program Files\\Etiuda Studio", $PROFILE: "C:\\Users\\admin" }), reg,
    fns: { "un.etiudaOwnInstall": fnLines(nsh, "un.etiudaOwnInstall") }, stubs: { "un.etiudaKeptLog": st => logged.push(st.pop()),
      /* un.etiudaOwnSession has its own check (uw22): here it answers what `where.session` says, or keeps what it was given. */
      "un.etiudaOwnSession": st => { if (where && where.session !== undefined) st[st.length - 1] = where.session; } } });
    return r.stack.length === 0 && regsBack(r.V) ? r.V.$UnRemoveData : "regs"; } catch (e) { return e.message; } };
  /* A per-user run started from `from`, the running account's registration naming `reg`: the template has put reg in $INSTDIR, or its
     default folder where there is none, which lies under the running account's own profile. */
  const user = (from, reg, was, cmd) => after(cmd || "\"U.exe\"", was || "1", { $installMode: "CurrentUser", $UninstallerFrom: from, $PROFILE: "C:\\Users\\pat",
    $INSTDIR: reg || "C:\\Users\\pat\\AppData\\Local\\Programs\\Etiuda Studio" }, reg);
  const OWN = "C:\\Users\\pat\\AppData\\Local\\Programs\\Etiuda Studio", FAR = "D:\\Apps\\Etiuda Studio", THEIRS = "C:\\Users\\ann\\AppData\\Local\\Programs\\Etiuda Studio";
  const quiet = () => { const n = logged.length; logged.length = 0; return n === 0; };
  const named = () => { const l = JSON.stringify(logged); logged.length = 0; return l === JSON.stringify(["the data of the Windows account this copy was installed for"]); };
  const own = user(OWN, OWN) === "1" && quiet();
  const otherDrive = user(FAR, FAR) === "1" && quiet();
  const slashes = user(FAR + "\\", FAR) === "1" && user(FAR, FAR + "\\\\") === "1" && quiet();
  const otherCase = user(FAR.toUpperCase(), FAR.toLowerCase()) === "1" && quiet();
  /* Another account's copy, started by one that has its own registration, or none: $INSTDIR lies under the running account's profile. */
  const otherCopy = user(THEIRS, OWN, "1", "\"U.exe\" --delete-app-data") === "0" && named();
  const otherNone = user(THEIRS, "") === "0" && named();
  const unregistered = user(OWN, "") === "0" && named();
  const unknownFrom = user("", "") === "0" && named() && user("", OWN) === "0" && named();
  const prefix = user(FAR + " old", FAR) === "0" && named() && user("D:\\Apps", FAR) === "0" && named();
  const notAsked = user(THEIRS, "", "0") === "0" && quiet();
  const out = { own, otherDrive, slashes, otherCase, otherCopy, otherNone, unregistered, unknownFrom, prefix, notAsked,
    allUsersOtherAccount: after("\"U.exe\"", "1", { $installMode: "all", $INSTDIR: "C:\\P", $UninstallerFrom: "C:\\P", session: "0" }) === "0",
    reinstall: after("\"U.exe\" /S /KEEP_APP_DATA --delete-app-data _?=C:\\P", "1") === "0",
    update: after("\"U.exe\" /S --updated _?=C:\\P", "1") === "0",
    flagAlone: after("\"U.exe\" /S --delete-app-data", "1") === "1",
    boxTicked: after("\"U.exe\"", "1") === "1",
    boxClear: after("\"U.exe\" /KEEP_APP_DATA", "0") === "0",
  };
  /* The folder is $OUTDIR as the template's un.onInit first set it, from the $INSTDIR that the uninstaller's own restart (_?=) named,
     kept before anything sets it again: initMultiUser replaces $INSTDIR, not $OUTDIR. */
  const at = TEMPLATE_UN.indexOf("\nFunction un.onInit\n"), init = at < 0 ? [] : code(TEMPLATE_UN.slice(at, TEMPLATE_UN.indexOf("\nFunctionEnd", at)));
  const hook = macroBody(nsh, "customUnInit").split("\n"), kept = hook.indexOf("StrCpy $UninstallerFrom $OUTDIR");
  const kept1 = init[1] === "SetOutPath $INSTDIR" && init.filter(l => /SetOutPath|\$OUTDIR/.test(l)).length === 1
    && init.indexOf("!insertmacro initMultiUser") > 1 && init.indexOf("!insertmacro customUnInit") > init.indexOf("!insertmacro initMultiUser")
    && !/SetOutPath|\$OUTDIR/.test(TEMPLATE_MODE) && TEMPLATE_MODE.indexOf("StrCpy $INSTDIR $perUserInstallationFolder") > -1
    && kept > -1 && kept < hook.findIndex(l => /^SetOutPath\b/.test(l)) && (nsh.match(/StrCpy \$UninstallerFrom\b/g) || []).length === 1;
  out.keptBeforeReplaced = kept1;
  return { ok: Object.values(out).every(Boolean) && s.guarded, out, guarded: s.guarded };
};
check(scanHolds(PAGES).ok, "uw13 an uninstall run with /KEEP_APP_DATA or --updated keeps everything, --delete-app-data with it included, as the template's"
  + " reinstall passes both; --delete-app-data alone and a ticked box still clear; a per-user uninstall clears only where"
  + " the folder the uninstaller was started from is the one the running account's own registration names, on any drive; another account's copy,"
  + " no registration or a folder that only begins alike clears nothing and is named in the failure log", JSON.stringify(scanHolds(PAGES)));

/* uw22: un.etiudaOwnSession run: an all-users uninstall with no instance of the person's (started already elevated) clears only where
   the account it runs as is the one its session is logged on as; another account, no answer or nobody logged on keeps and names it. */
const sessionRun = (nsh, c) => {
  let asked = 0, freed = 0;
  const logged = [];
  const sys = (l, V) => {
    let m;
    if (/^System::Call 'secur32::GetUserNameExW\(i 2, w \.R1, \*i \$\{NSIS_MAX_STRLEN\}\)'$/.test(l)) V.$R1 = c.own;
    else if ((m = /^System::Call 'wtsapi32::WTSQuerySessionInformationW\(p 0, i -1, i (5|7), \*p \.R4, \*i \.R5\) i \.R6'$/.exec(l))) { asked++; V.$R6 = c.fails ? "0" : "1"; V.$R4 = m[1]; }
    else if ((m = /^System::Call 'kernel32::lstrcpynW\(w \.(R\d), p R4, i \$\{NSIS_MAX_STRLEN\}\) p'$/.exec(l))) V["$" + m[1]] = V.$R4 === "7" ? c.domain : c.user;
    else if (l === "System::Call 'wtsapi32::WTSFreeMemory(p R4)'") freed++;
    else throw new Error("the run does not know " + l);
  };
  try {
    const r = nsisRun(lower(fnLines(nsh, "un.etiudaOwnSession")), { V: regsIn(), stack: [c.ticked === undefined ? "1" : c.ticked], sys, inner: c.inner,
      stubs: { "un.etiudaKeptLog": st => logged.push(st.pop()) } });
    if (r.stack.length !== 1 || !regsBack(r.V) || freed !== (c.fails ? 0 : asked)) return "regs";
    return c.note ? r.V.$etiudaKeptNote || "" : r.stack[0] + "|" + logged.join(";");
  } catch (e) { return e.message; }
};
const sessionHolds = nsh => {
  const LOG = "0|the data of the account running this uninstall, which may not be the one signed in here";
  const pat = { own: "PC\\pat", domain: "PC", user: "pat" };
  const out = { same: sessionRun(nsh, pat) === "1|", otherCase: sessionRun(nsh, Object.assign({}, pat, { own: "pc\\PAT" })) === "1|",
    otherAccount: sessionRun(nsh, Object.assign({}, pat, { own: "PC\\admin" })) === LOG,
    otherDomain: sessionRun(nsh, Object.assign({}, pat, { own: "CORP\\pat" })) === LOG,
    nobody: sessionRun(nsh, { own: "NT AUTHORITY\\SYSTEM", domain: "", user: "" }) === LOG,
    noAnswer: sessionRun(nsh, Object.assign({ fails: true }, pat)) === LOG,
    noName: sessionRun(nsh, { own: "", domain: "", user: "" }) === LOG,
    notTicked: sessionRun(nsh, Object.assign({}, pat, { own: "PC\\admin", ticked: "0" })) === "0|",
    inner: sessionRun(nsh, Object.assign({}, pat, { own: "PC\\admin", inner: true })) === "1|" };
  return { ok: Object.values(out).every(Boolean), out };
};
check(sessionHolds(PAGES).ok, "uw22 an all-users uninstall started already elevated clears an account's data only where that account is the one logged on"
  + " in its session; another account, nobody logged on or no answer clears nothing and names it; an instance the person's own started"
  + " is not asked", JSON.stringify(sessionHolds(PAGES)));
/* uw24: where ticked data is kept for an account or a failed hand-off, the uninstaller's last page says so under its own text. Another account is
   named only where Windows answered all three and they differ; the other account's copy says only that the data stayed, and the failed
   hand-off that it may have. A box not ticked says nothing, and nothing else sets the note. A silent run shows no page. */
const keptPage = nsh => {
  const pat = { own: "PC\\admin", domain: "PC", user: "pat", note: true };
  const note = c => sessionRun(nsh, Object.assign({}, pat, c));
  const says = key => "$\\r$\\n$\\r$\\n$(" + key + ")";
  const handed = c => clearedWhere(nsh, Object.assign({ mode: "all", ownAppdata: "A" }, c)).note || "";
  const FROM = "D:\\Apps\\Etiuda";
  const copy = (ticked, reg) => { try { return nsisRun(lower(fnLines(nsh, "un.etiudaOwnInstall")), { V: Object.assign(regsIn(), { $UninstallerFrom: FROM }),
    stack: [ticked], reg, stubs: { "un.etiudaKeptLog": st => st.pop() } }).V.$etiudaKeptNote || ""; } catch (e) { return e.message; } };
  const lines = key => nsh.split("\n").map(l => l.trim()).filter(l => l.startsWith("LangString " + key + " ${ID} ")).map(l => l.slice(key.length + 18));
  const out = {
    otherAccount: note({}) === says("etiudaDataKeptOtherAccount"), otherDomain: note({ own: "CORP\\pat" }) === says("etiudaDataKeptOtherAccount"),
    nobody: note({ own: "NT AUTHORITY\\SYSTEM", domain: "", user: "" }) === says("etiudaDataKept"), noAnswer: note({ fails: true }) === says("etiudaDataKept"),
    noName: note({ own: "" }) === says("etiudaDataKept"), noDomain: note({ domain: "" }) === says("etiudaDataKept"),
    noUser: note({ user: "" }) === says("etiudaDataKept"),
    otherCopy: copy("1", "C:\\Else") === says("etiudaDataKept"), unregistered: copy("1", "") === says("etiudaDataKept"),
    ownCopy: copy("1", FROM) === "", copyNotTicked: copy("0", "C:\\Else") === "",
    handOffFailed: handed({ inner: true }) === says("etiudaDataMayBeKept"), handedOver: handed({ inner: true, outerAppdata: "P" }) === "",
    noHandOff: handed({ inner: false }) === "",
    catalogsPerUser: handed({ mode: "user", inner: false, left: "K" }) === says("etiudaCatalogsKept") + "$\\r$\\nK",
    catalogsSameAccount: handed({ inner: true, ownAppdata: "P", outerAppdata: "P", left: "K" }) === says("etiudaCatalogsKept") + "$\\r$\\nK",
    catalogsHandedBack: handed({ inner: true, outerAppdata: "P", left: "K" }) === says("etiudaCatalogsKept") + "$\\r$\\nK",
    strongerStands: handed({ mode: "user", inner: false, left: "K", note: "STRONGER" }) === "STRONGER",
    catalogWords: JSON.stringify(lines("etiudaCatalogsKept").map(l => l.replace(/ ;.*$/, ""))) === JSON.stringify([
      '"W\u00a0tym folderze mogły pozostać katalogi lub wprowadzone w\u00a0nich zmiany:"', '"Some catalogs, or changes made to them, may still be in this folder:"']),
    same: note({ own: "PC\\pat" }) === "", notTicked: note({ ticked: "0" }) === "", inner: note({ inner: true }) === "",
    nowhereElse: (nsh.match(/StrCpy \$etiudaKeptNote /g) || []).length === 5,
    page: nsh.includes('\nVar etiudaKeptNote\n!define MUI_FINISHPAGE_TEXT "$(MUI_UNTEXT_FINISH_INFO_TEXT)$etiudaKeptNote"\n'),
    words: JSON.stringify([lines("etiudaDataKeptOtherAccount"), lines("etiudaDataKept"), lines("etiudaDataMayBeKept")]) === JSON.stringify([
      ['"Dane pozostały na tym komputerze, ponieważ program odinstalowano z innego konta Windows niż to, które jest zalogowane."',
        '"Your data is still on this computer, because the uninstall ran under a different Windows account from the one signed in."'],
      ['"Dane pozostały na tym komputerze."', '"Your data is still on this computer."'],
      ['"Dane mogły pozostać na tym komputerze."', '"Your data may still be on this computer."']]) };
  return { ok: Object.values(out).every(Boolean), out };
};
check(keptPage(PAGES).ok, "uw24 where ticked data is kept, the uninstaller's last page says so, in both languages; another account is given as the reason only"
  + " where Windows answered all three and they differ, and after a failed hand-off the data only may be there", JSON.stringify(keptPage(PAGES).out));

/* uw15: un.etiudaAllRead: "read" where every file the mask finds in the folder opens; "unread" where one is there and cannot be read,
   which findstr would answer as "not found"; un.ClearStudioDocs asks it of studio.json first. */
const allReadHolds = nsh => {
  const run = (files, unread) => { try { const r = nsisRun(fnLines(nsh, "un.etiudaAllRead"), { files, unread, dirs: ["A", "A\\etiuda-studio"],
    V: regsIn(), stack: ["below", "A\\etiuda-studio", "studio.json"] }); return r.stack.length === 2 && r.stack[0] === "below" && regsBack(r.V) ? r.stack[1] : "regs"; }
    catch (e) { return e.message; } };
  const S = "A\\etiuda-studio\\studio.json";
  const out = { readable: run({ [S]: "{}" }, []) === "read", none: run({}, []) === "read", locked: run({ [S]: "{}" }, [S]) === "unread" };
  return { ok: Object.values(out).every(Boolean), out };
};
check(allReadHolds(PAGES).ok, "uw15 un.etiudaAllRead answers \"unread\" where a settings file is there and cannot be read, and \"read\" where it opens or is"
  + " not there", JSON.stringify(allReadHolds(PAGES)));

/* uw16: un.ClearStudioDocs run: the library folder goes only where studio.json reads before findstr and after it, and findstr
   answers "not found"; one locked while findstr searched keeps it. */
/* A command line's arguments as the C runtime splits them, and findstr's answer for its /C: strings over the map of files. */
const argsOf = line => (line.match(/(?:\\"|"(?:\\"|[^"])*"|[^\s"])+/g) || []).map(a => a.replace(/\\"|"/g, m => m === "\"" ? "" : "\""));
const findstrIn = (line, files) => {
  const a = argsOf(line), seek = a.filter(x => /^\/C:/.test(x)).map(x => x.slice(3)), text = files[a[a.length - 1]];
  return text !== undefined && seek.some(s => s && text.indexOf(s) > -1) ? "0" : "1";
};
/* studio.json as Studio's own writer leaves it, and whether the library folder stays for it. */
const savedText = doc => { let out = ""; Saved.writeSaved(path.join(ROOT, "no-such-folder", "studio.json"), doc, (f, t) => { out = t; }, "0.0.0"); return out; };
const SAVED_CASES = {
  placedAlone: [{ theme: "dark", placed: { "cat-1": "D:\\Work\\Team" } }, true],
  rootAlone: [{ root: "D:\\Work", theme: "dark" }, true],
  both: [{ root: "D:\\Work", placed: { "cat-1": "D:\\Work\\Team\\One" } }, true],
  neither: [{ theme: "dark", language: "pl" }, false],
  wordOnly: [{ theme: "dark", tabs: [{ name: "Misplaced and placed orders", dir: "C:\\placed\\one" }] }, false],
};
const studioDocsHolds = nsh => {
  const DOCS = "$DOCUMENTS\\Etiuda Studio", S = "A\\etiuda-studio\\studio.json";
  const run = (exec, unread, onExec, text) => { const took = [], left = [];
    try { const r = nsisRun(fnLines(nsh, "un.ClearStudioDocs"), { files: { [S]: text || "{}" }, dirs: [DOCS, "A", "A\\etiuda-studio"], unread: unread || [],
      V: regsIn(), stack: ["below"], exec, onExec, fns: keptFns(nsh, { "un.etiudaAllRead": fnLines(nsh, "un.etiudaAllRead") }),
      stubs: { "un.etiudaRemoveTree": st => took.push(st.pop()), "un.etiudaLeftLog": st => left.push(st.pop()), "un.etiudaKeptLog": st => st.pop() } });
      return r.stack.length === 1 && r.stack[0] === "below" && regsBack(r.V) ? took.join(";") : "regs"; } catch (e) { return e.message; } };
  const out = { free: run("1") === DOCS, named: run("0") === "", unread: run("1", [S]) === "",
    lockedDuring: run("1", [], o => o.unread.push(S)) === "" };
  for (const [name, [doc, stays]] of Object.entries(SAVED_CASES)) out[name] = run(findstrIn, [], null, savedText(doc)) === (stays ? "" : DOCS);
  const placed = savedText(SAVED_CASES.placedAlone[0]);
  out.placedUnread = run(findstrIn, [S], null, placed) === "";
  out.placedLockedDuring = run("1", [], o => o.unread.push(S), placed) === "";
  return { ok: Object.values(out).every(Boolean), out };
};
check(studioDocsHolds(PAGES).ok, "uw16 Documents\\Etiuda Studio goes only where studio.json reads before findstr and again after its answer, and names no"
  + " folder and no catalog pointed at (\"placed\", with no \"root\" beside it too); a studio.json locked while findstr searched keeps it; the word"
  + " placed inside a name or a path does not", JSON.stringify(studioDocsHolds(PAGES)));

/* uw17: the line un.ClearStudioDocs hands nsExec, run by Windows's own findstr over files on disk: its quoting, which uw16 only models. */
const findstrRuns = (nsh, lab) => {
  const line = (/^nsExec::Exec `(.*)`$/m.exec(fn(nsh, "un.ClearStudioDocs")) || [])[1] || "";
  const out = {};
  for (const [name, [doc, stays]] of Object.entries(SAVED_CASES)) {
    const dir = path.join(lab, name, "etiuda-studio");
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, "studio.json"), savedText(doc));
    const full = line.split("$SYSDIR").join(path.join(process.env.SystemRoot || "C:\\Windows", "System32")).split("$APPDATA").join(path.join(lab, name))
      .split("${APP_PACKAGE_NAME}").join("etiuda-studio");
    const end = full.indexOf("\"", 1);
    const r = spawnSync(full.slice(1, end), [full.slice(end + 2)], { windowsVerbatimArguments: true, encoding: "utf8", windowsHide: true, timeout: 30000 });
    out[name] = r.status === (stays ? 0 : 1) ? true : "exit " + r.status;
  }
  return { ok: Object.values(out).every(v => v === true), out, line };
};
const onWindows = run => { const lab = fs.mkdtempSync(path.join(os.tmpdir(), "uninstaller-page-")); try { return run(lab); } finally { fs.rmSync(lab, { recursive: true, force: true }); } };
if (process.platform !== "win32") console.log("  --   uw17 not run: findstr is Windows's");
else {
  const r17 = onWindows(lab => findstrRuns(PAGES, lab));
  check(r17.ok, "uw17 un.ClearStudioDocs's findstr line, run by Windows's findstr over files Studio's writer wrote, finds the \"placed\" key and \"root\", and"
    + " neither where the file holds neither or only the word inside a name or a path", JSON.stringify(r17));
}

/* uw18: the section's order, with what the order rests on: the template's function in the uninstaller's pass, its own second call, and
   the pinned hooks' Cancel, which quits. */
const HOOKS = read("engine/pinned/.installer-hooks.nsh");
const checkedFirst = nsh => {
  const sec = macroBody(nsh, "studioRemoveUserDataSection").split("\n");
  const ask = sec.indexOf("Call un.checkAppRunning");
  const clears = sec.findIndex(l => /^(Delete|RMDir|Rename|DeleteRegKey|DeleteRegValue|DeleteINIS\w*|!insertmacro (studioDataClear|etiudaAsUser)|Call un\.(ClearStudioDocs|etiudaRemoveTree))\b/.test(l));
  const first = sec[0] === "Section \"un.RemoveUserData\"" && sec[1] === "${IfNot} ${Silent}" && ask === 2 && sec[3] === "${EndIf}";
  const asked = /^Function un\.checkAppRunning\n\s*!insertmacro CHECK_APP_RUNNING\nFunctionEnd$/m.test(TEMPLATE_UN)
    && /\$\{If\} \$\{Silent\}\n\s*call un\.checkAppRunning\n/.test(TEMPLATE_UN)
    && /\nSection "un\.\$\{UNINSTALL_SECTION_NAME\}"\n[\s\S]*?\$\{IfNot\} \$\{Silent\}\n\s*call un\.checkAppRunning\n/.test(TEMPLATE_UN);
  const cancel = /MB_RETRYCANCEL[^\n]*IDRETRY`\nStrCpy \$R7 0\n\$\{Else\}\n[\s\S]*?SetErrorLevel 1618\nQuit\b/.test(macroBody(HOOKS, "customCheckAppRunning"));
  return { ok: first && clears > ask && asked && cancel, first, ask, clears, asked, cancel };
};
check(checkedFirst(PAGES).ok, "uw18 un.RemoveUserData asks the template's un.checkAppRunning before it clears anything, unless silent, where un.onInit has asked;"
  + " Cancel there quits, so the data and the program both stay", JSON.stringify(checkedFirst(PAGES)));

/* uw19: studioDataClear read as it branches on what the folder itself is (its attributes, as GetFileAttributesW gives them); a test of
   anything else is taken both ways, so every step it could reach is listed. */
const reaches = (nsh, attrs) => {
  const V = {}, open = [], out = [];
  const num = s => { const v = V[s] !== undefined ? V[s] : s; return /^-?(0x[0-9a-f]+|\d+)$/i.test(v) ? Number(v) : null; };
  for (const l of macroBody(nsh, "studioDataClear").split("\n").map(x => x.replace(/\s*\/\*.*?\*\/\s*/g, " ").trim())) {
    let m;
    if (/^\$\{If\}/.test(l)) { m = /^\$\{If\} (\S+) (<>|=) (\S+)$/.exec(l); const a = m && num(m[1]), b = m && num(m[3]);
      open.push(m && a !== null && b !== null ? ((a === b) === (m[2] === "=")) : "either"); continue; }
    if (/^\$\{(Else|ElseIf)\}/.test(l)) { const o = open.pop(); open.push(o === "either" ? o : !o); continue; }
    if (/^\$\{EndIf\}/.test(l)) { open.pop(); continue; }
    if (/^\$\{(AndIf|OrIf|Do|Loop|ExitDo)/.test(l) || open.some(o => o === false)) continue;
    if ((m = /^StrCpy (\$R\d) "(\$APPDATA\\\$\{APP_PACKAGE_NAME\})"$/.exec(l))) V[m[1]] = m[2];
    else if ((m = /^System::Call 'kernel32::GetFileAttributesW\(w (R\d)\) i \.(R\d)'$/.exec(l)) && V["$" + m[1]] === "$APPDATA\\${APP_PACKAGE_NAME}") V["$" + m[2]] = String(attrs);
    else if ((m = /^StrCpy (\$R\d) (0x[0-9a-f]+)$/i.exec(l))) V[m[1]] = m[2];
    else if ((m = /^IntOp (\$R\d) (\$R\d) & (0x[0-9a-f]+)$/i.exec(l)) && num(m[2]) !== null) V[m[1]] = String(num(m[2]) & Number(m[3]));
    else out.push(l.replace(/\$R\d/g, r => V[r] !== undefined && num(r) === null ? V[r] : r));
  }
  return out;
};
const linkStays = nsh => {
  const D = "$APPDATA\\${APP_PACKAGE_NAME}", out = {};
  const named = ["Push " + D, "Call un.etiudaKeptLog", "!if \"${APP_ID}\" == \"app.etiuda.studio\"", "Call un.StudioDocsKept", "!endif"].join("\n");
  for (const [name, at] of [["junction", 0x410], ["cloudFolder", 0x80410], ["fileLink", 0x420]]) out[name] = reaches(nsh, at).join("\n") === named;
  const walks = r => ["Call un.ClearStudioDocs", "RMDir \"" + D + "\""].every(l => r.indexOf(l) > -1) && r.some(l => /^FindFirst /.test(l))
    && r.join("\n").indexOf(named) < 0;
  out.real = walks(reaches(nsh, 0x10)) && walks(reaches(nsh, 0x12));
  /* No such folder: the library folder still goes, and the search finds nothing. */
  out.none = walks(reaches(nsh, -1));
  return { ok: Object.values(out).every(Boolean), out };
};
check(linkStays(PAGES).ok, "uw19 a Studio data folder that is itself a link stays and is named in the failure log, with nothing cleared and nothing read through it,"
  + " neither its key nor its settings, so the library folder stays too; a real folder, or none, is cleared as before", JSON.stringify(linkStays(PAGES)));

/* uw20: the section run whole, its data step in place, over files as Studio leaves them and others beside them. */
const PIN_TREE = lower(fnLines(HOOKS.split("${ETIUDA_REMOVE_TREE}").join("un.etiudaRemoveTree"), "un.etiudaRemoveTree"));
const sectionLines = nsh => {
  let shipped = true;
  const clear = macroBody(nsh, "studioDataClear").split("\n");
  return lower(macroBody(nsh, "studioRemoveUserDataSection").split("\n").filter(l => !/^Section(End|\b)/.test(l))
    .flatMap(l => l === "!insertmacro studioDataClear" ? clear : l === "!insertmacro etiudaAsUser studioDataRun" ? ["StrCpy $R9 \"unreached\""] : [l])
    .filter(l => { if (/^!if /.test(l)) { shipped = l === "!if \"${APP_ID}\" == \"app.etiuda.studio\""; return false; } if (l === "!endif") { shipped = true; return false; } return shipped; }));
};
const S20 = "A\\etiuda-studio", LIB = "$DOCUMENTS\\Etiuda Studio", P1 = "a".repeat(32), P2 = "b".repeat(32);
const OWN_KEYS = ["signing-key.json", "signing-key.old.json", "signing-key.old-studio-1.json", "signing-key.old-studio-1-1.json", "signing-key.replaced-studio-2.json",
  "signing-key.unopened-1.json", "etiuda-studio-key-2026.json", "key-end-owed-0123456789abcdef.json", "lead-store-key.json", "ai-key.json", "Local State"]
  .concat([P1, P2, "unowned"].flatMap(p => ["signing-key.json", "signing-key.old-studio-3.json", "lead-store-key.json"].map(n => "kept-work\\" + p + "\\" + n)));
const OWN_REST = ["studio.json", "teams.json", "team-revs.json", "relay-grant.json", "work-owner.json", "etiuda-studio-license.js", "licence-service.json", "signin-token.json",
  "key-in-store.ini", "lead-store\\place\\one.json", "relay\\room\\team.json", "Local Storage\\leveldb\\a.log", "kept-work\\last-account"];
const ELSEWHERE = ["D:\\Safe\\etiuda-studio-key-2026.json", "D:\\Catalogs\\One\\project.json", "A\\etiuda\\signing-key.json", "A\\etiuda-studio-qa\\signing-key.json", "A\\Another program\\settings.json",
  "B\\etiuda-studio\\signing-key.json", "A\\etiuda-studio.json", "$DOCUMENTS\\letter.txt", "D:\\Linked\\signing-key.json"];
const everyKey = nsh => {
  const run = (chosen, o) => {
    const files = {}, dirs = new Set(), links = { [S20 + "\\linked"]: "D:\\Linked" }, left = [], stayed = [];
    for (const p of OWN_KEYS.concat(OWN_REST).map(n => S20 + "\\" + n).concat(ELSEWHERE, LIB + "\\Mine\\project.json")) {
      files[p] = "planted";
      for (let i = p.indexOf("\\"); i > 0; i = p.indexOf("\\", i + 1)) dirs.add(p.slice(0, i));
    }
    files[S20 + "\\studio.json"] = savedText(Object.assign({ theme: "dark" }, o && o.root ? { root: "D:\\Catalogs" } : {}));
    const before = JSON.stringify([files, [...dirs], links]);
    const r = nsisRun(sectionLines(nsh), { files, dirs, links, locked: o && o.locked || [], exec: findstrIn, reg: "C:\\P",
      V: Object.assign(regsIn(), { $R8: "r8", $R9: "r9", $CMDLINE: "\"U.exe\"", $UnRemoveData: chosen, $installMode: "CurrentUser", $UninstallerFrom: "C:\\P" }), stack: ["below"],
      fns: keptFns(nsh, { "un.etiudaRemoveTree": PIN_TREE, "un.etiudaOwnInstall": fnLines(nsh, "un.etiudaOwnInstall"), "un.ClearStudioDocs": fnLines(nsh, "un.ClearStudioDocs"),
        "un.etiudaAllRead": fnLines(nsh, "un.etiudaAllRead") }),
      stubs: { "un.checkAppRunning": () => {}, "un.etiudaLeftLog": st => left.push(st.pop()), "un.etiudaKeptLog": st => stayed.push(st.pop()) } });
    return { there: Object.keys(files).sort(), folder: dirs.has(S20), library: dirs.has(LIB), links: Object.keys(links), left, stayed, same: JSON.stringify([files, [...dirs], links]) === before,
      named: r.V.$etiudaKeptNote || "",
      whole: r.stack.length === 1 && r.stack[0] === "below" && r.V.$R8 === "r8" && r.V.$R9 === "r9" };
  };
  const out = {}, others = ELSEWHERE.slice().sort(), is = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  try {
    const taken = run("1"), rooted = run("1", { root: true }), kept = run("0"), key = S20 + "\\kept-work\\" + P2 + "\\signing-key.json", held = run("1", { locked: [key] });
    out.keysLeft = taken.there.filter(p => p.startsWith(S20 + "\\"));
    out.taken = is(taken.there, others) && !taken.folder && !taken.library && !taken.links.length && !taken.left.length && !taken.stayed.length && taken.whole;
    out.rooted = is(rooted.there, others.concat(LIB + "\\Mine\\project.json").sort()) && !rooted.folder && rooted.whole
      && !rooted.left.length && is(rooted.stayed, [LIB]) && rooted.named === "$\\r$\\n$\\r$\\n$(etiudaCatalogsKept)$\\r$\\n" + LIB && !taken.named;
    out.kept = kept.same && !kept.left.length && !kept.stayed.length && kept.whole;
    out.held = is(held.there, others.concat(key).sort()) && is(held.left, [S20 + "\\kept-work"]) && !held.stayed.length && held.whole;
  } catch (e) { out.threw = e.message; }
  return { ok: out.taken === true && out.rooted === true && out.kept === true && out.held === true, out };
};
check(everyKey(PAGES).ok, "uw20 with Remove my data chosen every key in Studio's folder goes, retired, set aside under any account and backed up there, with the rest of it and"
  + " a link inside as itself; a key file saved elsewhere, a catalog in a chosen folder, another program's folder, the desk's, a test build's and another"
  + " Windows user's stay; not chosen, every file stays; a key that cannot be removed is named in the failure log", JSON.stringify(everyKey(PAGES)));

/* uw25: what is left of the library folder, run over the data step's own look at it: the path the last page takes, only where a catalog
   is left or a folder cannot be listed, the failure log's entries for what could not be removed, and those for what was kept. */
const libraryLeft = nsh => {
  const DOCS = "$DOCUMENTS\\Etiuda Studio", S = "A\\etiuda-studio\\studio.json", FAR = "D:\\Elsewhere";
  const run = (o) => { const left = [], stayed = [];
    try { const r = nsisRun(fnLines(nsh, o.fn || "un.ClearStudioDocs"), { files: Object.assign({ [S]: o.doc || "{}" }, o.files), dirs: ["A", "A\\etiuda-studio"].concat(o.dirs || []),
      links: o.links, unlisted: o.unlisted, barred: o.barred, V: regsIn(), stack: ["below"], exec: o.exec || "1",
      fns: keptFns(nsh, { "un.etiudaAllRead": fnLines(nsh, "un.etiudaAllRead") }),
      stubs: { "un.etiudaRemoveTree": st => st.pop(), "un.etiudaLeftLog": st => left.push(st.pop()), "un.etiudaKeptLog": st => stayed.push(st.pop()) } });
      return r.stack.length === 1 && r.stack[0] === "below" && regsBack(r.V) ? JSON.stringify([r.V.$etiudaKeptFolder || "", left, stayed]) : "regs"; } catch (e) { return e.message; } };
  const said = JSON.stringify([DOCS, [], [DOCS]]), logged = JSON.stringify(["", [], [DOCS]]), nothing = JSON.stringify(["", [], []]);
  /* A library holding these files, its folders with them, kept for studio.json. */
  const holding = (names, more) => { const dirs = new Set([DOCS]), files = {};
    for (const n of names) { const p = DOCS + "\\" + n; files[p] = "x"; for (let i = p.indexOf("\\", DOCS.length + 1); i > 0; i = p.indexOf("\\", i + 1)) dirs.add(p.slice(0, i)); }
    return Object.assign({ exec: "0", dirs: [...dirs], files }, more); };
  const full = holding(["Team\\project.json", "notes.txt"]), deep = n => holding([Array.from({ length: n }, (x, i) => i + 1).join("\\") + "\\project.json"]);
  const linked = { links: { [DOCS]: FAR }, dirs: [FAR, FAR + "\\Team"], files: { [FAR + "\\Team\\project.json"]: "x" } };
  const out = {
    named: run(full) === said,
    draftAlone: run(holding(["Team\\team.draft.json"])) === said,
    ecAlone: run(holding(["Out\\Team.EC"])) === said,
    others: run(holding(["notes.txt", "Team\\draft.json", "Team\\project.json.bak"])) === logged,
    emptyProject: run({ exec: "0", dirs: [DOCS, DOCS + "\\Team"] }) === logged,
    atBound: run(deep(8)) === said,
    pastBound: run(deep(9)) === logged,
    linkInside: run(holding([], { links: { [DOCS + "\\far"]: FAR }, dirs: [DOCS, FAR], files: { [FAR + "\\project.json"]: "x" } })) === logged,
    linkNamed: run(holding([], { links: { [DOCS + "\\old.ec"]: FAR }, dirs: [DOCS, FAR] })) === logged,
    unread: run(Object.assign({}, full, { fn: "un.StudioDocsKept" })) === said,
    link: run(linked) === said,
    linkToEmpty: run({ links: { [DOCS]: FAR }, dirs: [FAR] }) === nothing,
    dangling: run({ links: { [DOCS]: "D:\\Gone" } }) === nothing,
    unlisted: run({ exec: "0", dirs: [DOCS], unlisted: [DOCS] }) === said,
    barred: run({ exec: "0", dirs: [DOCS], unlisted: [DOCS], barred: [DOCS] }) === said,
    unlistedSub: run(holding(["Team\\notes.txt"], { unlisted: [DOCS + "\\Team"] })) === said,
    empty: run({ exec: "0", dirs: [DOCS] }) === nothing,
    notThere: run({ exec: "0" }) === nothing && run({}) === nothing,
    aFile: run({ files: { [DOCS]: "x" } }) === nothing,
    /* A folder the removal could not take: logged as not removed, and named only where a catalog is in it. */
    stuckFull: run(Object.assign({}, full, { exec: "1" })) === JSON.stringify([DOCS, [DOCS], []]),
    stuckOthers: run(Object.assign(holding(["notes.txt"]), { exec: "1" })) === JSON.stringify(["", [DOCS], []]),
    stuckEmpty: run({ dirs: [DOCS] }) === JSON.stringify(["", [DOCS], []]) };
  return { ok: Object.values(out).every(Boolean), out };
};
check(libraryLeft(PAGES).ok, "uw25 a library folder left with something in it is logged, as kept where studio.json keeps it or it is a link, and named for"
  + " the last page only where a catalog is in it (project.json, a .draft.json or an .ec) or a folder cannot be listed; a link inside is not"
  + " entered; one that is empty, not there or a link leading nowhere says nothing", JSON.stringify(libraryLeft(PAGES).out));

/* uw26: the label MUI makes for the finish text cuts a path with no space in it at its edge and reads an & as a mnemonic. */
const finishLabel = nsh => {
  const m = macroBody(nsh, "customUninstallPage"), show = fn(nsh, "un.etiudaFinishShow").split("\n").map(l => l.replace(/\s+# plant:\S+$/, ""));
  return /^!define MUI_PAGE_CUSTOMFUNCTION_SHOW un\.etiudaFinishShow$/m.test(m)
    && show.includes("FindWindow $0 \"#32770\" \"\" $HWNDPARENT $0") && show.includes("FindWindow $1 \"Static\" \"\" $0 $1")
    /* SS_EDITCONTROL 0x2000, which breaks a word longer than the line, and SS_NOPREFIX 0x80. */
    && show.includes("${NSD_AddStyle} $1 0x2080") && show.includes("Call un.TurnResume");
};
check(finishLabel(PAGES), "uw26 the uninstaller's last page wraps a long path inside its label and shows an & in it, the turning resumed as before");

if (PLANTS) {
  const sub = (text, from, to) => { const n = text.split(from).length - 1; return n === 1 ? text.replace(from, to) : null; };
  const must = (text, from, to) => { const r = sub(text, from, to); if (r === null) throw new Error("the control's anchor is not found exactly once: " + from.slice(0, 60)); return r; };
  const gone = (ok, line) => check(ok === false, line);
  try {
    /* uw1 controls: the page not registered; the box raw; the page registered before Welcome. */
    gone(ownPage(model(must(PAGES, "  UninstPage custom un.RemoveDataCreate un.RemoveDataLeave\n", ""))), "uw1 control: no UninstPage of its own reads red");
    gone(ownPage(model(must(PAGES, "${NSD_CreateCheckbox} 0 0", "System::Call 'user32::CreateWindowEx(i 0, t \"BUTTON\"' ${NSD_CreateCheckbox} 0 0"))), "uw1 control: a CreateWindowEx in the create function reads red");
    gone(ownPage(model(must(must(PAGES, "  UninstPage custom un.RemoveDataCreate un.RemoveDataLeave\n", ""), "  !define MUI_PAGE_CUSTOMFUNCTION_SHOW un.TurnUnWelcomeShow\n", "  UninstPage custom un.RemoveDataCreate un.RemoveDataLeave\n  !define MUI_PAGE_CUSTOMFUNCTION_SHOW un.TurnUnWelcomeShow\n"))), "uw1 control: the page registered before Welcome reads red");
    /* uw2 controls: the box moved; the note narrowed to the old column; the note lowered. */
    gone(placedLikeDesk(model(must(PAGES, "${NSD_CreateCheckbox} 0 0 100%", "${NSD_CreateCheckbox} 120 108u 195u"))), "uw2 control: the box back in the welcome column reads red");
    gone(placedLikeDesk(model(must(PAGES, "${NSD_CreateLabel} 0 18u 100% 60u", "${NSD_CreateLabel} 0 18u 195u 60u"))), "uw2 control: the note narrower than the page reads red");
    gone(placedLikeDesk(model(must(PAGES, "${NSD_CreateLabel} 0 18u 100% 60u", "${NSD_CreateLabel} 0 24u 100% 60u"))), "uw2 control: the note lowered reads red");
    /* uw3 controls: a box left on the Welcome page; the text label shortened again. */
    gone(welcomeBare(model(must(PAGES, '"STR:$(TurnUnWelcomeText)"\n  FunctionEnd', '"STR:$(TurnUnWelcomeText)"\n    ${NSD_CreateCheckbox} 120u 108u 195u 12u "$(RemoveDataCheckbox)"\n  FunctionEnd'))), "uw3 control: a checkbox on the Welcome page reads red");
    gone(welcomeBare(model(must(PAGES, '"STR:$(TurnUnWelcomeText)"\n  FunctionEnd', '"STR:$(TurnUnWelcomeText)"\n    System::Call \'user32::MoveWindow(p $mui.WelcomePage.Text, i 1, i 2, i 3, i 4, i 1)\'\n  FunctionEnd'))), "uw3 control: the welcome text shortened again reads red");
    /* uw3b control: the silent skip removed. */
    gone(silentSkips(model(must(PAGES, "    ${If} ${Silent}\n      Abort\n    ${EndIf}\n    ${If} $UnRemoveAsked == \"1\"", "    ${If} $UnRemoveAsked == \"1\""))), "uw3b control: no silent skip reads red");
    /* uw5 control: one place spelled out as the shipped folder. */
    gone(ownFolder(must(PAGES, 'Push "$APPDATA\\${APP_PACKAGE_NAME}\\$R2"\n              Call un.etiudaRemoveTree', 'Push "$APPDATA\\etiuda-studio\\$R2"\n              Call un.etiudaRemoveTree')).ok, "uw5 control: one folder spelled out as the shipped name reads red");
    /* uw6 controls: a survivor left unnamed; the folder left standing. */
    gone(namesAndEmpties(must(PAGES, "              Call un.etiudaLeftLog\n", "")).ok, "uw6 control: an entry the walk could not take left unnamed reads red");
    gone(namesAndEmpties(must(PAGES, "        RMDir \"$APPDATA\\${APP_PACKAGE_NAME}\"\n", "")).ok, "uw6 control: the emptied folder left standing reads red");
    /* uw7 controls: no run in the person's instance; the elevated instance clearing whatever; the same account cleared from the person's instance. */
    gone(placeHolds(must(PAGES, "      !insertmacro etiudaAsUser studioDataRun\n", "")).ok, "uw7 control: no run in the person's instance, the administrator's profile cleared, reads red");
    gone(placeHolds(must(PAGES, "      ${If} $R9 != \"ran\"\n", "      ${If} 1 == 1\n")).ok,
      "uw7 control: the elevated instance clearing whatever the person's instance did reads red");
    gone(placeHolds(must(PAGES, "        ${OrIfNot} ${UAC_IsInnerInstance}\n", "        ${OrIf} $R9 == \"unreached\"\n")).ok,
      "uw7 control: the elevated instance clearing the administrator's profile where the hand-off failed reads red");
    gone(placeHolds(must(PAGES, "  ${If} $APPDATA == $R8\n    StrCpy $R9 \"same\"\n  ${Else}\n    !insertmacro studioDataClear\n    StrCpy $R8 $etiudaKeptFolder\n    StrCpy $R9 \"ran\"\n  ${EndIf}\n",
      "  !insertmacro studioDataClear\n  StrCpy $R9 \"ran\"\n")).ok, "uw7 control: the same account's profile cleared from the person's instance reads red");
    /* uw9 controls: the folder taken though studio.json names one; a link entered. */
    gone(docsHold(must(PAGES, "    StrCmp $R1 \"1\" 0 unStudioDocsKept\n", "")).ok, "uw9 control: the default taken though studio.json names a folder reads red");
    gone(docsHold(must(PAGES, "    IntCmp $R1 0x10 0 unStudioDocsKept unStudioDocsKept\n    # A studio.json", "    # A studio.json")).ok, "uw9 control: a linked library folder not skipped reads red");
    /* uw10 control: the flag read and not acted on. */
    gone(flagHolds(must(PAGES, "    StrCpy $UnRemoveData \"1\"\n    StrCpy $UnRemoveAsked \"1\"\n    Goto unFlagDone\n", "    Goto unFlagDone\n")).ok, "uw10 control: the flag read and not acted on reads red");
    gone(flagHolds(must(PAGES, "    StrCpy $R4 $R0 1 17\n", "    StrCpy $R4 \"\"\n")).ok, "uw10 control: the name alone looked at, so =false asks, reads red");
    gone(flagHolds(must(PAGES, "    StrCmp $R3 \"in\" unFlagNext\n", "")).ok, "uw10 control: the name inside quotes taken reads red");
    /* uw8 control: the log opened for writing over. */
    gone(leftLogHolds(must(PAGES, "FileOpen $R7 \"$TEMP\\${ETIUDA_FAIL_LOG}\" a", "FileOpen $R7 \"$TEMP\\${ETIUDA_FAIL_LOG}\" w")).ok, "uw8 control: the log opened for writing over reads red");
    /* uw13 control: the scan's /KEEP_APP_DATA test gone. */
    gone(scanHolds(must(PAGES, "      StrCmp $R1 \"/KEEP_APP_DATA\" unStudioKeep\n", "")).ok, "uw13 control: /KEEP_APP_DATA not read reads red");
    gone(scanHolds(must(PAGES, "    Call un.etiudaOwnInstall\n", "")).ok, "uw13 control: a per-user uninstall clearing whichever account runs it reads red");
    gone(scanHolds(must(PAGES, "    StrCpy $R2 $UninstallerFrom\n", "    StrCpy $R2 $INSTDIR\n")).ok, "uw13 control: the template's $INSTDIR compared, another account's copy read as one's own, reads red");
    gone(scanHolds(must(PAGES, "    StrCmp $R1 \"\" unOwnNot\n", "")).ok, "uw13 control: nothing registered and no folder known read as a match reads red");
    gone(scanHolds(must(PAGES, "  StrCpy $UninstallerFrom $OUTDIR\n", "  StrCpy $UninstallerFrom $INSTDIR\n")).ok, "uw13 control: the folder kept after the template replaced it reads red");
    /* uw22 controls: any account taken as the one logged on; the person's own instance asked about its own account. */
    gone(sessionHolds(must(PAGES, "    StrCmp $R1 \"$R2\\$R3\" unSessionDone\n", "    Goto unSessionDone\n")).ok, "uw22 control: any account taken as the one logged on reads red");
    gone(sessionHolds(must(PAGES, "    ${If} ${UAC_IsInnerInstance}\n      Goto unSessionDone\n    ${EndIf}\n", "")).ok, "uw22 control: an instance the person's own started asked about its account reads red");
    /* uw15 control: a file that cannot be opened counted as read. */
    gone(allReadHolds(must(PAGES, "    StrCpy $R4 \"unread\"\n", "")).ok, "uw15 control: a file that cannot be read counted as read reads red");
    /* uw9 control: studio.json not read first. */
    gone(docsHold(must(PAGES, "    # A studio.json that is there and cannot be read keeps the folder: findstr would answer it as not found.\n    Push \"$APPDATA\\${APP_PACKAGE_NAME}\"\n    Push \"studio.json\"\n    Call un.etiudaAllRead\n    Pop $R1\n    StrCmp $R1 \"read\" 0 unStudioDocsKept\n", "")).ok,
      "uw9 control: the folder taken though studio.json cannot be read reads red");
    gone(studioDocsHolds(must(PAGES, "    StrCmp $R1 \"read\" 0 unStudioDocsKept\n    Push $R0\n", "    Push $R0\n")).ok,
      "uw16 control: studio.json not looked at again after findstr reads red");
    /* uw16 and uw17 controls: "placed" not looked for; looked for without its quotes. */
    const SEEK = " /C:\"\\\"placed\\\"\"";
    gone(studioDocsHolds(must(PAGES, SEEK, "")).ok, "uw16 control: a catalog pointed at not looked for reads red");
    gone(studioDocsHolds(must(PAGES, SEEK, " /C:placed")).ok, "uw16 control: the word looked for without the key's quotes reads red");
    if (process.platform === "win32") gone(onWindows(lab => findstrRuns(must(PAGES, SEEK, " /C:\"placed\""), lab)).ok, "uw17 control: the key's quotes not escaped, so lost to findstr, reads red");
    /* uw18 controls: the check after the clear; the check gone. */
    const ASK = "  ${IfNot} ${Silent}\n    Call un.checkAppRunning\n  ${EndIf}\n";
    gone(checkedFirst(must(must(PAGES, ASK, ""), "SectionEnd\n!macroend\n!endif\n", ASK + "SectionEnd\n!macroend\n!endif\n")).ok, "uw18 control: the running check after the clear reads red");
    gone(checkedFirst(must(PAGES, ASK, "")).ok, "uw18 control: no running check before the clear reads red");
    /* uw19 controls: the folder not looked at; a link told only by being a folder. */
    gone(linkStays(must(PAGES, "      ${If} $R4 <> 0x10\n", "      ${If} 0 = 1\n")).ok, "uw19 control: a link walked as a folder reads red");
    gone(linkStays(must(PAGES, "      IntOp $R4 $R4 & 0x410\n      ${If}", "      IntOp $R4 $R4 & 0x10\n      ${If}")).ok, "uw19 control: the link bit not looked at reads red");
    gone(linkStays(must(PAGES, "        Push $R3\n        Call un.etiudaKeptLog\n        !if", "        Push $R3\n        Call un.etiudaRemoveTree\n        !if")).ok, "uw19 control: the link itself removed reads red");
    /* uw24 to uw26 controls: nothing handed back; a stronger note written over; an empty folder named; the label left as MUI makes it. */
    gone(keptPage(must(PAGES, "        StrCpy $etiudaKeptFolder $R8\n", "")).ok, "uw24 control: the folder not handed back from the person's instance reads red");
    gone(keptPage(must(PAGES, "        ${If} $etiudaKeptNote == \"\"\n", "        ${If} 1 == 1\n")).ok, "uw24 control: a stronger note written over reads red");
    gone(libraryLeft(must(PAGES, "      StrCmp $R2 \".\" unHoldsNext\n", "")).ok, "uw25 control: an empty folder read as holding something reads red");
    gone(libraryLeft(must(PAGES, "      Call un.StudioDocsKept\n    unStudioDocsDone:", "    unStudioDocsDone:")).ok, "uw25 control: a folder kept and not named reads red");
    gone(libraryLeft(must(PAGES, "      StrCmp $R4 \".ec\" unCatalogFound unCatalogNext\n", "")).ok, "uw25 control: any file taken for a catalog reads red");
    gone(libraryLeft(must(PAGES, "      StrCmp $R2 \"project.json\" unCatalogFound\n", "")).ok, "uw25 control: a catalog's own file not looked for reads red");
    gone(libraryLeft(must(PAGES, "      IntOp $R4 $R4 & 0x410\n      IntCmp $R4 0x410", "      IntOp $R4 $R4 & 0x10\n      IntCmp $R4 0x410")).ok, "uw25 control: a link inside entered reads red");
    gone(libraryLeft(must(PAGES, "      IntCmp $R4 0x410 unCatalogNext\n", "")).ok, "uw25 control: a linked folder taken for a catalog by its name reads red");
    gone(libraryLeft(must(PAGES, "      IntCmp $etiudaDepth 8 unCatalogNext 0 unCatalogNext\n", "")).ok, "uw25 control: the walk with no bound reads red");
    gone(libraryLeft(must(PAGES, "      IntCmp $R1 2 unHoldsNowhere\n", "")).ok, "uw25 control: a link leading nowhere read as a folder that cannot be listed reads red");
    gone(leftLogHolds(must(PAGES, "    Push \"was kept: $R0\"\n", "    Push \"step: $R0 could not be removed\"\n")).ok, "uw8 control: what was kept on purpose logged as a failed removal reads red");
    gone(finishLabel(must(PAGES, "      ${NSD_AddStyle} $1 0x2080\n", "")), "uw26 control: the label left as MUI makes it reads red");
    gone(linkStays(must(PAGES, "      StrCpy $R3 \"$APPDATA\\${APP_PACKAGE_NAME}\"\n", "      Call un.ClearStudioDocs\n      StrCpy $R3 \"$APPDATA\\${APP_PACKAGE_NAME}\"\n")).ok, "uw19 control: the settings read through the link reads red");
    /* uw12 and uw20 controls: a key kept by its name; the choice not asked for; the folders under Studio's own left. */
    const WALK = "            ${If} ${FileExists} \"$APPDATA\\${APP_PACKAGE_NAME}\\$R2\\*.*\"\n";
    const keeps = must(PAGES, WALK, "            StrCpy $R3 $R2 11\n            ${If} $R3 == \"signing-key\"\n            ${ElseIf} ${FileExists} \"$APPDATA\\${APP_PACKAGE_NAME}\\$R2\\*.*\"\n");
    gone(walkHolds(keeps).ok, "uw12 control: an entry kept by its name reads red");
    gone(everyKey(keeps).ok, "uw20 control: the signing key and its retired copies kept reads red");
    gone(everyKey(must(PAGES, "    ${If} $UnRemoveData == \"1\"\n      ${If} $installMode == \"all\"\n", "    ${If} $UnRemoveData != \"\"\n      ${If} $installMode == \"all\"\n")).ok, "uw20 control: the data taken though the choice was not made reads red");
    gone(everyKey(must(PAGES, "              Push \"$APPDATA\\${APP_PACKAGE_NAME}\\$R2\"\n              Call un.etiudaRemoveTree\n", "")).ok, "uw20 control: the folders of work set aside left reads red");
    /* uw4 control: the box read by a state that is not BM_GETCHECK. */
    gone(leaves(must(PAGES, "0x00F0 0 0 $0 # BM_GETCHECK", "0x00F1 0 0 $0 # BM_GETSTATE")), "uw4 control: the leave reading another message reads red");
  } catch (e) {
    check(false, "the controls could not be set up: " + e.message);
  }
} else console.log("  (controls skipped: ETIUDA_PLANTS=off)");

console.log((failed ? failed + " FAILED of " : "passed ") + asserted + " check(s)");
process.exit(Math.min(failed, 63));
