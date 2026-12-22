/* THE RELAY ADDRESSES THIS BUILD KNOWS, judged on the string.
 *
 *     import { relayKnown } from "./src/relay-known.mjs";
 *
 * relayKnown(url) is true only for the relay this build reaches (src/wire.cjs RELAY_ORIGIN, which a development tree alone may
 * move with ETIUDA_RELAY_ORIGIN, the way a leg points its own relay) and, in a test service build, staging's (RELAY_TEST); the
 * address as given, one trailing slash taken off, nothing resolved. It is the licence service's judgement of a door
 * (service/licence/core.mjs doorRelayOk), and src/relay.mjs doorRelayExact asks it, as do a request to
 * join (src/join.mjs) and the catalogs offered to other teams (shell/main.js). An address that only resolves to the relay (a dot segment, the default port, a host
 * in capitals) is not known: the door (src/wire.cjs relayAdmitted) refuses a dot segment outright, so a record holding one
 * would point at a relay nothing can reach, and the string's own form is the one no reading can widen.
 *
 * Pure but for the two constants src/wire.cjs fixes as it loads; no file, no network. */
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { RELAY_ORIGIN, RELAY_TEST } = require("./wire.cjs");
const RELAY_BARE = RELAY_ORIGIN.replace(/\/$/, "");
const TEST_BARE = RELAY_TEST ? RELAY_TEST.replace(/\/$/, "") : "";

/** Whether `url` names a relay this build knows: the relay, or staging's in a test service build, as the string itself with
 *  one trailing slash taken off. */
function relayKnown(url) {
  if (typeof url !== "string") return false;
  const bare = url.endsWith("/") ? url.slice(0, -1) : url;
  return bare === RELAY_BARE || (!!TEST_BARE && bare === TEST_BARE);
}

export { relayKnown };
