/* PUBLISH NAMES NO PLAIN FOLDER (the folder remnants' retirement, the last one in Studio's publish).
 *
 *     node tests/publish-no-plain.mjs        exit code is the number of failed checks, capped at 63
 *
 * The screen's Publish asks publishProject for nothing about where: a catalog publishes to its team's place, the relay team's
 * mirror on this computer, and a catalog on no team publishes nowhere. publishProject used to honour an `o.folder` all the
 * same, and published in the clear to whatever plain share a caller named. The product never passed it; only legs did. It is
 * retired, so no caller can put an edition in a folder the project does not publish to.
 *
 * pnp1 a catalog on no team, handed a plain folder, refuses with the sentence publishProject throws where it has no place, a sentence
 *      the string table (ui/lang.js) carries, and writes nothing there
 * pnp2 a catalog with a place of its own, handed another folder, publishes to its own and leaves the other empty
 * and, in a scratch copy, plant:pnp-ignore (the old line, which let the named folder win) turns pnp1 and pnp2 red
 */
import "./licensed-env.mjs";
import fs from "node:fs";
import vm from "node:vm";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { licensedOpts } from "./licensed.mjs";
import { dropScratch } from "./scratch.mjs";
import { copyPlants } from "./plant-copy.mjs";

const SELF = fileURLToPath(import.meta.url);
const ROOT = path.resolve(path.dirname(SELF), "..");
const EXPECTED = 5;
const ONLY = process.env.PUBLISH_NO_PLAIN_ONLY || "";
const PLANTS_OFF = process.env.ETIUDA_PLANTS === "off";
let asserted = 0, failed = 0;
function check(ok, line) { asserted++; if (ok) console.log("  ok   " + line); else { failed++; console.log("  FAIL " + line); } }
const only = (id) => !ONLY || ONLY === id;
const LAB = path.join(os.tmpdir(), "etiuda-publish-no-plain-" + crypto.randomBytes(4).toString("hex"));
let exitCode = 0;

try {
  const S = await import("../src/studio.mjs");
  const lic = await licensedOpts();
  const root = path.join(LAB, "projects");
  fs.mkdirSync(root, { recursive: true });
  const made = async (name) => {
    const dir = (await S.newProject(root, name, [{ code: "en", name: "English" }])).dir;
    const shelf = (await S.addTag(dir, "shelf", { en: "Openers" })).tag.id;
    await S.addCard(dir, shelf, "Warm opening", "Good day, and welcome to Lantern Quay.");
    return dir;
  };
  const ecIn = (dir) => (fs.existsSync(dir) ? fs.readdirSync(dir) : []).filter((n) => /\.ec$/i.test(n));
  const now = "2026-11-26T09:00:00.000Z";

  /* pnp1. The refusal is read, not copied: the sentence publishProject throws on the line after plant:pnp-ignore, which must be a
     key of the page's string table, run as a page runs it. */
  if (only("pnp1")) {
    const src = fs.readFileSync(path.join(ROOT, "src", "studio.mjs"), "utf8"), at = src.indexOf("/* plant:pnp-ignore */");
    const thrown = at < 0 ? null : /throw refuse\("([^"]+)"\)/.exec(src.slice(at));
    const window = {};
    vm.runInNewContext(fs.readFileSync(path.join(ROOT, "ui", "lang.js"), "utf8"), { window, String, Object, Array, JSON, Math, Number });
    const noTeam = thrown && window.STUDIO_T.table().plain.indexOf(thrown[1]) >= 0 ? thrown[1] : null;
    const dir = await made("No Team"), plain = path.join(LAB, "plain-share");
    fs.mkdirSync(plain, { recursive: true });
    let said = "";
    try { await S.publishProject(dir, Object.assign({ folder: plain, notes: "one", now }, lic)); } catch (e) { said = String(e && e.message || e); }
    check(!!noTeam && said === noTeam && ecIn(plain).length === 0 && fs.readdirSync(plain).length === 0,
      "pnp1 a catalog on no team, handed a plain folder to publish to, refuses and writes nothing there: said " + JSON.stringify(said) + " for " + JSON.stringify(noTeam)
      + ", the folder holds " + JSON.stringify(fs.readdirSync(plain)));
  }

  /* pnp2: a catalog whose own place is a stored folder (the place a publish reads from the project; the option never made one). */
  if (only("pnp2")) {
    const dir = await made("Own Place"), own = path.join(LAB, "own-place"), other = path.join(LAB, "other-share");
    fs.mkdirSync(own, { recursive: true }); fs.mkdirSync(other, { recursive: true });
    S.setPublishFolder(dir, own);
    let out = null, said = "";
    try { out = await S.publishProject(dir, Object.assign({ folder: other, notes: "one", now }, lic)); } catch (e) { said = String(e && e.message || e); }
    check(!!out && out.refused === null && path.resolve(out.folder) === path.resolve(own) && ecIn(own).length === 1 && ecIn(other).length === 0,
      "pnp2 a catalog with a place of its own, handed another folder, publishes to its own and leaves the other empty: published to "
      + (out ? JSON.stringify(out.folder) : "nothing (" + said + ")") + ", its own holds " + JSON.stringify(ecIn(own)) + ", the other " + JSON.stringify(ecIn(other)));
  }

  /* The guard, lifted in a scratch copy: the old line, which let a named folder win, turns both red. */
  if (!ONLY) copyPlants({
    root: ROOT, self: SELF, label: "publish-no-plain", onlyVar: "PUBLISH_NO_PLAIN_ONLY", timeout: 180000,
    plants: [
      { mark: "pnp-ignore", leg: "pnp1", rel: "src/studio.mjs", line: "  const folder = opts.folder ? String(opts.folder) : resolved;" },
      { mark: "pnp-ignore", leg: "pnp2", rel: "src/studio.mjs", line: "  const folder = opts.folder ? String(opts.folder) : resolved;" },
    ],
    check, skip: (line) => { asserted++; console.log("  skip " + line + (PLANTS_OFF ? "" : " (plants on, yet skipped)")); },
  });

  if (ONLY) { exitCode = Math.min(failed, 63); }
  else {
    console.log("#counts checks=" + asserted + " skipped=0 failed=" + failed + " expected=" + EXPECTED);
    if (asserted < EXPECTED) { console.log("SUITE DID NOT COMPLETE: " + asserted + " of " + EXPECTED + " checks ran"); exitCode = 78; }
    else {
      console.log(failed ? "  RESULT: FAIL " + failed + " of " + asserted : "  RESULT: ok " + asserted + " check(s)");
      exitCode = Math.min(failed, 63);
    }
  }
} catch (e) {
  console.log("FAIL publish-no-plain threw: " + (e && e.stack ? e.stack : e));
  exitCode = 1;
} finally {
  dropScratch(LAB, "publish-no-plain");
}
process.exit(exitCode);
