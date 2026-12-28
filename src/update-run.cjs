"use strict";
/* THE UPDATE'S HELPER, the one program this file starts: update-helper.exe, asked for one word or left to run a Restart.
 * The pinned shell/updates/updates.cjs decides what is asked and when; this file only starts it. tests/no-model.mjs 12
 * holds it to its exact statements. */
const path = require("node:path");
const { execFile, spawn } = require("node:child_process");
const HELPER = "update-helper.exe";
const ASK_MS = 20 * 1000;

const own = (file) => { if (path.basename(String(file)).toLowerCase() !== HELPER) throw new Error("not the update's helper"); return String(file); };

/* One word of the helper's, "" where it is missing, stopped or late. */
function ask(helper, args) {
  return new Promise((done) => {
    try { execFile(own(helper), args, { windowsHide: true, timeout: ASK_MS, encoding: "utf8" }, (e, out) => done(e ? "" : String(out).trim())); }
    catch { done(""); }
  });
}
/* The copy in the updates folder, left to carry out the plan beside it, after this program has ended. */
function run(helper, plan, cwd) {
  return spawn(own(helper), ["run", String(plan)], { cwd, detached: true, windowsHide: true, stdio: ["ignore", "pipe", "ignore"] });
}

module.exports = { ask, run };
