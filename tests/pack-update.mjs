/* WHAT A PACKING IS TOLD OF ITS UPDATES (tools/pack-update.cjs): the version given at the cut and a test build's stand-in key for
 * update notes. Bare node: nothing is packaged, and everything written goes into a folder of this run's own.
 *
 *     node tests/pack-update.mjs
 *
 *   pu1  with neither variable the config is the very object, at the tree's version, with no key
 *   pu2  the installer legs' config carries both, and the program then takes that key for its test notes
 *   pu3  a key or a test number stops an ordinary packing and is taken by a test build; a value no note could name stops any
 *   pu4  an asar read back: another version than the one given, and a key lost or not asked for, are each a problem
 *   pu5  the release refuses a stand-in key or a test number, set for the run or carried by the package
 *
 * Plants in a scratch copy prove the refusals (ETIUDA_PLANTS=off skips them). */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { copyPlants } from "./plant-copy.mjs";
import { testServiceProblems } from "../tools/sellable.mjs";

const SELF = fileURLToPath(import.meta.url);
const ROOT = path.resolve(path.dirname(SELF), "..");
const require = createRequire(import.meta.url);
const PU = require(path.join(ROOT, "tools", "pack-update.cjs"));
const ONLY = process.env.PACK_UPDATE_ONLY || "";
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), "etiuda-pack-update-"));
const KEY = "ab".repeat(32), VENDOR = "cd".repeat(32), V = PU.VERSION_VAR, R = PU.ROOT_VAR;
const OWN = JSON.parse(fs.readFileSync(path.join(ROOT, "package.json"), "utf8")).version;

let checks = 0, fails = 0, skipped = 0, ran = 0;
function check(ok, line) { checks++; if (!ok) fails++; process.stdout.write((ok ? "  ok   " : "  FAIL ") + line + "\n"); }
const skip = (line) => { skipped++; process.stdout.write("  NOT RUN " + line + "\n"); };
const LEGS = [];
const leg = (id, fn) => LEGS.push([id, fn]);
const says = (fn) => { try { return String(fn()); } catch (e) { return e.message; } };

/* electron-builder.js as a packaging command loads it, or the installer legs' config over it. */
const configOf = (env, file) => {
  const clean = Object.assign({}, process.env, { [V]: "", [R]: "", ETIUDA_PACK_TEST_SERVICE: "", ETIUDA_PACK_SELLER_ADDRESS: "",
    ETIUDA_GOOGLE_CLIENT_SECRET: "", ETIUDA_STUDIO_DIST: TMP }, env);
  const r = spawnSync(process.execPath, ["-e", "const c=require(process.argv[1]);process.stdout.write(JSON.stringify(c))",
    path.join(ROOT, file || "electron-builder.js")], { cwd: ROOT, env: clean, encoding: "utf8", windowsHide: true });
  try { return JSON.parse(r.stdout); } catch { return { extraMetadata: {}, error: String(r.stderr) }; }
};
const QA = "tools/electron-builder-test.cjs";

leg("pu1", () => {
  const base = { extraMetadata: { released: "2026-01-01" } }, plain = configOf({});
  check(PU.packUpdateConfig(base, {}) === base && PU.packUpdateConfig(base, { [V]: "", [R]: "" }) === base && !plain.error
    && plain.extraMetadata.version === undefined && plain.extraMetadata[PU.UPDATE_ROOT_KEY] === undefined,
    "pu1 with neither variable the config is the very object, names no version of its own and no key");
});

leg("pu2", () => {
  const qa = configOf({ [V]: "2.0.0-test.1", [R]: KEY }, QA), meta = qa.extraMetadata;
  const { wantOf } = require(path.join(ROOT, "src", "update-want.cjs"));
  const want = wantOf({ testService: false, pkg: meta, vendor: VENDOR, licenceAt: "https://etiuda.dev/licence/v1/" });
  check(meta.version === "2.0.0-test.1" && !!meta.etiudaTestBuild && want.service === "test" && JSON.stringify(want.root) === JSON.stringify([VENDOR, KEY]),
    "pu2 the installer legs' build carries the version and the key under its own identity, and the program takes test notes under that key: "
    + meta.version + " " + want.service + " " + [].concat(want.root).length + " root(s)" + (qa.error ? " " + qa.error.slice(0, 200) : ""));
});

leg("pu3", () => {
  const ordinary = { extraMetadata: {} }, service = { extraMetadata: { etiudaTestService: { service: "x" } } }, legs = { extraMetadata: { etiudaTestBuild: "x" } };
  const step = (env, config) => says(() => PU.packUpdateStep(env, config, OWN));
  const off = [];
  if (!/only a test build takes/.test(step({ [R]: KEY }, ordinary))) off.push("a key in an ordinary build");
  if (!/stand-in abababababab/.test(step({ [R]: KEY }, service)) || !/stand-in/.test(step({ [R]: KEY }, legs))) off.push("a key in a test build");
  if (!/only a test build carries/.test(step({ [V]: "2.0.0-test.1" }, ordinary))) off.push("a test number in an ordinary build");
  if (!/^Version: 2\.0\.0-test\.1;/.test(step({ [V]: "2.0.0-test.1" }, service))) off.push("a test number in a test build");
  if (step({}, ordinary) !== "Version: " + OWN + "; update notes under the vendor's key alone") off.push("the line with neither");
  for (const v of ["2.0", "v2.0.0", "2.0.0-dev", "2.0.0-test.0", "02.0.0"]) if (/^Version:/.test(step({ [V]: v }, service))) off.push("version " + v);
  if (!/64 hex/.test(step({ [R]: "ab" }, service))) off.push("a short key");
  check(off.length === 0, "pu3 a stand-in key or a test number stops an ordinary packing and is taken by a test build; a value no note could name"
    + " stops any" + (off.length ? ", not: " + off.join(", ") : ""));
});

/* An asar made here by @electron/asar, holding this package.json alone. */
const asarOf = async (name, pkg) => {
  const src = path.join(TMP, name + "-src"), out = path.join(TMP, name);
  for (const d of [src, out]) fs.mkdirSync(d, { recursive: true });
  fs.writeFileSync(path.join(src, "package.json"), JSON.stringify(pkg));
  await require("@electron/asar").createPackage(src, path.join(out, "app.asar"));
  return out;
};

leg("pu4", async () => {
  const good = await asarOf("good", { version: "2.1.0" }), keyed = await asarOf("keyed", { version: "2.1.0", etiudaUpdateRoot: KEY });
  const bad = (env, dir) => PU.packUpdateBack(env, PU.asarReader(dir)).bad.length;
  const got = [bad({ [V]: "2.1.0" }, good), bad({ [V]: "2.2.0" }, good), bad({ [R]: KEY }, good), bad({}, keyed), bad({ [R]: KEY }, keyed)];
  check(got.join() === "0,1,1,1,0", "pu4 a package read back at another version than the one given, or with a key lost or not asked for, is a problem: " + got.join(" "));
});

leg("pu5", async () => {
  const clean = await asarOf("sold", { version: "2.1.0" }), keyed = await asarOf("sold-keyed", { version: "2.1.0", etiudaUpdateRoot: KEY });
  const tested = await asarOf("sold-test", { version: "2.1.0-test.1" });
  const got = [testServiceProblems({ env: {}, resources: clean }), testServiceProblems({ env: { [V]: "2.1.0" } }),
    testServiceProblems({ env: { [R]: KEY } }), testServiceProblems({ env: { [V]: "2.1.0-test.1" } }),
    testServiceProblems({ resources: keyed }), testServiceProblems({ resources: tested })].map((p) => p.length);
  check(got.join() === "0,0,1,1,1,1", "pu5 the release refuses a stand-in key or a test number, set for the run or carried by the package: " + got.join(" "));
});

try {
  for (const [id, fn] of LEGS) {
    if (ONLY && id !== ONLY) continue;
    ran++;
    try { await fn(); } catch (e) { check(false, id + " threw: " + String((e && e.stack) || e).split("\n").slice(0, 3).join(" ")); }
  }
} finally { fs.rmSync(TMP, { recursive: true, force: true }); }

const TOOL = "tools/pack-update.cjs", SELL = "tools/sellable.mjs";
const PLANTS = [
  { mark: "pack-default", leg: "pu1", rel: TOOL, line: "  void version;" },
  { mark: "pack-root-test", leg: "pu3", rel: TOOL, line: "  void test;" },
  { mark: "pack-version-test", leg: "pu3", rel: TOOL, line: "  void test;" },
  { mark: "pack-back-version", leg: "pu4", rel: TOOL, line: "  void pkg;" },
  { mark: "pack-back-key", leg: "pu4", rel: TOOL, line: "  void has;" },
  { mark: "sell-root-var", leg: "pu5", rel: SELL, line: "  void env;" },
  { mark: "sell-version-var", leg: "pu5", rel: SELL, line: "  void env;" },
  { mark: "sell-root-asar", leg: "pu5", rel: SELL, line: "    void pkg;" },
  { mark: "sell-version-asar", leg: "pu5", rel: SELL, line: "    void pkg;" },
];
if (!ONLY) copyPlants({ root: ROOT, self: SELF, label: "pack-update", onlyVar: "PACK_UPDATE_ONLY", check, skip, plants: PLANTS });
const EXPECTED = ONLY ? ran : LEGS.length + PLANTS.length + 1;
check(checks + skipped === EXPECTED && ran === (ONLY ? 1 : LEGS.length),
  "pu0 every leg ran: " + (checks + skipped) + " of " + EXPECTED + (skipped ? ", " + skipped + " skipped" : ""));
process.stdout.write("#counts checks=" + checks + " skipped=" + skipped + " failed=" + fails + " expected=" + (EXPECTED + 1) + "\n");
process.exitCode = fails ? 1 : 0;
