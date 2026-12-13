/* SEAT CERTIFICATE VECTORS: node tools/seat-cert-vectors.mjs
 *
 * Writes tests/fixtures/seat-cert-vectors.json: seat certificates signed as the licence service signs them (service/licence/requests.mjs
 * seatCertBytes) under a delegation from a test root made for this run, each with the text its signature covers (`signed`), the text
 * the certificate as given yields (`bytes`, the same unless a field was changed after the signing) and the verdict
 * every checker owes it. The file is shared, byte for byte, by the engine's tests/fixtures/seat-cert-vectors.json, so one set of
 * certificates holds the service, Studio (src/desk-seat.mjs checkSeat and checkOwnSeat), the desk (shell/main.js signinCertOk) and the
 * relay's door (relay/core.cjs certWhy) to one byte form: tests/desk-seats.mjs ds2h here, tests/desk-signin.mjs ds22m there.
 *
 * The certificates of today's forms (no mark, each mark) name the person by `mark`, the service's keyed hash of their code; three carry
 * the code instead (its shape, taken only as issued before the day the checkers name) or beside the mark; the rest carry a further
 * field, a `must`, or a change after the signing. One is past the size every checker measures first (a further field of DEEP nested lists, added after the
 * signing and written compactly, since no JSON writer walks it): it has no bytes (null), and every checker refuses it without a throw.
 * The verdicts below are the rule, written by hand, never read from a checker. No private key is kept.
 */
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as Q from "../service/licence/requests.mjs";
import * as L from "../src/licence.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "tests", "fixtures", "seat-cert-vectors.json");
const DAY = 86400000, HOUR = 3600000;
const raw = (k) => crypto.createPublicKey(k).export({ type: "spki", format: "der" }).subarray(-32).toString("hex");
const root = crypto.generateKeyPairSync("ed25519"), service = crypto.generateKeyPairSync("ed25519"), desk = crypto.generateKeyPairSync("ed25519");
const servicePub = raw(service.privateKey);
const serviceId = "studio-" + crypto.createHash("sha256").update(Buffer.from(servicePub, "hex")).digest("hex").slice(0, 16);
const ISSUED = Date.UTC(2026, 11, 1, 9, 0);
const via = L.createTestDelegation({ key: { id: serviceId, pub: servicePub }, may: ["licence"], from: ISSUED - 60 * DAY, until: ISSUED + 300 * DAY },
  root.privateKey, "etiuda-root-test");
const LICENCE = "5a".repeat(16), DESK = raw(desk.privateKey);

const MARK = "6b".repeat(32), CODE = "ABCDEFGHJKMNPQRS", CODE_DAY = Date.UTC(2027, 1, 1);
/** A certificate as the service signs one, `more` its marks and further fields, `after` fields changed after the signing; `old` the
 *  code's shape (the code in the mark's place), issued at `old` where it is a time. */
function signed(more, after, span, old) {
  const c = Object.assign({ kind: "etiuda-seat-certificate", format: 1, licence: LICENCE, desk: DESK, person: "7c".repeat(32),
    mark: MARK, issued: ISSUED, until: ISSUED + (span || 20 * DAY), via, sig: { alg: "Ed25519", keyId: serviceId } }, more || {});
  if (old) { delete c.mark; c.code = CODE; }
  if (typeof old === "number") { c.issued = old; c.until = old + (span || 20 * DAY); }
  const bytes = Buffer.from(Q.seatCertBytes(c)).toString("utf8");
  c.sig.value = crypto.sign(null, Buffer.from(bytes, "utf8"), service.privateKey).toString("hex");
  const out = after ? Object.assign({}, c, after) : c;
  if (after) for (const k of Object.keys(after)) if (after[k] === undefined) delete out[k];
  return { cert: out, signed: bytes, bytes: Buffer.from(Q.seatCertBytes(out)).toString("utf8") };
}
/* The deep field's place in the file, replaced in the written text by DEEP nested lists. */
const DEEP = 20000, DEEP_AT = "deep-field-nested-past-the-stack";
const deep = () => Object.assign(signed(null, { region: DEEP_AT }), { bytes: null });
const MORE = { region: "eu-west", limits: { teams: 3, at: [1, 2] } };
/* [name, certificate, verdicts]: studioDesk (checkSeat for the desk's own key), studioOwn (checkOwnSeat), desk (signinCertOk), relay
   (certWhy at a door naming the licence; null where it opens). */
const CASES = [
  ["today, no mark", signed(), { studioDesk: "ok", studioOwn: "ok", desk: true, relay: null }],
  ["today, pooled", signed({ pooled: true }, null, 12 * HOUR), { studioDesk: "ok", studioOwn: "ok", desk: true, relay: null }],
  ["today, desk-only", signed({ deskOnly: true }), { studioDesk: "ok", studioOwn: "ok", desk: true, relay: "shape" }],
  ["today, member", signed({ member: true }), { studioDesk: "shape", studioOwn: "shape", desk: false, relay: null }],
  ["today, lead", signed({ lead: true }), { studioDesk: "shape", studioOwn: "ok", desk: false, relay: null }],
  ["a further field", signed(MORE), { studioDesk: "ok", studioOwn: "ok", desk: true, relay: null }],
  ["a further field beside the lead mark", signed(Object.assign({ lead: true }, MORE)), { studioDesk: "shape", studioOwn: "ok", desk: false, relay: null }],
  ["a further field changed after the signing", signed(MORE, { region: "us-east" }), { studioDesk: "sig", studioOwn: "sig", desk: false, relay: "signature" }],
  ["a further field added after the signing", signed(null, { region: "eu-west" }), { studioDesk: "sig", studioOwn: "sig", desk: false, relay: "signature" }],
  ["a must naming a field not understood", signed({ region: "eu-west", must: ["region"] }), { studioDesk: "must", studioOwn: "must", desk: false, relay: "must" }],
  ["a must stripped after the signing", signed({ region: "eu-west", must: ["region"] }, { must: undefined }), { studioDesk: "sig", studioOwn: "sig", desk: false, relay: "signature" }],
  ["a must naming fields understood", signed({ must: ["pooled", "until"] }), { studioDesk: "ok", studioOwn: "ok", desk: true, relay: null }],
  ["a must not a list of names", signed({ must: "region" }), { studioDesk: "shape", studioOwn: "shape", desk: false, relay: "shape" }],
  ["a further field's name outside its form", signed({ "re-gion": 1 }), { studioDesk: "shape", studioOwn: "shape", desk: false, relay: "shape" }],
  ["a core field changed after the signing", signed(null, { person: "8d".repeat(32) }), { studioDesk: "sig", studioOwn: "sig", desk: false, relay: "signature" }],
  ["the person's code in the mark's place, issued before the day", signed(null, null, 0, true), { studioDesk: "ok", studioOwn: "ok", desk: true, relay: null }],
  ["the person's code beside the mark", signed({ code: CODE }), { studioDesk: "shape", studioOwn: "shape", desk: false, relay: "shape" }],
  ["the person's code in the mark's place, issued on the day", signed(null, null, 0, CODE_DAY), { studioDesk: "shape", studioOwn: "shape", desk: false, relay: "shape" }],
  ["a further field nested past the stack, added after the signing", deep(), { studioDesk: "shape", studioOwn: "shape", desk: false, relay: "size" }],
];
const doc = {
  what: "seat certificate vectors: the text each signature covers and the verdict each checker owes; written by tools/seat-cert-vectors.mjs in Studio",
  root: raw(root.privateKey), licence: LICENCE, desk: DESK, now: ISSUED + HOUR,
  vectors: CASES.map(([name, v, verdict]) => ({ name, cert: v.cert, signed: v.signed, bytes: v.bytes, verdict })),
};
const text = JSON.stringify(doc, null, 1).split(JSON.stringify(DEEP_AT)).join("[".repeat(DEEP) + "]".repeat(DEEP));
fs.writeFileSync(OUT, text + "\n");
process.stdout.write("wrote " + path.relative(ROOT, OUT) + ": " + doc.vectors.length + " vectors\n");
