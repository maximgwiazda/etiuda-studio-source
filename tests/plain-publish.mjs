import fs from "node:fs";
import path from "node:path";
import On from "../src/on-teams.cjs";
/* A CATALOG WHOSE OWN PLACE IS A PLAIN FOLDER, PUBLISHED. publishProject takes no folder (tests/publish-no-plain.mjs): it publishes to
 * the place the project names, so a leg that needs an edition in a plain folder writes that place first (setFolder), and
 * then publishes. This was `publishProject(dir, { folder, ...opts })`, the option the product never passed.
 *
 *     import { publishAt } from "./plain-publish.mjs";
 *     await publishAt(S, dir, share, { notes: "one" });      // S is the module src/studio.mjs (or the thread's copy of it)
 * A catalog on a team publishes to that team's place and is given no folder.
 */
/** The record in `dir` given `folder` as its own place, or none where `folder` is null. */
export function setFolder(dir, folder) {
  const at = path.join(dir, "project.json"), project = JSON.parse(fs.readFileSync(at, "utf8"));
  project.folder = folder ? path.resolve(folder) : null;
  fs.writeFileSync(at, JSON.stringify(project, null, 2) + "\n");
}
export async function publishAt(S, dir, folder, opts) {
  if (!(JSON.parse(fs.readFileSync(path.join(dir, "project.json"), "utf8")).teams || []).length) setFolder(dir, folder);
  return S.publishProject(dir, opts);
}
/** The record `project` on the team `team`, whose folder here is the one the record named, with what else its row holds. */
export const onTeamRecord = (project, team, more) => On.withRow(project, Object.assign({ team, folder: project.folder || null }, more || {}));
/** The record of a catalog on one team, with that team's row read beside it: its `folder`, `relay` and `sealedTeam`, the team's id. */
export function oneTeam(project) {
  const rows = On.rowsOf(project);
  if (rows.length > 1) throw new Error("this catalog is on " + rows.length + " teams");
  return rows.length ? Object.assign({}, project, { folder: rows[0].folder || null, relay: rows[0].relay, sealedTeam: rows[0].team }) : project;
}
