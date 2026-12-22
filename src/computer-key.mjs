/* THIS COMPUTER'S OWN KEY AT THE LICENCE SERVICE (computer-key.json beside signing-key.json).
 *
 * The signing key is the person's and may be on each of their computers, so it cannot say which of them asks. This one can: an Ed25519 pair made
 * here for a sign-in in the browser, its private half sealed by the vault as the signing key's is, and never copied, backed up or put in the
 * account. It signs nothing alone: every request to the licence service the signing key signs carries its signature over the same bytes
 * (src/licence-client.mjs signHex), and the token of a sign-in is made for it. It is the account's work on this computer (shell/main.js
 * WORK_NAMES), kept once the service has answered the sign-in it was made for, and gone with a Sign out, which ends it there for good. */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { unreadAs, unreadOf, readOwn } from "./whole-write.cjs";

const COMPUTER_FILE = "computer-key.json";
const COMPUTER_KIND = "etiuda-studio-computer-key";
const HEX64 = /^[0-9a-f]{64}$/;
const rawPublic = (k) => k.export({ type: "spki", format: "der" }).subarray(-32).toString("hex");

/** Where the computer key of the work in folder `dir` sits. */
const computerKeyFile = (dir) => path.join(path.resolve(String(dir || ".")), COMPUTER_FILE);

/** A new pair, as the document that keeps it; nothing is written. Throws where the vault cannot seal. */
function makeComputer(vault) {
  const pair = crypto.generateKeyPairSync("ed25519");
  return { format: 1, kind: COMPUTER_KIND, key: rawPublic(pair.publicKey),
    sign: Buffer.from(vault.seal(pair.privateKey.export({ type: "pkcs8", format: "der" }).toString("base64"))).toString("base64") };
}
/** The key a document keeps, opened for a signature: {public, privateKey}, or null where it is none, does not open or is not whole. */
function openComputer(doc, vault) {
  if (!doc || doc.kind !== COMPUTER_KIND || !HEX64.test(String(doc.key)) || typeof doc.sign !== "string") return null;
  try {
    const privateKey = crypto.createPrivateKey({ key: Buffer.from(String(vault.open(Buffer.from(doc.sign, "base64"))), "base64"), format: "der", type: "pkcs8" });
    return rawPublic(crypto.createPublicKey(privateKey)) === doc.key ? { public: doc.key, privateKey } : null;
  } catch { return null; }
}
/** The document in `file`, or null where there is none or it does not read; one the system would not let be read answers an empty one
 *  carrying that, which opens no key. */
function readComputer(file) {
  try { const d = JSON.parse(readOwn(file, "utf8").replace(/^\uFEFF/, "")); return d && d.kind === COMPUTER_KIND ? d : null; }
  catch (e) { const none = unreadAs({}, e); return unreadOf(none) ? none : null; }
}

export { COMPUTER_FILE, computerKeyFile, makeComputer, openComputer, readComputer };
