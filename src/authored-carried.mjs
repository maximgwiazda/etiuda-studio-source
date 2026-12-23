/* WHAT THE DESKS OF A TEAM STILL CARRY ABOUT A CATALOG SOMEBODY ELSE WRITES: every flag's digest and every change, read from each member's own files. An
 * answer in the team's file stands for as long as one of them carries what it answers (src/authored-answers.mjs), so this says too whether all
 * were read (`whole`): a file that is locked, sealed under a key not here, damaged, or made from a revision not here may carry anything. */
import fs from "node:fs";
import path from "node:path";
import * as Engine from "./engine.mjs";
import { DESKS, deskOf, openedDeskFile, reviewProposal } from "./review.mjs";
import { flagDigest } from "./flags.mjs";
import { catalogFromText } from "./diff.mjs";
import { patiently } from "./whole-write.cjs";

/* One reading a file, by its place and the catalog's own, while neither has changed. */
const readings = new Map();
const stampOf = (at) => { try { const st = fs.statSync(at); return st.size + "-" + st.mtimeMs; } catch { return "-"; } };

/* One desk's file: null where it is of another catalog, or {whole, flags, changes}. */
async function readingOf(file, home, catalog, teamKeys) {
  const none = { whole: false, flags: [], changes: [] };
  let doc = null;
  try { doc = openedDeskFile(catalogFromText(String(patiently(file, () => fs.readFileSync(file, "utf8"))).replace(/^\uFEFF/, ""), file), file, teamKeys, Engine.sealRules()); } catch { return none; }
  const desk = deskOf(doc, file, Engine.deskRules());
  if (!desk) return none; /* plant:ac-unread */
  if (!desk.grew || desk.grew.id !== catalog) return null;
  const flags = doc.flags === undefined ? [] : doc.flags;
  if (!Array.isArray(flags)) return none;
  const r = await reviewProposal({ project: home, file, proposal: doc, rules: [], write: false, beside: false, again: true, log: { reviews: [], decided: [] } }).catch(() => null);
  return { whole: !!r && r.ok === true && !r.unshown, flags: flags.filter((x) => x && typeof x.r === "string").map((x) => flagDigest(x.r)),
    changes: r && r.ok ? r.changes.map((c) => [desk.id, c.key, c.fingerprint]) : [] };
}

/** What the members' desks of `team`, its folder at `folder`, carry about `catalog`, laid out at `home`: {whole, flags: Set, changes: [[desk, row, fingerprint]]}. */
async function carriedOn(folder, team, home, catalog, teamKeys) {
  const out = { whole: true, flags: new Set(), changes: [] }, root = path.join(path.resolve(folder), DESKS), stood = stampOf(path.join(home, "draft.json"));
  for (const id of (Array.isArray(team.roster) ? team.roster : []).map((e) => String((e && e.desk && e.desk.id) || "")).filter((x) => /^k-[0-9a-f]{16}$/.test(x))) {
    let names = [];
    try { names = fs.readdirSync(path.join(root, id)).filter((n) => /\.ec$/i.test(n)).sort(); } catch (e) { if (e.code !== "ENOENT") out.whole = false; continue; }
    for (const n of names) {
      const file = path.join(root, id, n), stamp = stampOf(file) + "|" + stood, was = readings.get(file + "|" + catalog);
      const got = was && was.stamp === stamp && (!was.got || was.got.whole) ? was.got : await readingOf(file, home, catalog, teamKeys);
      readings.set(file + "|" + catalog, { stamp, got });
      if (!got) continue;
      out.whole = out.whole && got.whole;
      got.flags.forEach((f) => out.flags.add(f)); out.changes.push(...got.changes);
    }
  }
  return out;
}

export { carriedOn };
