/* THE LICENCE THE SERVICE ANSWERS (board 745): SPEC 3.8 AND 5.4, BY RULING.
 *
 *     node tests/licence-handling.mjs [--keep]
 *
 * Sign-in is the only way to hold a seat: no licence is read from a disk, and a file an earlier build left beside Studio's data opens,
 * stops and says nothing (tests/licence-studio.mjs holds that in the shell). What is judged here is the licence the service sends in its answer,
 * the root it stands on, the revoked keys and the clock a seat certificate is read by. A licence states a count of seats with three
 * devices each, as the EULA does, and names nobody.
 *
 * Every leg runs inside `leg()`, which turns a throw into a failure of that leg alone.
 *
 *   1  a licence states its seats and the date its updates end; a count that is not a positive whole number, names beside the count,
 *      or another format, is not a licence
 *   2  a tampered licence fails verification
 *   4  a copy with no root key refuses a genuine licence as its own fault
 *   6  in a packaged build nothing but the embedded key and the build's own date is honoured
 *   7  the release date is fixed at packaging, into the packaged package.json
 *   9  the vendor root key is embedded, byte for byte, and a licence whose delegation any other key signed is refused (board 742)
 *  12  a licence signed by a key the root's delegation certifies for "licence" is accepted when it was issued inside the
 *      delegation's window, by the licence's own day and never today's, and nothing else is, one the root itself signed among
 *      them; each check has a plant that turns it red
 *  13  a licence is refused `revoked` when its key is on the root-signed revoked keys' list kept in Studio's folder, or handed
 *      in; a list the root did not sign revokes nothing; and the kept list never rolls back. Run with leg 12 and its plants
 *  14  a trial's licence has a shape of its own, its end inside its signature (LICENCE_TRIAL_PLANT=<name> runs one plant)
 *  17  no line of code or of the page's words names an evaluation state or a build newer than a licence, and an older draft that
 *      carries the mark is published without it
 *  18  what this computer has seen: the newest revoked keys' list never loses a key, and is kept in a snapshot this Studio's key
 *      marks; the clock never moves back past a time seen, unless a certificate the service issued later rights it
 *      (LICENCE_SEEN_PLANT=<name> runs one plant)
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import { importCsv } from "../src/import.mjs";
import { publishFull, RELEASE_IN_ARCHIVE, REPORT_IN_ARCHIVE } from "../src/publish.mjs";
import * as L from "../src/licence.mjs";
import * as Engine from "../src/engine.mjs";
import { clearScratch, dropScratch } from "./scratch.mjs";
import { plantText } from "./plant-copy.mjs";
import { loadPage } from "./page-stand-in.mjs";
import { uiScripts, UI_TABLE } from "./ui-code.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const SCRATCH = path.join(ROOT, "scratch", "licence-handling-legs");
const require = createRequire(import.meta.url);

/* ETIUDA_PLANTS=off (a merge's area run) skips each plant check (12p, 14p, xi9p) and counts it; the release profile
   runs with plants on, so they still run there. */
const PLANTS_OFF = process.env.ETIUDA_PLANTS === "off";
let asserted = 0, failed = 0, skipped = 0;
function check(cond, line) {
  asserted++;
  if (cond) process.stdout.write("  ok   " + line + "\n");
  else { failed++; process.stderr.write("  FAIL " + line + "\n"); }
}
function skip(line) {
  skipped++;
  process.stdout.write("  SKIP  " + line + "\n");
}
/* The field a desk reads. Absent is null, so a present empty string cannot pass as none. */
function editionField(pub) {
  if (!pub || !pub.ec || !fs.existsSync(pub.ec)) return undefined;
  const doc = JSON.parse(fs.readFileSync(pub.ec, "utf8"));
  return Object.prototype.hasOwnProperty.call(doc, "evaluation") ? doc.evaluation : null;
}
async function leg(name, fn) {
  try { await fn(); }
  catch (e) { check(false, name + " threw: " + (e && e.message ? e.message : String(e))); }
}
async function project(name, id) {
  const dir = path.join(SCRATCH, name);
  fs.mkdirSync(dir, { recursive: true });
  const csv = path.join(dir, "macros.csv");
  const CRLF = "\r\n";
  fs.writeFileSync(csv, "id,category,title_en,body_en" + CRLF
    + '"c-card-1","cat-general","Greeting","Hello customer."' + CRLF
    + '"c-card-2","cat-general","Signoff","Best regards."' + CRLF, "utf8");
  const made = await importCsv({ file: csv, id, name: id });
  fs.writeFileSync(path.join(dir, "draft.json"), JSON.stringify(made.catalog, null, 1) + "\n");
  fs.writeFileSync(path.join(dir, "project.json"), JSON.stringify(
    { id: made.catalog.id, rev: 0, edition: "" }, null, 1) + "\n");
  return { dir, catalog: made.catalog };
}

async function main(argv) {
  const keep = argv.includes("--keep");
  clearScratch(SCRATCH);
  fs.mkdirSync(SCRATCH, { recursive: true });
  delete process.env.STUDIO_VENDOR_KEY; delete process.env.STUDIO_RELEASED;

  /* A throwaway root, made here and gone with the scratch folder, and the service key it certifies. The real root is embedded in
     src/licence.mjs (board 742) and its private half lives offline, so this one is handed in as the key to check with. */
  const pubOf = k => k.publicKey.export({ type: "spki", format: "der" }).subarray(-32).toString("hex");
  const pair = crypto.generateKeyPairSync("ed25519"), rootPub = pubOf(pair);
  const CORE = Engine.relayRules().core;
  const svc = crypto.generateKeyPairSync("ed25519"), svc2 = crypto.generateKeyPairSync("ed25519");
  const SVC = { id: "licence-service-test", pub: pubOf(svc) }, SVC2 = { id: "licence-service-two", pub: pubOf(svc2) };
  const DAY = 86400000;
  const FROM = Date.UTC(2026, 0, 10, 15, 0, 0), UNTIL = Date.UTC(2026, 11, 20, 9, 0, 0);
  const delegate = (f, signer) => {
    const d = { kind: "etiuda-delegation", format: 1, key: f.key || SVC, may: f.may || ["licence"],
                from: f.from === undefined ? FROM : f.from, until: f.until === undefined ? UNTIL : f.until,
                sig: { alg: "ed25519", keyId: "etiuda-root" } };
    d.sig.value = crypto.sign(null, CORE.delegationBytes(d), signer || pair.privateKey).toString("hex");
    return d;
  };
  const sign = fields => L.createTestLicence(Object.assign({ via: delegate({}) }, fields), svc.privateKey, SVC.id);

  const payload = {
    org: "Acme sp. z o.o.", contact: "cx-ops@example.com",
    seats: 2,
    issued: "2026-09-01", updatesUntil: "2027-09-01",
  };
  const good = await sign(payload);
  const K = { trustedKey: rootPub };

  /* ---- 1. SEATS, THREE DEVICES EACH, AND THE END OF UPDATES -------------------------------- */

  await leg("1", async () => {
    check(good.format === 3 && L.LICENCE_FORMAT === 3 && good.kind === L.LICENCE_KIND
          && good.seats === 2 && !("persons" in good) && !("desks" in good)
          && good.updatesUntil === "2027-09-01" && !("expires" in good) && L.DEVICES_PER_SEAT === 3,
      "1a the licence is format 3 and carries a seat count and updatesUntil, no names, no desk"
      + " count and no expiry: " + JSON.stringify(Object.keys(good)));
    const v = await L.verifyLicence(good, K);
    check(v.valid === true && v.reason === null, "1b and it verifies against the vendor key");
    const { seats: _two, ...unnamed } = payload;
    const named = await L.createTestLicence(Object.assign({}, unnamed, { format: 2, persons: ["Ilsa Wroden", "Teodor Malk"], via: delegate({}) }), svc.privateKey, SVC.id);
    const vNamed = await L.verifyLicence(named, K);
    check(vNamed.valid === false && vNamed.reason === "format",
      "1e a licence of another format, one that names its persons, is not a licence: " + JSON.stringify(vNamed));
    const badCounts = { zero: 0, negative: -2, fraction: 2.5, text: "4" };
    const saidBad = {};
    for (const k of Object.keys(badCounts)) {
      const doc = await sign(Object.assign({}, payload, { seats: badCounts[k] }));
      saidBad[k] = doc.format === 3 ? (await L.verifyLicence(doc, K)).reason : "format " + doc.format;
    }
    check(Object.values(saidBad).every(r => r === "unreadable"),
      "1h a format-3 licence whose seats are 0, a negative, a fraction or a string is not a licence: "
      + JSON.stringify(saidBad));
    const both = await sign(Object.assign({}, payload, { persons: ["Wiesa Tomczal", "Oren Palik"] }));
    const vBoth = await L.verifyLicence(both, K);
    check(both.format === 3 && both.seats === 2 && vBoth.valid === false && vBoth.reason === "unreadable",
      "1i a format-3 licence that names persons beside its seats is not a licence, one shape per format: "
      + JSON.stringify({ format: both.format, reason: vBoth.reason }));
  });

  /* ---- 2. TAMPERING ------------------------------------------------------------------------- */

  await leg("2", async () => {
    const bent = (k, v) => Object.assign(JSON.parse(JSON.stringify(good)), { [k]: v });
    const tries = {
      seats: bent("seats", good.seats + 1),
      org: bent("org", "Other sp. z o.o."),
      updatesUntil: bent("updatesUntil", "2031-09-01"),
    };
    const sigBent = JSON.parse(JSON.stringify(good));
    sigBent.sig.value = (sigBent.sig.value[0] === "0" ? "1" : "0") + sigBent.sig.value.slice(1);
    tries.sig = sigBent;
    const said = {};
    for (const k of Object.keys(tries)) said[k] = (await L.verifyLicence(tries[k], K)).reason;
    check(Object.values(said).every(r => r === "signature"),
      "2a a seat added, the organisation renamed, the updates lengthened or the signature bent"
      + " each fail on the signature: " + JSON.stringify(said));
    const other = crypto.generateKeyPairSync("ed25519").publicKey
      .export({ type: "spki", format: "der" }).subarray(-32).toString("hex");
    check((await L.verifyLicence(good, { trustedKey: other })).reason === "delegator",
      "2b and a licence whose delegation another root signed is not the vendor's");
  });

  /* ---- 4. A COPY WITH NO ROOT KEY ---------------------------------------------------------- */

  await leg("4", async () => {
    /* The root key is embedded now, so a copy with no key is a copy of the module with its key line
       planted null, beside a sign.mjs that re-exports the real one (as tests/sellable.mjs plants). */
    const planted = path.join(SCRATCH, "no-key-copy", "src");
    fs.mkdirSync(planted, { recursive: true });
    fs.writeFileSync(path.join(planted, "licence.mjs"), fs.readFileSync(path.join(ROOT, "src", "licence.mjs"), "utf8")
      .replace(/const EMBEDDED_VENDOR_ROOT_KEY = [^;\n]*;/, "const EMBEDDED_VENDOR_ROOT_KEY = null;"));
    fs.writeFileSync(path.join(planted, "sign.mjs"),
      "export * from " + JSON.stringify(pathToFileURL(path.join(ROOT, "src", "sign.mjs")).href) + ";\n");
    const NoKey = await import(pathToFileURL(path.join(planted, "licence.mjs")).href);
    const noKey = await NoKey.verifyLicence(good);
    check(NoKey.EMBEDDED_VENDOR_ROOT_KEY === null && noKey.valid === false && noKey.reason === "nokey",
      "4b a genuine licence a copy with no key (planted null) has no key to check is refused for the program's fault, not the"
      + " licence's: " + JSON.stringify(noKey));
  });

  /* ---- 6. A PACKAGED BUILD HONOURS NOTHING INJECTED (finding 31) ---------------------------- */

  await leg("6", async () => {
    const env = { STUDIO_VENDOR_KEY: rootPub, STUDIO_RELEASED: "2020-01-01" };
    const opts = { trustedKey: rootPub, released: "2020-01-01" };
    const dev = L.contextFor(opts, env, false, "2027-12-31");
    const dEnv = L.contextFor({}, env, false, null);
    const shipped = L.contextFor(opts, env, true, "2027-12-31");
    check(dev.trustedKey === rootPub && dev.released === "2020-01-01"
          && dEnv.trustedKey === rootPub && dEnv.released === "2020-01-01",
      "6a CONTROL: a development tree takes the key and the release date from a caller or from"
      + " STUDIO_VENDOR_KEY and STUDIO_RELEASED, which is how every gate reaches the lock");
    check(shipped.trustedKey === L.EMBEDDED_VENDOR_ROOT_KEY && shipped.released === "2027-12-31",
      "6b a packaged build takes neither: only the embedded key and the date it was packaged"
      + " with: " + JSON.stringify(shipped));
    const inAsar = path.join("C:", "Program Files", "Etiuda Studio", "resources", "app.asar", "src");
    check(L.packagedAt(inAsar) === true && L.packagedAt(path.join(ROOT, "src")) === false
          && L.PACKAGED === false,
      "6c and packaged means the module was loaded out of app.asar, which this tree is not");
  });

  /* ---- 7. THE RELEASE DATE IS FIXED AT PACKAGING -------------------------------------------- */

  await leg("7", async () => {
    const cfgAt = require.resolve("../electron-builder.js");
    const load = envDate => {
      delete require.cache[cfgAt];
      if (envDate == null) delete process.env.ETIUDA_STUDIO_RELEASED;
      else process.env.ETIUDA_STUDIO_RELEASED = envDate;
      try { return require(cfgAt); } finally { delete process.env.ETIUDA_STUDIO_RELEASED; }
    };
    const d = new Date(), today = [d.getFullYear(), String(d.getMonth() + 1).padStart(2, "0"), String(d.getDate()).padStart(2, "0")].join("-");
    const cfg = load(null), pinned = load("2027-03-04");
    check(cfg.extraMetadata && cfg.extraMetadata.released === today
          && pinned.extraMetadata.released === "2027-03-04",
      "7a electron-builder writes the day of packaging into the packaged package.json as"
      + " `released`, or the day ETIUDA_STUDIO_RELEASED names: "
      + JSON.stringify([cfg.extraMetadata, pinned.extraMetadata]));
    let bad = null;
    try { load("next tuesday"); } catch (e) { bad = e.message; }
    check(bad && /ETIUDA_STUDIO_RELEASED/.test(bad),
      "7b and a release date that is not a date refuses the build: " + JSON.stringify(bad));
    const pkgAt = path.join(SCRATCH, "package.json");
    fs.writeFileSync(pkgAt, JSON.stringify({ name: "x", released: "2027-03-04" }));
    check(L.releasedIn(pkgAt) === "2027-03-04"
          && L.releasedIn(path.join(ROOT, "package.json")) === null,
      "7c the running build reads it back from its own package.json, and this tree's has none");
  });

  /* ---- 9. THE VENDOR ROOT KEY IS EMBEDDED, AND ONLY IT (board 742) --------------------------- */

  await leg("9", async () => {
    /* The root's public half as `node tools/sign.mjs show` prints it for keyId etiuda-root. It is
       written out here on purpose: a byte changed in src/licence.mjs must be red, and a test that
       read the constant back would agree with any value. */
    const ROOT_PUBLIC = "f78558260ad75c094052f936326a63bffb1a581ac8b91d898ae1fd01b61127ee";
    check(L.EMBEDDED_VENDOR_ROOT_KEY === ROOT_PUBLIC,
      "9a the embedded vendor root key is the root's public half, byte for byte: "
      + JSON.stringify(L.EMBEDDED_VENDOR_ROOT_KEY));
    const packaged = L.contextFor({ trustedKey: rootPub }, { STUDIO_VENDOR_KEY: rootPub }, true, null);
    const bare = L.contextFor({}, {}, false, null);
    check(packaged.trustedKey === ROOT_PUBLIC && bare.trustedKey === ROOT_PUBLIC,
      "9b a packaged build checks against it whatever is handed in, and a development tree with"
      + " nothing handed in does too: " + JSON.stringify([packaged.trustedKey, bare.trustedKey]));
    const v = await L.verifyLicence(good);
    check(v.valid === false && v.reason === "delegator",
      "9c a licence whose delegation a throwaway root signed, with no key handed in, is refused as not the root's: " + JSON.stringify(v.reason));
    const src = fs.readFileSync(path.join(ROOT, "src", "licence.mjs"), "utf8");
    const above = src.slice(0, src.indexOf("const EMBEDDED_VENDOR_ROOT_KEY"));
    const note = above.slice(above.lastIndexOf("/* THE VENDOR ROOT PUBLIC KEY"));
    check(/etiuda-root/.test(note) && !/the vendor makes it|Until then/.test(note)
          && !/[A-Za-z]:[\\/]|\\|iCloud|key\.json/i.test(note),
      "9e the comment above the key says it is filled, names keyId etiuda-root and holds no path");
  });

  /* ---- 12. A LICENCE THE ROOT'S DELEGATE SIGNED (licence service S1) --------------------------- */

  /* The root signs online never, so it certifies the licence service's key with an `etiuda-delegation`, the document the
     relay's grants carry, and a licence holds it whole in `via`. The delegations here are signed through the PINNED core's
     own delegationBytes, not through anything of src/licence.mjs, so the oracle is the relay's. The window is the licence's
     own `issued` day against the UTC days of `from` and `until`; today is never an input.

     The legs run through `delegated(M, chk)`, once against the real module and, for the plants, against copies of it with
     one line changed (as tests/sellable.mjs plants its key line). A plant is the line a careless edit would break; its
     copy must turn the leg named red. `LICENCE_PLANT=<name>` runs the legs for real against one plant, to read the FAIL
     line, and `LICENCE_MODULE=<file>` runs them against another module, which is how they read red on main. */
  const clone = o => JSON.parse(JSON.stringify(o));

  const delegated = async (M, chk) => {
    const lic = (issued, via, key, kid) => M.createTestLicence(Object.assign({}, payload, { issued, via }),
      (key || svc).privateKey, kid || SVC.id);
    const ok = async (doc, o) => (await M.verifyLicence(doc, Object.assign({}, K, o))).valid === true;
    const why = async (doc, o) => (await M.verifyLicence(doc, Object.assign({}, K, o))).reason;
    const via = delegate({});

    const a = await lic("2026-06-01", via);
    chk(await ok(a),
      "12a a licence signed by a key a root-signed delegation certifies for \"licence\" is accepted: " + JSON.stringify(await why(a)));

    const onlyGrant = await lic("2026-06-01", delegate({ may: ["relay-grant"] }));
    const both = await lic("2026-06-01", delegate({ may: ["relay-grant", "licence"] }));
    chk(await why(onlyGrant) === "delegation",
      "12b the same with `may` holding only \"relay-grant\" is refused: " + JSON.stringify(await why(onlyGrant)));
    chk(await ok(both),
      "12b2 CONTROL: a `may` holding \"relay-grant\" and \"licence\" is accepted: " + JSON.stringify(await why(both)));

    const before = await lic("2026-01-09", via), first = await lic("2026-01-10", via);
    const last = await lic("2026-12-20", via), after = await lic("2026-12-21", via);
    chk(await why(before) === "delegation",
      "12c1 a licence issued a day before the delegation's `from` is refused: " + JSON.stringify(await why(before)));
    chk(await ok(last),
      "12c2 and one issued on its last day is accepted: " + JSON.stringify(await why(last)));
    chk(await why(after) === "delegation",
      "12c3 and one issued the day after its last day is refused: " + JSON.stringify(await why(after)));
    chk(await ok(first),
      "12c4 CONTROL: one issued on its first day is accepted: " + JSON.stringify(await why(first)));

    const other = crypto.generateKeyPairSync("ed25519");
    const forged = await lic("2026-06-01", delegate({}, other.privateKey));
    chk(await why(forged) === "delegator",
      "12d a delegation the root did not sign (another key signed it) is refused: " + JSON.stringify(await why(forged)));

    const long = await lic("2026-06-01", delegate({ until: FROM + 367 * DAY }));
    const year = await lic("2026-06-01", delegate({ until: FROM + 366 * DAY }));
    chk(await why(long) === "delegation",
      "12e a delegation whose span is over 366 days is refused: " + JSON.stringify(await why(long)));
    chk(await ok(year),
      "12e2 CONTROL: one of exactly 366 days is accepted: " + JSON.stringify(await why(year)));

    const bent = clone(a); bent.via.may = ["licence", "relay-grant"];
    const longer = clone(a); longer.via.until = UNTIL + 10 * DAY;
    /* Under the same key id, so the key id rule (12l) passes and the licence's own signature is what refuses it. */
    const swappedIn = clone(a); swappedIn.via = delegate({ key: { id: SVC.id, pub: SVC2.pub } });
    chk(await why(bent) === "delegator" && await why(longer) === "delegator",
      "12f1 a licence whose `via` was edited after signing (a use added, a window lengthened) is refused: "
      + JSON.stringify([await why(bent), await why(longer)]));
    chk(await why(swappedIn) === "signature",
      "12f2 and so is one given another root-signed delegation, for a key that did not sign it: "
      + JSON.stringify(await why(swappedIn)));
    const wrongKey = await lic("2026-06-01", via, svc2, SVC.id);
    chk(await why(wrongKey) === "signature",
      "12f3 and one signed by a key its delegation does not certify: " + JSON.stringify(await why(wrongKey)));

    const rootSigned = (f) => M.createTestLicence(Object.assign({}, payload, f), pair.privateKey, "etiuda-root");
    const bare = await rootSigned({}), over = await rootSigned({ via });
    const strangerSigned = await M.createTestLicence(Object.assign({}, payload), svc2.privateKey, "not-the-root");
    chk(await why(bare) === "signature" && await why(over) === "signature" && await why(strangerSigned) === "signature",
      "12g a licence with no `via` is accepted from nobody, the root included, nor is one the root signed over a delegation of another"
      + " key's: " + JSON.stringify([await why(bare), await why(over), await why(strangerSigned)]));

    const svcNull = await lic("2026-06-01", null), svcJunk = await lic("2026-06-01", "junk");
    chk(await why(svcNull) === "delegation" && await why(svcJunk) === "delegation",
      "12j and one a delegate signed with no usable `via` is refused: "
      + JSON.stringify([await why(svcNull), await why(svcJunk)]));
    /* A delegation that ends where or before it starts, on one UTC day, covers
       nothing, and a licence whose sig.keyId is not its delegation's key id is refused, both as the relay refuses them. */
    const backwards = delegate({ from: FROM, until: FROM - 3600000 });
    const onItsDay = await lic("2026-01-10", backwards);
    chk(await why(onItsDay) === "delegation",
      "12k a delegation whose until is not after its from covers no day, not even the one both fall on: " + JSON.stringify(await why(onItsDay)));
    const misnamed = await lic("2026-06-01", delegate({}), svc, "licence-service-other");
    chk(await why(misnamed) === "signature",
      "12l a licence signed by the delegated key under another key id than the delegation's is refused: " + JSON.stringify(await why(misnamed)));

    const late = { now: "2027-12-21T10:00:00" };
    chk(await ok(a, late) && await ok(last, late),
      "12h a licence checked a year after its delegation ended is still accepted: " + JSON.stringify([await why(a, late), await why(last, late)]));

    /* ---- 13. A KEY THE ROOT REVOKED (licence service S6) ---- */
    const other2 = crypto.generateKeyPairSync("ed25519");
    const listOf = (keys, serial, signer) => M.createTestRevocations({ keys, serial }, (signer || pair).privateKey, "etiuda-root");
    const dir13 = path.join(SCRATCH, "revoked-" + Math.random().toString(16).slice(2));
    fs.mkdirSync(dir13, { recursive: true });
    const keepIn = (dir, r) => fs.writeFileSync(path.join(dir, L.REVOKED_FILE), JSON.stringify(r));
    keepIn(dir13, listOf([SVC.pub]));
    chk(await why(a, { dir: dir13 }) === "revoked",
      "13a a licence whose key is on the root-signed list kept in Studio's folder is refused revoked: " + JSON.stringify(await why(a, { dir: dir13 })));
    /* 13b and 13c in folders of their own: a list once seen in one never loses a key (leg 18). */
    const dir13b = path.join(SCRATCH, "revoked-other-" + Math.random().toString(16).slice(2));
    fs.mkdirSync(dir13b, { recursive: true });
    keepIn(dir13b, listOf([SVC2.pub, rootPub].sort(), 2));
    chk(await ok(a, { dir: dir13b }),
      "13b CONTROL: a list naming other keys (the root's own among them) leaves the licence accepted: " + JSON.stringify(await why(a, { dir: dir13b })));
    const dir13c = path.join(SCRATCH, "revoked-forged-" + Math.random().toString(16).slice(2));
    fs.mkdirSync(dir13c, { recursive: true });
    keepIn(dir13c, listOf([SVC.pub], 1, other2));
    chk(await ok(a, { dir: dir13c }),
      "13c a list another key signed revokes nothing: " + JSON.stringify(await why(a, { dir: dir13c })));
    chk(await why(a, { revoked: [SVC.pub] }) === "revoked" && await ok(a, { revoked: [] }),
      "13d a list handed in stands in for the kept one: " + JSON.stringify([await why(a, { revoked: [SVC.pub] }), await why(a, { revoked: [] })]));
    const l2 = listOf([SVC.pub], 2), l3 = listOf([SVC.pub, SVC2.pub].sort(), 3), l3less = listOf([SVC2.pub], 4);
    const l1 = listOf([SVC.pub, SVC2.pub].sort(), 1), forgedList = listOf([SVC.pub, SVC2.pub].sort(), 9, other2);
    const t = (k, n) => M.laterRevocations(k, n, rootPub);
    chk(t(null, l2).take === true && t(l2, l3).take === true && t(l3, l2).why === "older" && t(l3, l1).why === "older"
        && t(l3, l3less).why === "fewer" && t(l3, forgedList).why === "unsigned" && t(l3, null).take === false
        && t(l3, l3).why === "same",
      "13e the kept list never rolls back: a higher serial naming every kept key is taken; an older serial, one that drops a"
      + " key, one the root did not sign, or none, is not: " + JSON.stringify([t(null, l2), t(l2, l3), t(l3, l2), t(l3, l1),
        t(l3, l3less), t(l3, forgedList), t(l3, null), t(l3, l3)].map(x => x.why || x.take)));
    /* A list that held, taken as the quiet check takes it (licence-client.mjs take), is not cleared by its file deleted, broken or
       put back older(review 15). Nothing kept at all still revokes nothing (13b). */
    const Cl = await import(pathToFileURL(path.join(ROOT, "src", "licence-client.mjs")).href);
    const dir13f = path.join(SCRATCH, "revoked-kept-" + Math.random().toString(16).slice(2));
    fs.mkdirSync(dir13f, { recursive: true });
    const side13f = path.join(dir13f, L.REVOKED_FILE);
    const took13f = await Cl.take({ revoked: listOf([SVC.pub], 5) }, { dir: dir13f, trustedKey: rootPub });
    const held13f = await why(a, { dir: dir13f });
    fs.rmSync(side13f, { force: true });
    const deleted13f = await why(a, { dir: dir13f });
    /* The files' own list, apart from what this process has seen (review xi, A3): the copy still holds it after a restart. */
    const disk13f = M.diskRevocations(dir13f, rootPub);
    fs.writeFileSync(side13f, "{");
    const broken13f = await why(a, { dir: dir13f });
    fs.writeFileSync(side13f, JSON.stringify(listOf([SVC2.pub], 1)));
    const older13f = await why(a, { dir: dir13f });
    chk(took13f.revoked === "kept" && held13f === "revoked" && deleted13f === "revoked" && broken13f === "revoked" && older13f === "revoked"
        && !!disk13f && disk13f.serial === 5,
      "13f a list the quiet check took still revokes with its file deleted, broken, or put back as an older list, and its copy"
      + " on disk still holds it: " + JSON.stringify([took13f.revoked, held13f, deleted13f, broken13f, older13f, disk13f && disk13f.serial]));
  };

  /* One line of src/licence.mjs, changed. `reds` are the legs that must read red against the copy. */
  const PLANTS = [
    { name: "via-ignored", reds: ["12a", "12c2", "12h"],
      from: "if (doc.via === undefined) return invalid(\"signature\"); /* plant:via-absent */", to: "return invalid(\"signature\");" },
    { name: "may-unchecked", reds: ["12b"],
      from: "if (!d.may.includes(\"licence\")) return false; /* plant:via-may */", to: "" },
    { name: "window-from", reds: ["12c1"], from: "return first <= issued && issued <= last;", to: "return issued <= last;" },
    { name: "window-last-day", reds: ["12c2"], from: "return first <= issued && issued <= last;",
      to: "return first <= issued && issued < last;" },
    { name: "window-until", reds: ["12c3"], from: "return first <= issued && issued <= last;", to: "return first <= issued;" },
    { name: "root-unchecked", reds: ["12d", "12f1"],
      from: "if (!rules.signedBy(doc.via, trusted)) return invalid(\"delegator\"); /* plant:via-root */", to: "" },
    { name: "span-unchecked", reds: ["12e"],
      from: "if (d.until - d.from > rules.maxMs) return false; /* plant:via-span */", to: "" },
    { name: "licence-unsigned", reds: ["12f2", "12f3"],
      from: "if (!await verifySignature(doc, doc.via.key.pub)) return invalid(\"signature\"); /* plant:via-licence */", to: "" },
    /* A licence that carries no delegation, taken: whoever signed it would hold Studio. */
    { name: "via-unasked", reds: ["12g"], from: "if (doc.via === undefined) return invalid(\"signature\"); /* plant:via-absent */",
      to: "if (doc.via === undefined) return { valid: true, reason: null };" },
    { name: "via-falsy", reds: ["12j"], from: "if (doc.via === undefined) return invalid(\"signature\"); /* plant:via-absent */",
      to: "if (!doc.via) return invalid(\"signature\");" },
    { name: "order-unchecked", reds: ["12k"], from: "if (d.until <= d.from) return false; /* plant:via-order */", to: "" },
    { name: "keyid-unchecked", reds: ["12l"],
      from: "if (!doc.sig || doc.sig.keyId !== doc.via.key.id) return invalid(\"signature\"); /* plant:via-key */", to: "" },
    { name: "window-today", reds: ["12h"], from: "delegationCovers(doc.via, doc.issued, rules)",
      to: "delegationCovers(doc.via, String((o && o.now) || new Date().toISOString()).slice(0, 10), rules)" },
    { name: "revoked-ignored", reds: ["13a", "13d"],
      from: "if (revokedOf(o, trusted).includes(doc.via.key.pub)) return invalid(\"revoked\"); /* plant:revoked */", to: "" },
    { name: "revoked-unsigned", reds: ["13c", "13e"],
      from: "return crypto.verify(null, revocationBytes(r), key, Buffer.from(r.sig.value, \"hex\")); /* plant:revoked-sig */", to: "return true;" },
    { name: "revoked-rollback", reds: ["13e"],
      from: "if (next.serial <= kept.serial) return { take: false, why: \"older\" }; /* plant:revoked-serial */", to: "" },
    { name: "revoked-copy-unread", reds: ["13f"],
      from: "copy = readRevocations(revokedCopyFor(dir), trusted); /* plant:revoked-copy */", to: "" },
    { name: "revoked-shrinks", reds: ["13e"],
      from: "if (!kept.keys.every(k => next.keys.includes(k))) return { take: false, why: \"fewer\" }; /* plant:revoked-fewer */", to: "" },
  ];
  const plantedModule = async name => {
    const p = PLANTS.find(x => x.name === name);
    if (!p) throw new Error("no plant named " + name);
    const real = fs.readFileSync(path.join(ROOT, "src", "licence.mjs"), "utf8");
    const next = plantText(real, p.from, p.to, "src/licence.mjs");
    const dir = path.join(SCRATCH, "plant-" + name, "src");
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, "licence.mjs"), next);
    fs.writeFileSync(path.join(dir, "sign.mjs"),
      "export * from " + JSON.stringify(pathToFileURL(path.join(ROOT, "src", "sign.mjs")).href) + ";\n");
    return import(pathToFileURL(path.join(dir, "licence.mjs")).href + "?plant=" + name);
  };

  const wantPlant = process.env.LICENCE_PLANT, wantModule = process.env.LICENCE_MODULE;
  if (wantPlant || wantModule) {
    await leg("12", async () => delegated(wantPlant ? await plantedModule(wantPlant)
      : await import(pathToFileURL(path.resolve(wantModule)).href), check));
  } else {
    await leg("12", async () => {
      await delegated(L, check);
      for (const p of PLANTS) {
        if (PLANTS_OFF) { skip("12p plant " + p.name + " turns " + p.reds.join(" and ") + " red (ETIUDA_PLANTS=off)"); continue; }
        const seen = [];
        await delegated(await plantedModule(p.name), (cond, line) => { if (!cond) seen.push(String(line).split(" ")[0]); });
        check(p.reds.every(id => seen.includes(id)),
          "12p plant " + p.name + " turns " + p.reds.join(" and ") + " red: " + JSON.stringify(seen));
      }
    });
  }

  /* ---- 14. A TRIAL'S LICENCE HAS A SHAPE OF ITS OWN ---------------------------------------------------------
     By design: "trials are signed licences too". The legs run through `trialled(M, chk)`, against the real module and the plants
     below, as leg 12's do. */
  const ENDS = Date.UTC(2026, 5, 15, 9, 0, 0);
  const trialled = async (M, chk) => {
    const TV = delegate({});
    const tri = f => M.createTestTrialLicence(Object.assign({ issued: "2026-06-01", ends: ENDS, via: TV }, f), svc.privateKey, SVC.id);
    const why = async doc => (await M.verifyLicence(doc, K)).reason;
    const t = await tri({});
    chk(await why(t) === null && t.kind === M.TRIAL_KIND && M.TRIAL_DAYS === 14,
      "14a a trial's licence the delegated key signed is a licence: " + JSON.stringify(await why(t)));
    const bent = clone(t); bent.ends = ENDS + 365 * DAY;
    chk(await why(bent) === "signature",
      "14d its end is inside its signature: an end moved by hand fails on it: " + JSON.stringify(await why(bent)));
    const asFull = await tri({ updatesUntil: "2099-01-01" }), seated = await tri({ seats: 3 }), f2 = await tri({ format: 2 });
    const noEnd = await tri({ ends: undefined }), dayEnd = await tri({ ends: "2026-06-15" });
    const fullEnds = await sign(Object.assign({}, payload, { ends: Date.UTC(2026, 0, 1) }));
    chk(await why(asFull) === "unreadable" && await why(seated) === "unreadable" && await why(f2) === "format"
        && await why(noEnd) === "unreadable" && await why(dayEnd) === "unreadable"
        && await why(fullEnds) === null,
      "14e one shape per form: a trial's licence carrying an updates date or seats, of another format, or with no end in ms, is"
      + " not one; and a full licence carrying an `ends` is one: "
      + JSON.stringify([await why(asFull), await why(seated), await why(f2), await why(noEnd), await why(dayEnd), await why(fullEnds)]));
  };
  const TRIAL_PLANTS = [
    { name: "trial-any-shape", reds: ["14e"], from: "if (!trialShapeOk(doc)) return invalid(\"unreadable\"); /* plant:trial-shape */", to: "" },
    { name: "trial-unknown", reds: ["14a"], from: "(doc.kind !== LICENCE_KIND && doc.kind !== TRIAL_KIND)", to: "doc.kind !== LICENCE_KIND" },
  ];
  const plantedTrial = async p => {
    const real = fs.readFileSync(path.join(ROOT, "src", "licence.mjs"), "utf8");
    const next = plantText(real, p.from, p.to, "src/licence.mjs");
    const dir = path.join(SCRATCH, "plant-" + p.name, "src");
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, "licence.mjs"), next);
    fs.writeFileSync(path.join(dir, "sign.mjs"),
      "export * from " + JSON.stringify(pathToFileURL(path.join(ROOT, "src", "sign.mjs")).href) + ";\n");
    return import(pathToFileURL(path.join(dir, "licence.mjs")).href + "?plant=" + p.name);
  };
  const wantTrialPlant = process.env.LICENCE_TRIAL_PLANT;
  await leg("14", async () => {
    if (wantTrialPlant) { await trialled(await plantedTrial(TRIAL_PLANTS.find(x => x.name === wantTrialPlant)), check); return; }
    await trialled(L, check);
    for (const p of TRIAL_PLANTS) {
      if (PLANTS_OFF) { skip("14p plant " + p.name + " turns " + p.reds.join(" and ") + " red (ETIUDA_PLANTS=off)"); continue; }
      const seen = [];
      await trialled(await plantedTrial(p), (cond, line) => { if (!cond) seen.push(String(line).split(" ")[0]); });
      check(p.reds.every(id => seen.includes(id)), "14p plant " + p.name + " turns " + p.reds.join(" and ") + " red: " + JSON.stringify(seen));
    }
  });

  /* ---- 17. NO LINE SAYS "EVALUATION" OR "NEWER" --------------------------------------------------
     By ruling, Studio has no evaluation period and no build "newer" than a licence's updates. An older draft that carries the
     mark is published without it. */
  const MARKS = /["'](evaluation|evaluation-ended|newer)["']|EVAL_PAUSED|trialFrom|\bevaluation\s*:/;
  await leg("17", async () => {
    const old = await project("proj-s2-old", "s2-old-cat");
    fs.writeFileSync(path.join(old.dir, "draft.json"), JSON.stringify(Object.assign({}, old.catalog, { evaluation: "evaluation" }), null, 1) + "\n");
    const pub = await publishFull({ project: old.dir, now: "2027-06-01T10:00:00", notes: "an older draft carrying the mark" });
    const report = JSON.parse(fs.readFileSync(path.join(pub.archive, REPORT_IN_ARCHIVE), "utf8"));
    const rel = fs.readFileSync(path.join(pub.archive, RELEASE_IN_ARCHIVE), "utf8");
    check(fs.existsSync(pub.ec) && editionField(pub) === null && !("evaluation" in report) && !("watermark" in report) && !/evaluation/i.test(rel),
      "17e a draft an older Studio left carrying an evaluation mark is published with no"
      + " mark in the edition, the report or the notes: " + JSON.stringify([editionField(pub), Object.keys(report).filter(k => /evaluation|watermark/.test(k))]));
    const read = f => fs.readFileSync(path.join(ROOT, f), "utf8").split("\n").filter(l => !/^\s*(\/\*|\*|\/\/)/.test(l)).join("\n");
    /* Studio's module keeps its readers that strip the field from an older edition (src/studio.mjs NOT_OTHER), so it is held to the first-run day alone. */
    const FIRST_RUN = /EVAL_PAUSED|trialFrom/;
    const found = ["src/licence.mjs", "src/publish.mjs", "src/studio.mjs", "shell/main.js"].concat(uiScripts(ROOT).filter((f) => f !== UI_TABLE))
      .map(f => [f, (read(f).match(new RegExp((f === "src/studio.mjs" ? FIRST_RUN : MARKS).source, "g")) || [])]).filter(x => x[1].length);
    check(found.length === 0,
      "17g no line of code in the licence, the publish, Studio's module, the shell or the page names the evaluation states or the"
      + " newer one, or the first-run day: " + JSON.stringify(found));
    const lang = fs.readFileSync(path.join(ROOT, "ui", "lang.js"), "utf8");
    check(!/evaluation (mark|mode|period)|Evaluation mode|updates ended on \{DATE\}|came out after the licence's updates/.test(lang),
      "17h no line of ui/lang.js speaks of the evaluation mark, mode or period, or of a version that came out after a licence's updates");
  });

  /* ---- 18. WHAT THIS COMPUTER HAS ALREADY SEEN ---------------------------------------------------------------
     A3: the newest revoked keys' list ever seen is kept, so a list deleted, put back older or shorter never takes a key off; and it
     outlives a restart in a snapshot this Studio's own key marks. A4: the clock a seat certificate is read by is the newest time ever
     seen, never moving back, unless a certificate the service issued later rights it. Run against the real module and the plants
     below (LICENCE_SEEN_PLANT=<name> runs one and prints its FAIL lines). `fresh` answers a copy of the module that has seen nothing. */
  const seenRead = async (M, chk, fresh) => {
    const att = async (fn) => { try { return await fn(); } catch (e) { return { threw: String(e && e.message) }; } };
    const tag = Math.random().toString(16).slice(2);
    const dirOf = (n) => { const d = path.join(SCRATCH, "seen-" + n + "-" + tag); fs.mkdirSync(d, { recursive: true }); return d; };

    /* A3 */
    const listOf = (keys, serial) => M.createTestRevocations({ keys, serial }, pair.privateKey, "etiuda-root");
    const viaA = delegate({});
    const a = await M.createTestLicence(Object.assign({}, payload, { issued: "2026-06-01", via: viaA }), svc.privateKey, SVC.id);
    const whyOf = async (dir) => { const r = await att(() => M.verifyLicence(a, Object.assign({ dir }, K))); return r.threw || r.reason; };
    const revDir = dirOf("rev");
    const both = (r) => { fs.writeFileSync(path.join(revDir, L.REVOKED_FILE), JSON.stringify(r)); fs.writeFileSync(path.join(revDir, "etiuda-studio-revoked-kept.json"), JSON.stringify(r)); };
    both(listOf([SVC.pub], 2));
    const r0 = await whyOf(revDir);
    fs.rmSync(path.join(revDir, L.REVOKED_FILE), { force: true });
    fs.rmSync(path.join(revDir, "etiuda-studio-revoked-kept.json"), { force: true });
    const rGone = await whyOf(revDir);
    chk(r0 === "revoked" && rGone === "revoked",
      "xi3a a key on a list this computer has seen stays revoked with both copies of the list deleted: " + JSON.stringify([r0, rGone]));
    both(listOf([SVC2.pub], 3));
    const rFewer = await whyOf(revDir);
    both(listOf([SVC2.pub], 1));
    const rOlder = await whyOf(revDir);
    chk(rFewer === "revoked" && rOlder === "revoked",
      "xi3b and with both copies replaced by a later signed list that drops it, or by an older one, it is still revoked: "
      + JSON.stringify([rFewer, rOlder]));
    const markPair = crypto.generateKeyPairSync("ed25519");
    const markPub = markPair.publicKey.export({ type: "spki", format: "der" }).subarray(-32).toString("hex");
    const snap = await att(() => M.seenNow(revDir, rootPub));
    const mark = await att(() => M.seenSign(snap, markPair.privateKey));
    const holds = await att(() => M.seenHolds(snap, mark, markPub));
    const bent = snap && !snap.threw ? JSON.parse(JSON.stringify(snap)) : {};
    if (bent.revoked) bent.revoked.keys = [];
    const bentHolds = await att(() => M.seenHolds(bent, mark, markPub));
    const otherHolds = await att(() => M.seenHolds(snap, mark, pubOf(svc)));
    chk(holds === true && bentHolds === false && otherHolds === false && !!snap.revoked && snap.revoked.keys.includes(SVC.pub),
      "xi3c what this computer has seen is kept as a snapshot this Studio's own key marks: the mark holds for it, and not for"
      + " it edited, or under another key: " + JSON.stringify([snap && (snap.threw || snap.revoked), holds, bentHolds, otherHolds]));

    /* A4 */
    const Jan1 = Date.UTC(2026, 0, 1), Jan2 = Date.UTC(2026, 0, 2), June = Date.UTC(2026, 5, 1), realNow = Date.now;
    const day = (ms) => (typeof ms === "number" ? new Date(ms).toISOString().slice(0, 10) : String(ms && ms.threw));
    const at = async (N, ms, issued) => { try { Date.now = () => ms; return await att(() => N.clockFor({}, issued)); } finally { Date.now = realNow; } };
    const snapped = await fresh(), righted = await fresh(), lived = await fresh();
    snapped.seenFrom({ floor: June, anchor: Jan1, revoked: null }, revDir, rootPub);
    const back = await at(snapped, Jan2, Jan1);
    chk(back === June, "xi4a with the clock set back after this computer saw a later time, a certificate is still read by the later one, a snapshot"
      + " taken back at a start included: " + day(back));
    righted.seenFrom({ floor: Date.UTC(2028, 0, 1), anchor: Jan1, revoked: null }, revDir, rootPub);
    const right = await at(righted, June + DAY, June);
    chk(right === June + DAY, "xi4b CONTROL: a time seen ahead (a clock once carried forward) is righted by a certificate the service issued later,"
      + " so a paying lead is not ended by it: " + day(right));
    const first = await at(lived, June, Jan1), then = await at(lived, Jan2, Jan1);
    chk(first === June && then === June, "xi4c a clock set back while Studio is open reads no earlier than it has read: " + day(first) + " then " + day(then));
    const issuedLate = await att(() => M.clockFor({ now: Jan2 }, June));
    chk(issuedLate === June, "xi4e a clock behind the day a certificate was issued reads that day, which has certainly come: " + day(issuedLate));
  };
  const SEEN_PLANTS = [
    { name: "seen-list-disk", reds: ["xi3a", "xi3b"], from: "return mergedRevocations(onDisk, before); /* plant:seen-list */", to: "return onDisk;" },
    { name: "seen-floor-off", reds: ["xi4a", "xi4c"], from: "return opts.now == null ? floorOf(at, day) : at; /* plant:seen-floor */", to: "return at;" },
    { name: "seen-issue-day", reds: ["xi4e"], from: "if (Number.isFinite(t)) at = Math.max(at, t); /* plant:trial-floor */", to: "" },
  ];
  /* A plant's copy of src/licence.mjs by its exact text, found once: its address. */
  const plantedReader = p => {
    const dir = path.join(SCRATCH, "plant-" + p.name, "src");
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, "licence.mjs"), plantText(fs.readFileSync(path.join(ROOT, "src", "licence.mjs"), "utf8"), p.from, p.to, "src/licence.mjs"));
    fs.writeFileSync(path.join(dir, "sign.mjs"), "export * from " + JSON.stringify(pathToFileURL(path.join(ROOT, "src", "sign.mjs")).href) + ";\n");
    return pathToFileURL(path.join(dir, "licence.mjs")).href + "?plant=" + p.name;
  };
  const wantSeenPlant = process.env.LICENCE_SEEN_PLANT;
  await leg("18", async () => {
    const at = pathToFileURL(path.join(ROOT, "src", "licence.mjs")).href;
    const copies = (url) => { let n = 0; return () => import(url + (url.includes("?") ? "&" : "?") + "clean=" + (++n)); };
    if (wantSeenPlant) { const u = plantedReader(SEEN_PLANTS.find(x => x.name === wantSeenPlant)); await seenRead(await import(u), check, copies(u)); return; }
    await seenRead(L, check, copies(at));
    for (const p of SEEN_PLANTS) {
      if (PLANTS_OFF) { skip("xi9p plant " + p.name + " turns " + p.reds.join(" and ") + " red (ETIUDA_PLANTS=off)"); continue; }
      const seen = [];
      let planted = null;
      try { planted = plantedReader(p); } catch (e) { check(false, "xi9p plant " + p.name + ": " + e.message); continue; }
      await seenRead(await import(planted), (cond, line) => { if (!cond) seen.push(String(line).split(" ")[0]); }, copies(planted));
      check(p.reds.every(id => seen.includes(id)), "xi9p plant " + p.name + " turns " + p.reds.join(" and ") + " red: " + JSON.stringify(seen));
    }

    const shellText = fs.readFileSync(path.join(ROOT, "shell", "main.js"), "utf8");
    check(/\.seenFrom\(/.test(shellText) && /\.onSeen\(/.test(shellText) && /\.seenDigest\(/.test(shellText) && /L\.clockFor\(\{\}, cert\.issued\)/.test(shellText),
      "xi4d the shell keeps what it has seen (taken back at start where its sealed digest opens to it, kept as it changes) and reads its seat"
      + " certificate with no clock of its own");
    /* The cover's line for a licence held by sign-in whose organisation, seats and updates nobody has said (a placeholder, the copywriter's). */
    const home8 = loadPage({ api: {}, uiLang: "en" }), home8pl = loadPage({ api: {}, uiLang: "pl" });
    const said8 = (pg) => String(pg.page.licenceSaid({ status: "active", paused: false, org: null, seats: null, devicesEach: null, updatesUntil: null, trial: null })).replace(/<[^>]*>/g, "");
    const en8 = said8(home8), pl8 = said8(home8pl);
    check(en8 === "A licence is held through this account's sign-in; its organisation and seats show once the service has answered." && !!pl8 && pl8 !== en8 && !/null/.test(en8 + pl8),
      "xi8b the cover says a licence held by sign-in in its own words, in English and Polish, never null for what nobody said: " + JSON.stringify([en8, pl8]));
  });

  if (!keep) dropScratch(SCRATCH, "licence-handling");
  process.stdout.write("#counts checks=" + asserted + " skipped=" + skipped + " failed=" + failed + "\n");
  process.stdout.write("licence-handling: " + asserted + " assertion(s), " + skipped + " skipped, " + failed + " failure(s)\n");
  process.exit(failed ? 1 : 0);
}

main(process.argv.slice(2)).catch(e => {
  process.stderr.write("licence-handling: REFUSED " + (e && e.stack ? e.stack : e) + "\n");
  process.exit(1);
});
