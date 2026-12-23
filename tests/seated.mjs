/* A STUDIO THAT WORKS, AS A LEAD'S DOES, FOR A LEG THAT LOADS THE SHELL (the gate: sign in first,
 * one 14-day trial, nothing before it). A Studio nobody signed in to, or one that holds no seat, answers every closed channel in a
 * sentence marked as a stop, so a leg that asks one of those puts its profile in the state a lead's is in first: a signing key, and
 * licence-service.json as a sign-in leaves it, with a seat certificate for that key made as the licence service makes one, under a
 * throwaway root STUDIO_VENDOR_KEY names.
 *
 *     const env = await seatEnv(userDataFolder, true, legEnv);   // writes what is absent; the environment to add to the shell's
 *     await seatEnv(userDataFolder, false);                      // takes the sign-in out, so the same profile opens stopped
 *
 * THE KEY is the one the shell will read: the file STUDIO_SIGNING_KEY names in legEnv, else the profile's own. One that is there is
 * seated as it is; with none, one is written under legEnv's STUDIO_KEY_PASSPHRASE, else under
 * SEAT_PASS, which is answered then. A leg that writes the sign-in's state, or changes the key, while it runs writes the state
 * through seatState, which seats the key now there.
 * A leg that has written licence-service.json before it loads keeps every field it wrote, and is given the certificate only where it
 * wrote none. A leg whose own root the shell already trusts (STUDIO_VENDOR_KEY in legEnv) hands that root's private half as signWith,
 * and the certificate is made under it, the leg's environment left as it is. The seat runs seven more days. An installed copy cannot
 * be seated: it ignores every variable that moves a trust root (tests/shell-guards.mjs section 6), and a leg that asks one stands its
 * gate open in the copy (standGateOpen) instead. Node builtins only.
 */
import crypto from "node:crypto";
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const TREE = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const bring = (rel) => import(pathToFileURL(path.join(TREE, rel)).href);
const LIC = await bring("src/licence.mjs"), SIGN = await bring("src/sign.mjs"), ASKS = await bring("service/licence/requests.mjs");
const DAY = 86400000;
/* The passphrase of the key a seat makes. */
export const SEAT_PASS = "seat-pass";
const rawOf = (k) => k.export({ type: "spki", format: "der" }).subarray(-32).toString("hex");
const SEAT = crypto.generateKeyPairSync("ed25519"), SERVICE = crypto.generateKeyPairSync("ed25519"), SERVICE_PUB = rawOf(SERVICE.publicKey);
const SERVICE_ID = "studio-" + crypto.createHash("sha256").update(Buffer.from(SERVICE_PUB, "hex")).digest("hex").slice(0, 16);

export const SEAT_ROOT = rawOf(SEAT.publicKey);
/* The root's private half, for a leg that signs a seat certificate's delegation under the root the seated shell trusts. */
export const SEAT_SIGN = SEAT.privateKey;
/* The person the certificate names, as the service's pseudonym of them. */
export const SEAT_PERSON = crypto.createHash("sha256").update("pseudonym\nseated").digest("hex");

/* A signing key kept under SEAT_PASS, one a profile, and the ones made here, so a profile opened again is handed its passphrase again. */
const MADE = new Set();
function keyMade(pass) {
  const pair = crypto.generateKeyPairSync("ed25519"), pub = rawOf(pair.publicKey);
  MADE.add(pub);
  return SIGN.passphraseFile({ keyId: SIGN.keyIdFor(pub), public: pub, der: pair.privateKey.export({ type: "pkcs8", format: "der" }).toString("hex") }, pass || SEAT_PASS);
}

/** A seat certificate for the Studio key `pub`, made as the licence service makes one, under `root`'s private half. */
export function seatCertFor(pub, root, person) {
  const issued = Date.now() - 60000;
  const via = LIC.createTestDelegation({ key: { id: SERVICE_ID, pub: SERVICE_PUB }, may: ["licence", "relay-grant"], from: issued - 60 * DAY,
    until: issued + 300 * DAY }, root || SEAT.privateKey, "etiuda-root-test");
  const c = { kind: "etiuda-seat-certificate", format: 1, licence: "5e".repeat(16), desk: pub, person: person || SEAT_PERSON, mark: "4d".repeat(32),
    issued, until: Date.now() + 7 * DAY, via, sig: { alg: "Ed25519", keyId: SERVICE_ID } };
  c.sig.value = crypto.sign(null, Buffer.from(ASKS.seatCertBytes(c)), SERVICE.privateKey).toString("hex");
  return c;
}
/** `state` written at `file`, a profile's licence-service.json, as a sign-in leaves it: with the seat certificate for the signing key the
 *  profile holds, where the state is a sign-in's and names none of its own; one named by its person alone is made for that person. */
const SEATED = new Map();
/* The certificates written here: one names the key it was made for, so a leg that puts another key in its place is seated anew. */
const WRITTEN = new Set();
/* An account's own folder in a profile (src/kept-work.cjs) is seated under the root that profile was. */
const seatedAt = (dir) => SEATED.get(path.resolve(dir)) || { root: (SEATED.get(path.resolve(dir, "..", "..")) || {}).root };
export function seatState(file, state) {
  const at = seatedAt(path.dirname(file)), certs = state && state.seatCerts, own = certs && certs.studio;
  let pub = "";
  try { pub = String(SIGN.readKeyFile(at.key || path.join(path.dirname(file), SIGN.KEY_FILE)).public || ""); } catch { pub = ""; } /* none, or a damaged one, seats nobody */
  const stale = own && own.desk !== pub && own.sig && WRITTEN.has(own.sig.value);
  let full = state;
  if (pub && state && state.by === "signin" && (stale || !(own && own.desk))) {
    const cert = seatCertFor(pub, at.root, own && own.person);
    WRITTEN.add(cert.sig.value);
    full = Object.assign({}, state, { seatCerts: Object.assign({}, certs, { studio: cert }) });
  }
  fs.writeFileSync(file, JSON.stringify(full));
}

/** The key the seat put in the loaded profile `ud` taken out again, for a leg that begins with none; any other key stays. */
export function seatKeyGone(ud) {
  const at = SEATED.get(path.resolve(ud));
  try { if (at && MADE.has(SIGN.readKeyFile(at.key).public)) fs.rmSync(at.key); } catch { /* none, or a damaged one, is the leg's own */ }
}
/** For a loader whose legs make a key through the shell's own makeKey: the one the seat put there goes first, and the one made is seated.
 *  `ud` is the loaded shell's profile. Answers the shell's exports. */
export function keyByShell(shell, ud) {
  const make = shell.makeKey, file = path.join(ud, "licence-service.json");
  shell.makeKey = async (...a) => {
    seatKeyGone(ud);
    const made = await make(...a);
    let held = null;
    try { held = JSON.parse(fs.readFileSync(file, "utf8")); } catch { held = null; }
    if (held && held.seatCerts) delete held.seatCerts.studio;
    if (held) seatState(file, held);
    return made;
  };
  return shell;
}

function seat(ud, legEnv, signWith) {
  const own = legEnv || {}, theirs = !!(own.STUDIO_VENDOR_KEY && signWith);
  const keyAt = own.STUDIO_SIGNING_KEY || path.join(ud, SIGN.KEY_FILE), service = path.join(ud, "licence-service.json");
  fs.mkdirSync(ud, { recursive: true });
  let coming = "";
  try { coming = JSON.parse(fs.readFileSync(path.join(ud, ".work-pending"), "utf8")).to; } catch { coming = ""; }
  if (coming) { /* the start moves this account's key and seat in, so none is made in their place */
    SEATED.set(path.resolve(ud), { key: keyAt, root: theirs ? signWith : undefined });
    return theirs ? {} : { STUDIO_VENDOR_KEY: SEAT_ROOT };
  }
  if (!fs.existsSync(keyAt)) {
    fs.mkdirSync(path.dirname(keyAt), { recursive: true });
    fs.writeFileSync(keyAt, JSON.stringify(keyMade(own.STUDIO_KEY_PASSPHRASE), null, 1) + "\n");
  }
  SEATED.set(path.resolve(ud), { key: keyAt, root: theirs ? signWith : undefined });
  let held = { by: "signin", provider: "microsoft" }, pub = "";
  try { held = JSON.parse(fs.readFileSync(service, "utf8")); } catch (e) { if (e.code !== "ENOENT") held = null; } /* one the leg damaged stays so */
  if (held && !(held.by !== "signin" && fs.existsSync(service))) seatState(service, held); /* one that is no sign-in's stays byte for byte */
  try { pub = SIGN.readKeyFile(keyAt).public; } catch { pub = ""; }
  return { ...(theirs ? {} : { STUDIO_VENDOR_KEY: SEAT_ROOT }), ...(MADE.has(pub) && !own.STUDIO_KEY_PASSPHRASE ? { STUDIO_KEY_PASSPHRASE: SEAT_PASS } : {}) };
}
export async function seatEnv(ud, works, legEnv, signWith) {
  if (!works) { fs.rmSync(path.join(ud, "licence-service.json"), { force: true }); return {}; }
  return seat(ud, legEnv, signWith);
}
/* The same for a leg whose shell loader is not async, under the throwaway root whatever the leg's. */
export function seatEnvSync(ud, legEnv) { return seat(ud, legEnv); }

/* The shell's text with its gate answering true. */
function gateOpen(text, main) {
  const at = "async function worksNow() {";
  if (text.split(at).length !== 2) throw new Error("the shell has no one worksNow to stand open: " + main);
  return text.replace(at, () => "async function worksNow() { return true; }\nasync function worksNowJudged() {");
}
/* A copy of the shell (a folder named app.asar) whose gate answers true: for a leg about something else that asks it a closed channel. */
export function standGateOpen(main) { fs.writeFileSync(main, gateOpen(fs.readFileSync(main, "utf8"), main)); }
/** `load` run with the shell at `main` compiled with its gate open and no file changed: for a leg whose Studio holds no key, which no seat can stand for. */
export function withGateOpen(main, load) {
  const kinds = createRequire(import.meta.url)("node:module")._extensions, was = kinds[".js"];
  kinds[".js"] = (m, file) => (path.resolve(file) === path.resolve(main) ? m._compile(gateOpen(fs.readFileSync(file, "utf8"), main), file) : was(m, file));
  try { return load(); } finally { kinds[".js"] = was; }
}

/* For a leg about something else that presses New team: the account's copy answers as one whose signing key the licence service and the relay
   have confirmed. The check itself is tests/lead-store.mjs le44. Called by a shell loader's `ask` with the channel asked; any other is left alone. */
export function keyConfirmed(shell, channel) {
  if (channel === "studio:team-new" && shell && typeof shell.leadStoreOf === "function") Object.assign(shell.leadStoreOf(), { running: () => true, confirmed: async () => "" });
}
