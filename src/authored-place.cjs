"use strict";
/* WHERE A CATALOG SOMEBODY ELSE WRITES IS READ FROM ON ITS TEAM LEADER'S COMPUTER (src/authored-home.mjs): authored/<team>/<catalog> beside the
   teams file. CommonJS, so that shell/main.js confines a folder the page names with the same rule that made it. */
const fs = require("node:fs");
const path = require("node:path");
const TEAM_RE = /^t-[0-9a-f]{16}$/, CATALOG_RE = /^[a-z0-9][a-z0-9-]{2,63}$/, DEVICE_RE = /^(con|prn|aux|nul|com[0-9]|lpt[0-9])$/i;
const placed = (team, catalog) => TEAM_RE.test(String(team)) && CATALOG_RE.test(String(catalog)) && !DEVICE_RE.test(String(catalog));
const homeAt = (teamsFile, team, catalog) => path.join(path.dirname(path.resolve(teamsFile)), "authored", String(team), String(catalog));

/** The folder `dir` where it is one of these, {dir, team, catalog, project}, or null: exactly that path, no link among it, holding a record that
 *  names the catalog and that somebody else writes it. */
function authoredAt(teamsFile, dir) {
  const named = String(dir == null ? "" : dir);
  if (!teamsFile || !named || named.includes("\u0000") || !path.isAbsolute(named)) return null;
  const at = path.resolve(named), catalog = path.basename(at), team = path.basename(path.dirname(at)), fold = (p) => (process.platform === "win32" ? p.toLowerCase() : p);
  if (!placed(team, catalog)) return null;
  const want = homeAt(teamsFile, team, catalog);
  if (fold(at) !== fold(want)) return null; /* plant:ah-confined */
  let p = null;
  try {
    if ([want, path.dirname(want), path.dirname(path.dirname(want))].some((x) => fs.lstatSync(x).isSymbolicLink())) return null;
    p = JSON.parse(fs.readFileSync(path.join(want, "project.json"), "utf8"));
  } catch { return null; }
  return p && typeof p === "object" && p.author && typeof p.author === "object" && p.id === catalog ? { dir: want, team, catalog, project: p } : null;
}
/** The revision a desk's file grew from, kept in such a folder by its hash, `sha` "sha256:" and that hash; null anywhere else. */
const BASES = "bases";
function baseHeld(home, sha) {
  const m = /^sha256:([0-9a-f]{64})$/.exec(String(sha || ""));
  try { return m ? JSON.parse(fs.readFileSync(path.join(home, BASES, m[1] + ".json"), "utf8")) : null; } catch { return null; }
}
module.exports = { authoredAt, homeAt, placed, baseHeld, BASES };
