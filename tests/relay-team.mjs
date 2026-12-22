/* A TEAM ON THE RELAY, STANDING AT A PLACE A LEG NAMES.
 *
 *     import { ON_RELAY, EMPTY_RING, relayTeamAt } from "./relay-team.mjs";
 *     const team = withChannel(newTeam({ ... }), ON_RELAY, EMPTY_RING);
 *     const made = await relayTeamAt(dir, { key, passphrase, teamId, teamKeys });
 *
 * A team file always names a relay (src/team.mjs relayOf), so a leg that writes one puts its team on the relay first. relayTeamAt writes
 * a new team at the place the project at `dir` names, which stands for the mirror: the signed team file, sealed, listing the project's
 * catalog with nobody on the roster, with the recovery copy where `teamKeys` holds the key, and the project's row for it. It answers
 * {folder, created, team, written}. With `o.rt` the team is on that relay team id and the project's record names it, as a catalog on a
 * team's does. With `o.url` it names that address: one this build does not reach keeps the shell's relay runner off the team. With
 * `o.teamsFile` it also keeps the team in that teams file, with its relay and its folder. The modules of src/ are loaded at the call,
 * after the leg has set what they read. It is a fixture and nothing Studio runs. */
import fs from "node:fs";
import path from "node:path";

export const ON_RELAY = Object.freeze({ kind: "relay", rt: "9b".repeat(16), url: "https://etiuda.dev/relay/v1" });
export const EMPTY_RING = Object.freeze({ format: 1, kind: "etiuda-ring", keys: [] });

export async function relayTeamAt(dir, o) {
  const { newTeam, writeTeam, withRecovery, recoveryOf, withChannel } = await import("../src/team.mjs");
  const { chooseSealed } = await import("../src/team-store.mjs");
  const { readKeyFile } = await import("../src/sign.mjs");
  const opts = o || {}, home = path.resolve(dir);
  const projectAt = path.join(home, "project.json");
  const project = JSON.parse(fs.readFileSync(projectAt, "utf8"));
  const folder = path.resolve(String(project.folder));
  const draftName = typeof project.draft === "string" && project.draft ? project.draft : "draft.json";
  const catalog = String(JSON.parse(fs.readFileSync(path.join(home, draftName), "utf8")).id);
  const key = readKeyFile(opts.key);
  const on = Object.assign({}, ON_RELAY, opts.rt ? { rt: opts.rt } : {}, opts.url ? { url: opts.url } : {});
  let team = withChannel(newTeam({ id: opts.teamId, catalogs: [catalog], lead: { keyId: key.keyId, public: key.public }, sealed: true, exportsSealed: true }),
    on, EMPTY_RING);
  const teamKey = opts.teamKeys && opts.teamKeys[team.id] && opts.teamKeys[team.id][team.epoch];
  if (teamKey) team = withRecovery(team, teamKey, recoveryOf(opts.key, opts.passphrase));
  const written = (await writeTeam(folder, team, { key: opts.key, passphrase: opts.passphrase })).team;
  const row = Object.assign({ team: written.id, folder }, opts.rt ? { relay: { rt: on.rt, url: on.url, lead: key.public } } : {});
  fs.writeFileSync(projectAt, JSON.stringify(Object.assign({}, project, { folder: null, teams: (project.teams || []).concat([row]) }), null, 1) + "\n");
  if (opts.teamsFile) {
    chooseSealed(opts.teamsFile, written.id, true, folder, written);
    const doc = JSON.parse(fs.readFileSync(opts.teamsFile, "utf8").replace(/^\uFEFF/, ""));
    doc.teams[written.id].relay = { rt: on.rt, url: on.url };
    fs.writeFileSync(opts.teamsFile, JSON.stringify(doc, null, 1) + "\n");
  }
  return { folder, created: true, written: JSON.parse(JSON.stringify(written)),
    team: { id: written.id, epoch: written.epoch, catalogs: 1, sealed: true, lists: true, exportsSealed: true, recovery: written.recovery !== undefined } };
}
