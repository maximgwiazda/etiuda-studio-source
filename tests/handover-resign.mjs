/* A HANDOVER RE-SIGNS A SEALED TEAM'S EDITIONS UNDER THE NEW LEAD.
 *
 *     node tests/handover-resign.mjs
 *
 * gate-kind: node
 *
 * THE CLAIM. handoverTeam on a sealed team that keeps a recovery copy re-signs each edition sealed at the root under the new
 * lead key, sealed again under the team key, and the head it signs lists them; the team key comes from the recovery copy the
 * old key opens, so a Studio that keeps no team key of its own (`teamKeys` empty) hands over the same as one that does.
 * hr1 is that handover with no `teamKeys`; hr2 is the control with the current team key kept. Each also reports what becomes
 * of an older revision sealed at an earlier epoch, which a removal leaves at the root by design (editionsToReseal).
 *
 * hr3: a sealed team whose key opens nowhere refuses the handover and writes nothing. hr4: with no head before, the handover writes one.
 * Invented teams, keys and catalogs only.
 */
import "./reg-stand-on.mjs";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import * as Engine from "../src/engine.mjs";
import * as T from "../src/team.mjs";
import { makeKeyFile, readKeyFile, unlockKey, signCatalog, signatureHolds, recoverySecret } from "../src/sign.mjs";
import { HEAD_NAME, headOf } from "../src/relay.mjs";
import { clearScratch, dropScratch } from "./scratch.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const SCRATCH = path.join(ROOT, "scratch", "handover-resign");
const NL = String.fromCharCode(10);
const PASS = "a passphrase for the lead's key in this leg";

let asserted = 0, failed = 0;
function check(cond, line) {
  asserted++;
  if (cond) process.stdout.write("  ok   " + line + NL);
  else { failed++; process.stderr.write("  FAIL " + line + NL); }
}

/* A sealed team at epoch 2 with a recovery copy under the old key, two catalogs: for each, rev 2 sealed at epoch 2, and for
   the first also rev 1 sealed at epoch 1, all signed by the old lead; a head the old lead signed naming both rev 2. */
async function handover(name, keepKey, mode) {
  const dir = path.join(SCRATCH, name);
  fs.mkdirSync(dir, { recursive: true });
  const oldKeyPath = path.join(dir, "old-key.json"), newKeyPath = path.join(dir, "new-key.json");
  fs.writeFileSync(oldKeyPath, JSON.stringify(await makeKeyFile({ passphrase: PASS }), null, 1) + NL);
  fs.writeFileSync(newKeyPath, JSON.stringify(await makeKeyFile({ passphrase: PASS }), null, 1) + NL);
  const oldOpen = unlockKey(readKeyFile(oldKeyPath), PASS), newOpen = unlockKey(readKeyFile(newKeyPath), PASS);
  const teamId = "t-" + crypto.randomBytes(8).toString("hex"), cats = ["harbour-lamps", "salt-quay"];
  const key1 = crypto.randomBytes(32), key2 = crypto.randomBytes(32);
  let team = T.newTeam({ id: teamId, catalogs: cats, lead: { keyId: oldOpen.keyId, public: oldOpen.public }, sealed: true, exportsSealed: false });
  if (mode !== "lost") team = T.withRecovery(team, key1, recoverySecret(oldOpen));
  await T.writeTeam(dir, team, { key: oldKeyPath, passphrase: PASS });
  const held1 = (await T.heldTeam(dir, { key: oldKeyPath })).team;
  const next = await T.newEpoch(held1, { key: oldKeyPath, secret: PASS, teamKey: key2 });
  const team2 = (await T.writeTeam(dir, next.team, { key: oldKeyPath, passphrase: PASS })).team;
  const Rng = await import("../src/ring.mjs");
  for (const c of cats) Rng.addToRing(path.join(dir, "etiuda-ring.json"), await Rng.entryFor(readKeyFile(oldKeyPath), c));

  const seal = Engine.sealRules();
  const put = async (file, doc, key, epoch) => {
    const signed = await signCatalog(doc, { privateKey: oldOpen.privateKey, keyId: oldOpen.keyId });
    fs.writeFileSync(path.join(dir, file), JSON.stringify(seal.sealCatalog(key, teamId, epoch, JSON.stringify(signed))) + NL);
  };
  await put("harbour-lamps-1.ec", { id: "harbour-lamps", rev: 1, date: "2026-11-01" }, key1, 1);
  await put("harbour-lamps-2.ec", { id: "harbour-lamps", rev: 2, date: "2026-11-02" }, key2, 2);
  await put("salt-quay-2.ec", { id: "salt-quay", rev: 2, date: "2026-11-02" }, key2, 2);
  if (mode !== "nohead") fs.writeFileSync(path.join(dir, HEAD_NAME), JSON.stringify(headOf(oldOpen, team2, Date.now(), [
    { catalog: "harbour-lamps", rev: 2, edition: "2026-11-02", published: "2026-11-02" },
    { catalog: "salt-quay", rev: 2, edition: "2026-11-02", published: "2026-11-02" }]), null, 1) + NL);

  const opts = { key: newKeyPath, passphrase: PASS, oldKey: oldKeyPath, oldPassphrase: PASS, folder: dir };
  if (keepKey) opts.teamKeys = { [teamId]: { 2: new Uint8Array(key2) } };
  const before = snapshot(dir);
  let err = "";
  try { await (await import("../src/studio.mjs")).handoverTeam(dir, opts); } catch (e) { err = String(e && e.message || e); }

  /* Who signed each file now: NEW, OLD, or a reason it could not be read. */
  const signer = (file, key) => {
    let doc = null;
    try { doc = JSON.parse(seal.openSealed(key, JSON.parse(fs.readFileSync(path.join(dir, file), "utf8")))); } catch { return "unopened"; }
    const holds = (pub) => { try { return signatureHolds(doc, pub); } catch { return false; } };
    return holds(newOpen.public) ? "NEW" : holds(oldOpen.public) ? "OLD" : "nobody";
  };
  let head = null;
  try { head = JSON.parse(fs.readFileSync(path.join(dir, HEAD_NAME), "utf8")); } catch { head = null; }
  const listed = head && Array.isArray(head.editions) ? head.editions.map((e) => e.catalog + "@" + e.rev).sort().join(",") : "none";
  return {
    err,
    current: { "harbour-lamps-2.ec": signer("harbour-lamps-2.ec", key2), "salt-quay-2.ec": signer("salt-quay-2.ec", key2) },
    older: signer("harbour-lamps-1.ec", key1),
    headBy: head && head.sig ? (head.sig.keyId === newOpen.keyId ? "NEW" : head.sig.keyId === oldOpen.keyId ? "OLD" : "other") : "none",
    listed,
    untouched: snapshot(dir) === before
  };
}

/* Every file in `dir`, name and bytes, as one string: equal before and after means nothing was written there. */
function snapshot(dir) {
  return fs.readdirSync(dir).sort().map((n) => n + "=" + crypto.createHash("sha256").update(fs.readFileSync(path.join(dir, n))).digest("hex")).join(NL);
}

const said = (r) => "current editions signed by " + JSON.stringify(r.current) + ", head signed by " + r.headBy + " listing " + r.listed
  + "; the rev 1 sealed at epoch 1 is signed by " + r.older + (r.err ? "; threw: " + r.err : "");
const allNew = (r) => !r.err && Object.values(r.current).every((v) => v === "NEW") && r.headBy === "NEW"
  && r.listed === "harbour-lamps@2,salt-quay@2";

clearScratch(SCRATCH);
const bare = await handover("no-team-keys", false);
check(allNew(bare), "hr1 a handover with no team key kept re-signs every sealed edition at the root under the new lead, the team key "
  + "opened from the recovery copy, and its head lists them: " + said(bare));
const kept = await handover("team-key-kept", true);
check(allNew(kept), "hr2 CONTROL: the same handover with the current team key kept: " + said(kept));
const fresh = await handover("no-previous-head", false, "nohead");
check(allNew(fresh), "hr4 the same handover with no head at the folder writes one, signed by the new lead, naming the editions it "
  + "re-signed: " + said(fresh));
const lost = await handover("no-key-opens", false, "lost");
check(!!lost.err && lost.untouched && /team key/.test(lost.err), "hr3 a sealed team whose key opens neither from a recovery copy nor from "
  + "`teamKeys` refuses the handover by name and writes nothing, rather than leaving its editions signed by the old lead: threw "
  + JSON.stringify(lost.err) + ", folder untouched " + lost.untouched);
dropScratch(SCRATCH, "handover-resign");

process.stdout.write(NL + "handover-resign: " + (asserted - failed) + " of " + asserted + " passed" + NL);
process.exitCode = failed ? 1 : 0;
