"use strict";
/* WHICH UPDATE NOTES THIS BUILD TAKES. The packed package.json says a test build and its stand-in key; a test build with no
 * test service of its own has no address to ask. `licenceAt` is the address src/wire.cjs reaches the licence service at. */
const N = require("../engine/pinned/shell/updates/note.cjs");

function wantOf({ testService, pkg, vendor, licenceAt }) {
  const p = pkg && typeof pkg === "object" ? pkg : {};
  const service = testService === true || !!p.etiudaTestBuild ? "test" : "live"; /* plant:un-service */
  return { service, root: N.rootsFor(service, vendor, p.etiudaUpdateRoot), noteUrl: service === "live" || testService === true ? String(licenceAt) + "note/studio" : "" };
}

module.exports = { wantOf };
