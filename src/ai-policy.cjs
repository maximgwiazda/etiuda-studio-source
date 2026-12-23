"use strict";
/* WHAT AN ORGANISATION SET IN GROUP POLICY for this computer (the managed installation's values and the AI service's). On Windows
 * alone, Studio has the reg tool, at its fixed system path, write one key, HKLM\SOFTWARE\Policies\Etiuda, the key the desk reads,
 * into a file of a temporary folder, both removed at once; where reg cannot, PowerShell reads the key (src/policy-read.cjs, the desk's
 * own file byte for byte). The answer is reg query's form of the key (src/managed-policy.cjs queryForm), which keeps every letter;
 * "" where the key is not there, which is no policy; and null where the reading failed and none has succeeded, which is never no
 * policy. A failure after a reading leaves that reading standing. tests/no-model.mjs 13 holds this file to its exact statements: it
 * is the fifth exception to claim 3. */
const { execFileSync, execFile } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { queryForm } = require("./managed-policy.cjs");
const { ABOVE, POWERSHELL, ARGS, secondEnv, readSteps } = require("./policy-read.cjs");
const REG_TOOL = "C:\\Windows\\System32\\reg.exe";
const POLICY_KEY = "HKLM\\SOFTWARE\\Policies\\Etiuda";
/* A computer too slow to answer this many times in a row is taken as one that cannot. */
const LATE_MAX = 3;
let held = null, unread = "", late = 0, seen = false;
function place() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "etiuda-policy-"));
  return { dir, file: path.join(dir, "policy.reg") };
}
/* The text of the file reg wrote, or null where it is not reg's export of the key. */
function exported(at) {
  try { const bytes = fs.readFileSync(at.file); return queryForm(bytes) === null ? null : bytes.toString("utf16le", 2); } catch { return null; }
}
function gone(at) {
  if (!at) return;
  try { fs.unlinkSync(at.file); } catch { /* none was written */ }
  try { fs.rmdirSync(at.dir); } catch { /* none was made */ }
}
/* A reading's end (readSteps) as what is held of the policy. A key that is there and refused, or not read, is never no policy: a person
   without rights can bring that about. Once seen there (`seen`), a look at which nothing can be run changes nothing. */
function ended(got) {
  const kept = got.how === "refused" || got.how === "there";
  if (got.how === "text" || got.how === "none") seen = false; else if (kept || got.there === true) seen = true; /* plant:policy-seen-there */
  late = got.how === "late" ? late + 1 : 0;
  const now = got.how === "text" ? queryForm(Buffer.from("\ufeff" + got.text, "utf16le")) : got.how === "none" ? "" : null; /* plant:policy-refused */
  if (now !== null) held = now;
  unread = kept ? got.how : held !== null ? "" : seen ? (got.how === "failed" ? "there" : "waits")
    : got.how === "failed" || (got.how === "late" && late >= LATE_MAX) ? "missed" : "waits"; /* plant:policy-missed */
  return held;
}
/* The second way starts slowly, and runs where no name of the person's is a path to look in. */
function secondOpts() { return { encoding: "latin1", windowsHide: true, timeout: 15000, maxBuffer: 4 * 1024 * 1024, cwd: "C:\\Windows\\System32", env: secondEnv(os.tmpdir()) }; }
function stepNow(step, at) {
  try {
    if (step === "export") { execFileSync(REG_TOOL, ["export", POLICY_KEY, at.file, "/y"], { windowsHide: true, timeout: 5000, stdio: "ignore" }); return {}; }
    if (step === "list") return { out: execFileSync(REG_TOOL, ["query", ABOVE], { encoding: "latin1", windowsHide: true, timeout: 5000, stdio: ["ignore", "pipe", "ignore"] }) };
    return { out: execFileSync(POWERSHELL, ARGS, Object.assign(secondOpts(), { stdio: ["ignore", "pipe", "ignore"] })) };
  } catch (err) { return { err: err || new Error("not run") }; }
}
function stepLater(step, at, done) {
  const ran = (err, out) => done({ err, out });
  try {
    if (step === "export") execFile(REG_TOOL, ["export", POLICY_KEY, at.file, "/y"], { windowsHide: true, timeout: 5000 }, ran);
    else if (step === "list") execFile(REG_TOOL, ["query", ABOVE], { encoding: "latin1", windowsHide: true, timeout: 5000 }, ran);
    else execFile(POWERSHELL, ARGS, secondOpts(), ran);
  } catch (err) { done({ err: err || new Error("not run") }); }
}
function aiPolicyText() { if (process.platform !== "win32") return "";
  let at = null;
  try { at = place(); } catch { /* reg has nowhere to write, which its step says */ }
  const steps = readSteps(() => exported(at), true);
  let s = steps.next();
  while (!s.done) s = steps.next(stepNow(s.value, at));
  gone(at);
  return ended(s.value);
}
/** The same read off the main thread, for the looks taken while the policy is unread. */
function aiPolicyLook(done) { if (process.platform !== "win32") { done(""); return; }
  let at = null;
  try { at = place(); } catch { /* reg has nowhere to write, which its step says */ }
  const steps = readSteps(() => exported(at), false);
  const on = (ran) => {
    const s = steps.next(ran);
    if (!s.done) { stepLater(s.value, at, on); return; }
    gone(at);
    done(ended(s.value));
  };
  on();
}
/** What became of the last reading where it brought nothing: "" read, "waits" a later look may still answer, "missed" neither way of
 *  reading can be run here, "refused" Windows keeps the key from this person, "there" it is there and could not be read. */
function aiPolicyUnread() { return unread; }
module.exports = { aiPolicyText, aiPolicyLook, aiPolicyUnread };
