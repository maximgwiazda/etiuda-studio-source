"use strict";
/* WHAT AN ORGANISATION SET IN GROUP POLICY for this computer (the managed installation's values and the AI service's). Studio
 * asks Windows' reg tool, at its fixed system path and on Windows alone, to write one key, HKLM\SOFTWARE\Policies\Etiuda, the
 * key the desk reads, into a file of a temporary folder both of which are removed at once, and reads it in reg query's form
 * (src/managed-policy.cjs queryForm), which keeps every letter. The answer is that text; "" where the key is not there (the
 * tool's exit 1), which is no policy; and null where the reading failed and none has succeeded, which is never no policy. A
 * failure after a reading leaves that reading standing. tests/no-model.mjs 13 holds this file to its exact statements: it is
 * the fifth exception to claim 3. */
const { execFileSync, execFile } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { queryForm } = require("./managed-policy.cjs");
const REG_TOOL = "C:\\Windows\\System32\\reg.exe";
const POLICY_KEY = "HKLM\\SOFTWARE\\Policies\\Etiuda";
let held = null;
function place() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "etiuda-policy-"));
  return { dir, file: path.join(dir, "policy.reg") };
}
function kept(at, failed) {
  let now = null;
  if (!failed) { try { now = queryForm(fs.readFileSync(at.file)); } catch { now = null; } }
  else if (failed.status === 1 || failed.code === 1) now = "";
  if (now !== null) held = now;
  try { fs.unlinkSync(at.file); } catch { /* none was written */ }
  try { fs.rmdirSync(at.dir); } catch { /* none was made */ }
  return held;
}
function aiPolicyText() { if (process.platform !== "win32") return "";
  let at = null, failed = null;
  try {
    at = place();
    execFileSync(REG_TOOL, ["export", POLICY_KEY, at.file, "/y"], { windowsHide: true, timeout: 5000, stdio: "ignore" });
  } catch (e) { failed = e; }
  return kept(at, failed);
}
/** The same read off the main thread, for the looks taken while the policy is unread. */
function aiPolicyLook(done) { if (process.platform !== "win32") { done(""); return; }
  let at = null;
  try {
    at = place();
    execFile(REG_TOOL, ["export", POLICY_KEY, at.file, "/y"], { windowsHide: true, timeout: 5000 }, (err) => done(kept(at, err)));
  } catch (e) { done(kept(at, e)); }
}
module.exports = { aiPolicyText, aiPolicyLook };
