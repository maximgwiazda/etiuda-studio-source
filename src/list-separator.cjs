/* THE COMPUTER'S OWN LIST SEPARATOR, which Excel splits an opened .csv by: a Polish region's is ";". Read with reg query, which
   writes nothing and opens no window. A comma where there is none to read, or one no sheet is written with. */
"use strict";
const childProcess = require("node:child_process");

const REG_TOOL = "C:\\Windows\\System32\\reg.exe";
const HELD = /^ {4}sList {4}REG_SZ {4}([,;\t])\r?$/m;

function listSeparator(run, platform) {
  if ((platform || process.platform) !== "win32") return ",";
  try {
    const out = (run || childProcess.execFileSync)(REG_TOOL, ["query", "HKCU\\Control Panel\\International", "/v", "sList"],
      { encoding: "latin1", windowsHide: true, timeout: 5000, stdio: ["ignore", "pipe", "ignore"] });
    return (HELD.exec(String(out)) || [])[1] || ","; /* plant:csv-region */
  } catch { return ","; }
}

module.exports = { listSeparator };
