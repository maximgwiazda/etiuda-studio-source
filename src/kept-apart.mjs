/* THE COPIES THE CHANNEL KEEPS APART in a team's mirror (channel.cjs keepApart): this computer's version of a file another computer's stood over. They stay
   here, so nothing that signs, seals, names or counts the team's catalogs takes one for the team's. */
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import * as Engine from "./engine.mjs";

const sha256 = (b) => crypto.createHash("sha256").update(b).digest("hex");

/** The catalog files at a folder's root, in order, without the copies the channel keeps apart there (channel.cjs keepApart). Such a copy is stopped by the
 *  hash it was kept with, so one signed or sealed again would go up to the team; one changed by hand since is a file like any other. Where the channel's
 *  record is there and does not read, or the copy does not, every file named as such a copy is left out: what is sent cannot be taken back. */
function catalogFiles(folder) {
  const names = fs.readdirSync(folder).filter((n) => /\.ec$/i.test(n)).sort();
  const apart = (n) => / \(conflicted copy/.test(n);
  if (!names.some(apart)) return names;
  const C = Engine.relayRules().channel;
  let refused = {};
  try {
    const st = JSON.parse(fs.readFileSync(path.resolve(folder) + ".json", "utf8"));
    const own = C.stateOf(null, 0);
    if (!st || st.kind !== own.kind || st.v !== own.v) throw new Error("the channel's record is not one");
    refused = C.stateOf(st, Date.now()).refused;
  } catch (e) { return e && e.code === "ENOENT" ? names : names.filter((n) => !apart(n)); } /* plant:ka-unread */
  return names.filter((n) => {
    const stop = Object.prototype.hasOwnProperty.call(refused, C.pathKey(n)) ? refused[C.pathKey(n)] : null;
    if (!stop || stop.why !== "kept-apart") return true;
    try { return sha256(fs.readFileSync(path.join(folder, n))) !== stop.sha; } catch { return false; }
  });
}

export { catalogFiles };
