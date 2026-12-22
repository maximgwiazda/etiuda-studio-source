/* THE KEYS KEPT FOR PEOPLE AND THE TEAMS' NAMES, SEALED (core.mjs store/keys, team/key and admin/keep): each row under AES-256-GCM with a fresh nonce, bound to
 * the row by its additional data, so a row copied onto another person, team, kind, licence or version opens nothing.
 *
 * KEEP_KEYS, a Worker secret, is {"now": <version>, "keys": {"<version>": "<64 hex>"}}: rows are sealed under `now` and opened under the version
 * each names. KEEP_KEYS_NEXT, the same shape, is there only while the secret is being changed (scripts/keep-keys.mjs): the two are read as one, the
 * highest `now` sealing. Neither is in an answer, an error or a log. */
import { toHex } from "./requests.mjs";

const VERSION_RE = /^[1-9][0-9]{0,8}$/, SECRET_RE = /^[0-9a-f]{64}$/, SEALED_RE = /^[0-9a-f]{56,4096}$/;
const unhex = s => Uint8Array.from(s.match(/../g), h => parseInt(h, 16));

function readKeep(text) {
  let v;
  try { v = typeof text === "string" ? JSON.parse(text) : null; } catch { return null; }
  if (!v || typeof v !== "object" || Object.keys(v).sort().join() !== "keys,now" || !Number.isSafeInteger(v.now)
      || !v.keys || typeof v.keys !== "object" || Array.isArray(v.keys) || !Object.prototype.hasOwnProperty.call(v.keys, String(v.now))) return null;
  for (const [n, k] of Object.entries(v.keys)) if (!VERSION_RE.test(n) || !SECRET_RE.test(String(k))) return null;
  return v;
}

/** The secret as the service reads it, {now, keys}: null where it is absent or not its shape, or where the two name one version with two values. */
function keepOf(env) {
  const held = readKeep(env && env.KEEP_KEYS), next = env && env.KEEP_KEYS_NEXT ? readKeep(env.KEEP_KEYS_NEXT) : undefined;
  if (!held || next === null) return null;
  if (!next) return held;
  if (Object.keys(next.keys).some(n => held.keys[n] !== undefined && held.keys[n] !== next.keys[n])) return null;
  return { now: Math.max(held.now, next.now), keys: Object.assign({}, held.keys, next.keys) };
}

/** The versions one of the two secrets holds, none where it is absent or not its shape. */
const keepVersions = text => { const v = readKeep(text); return v ? Object.keys(v.keys).map(Number).sort((a, b) => a - b) : []; };

/* What a row is bound to: its table, its person or team, its kind, its licence where it has one, and its version. */
const storeKeysBound = r => JSON.stringify(["store_keys", r.person, r.kind, r.licence === undefined ? null : r.licence, r.rev]);
const teamKeyBound = r => JSON.stringify(["team_keys", r.team, "team", r.epoch, r.rev]);
const teamNameBound = r => JSON.stringify(["team_names", r.team, "team"]);
const catalogNameBound = r => JSON.stringify(["catalog_offers", r.id, "name"]);

const keyFor = (keep, by, use) => globalThis.crypto.subtle.importKey("raw", unhex(keep.keys[String(by)]), "AES-GCM", false, [use]);

/** `value` sealed for the row `bound` names, under the secret's present version: {sealed, by}. */
async function sealKeep(keep, bound, value) {
  const iv = globalThis.crypto.getRandomValues(new Uint8Array(12)), enc = new TextEncoder();
  const box = await globalThis.crypto.subtle.encrypt({ name: "AES-GCM", iv, additionalData: enc.encode(bound) }, await keyFor(keep, keep.now, "encrypt"), enc.encode(JSON.stringify(value)));
  return { sealed: toHex(iv) + toHex(box), by: keep.now };
}

/** What `sealed` holds for the row `bound` names, or null where it does not open. `keys`, a Map, keeps each version's key for the next row of many. */
async function openKeep(keep, bound, sealed, by, keys) {
  try {
    if (!SEALED_RE.test(String(sealed))) return null;
    const all = unhex(sealed), enc = new TextEncoder();
    const key = (keys && keys.get(by)) || keyFor(keep, by, "decrypt");
    if (keys) keys.set(by, key);
    return JSON.parse(new TextDecoder().decode(await globalThis.crypto.subtle.decrypt({ name: "AES-GCM", iv: all.subarray(0, 12), additionalData: enc.encode(bound) },
      await key, all.subarray(12))));
  } catch { return null; }
}

export { keepOf, keepVersions, sealKeep, openKeep, storeKeysBound, teamKeyBound, teamNameBound, catalogNameBound };
