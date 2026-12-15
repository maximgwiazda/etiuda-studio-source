/* THE LINUX TEST BUILD: ETIUDA_PACK_LINUX_TEST, set for one packaging command, puts "Test-Linux" in the .deb's and the AppImage's file
 * names, so a package made by tools/release.mjs on Linux cannot be taken for a release. Nothing else about the package changes: the
 * product, the app id, the program and what it carries are the ordinary build's. Unset or empty, electron-builder.js's config is
 * returned as it is, the same object. tests/release-linux.mjs drives every path here. */
"use strict";

const LINUX_TEST_VAR = "ETIUDA_PACK_LINUX_TEST";
const MARK = "Test-Linux";

function given(env) { const v = env && env[LINUX_TEST_VAR]; return typeof v === "string" ? v : ""; }

/* One name for both packages, from the linux block's key, which the .deb and the AppImage share. A name that already says
   "Test-Service" (tools/test-service.cjs) keeps that, and the mark follows it. */
function linuxTestConfig(base, env) {
  if (!given(env)) return base;
  const was = base.linux && base.linux.artifactName;
  const prefix = /^Etiuda-Studio-Test-Service-/.test(String(was)) ? "Etiuda-Studio-Test-Service-" : "Etiuda-Studio-";
  return Object.assign({}, base, {
    linux: Object.assign({}, base.linux, { artifactName: prefix + MARK + "-${version}-${arch}.${ext}" }),
  });
}

module.exports = { LINUX_TEST_VAR, MARK, given, linuxTestConfig };
