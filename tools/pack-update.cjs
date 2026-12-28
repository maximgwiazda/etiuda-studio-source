/* WHAT A PACKING IS TOLD OF ITS UPDATES, by two variables set for one packaging command; unset or empty, electron-builder.js's config is
 * returned as it is and the package is the ordinary one.
 *   ETIUDA_PACK_VERSION      x.y.z, or x.y.z-test.N in a test build: the package's version and what Windows shows of the packed copy.
 *   ETIUDA_PACK_UPDATE_ROOT  64 hex, a test build alone: a stand-in public key its update notes may be signed under, beside the vendor's.
 * A test build is the Test Service build (tools/test-service.cjs) or the installer legs' own (tools/test-identity.cjs). The two values
 * are judged by the engine's own tools/pack-update.cjs, through the pin; Studio's package holds no engine version to restamp, so its
 * config, step and read back are here. */
"use strict";

const VERSION_VAR = "ETIUDA_PACK_VERSION", ROOT_VAR = "ETIUDA_PACK_UPDATE_ROOT";
/* The packed package.json's key src/update-want.cjs wantOf reads. */
const UPDATE_ROOT_KEY = "etiudaUpdateRoot";
/* Required only where a variable is set or a package is read back, so the config loads in a tree whose engine is not yet fetched. */
const rules = () => require("../engine/pinned/tools/pack-update.cjs");

/** {version, key} as given, "" for each not given; throws on a value the engine's rules refuse. */
function given(env) {
  if (!(env && (env[VERSION_VAR] || env[ROOT_VAR]))) return { version: "", key: "" };
  const r = rules();
  return { version: r.versionGiven(env), key: r.rootGiven(env) };
}
const line = (version, key) => "Version: " + version + "; update notes under " + (key ? "the vendor's key and a stand-in " + key.slice(0, 12) : "the vendor's key alone");

/** electron-builder.js's config with what the variables say; the same object where neither is set. */
function packUpdateConfig(base, env) {
  const { version, key } = given(env);
  if (!version && !key) return base; /* plant:pack-default */
  return Object.assign({}, base, { extraMetadata: Object.assign({}, base.extraMetadata, version ? { version } : {}, key ? { [UPDATE_ROOT_KEY]: key } : {}) });
}

/** Before packing, over the config as every wrapper left it: refuses a key or a test number in a build that is not a test build, and
 *  answers the line said, `own` being package.json's version. */
function packUpdateStep(env, config, own) {
  const { version, key } = given(env), meta = (config && config.extraMetadata) || {};
  const test = !!(meta.etiudaTestService || meta.etiudaTestBuild);
  if (key && !test) throw new Error(ROOT_VAR + " is set, and only a test build takes an update note under another key"); /* plant:pack-root-test */
  if (version && rules().isTest(version) && !test) throw new Error(VERSION_VAR + " is a test number, and only a test build carries one"); /* plant:pack-version-test */
  return line(version || own, key);
}

/** After packing: what the package itself says against what was asked, as problems, and the line read back. `read(name)` is a file's bytes
 *  out of the package's asar (asarReader). */
function packUpdateBack(env, read) {
  const { version, key } = given(env), bad = [];
  const pkg = JSON.parse(read("package.json").toString("utf8")), has = String(pkg[UPDATE_ROOT_KEY] || "");
  if (version && pkg.version !== version) bad.push(VERSION_VAR + " is " + version + " and the package says " + pkg.version); /* plant:pack-back-version */
  if (has !== key) bad.push(ROOT_VAR + " was " + (key ? "set" : "unset") + " and the package " + (has ? "carries a stand-in key" : "carries none")); /* plant:pack-back-key */
  return { bad, line: line(pkg.version, has) };
}
const asarReader = (resources) => rules().asarReader(resources);

module.exports = { VERSION_VAR, ROOT_VAR, UPDATE_ROOT_KEY, given, packUpdateConfig, packUpdateStep, packUpdateBack, asarReader };
